// 기출 회차·출제 비중 계산 — 문항의 history("21년 1회" 등) 태그를 이용한다
import { SUBJECTS, allSections, type SubjectId } from '../data/syllabus';
import type { Question } from '../data/types';

const ROUND_RE = /(\d{2})년\s*(\d)회/g;

/** "21년 1회", "21년 1회, 4회" 같은 표기에서 회차 키("21-1") 목록을 뽑는다 */
export function roundKeysOf(q: Question): string[] {
  const keys = new Set<string>();
  for (const h of q.history ?? []) {
    for (const m of h.matchAll(ROUND_RE)) keys.add(`${m[1]}-${m[2]}`);
  }
  return [...keys];
}

export function roundLabel(key: string) {
  const [yy, n] = key.split('-');
  return `20${yy}년 ${n}회`;
}

export interface RoundInfo {
  key: string;
  year: string; // "2024"
  no: number;
  questions: Question[];
  bySubject: Record<SubjectId, number>;
}

/** 회차별로 문항을 모은다 — 최신 회차부터 */
export function roundsOf(questions: Question[]): RoundInfo[] {
  const map = new Map<string, Question[]>();
  for (const q of questions) {
    for (const k of roundKeysOf(q)) {
      const list = map.get(k) ?? [];
      list.push(q);
      map.set(k, list);
    }
  }
  return [...map.entries()]
    .map(([key, qs]) => {
      const [yy, n] = key.split('-');
      const bySubject = { 1: 0, 2: 0, 3: 0, 4: 0 } as Record<SubjectId, number>;
      qs.forEach((q) => bySubject[q.subject]++);
      const sorted = [...qs].sort((a, b) => a.subject - b.subject || (a.section ?? 'z').localeCompare(b.section ?? 'z'));
      return { key, year: `20${yy}`, no: Number(n), questions: sorted, bySubject };
    })
    .sort((a, b) => b.key.localeCompare(a.key));
}

export interface TopicShare {
  subject: SubjectId;
  appearances: number; // 기출 출제 횟수 합 (한 문항이 여러 회차에 나오면 회차마다 1)
  rounds: number;
  items: { id: string; name: string; count: number; share: number }[];
}

/** 과목별·세부항목별 기출 출제 비중 */
export function topicShares(questions: Question[]): TopicShare[] {
  const names = new Map(allSections().map((s) => [s.id, s.name]));
  return SUBJECTS.map((sub) => {
    const counts = new Map<string, number>();
    const rounds = new Set<string>();
    let total = 0;
    for (const q of questions) {
      if (q.subject !== sub.id) continue;
      const keys = roundKeysOf(q);
      if (!keys.length) continue;
      if (!q.section || !names.has(q.section)) continue; // 단원 미분류(특별문제 등)는 비중 계산에서 뺀다
      keys.forEach((k) => rounds.add(k));
      counts.set(q.section, (counts.get(q.section) ?? 0) + keys.length);
      total += keys.length;
    }
    const items = [...counts.entries()]
      .map(([id, count]) => ({ id, name: names.get(id)!, count, share: total ? (count / total) * 100 : 0 }))
      .sort((a, b) => b.count - a.count);
    return { subject: sub.id, appearances: total, rounds: rounds.size, items };
  });
}
