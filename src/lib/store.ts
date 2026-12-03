// 학습 기록 저장소 — 브라우저 localStorage 에 저장 (서버 없음)
import { useSyncExternalStore } from 'react';
import type { SubjectId } from '../data/syllabus';

export interface QStat {
  n: number; // 푼 횟수
  ok: number; // 맞힌 횟수
  last: boolean; // 마지막 결과
  lastAt: number;
  streak: number; // 연속 정답 수
}

export interface SubjectScore {
  correct: number;
  total: number;
}

export interface ExamRecord {
  id: string;
  at: number;
  kind: 'full' | 'subject' | 'round';
  round?: string; // 기출 회차 키 (예: "24-2")
  title: string;
  usedSec: number;
  limitSec: number;
  qids: string[];
  picks: (number | null)[];
  scores: Partial<Record<SubjectId, SubjectScore>>;
  average: number; // 100점 환산 평균
  passed: boolean;
}

export interface ExamDraft {
  id: string;
  kind: 'full' | 'subject' | 'round';
  round?: string; // 기출 회차 키 (예: "24-2")
  title: string;
  startedAt: number;
  limitSec: number;
  elapsedSec: number;
  qids: string[];
  picks: (number | null)[];
  current: number;
}

export interface Settings {
  examDate: string; // YYYY-MM-DD
  name: string;
  dailyGoal: number;
  fontScale: number; // CBT 글자 크기 1 | 1.25 | 1.5
  theme: 'system' | 'light' | 'dark';
}

export interface State {
  v: 1;
  qstats: Record<string, QStat>;
  bookmarks: string[];
  mastered: string[]; // 오답노트에서 '외웠음' 처리
  memos: Record<string, string>;
  studied: string[]; // 학습 완료한 세부항목 id
  exams: ExamRecord[];
  daily: Record<string, number>; // YYYY-MM-DD → 푼 문제 수
  draft?: ExamDraft;
  settings: Settings;
}

const KEY = 'jcg.state.v1';

export const defaultState = (): State => ({
  v: 1,
  qstats: {},
  bookmarks: [],
  mastered: [],
  memos: {},
  studied: [],
  exams: [],
  daily: {},
  settings: { examDate: '2027-03-01', name: '수험자', dailyGoal: 40, fontScale: 1, theme: 'system' },
});

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as State;
    const base = defaultState();
    return { ...base, ...parsed, settings: { ...base.settings, ...parsed.settings } };
  } catch {
    return defaultState();
  }
}

let state: State = load();
const listeners = new Set<() => void>();

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* 저장 공간 부족 등 — 메모리 상태는 유지 */
  }
}

export function getState() {
  return state;
}

export function setState(updater: (s: State) => State) {
  state = updater(state);
  persist();
  listeners.forEach((l) => l());
}

export function replaceState(next: State) {
  const base = defaultState();
  state = { ...base, ...next, settings: { ...base.settings, ...next.settings } };
  persist();
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useStore<T>(selector: (s: State) => T): T {
  return useSyncExternalStore(subscribe, () => selector(state));
}

export const todayKey = (d = new Date()) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

/** 문제 한 개 채점 결과 기록 */
export function recordAnswer(qid: string, correct: boolean) {
  setState((s) => {
    const prev = s.qstats[qid] ?? { n: 0, ok: 0, last: false, lastAt: 0, streak: 0 };
    const next: QStat = {
      n: prev.n + 1,
      ok: prev.ok + (correct ? 1 : 0),
      last: correct,
      lastAt: Date.now(),
      streak: correct ? prev.streak + 1 : 0,
    };
    const day = todayKey();
    return {
      ...s,
      qstats: { ...s.qstats, [qid]: next },
      mastered: correct ? s.mastered : s.mastered.filter((id) => id !== qid),
      daily: { ...s.daily, [day]: (s.daily[day] ?? 0) + 1 },
    };
  });
}

export function toggleIn(list: 'bookmarks' | 'mastered' | 'studied', id: string) {
  setState((s) => {
    const arr = s[list];
    return { ...s, [list]: arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id] };
  });
}

export function setMemo(qid: string, text: string) {
  setState((s) => {
    const memos = { ...s.memos };
    if (text.trim()) memos[qid] = text;
    else delete memos[qid];
    return { ...s, memos };
  });
}

export function updateSettings(patch: Partial<Settings>) {
  setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
}

/** 오답노트 대상: 한 번 이상 틀렸고, 연속 2회 정답 또는 '외웠음' 처리 전 */
export function isInWrongNote(s: State, qid: string) {
  const st = s.qstats[qid];
  if (!st || st.ok === st.n) return false;
  if (s.mastered.includes(qid)) return false;
  return st.streak < 2;
}
