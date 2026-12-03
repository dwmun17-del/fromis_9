// 학습 단계 진행률과 "다음 할 일" 안내
import { SUBJECTS, allSections } from '../data/syllabus';
import type { Question } from '../data/types';
import { todayKey, type State } from './store';
import { href } from './router';
import type { SectionSummary, SubjectSummary } from './stats';

/** 받침 유무에 따라 조사 선택: josa('시스템관리', '이', '가') → '시스템관리가' */
export function josa(word: string, withBatchim: string, without: string) {
  const ch = word.charCodeAt(word.length - 1);
  const has = ch >= 0xac00 && ch <= 0xd7a3 ? (ch - 0xac00) % 28 !== 0 : /[0-9LMNRlmnr]$/.test(word);
  return word + (has ? withBatchim : without);
}

export const JOURNEY_STEPS = [
  { at: 0, label: '시작' },
  { at: 30, label: '이론' },
  { at: 70, label: '문제풀이' },
  { at: 100, label: '모의고사' },
] as const;

/** 이론 30 + 문제풀이 40 + 모의고사 30 (실전 모의고사 3회 응시를 끝으로 본다) */
export function journey(questions: Question[], s: State) {
  const secIds = new Set(allSections().map((x) => x.id));
  const studied = s.studied.filter((id) => secIds.has(id)).length;
  const attempted = questions.filter((q) => s.qstats[q.id]).length;
  const fullExams = s.exams.filter((e) => e.kind === 'full').length;
  const theory = secIds.size ? studied / secIds.size : 0;
  const solve = questions.length ? attempted / questions.length : 0;
  const mock = Math.min(1, fullExams / 3);
  const progress = Math.round(30 * theory + 40 * solve + 30 * mock);
  return { progress, studied, sectionTotal: secIds.size, attempted, fullExams };
}

export interface Advice {
  text: string;
  cta: string;
  to: string;
}

export function nextStep(
  questions: Question[],
  s: State,
  subjects: SubjectSummary[],
  sections: Map<string, SectionSummary>,
  wrongCount: number,
): Advice {
  const attempted = questions.filter((q) => s.qstats[q.id]).length;
  const today = s.daily[todayKey()] ?? 0;

  if (attempted === 0 && s.studied.length === 0) {
    const first = SUBJECTS[0].chapters[0].sections[0];
    return {
      text: `처음이라면 과목별 학습에서 「${first.name}」 핵심 키워드부터 읽고, 바로 그 단원 문제 10개를 풀어 보세요.`,
      cta: '1과목 키워드 보기',
      to: href('/study', { s: 1 }),
    };
  }
  const cut = subjects.find((x) => x.estimate !== null && x.estimate < 40);
  if (cut) {
    const sub = SUBJECTS.find((x) => x.id === cut.id)!;
    return {
      text: `${sub.id}과목 ${josa(sub.short, '이', '가')} 과락선(40점) 아래입니다(${cut.estimate}점). 이 과목 약점 단원 20문항부터 다시 풀어 보세요.`,
      cta: `${sub.id}과목 약점 20문항`,
      to: href('/practice', { subject: sub.id, filter: 'weak', count: 20, autostart: 1 }),
    };
  }
  if (wrongCount >= 20) {
    return {
      text: `오답노트에 ${wrongCount}문항이 쌓였습니다. 두 번 연속 맞히면 빠지니, 새 문제보다 오답 정리를 먼저 하세요.`,
      cta: '오답 복습하기',
      to: href('/wrong'),
    };
  }
  const untouched = SUBJECTS.find((sub) => subjects.find((x) => x.id === sub.id)!.attempted === 0);
  if (untouched) {
    return {
      text: `${untouched.id}과목 ${josa(untouched.short, '은', '는')} 아직 한 문제도 풀지 않았습니다. 네 과목 모두 40점을 넘어야 하니 고르게 시작하세요.`,
      cta: `${untouched.id}과목 20문항`,
      to: href('/practice', { subject: untouched.id, count: 20, autostart: 1 }),
    };
  }
  if (s.exams.filter((e) => e.kind === 'full').length === 0 && attempted >= 80) {
    return {
      text: '문제를 충분히 풀었습니다. 실제 시험처럼 80문항·120분 모의고사로 시간 배분을 확인해 보세요.',
      cta: '실전 모의고사 응시',
      to: href('/exam'),
    };
  }
  const weakest = [...sections.values()].filter((x) => x.accuracy !== null).sort((a, b) => (a.accuracy ?? 0) - (b.accuracy ?? 0))[0];
  if (weakest && (weakest.accuracy ?? 100) < 60) {
    const name = allSections().find((x) => x.id === weakest.section)?.name ?? weakest.section;
    return {
      text: `정답률이 가장 낮은 단원은 「${name}」(${weakest.accuracy}%)입니다. 키워드를 다시 보고 10문항을 더 풀어 보세요.`,
      cta: '이 단원 10문항',
      to: href('/practice', { section: weakest.section, count: 10, autostart: 1 }),
    };
  }
  const left = Math.max(0, s.settings.dailyGoal - today);
  return {
    text: left > 0 ? `오늘 목표까지 ${left}문항 남았습니다. 안 푼 문제부터 이어서 풀어 보세요.` : '오늘 목표를 채웠습니다. 기출 회차 하나를 시험처럼 풀어 마무리해 보세요.',
    cta: left > 0 ? `안 푼 문제 ${Math.min(left, 20)}문항` : '기출 회차 고르기',
    to: left > 0 ? href('/practice', { filter: 'unsolved', count: Math.min(left, 20), autostart: 1 }) : href('/rounds'),
  };
}
