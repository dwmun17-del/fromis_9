// 문제은행: 자체 샘플 + 사용자가 불러온 문제 팩(JSON) + public/packs 자동 로드
import { useSyncExternalStore } from 'react';
import { SAMPLE_QUESTIONS } from '../data/sampleQuestions';
import type { Question, QuestionPack } from '../data/types';

const PACKS_KEY = 'jcg.packs.v1';

export interface PackInfo {
  id: string;
  title: string;
  description?: string;
  count: number;
  source: 'builtin' | 'imported' | 'local-folder' | 'bundled';
}

interface BankState {
  questions: Question[];
  byId: Map<string, Question>;
  packs: PackInfo[];
  ready: boolean; // public/packs 자동 로드 시도가 끝났는지
}

function readImported(): QuestionPack[] {
  try {
    const raw = localStorage.getItem(PACKS_KEY);
    return raw ? (JSON.parse(raw) as QuestionPack[]) : [];
  } catch {
    return [];
  }
}

let imported: QuestionPack[] = readImported();
let folderPacks: QuestionPack[] = [];
let folderSource: 'local-folder' | 'bundled' = 'local-folder';
let ready = false;
let bank: BankState = build();
const listeners = new Set<() => void>();

function build(): BankState {
  const packs: PackInfo[] = [
    { id: 'sample', title: '자체 제작 샘플 문제', description: '2027 출제기준 키워드로 새로 작성한 기본 문제', count: SAMPLE_QUESTIONS.length, source: 'builtin' },
  ];
  const all: Question[] = [...SAMPLE_QUESTIONS];
  const seen = new Set(all.map((q) => q.id));
  const add = (p: QuestionPack, source: PackInfo['source']) => {
    let count = 0;
    for (const q of p.questions) {
      if (seen.has(q.id)) continue;
      seen.add(q.id);
      all.push({ ...q, packId: p.id });
      count++;
    }
    packs.push({ id: p.id, title: p.title, description: p.description, count, source });
  };
  folderPacks.forEach((p) => add(p, folderSource));
  imported.forEach((p) => add(p, 'imported'));
  return { questions: all, byId: new Map(all.map((q) => [q.id, q])), packs, ready };
}

function emit() {
  bank = build();
  listeners.forEach((l) => l());
}

export function getBank() {
  return bank;
}

export function useBank() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => bank,
  );
}

/** 문제 팩 형식 검사 — 잘못된 문항은 건너뛰고 사유를 돌려준다 */
export function validatePack(data: unknown): { pack?: QuestionPack; errors: string[] } {
  const errors: string[] = [];
  const d = data as Partial<QuestionPack>;
  if (!d || typeof d !== 'object') return { errors: ['JSON 객체가 아닙니다.'] };
  if (d.format !== 'jcg-qbank@1') errors.push('format 값이 "jcg-qbank@1" 이 아닙니다.');
  if (!d.id || !d.title) errors.push('id 와 title 이 필요합니다.');
  if (!Array.isArray(d.questions)) return { errors: [...errors, 'questions 배열이 없습니다.'] };
  const good: Question[] = [];
  d.questions.forEach((q, i) => {
    const where = `${i + 1}번 문항(${q?.id ?? 'id 없음'})`;
    if (!q?.id || !q.stem) return errors.push(`${where}: id 또는 stem 누락`);
    if (![1, 2, 3, 4].includes(q.subject)) return errors.push(`${where}: subject 는 1~4`);
    if (!Array.isArray(q.choices) || q.choices.length !== 4) return errors.push(`${where}: 보기는 4개여야 합니다`);
    if (![1, 2, 3, 4].includes(q.answer)) return errors.push(`${where}: answer 는 1~4`);
    good.push({ ...q, origin: q.origin ?? 'custom' });
  });
  if (!d.id || !d.title || d.format !== 'jcg-qbank@1') return { errors };
  return { pack: { ...(d as QuestionPack), questions: good }, errors };
}

export function importPack(pack: QuestionPack) {
  imported = [...imported.filter((p) => p.id !== pack.id), pack];
  try {
    localStorage.setItem(PACKS_KEY, JSON.stringify(imported));
  } catch {
    throw new Error('브라우저 저장 공간이 부족합니다. 다른 팩을 삭제한 뒤 다시 시도하세요.');
  }
  emit();
}

export function removePack(id: string) {
  imported = imported.filter((p) => p.id !== id);
  localStorage.setItem(PACKS_KEY, JSON.stringify(imported));
  emit();
}

/** PC용 단일 HTML 파일(tools/build-standalone.mjs)에 함께 담긴 팩 — <script id="bundled-packs"> */
function readBundledPacks(): QuestionPack[] | null {
  const el = typeof document === 'undefined' ? null : document.getElementById('bundled-packs');
  if (!el?.textContent) return null;
  try {
    const list = JSON.parse(el.textContent) as unknown[];
    return list.map((d) => validatePack(d).pack).filter((p): p is QuestionPack => !!p);
  } catch {
    return null;
  }
}

/** 파일에 담긴 팩, 또는 public/packs/index.json 의 팩을 불러온다 (저장소에는 포함하지 않음) */
export async function loadFolderPacks() {
  try {
    const bundled = readBundledPacks();
    if (bundled) {
      folderPacks = bundled;
      folderSource = 'bundled';
      return;
    }
    const res = await fetch('packs/index.json', { cache: 'no-store' });
    if (!res.ok) return;
    const list = (await res.json()) as string[];
    const loaded: QuestionPack[] = [];
    for (const file of list) {
      const r = await fetch(`packs/${file}`, { cache: 'no-store' });
      if (!r.ok) continue;
      const { pack } = validatePack(await r.json());
      if (pack) loaded.push(pack);
    }
    folderPacks = loaded;
  } catch {
    /* 폴더 팩 없음 */
  } finally {
    ready = true;
    emit();
  }
}
