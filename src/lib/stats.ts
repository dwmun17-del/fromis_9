import { EXAM_RULES, SUBJECTS, type SubjectId } from '../data/syllabus';
import type { Question } from '../data/types';
import type { State, SubjectScore } from './store';
import { isInWrongNote } from './store';

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

export interface SubjectSummary {
  id: SubjectId;
  total: number; // 문제은행 문항 수
  attempted: number; // 한 번 이상 푼 문항 수
  lastCorrect: number; // 마지막 풀이가 정답인 문항 수
  solves: number; // 총 풀이 횟수
  okSolves: number;
  estimate: number | null; // 예상 점수(100점 환산) — 마지막 풀이 기준 정답률
}

export function subjectSummaries(questions: Question[], s: State): SubjectSummary[] {
  return SUBJECTS.map((sub) => {
    const qs = questions.filter((q) => q.subject === sub.id);
    let attempted = 0,
      lastCorrect = 0,
      solves = 0,
      okSolves = 0;
    for (const q of qs) {
      const st = s.qstats[q.id];
      if (!st) continue;
      attempted++;
      if (st.last) lastCorrect++;
      solves += st.n;
      okSolves += st.ok;
    }
    return {
      id: sub.id,
      total: qs.length,
      attempted,
      lastCorrect,
      solves,
      okSolves,
      estimate: attempted >= 5 ? pct(lastCorrect, attempted) : null,
    };
  });
}

export function passVerdict(scores: (number | null)[]) {
  const known = scores.filter((x): x is number => x !== null);
  if (known.length < scores.length) return { status: 'unknown' as const, average: known.length ? Math.round(known.reduce((a, b) => a + b, 0) / known.length) : 0 };
  const average = Math.round(known.reduce((a, b) => a + b, 0) / known.length);
  const failSubject = known.some((x) => x < EXAM_RULES.subjectCutoff);
  if (failSubject) return { status: 'cutoff' as const, average };
  return { status: average >= EXAM_RULES.averageCutoff ? ('pass' as const) : ('fail' as const), average };
}

export function scoreOf(sc?: SubjectScore) {
  return sc && sc.total ? Math.round((sc.correct / sc.total) * 100) : 0;
}

export interface SectionSummary {
  section: string;
  total: number;
  attempted: number;
  lastCorrect: number;
  accuracy: number | null;
}

export function sectionSummaries(questions: Question[], s: State): Map<string, SectionSummary> {
  const m = new Map<string, SectionSummary>();
  for (const q of questions) {
    if (!q.section) continue;
    const cur = m.get(q.section) ?? { section: q.section, total: 0, attempted: 0, lastCorrect: 0, accuracy: null };
    cur.total++;
    const st = s.qstats[q.id];
    if (st) {
      cur.attempted++;
      if (st.last) cur.lastCorrect++;
    }
    m.set(q.section, cur);
  }
  for (const v of m.values()) v.accuracy = v.attempted >= 3 ? pct(v.lastCorrect, v.attempted) : null;
  return m;
}

export function wrongNoteIds(questions: Question[], s: State) {
  return questions.filter((q) => isInWrongNote(s, q.id)).map((q) => q.id);
}

export function lastNDays(n: number, daily: Record<string, number>) {
  const out: { key: string; label: string; count: number; weekday: number }[] = [];
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  for (let i = n - 1; i >= 0; i--) {
    const x = new Date(d);
    x.setDate(d.getDate() - i);
    const key = `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
    out.push({ key, label: `${x.getMonth() + 1}/${x.getDate()}`, count: daily[key] ?? 0, weekday: x.getDay() });
  }
  return out;
}

export function streakDays(daily: Record<string, number>) {
  const days = lastNDays(400, daily).reverse();
  let streak = 0;
  for (let i = 0; i < days.length; i++) {
    if (days[i].count > 0) streak++;
    else if (i === 0) continue; // 오늘 아직 안 풀었어도 어제까지 연속이면 유지
    else break;
  }
  return streak;
}

export function dday(dateStr: string) {
  const target = new Date(dateStr + 'T00:00:00');
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - now.getTime()) / 86400000);
}

export const fmtTime = (sec: number) => {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

export const fmtDate = (t: number) => {
  const d = new Date(t);
  return `${d.getMonth() + 1}월 ${d.getDate()}일 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};
