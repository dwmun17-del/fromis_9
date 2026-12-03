import type { SubjectId } from './syllabus';

export interface Question {
  id: string; // 전역 고유 ID
  subject: SubjectId;
  chapter?: string; // 예: "3-2"
  section?: string; // 예: "3-2-1"
  stem: string; // 문제
  code?: string; // 코드/보기 박스 (고정폭 표시)
  choices: string[]; // 보기 4개 (번호 표기 제외)
  answer: number; // 정답 번호 1~4
  explanation?: string;
  history?: string[]; // 기출 이력 (예: "21년 1회")
  origin: 'sample' | 'book' | 'custom';
  ref?: string; // 출처 (예: "수제비 2권 3-6")
  packId?: string;
}

/** 외부에서 불러오는 문제 팩(JSON) 형식 */
export interface QuestionPack {
  format: 'jcg-qbank@1';
  id: string;
  title: string;
  description?: string;
  createdAt?: string;
  questions: Question[];
}
