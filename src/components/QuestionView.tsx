import type { CSSProperties } from 'react';
import type { Question } from '../data/types';
import { subjectById } from '../data/syllabus';
import { toggleIn, useStore } from '../lib/store';

export const CIRCLED = ['①', '②', '③', '④'];

/** 빨간 펜으로 그린 동그라미 (정답 표시) */
export function PenCircle({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" aria-hidden="true">
      <path d="M21 4.5c-9.5-.6-16.6 6.4-16.3 15.4.3 9 7.6 15.8 16.4 15.4 8.8-.4 15.1-7.6 14.6-16.1C35.2 10.9 28.9 5.4 19.6 5.6" />
    </svg>
  );
}

/** 빨간 펜 빗금 (오답 표시) */
export function PenSlash({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" aria-hidden="true">
      <path d="M33 6 L8 34" />
    </svg>
  );
}

export function SubjectChip({ subject }: { subject: number }) {
  const s = subjectById(subject);
  return (
    <span className="chip subj-chip" style={{ '--c': s.color } as CSSProperties}>
      <span className="dot" />
      {s.id}과목 {s.name}
    </span>
  );
}

interface Props {
  q: Question;
  no?: number;
  picked: number | null;
  onPick?: (n: number) => void;
  reveal?: boolean; // 채점 결과 + 해설 표시
  fontScale?: number;
  showMeta?: boolean;
}

export default function QuestionView({ q, no, picked, onPick, reveal = false, fontScale = 1, showMeta = true }: Props) {
  const bookmarked = useStore((s) => s.bookmarks.includes(q.id));
  const correct = picked === q.answer;

  return (
    <article className="qcard" style={{ '--fs': fontScale } as CSSProperties} aria-label={`문제 ${no ?? ''}`}>
      {showMeta && (
        <div className="qmeta">
          <SubjectChip subject={q.subject} />
          {q.ref && <span>{q.ref}</span>}
          {q.history && q.history.length > 0 && <span className="hist">기출 {q.history.join(', ')}</span>}
          <span style={{ marginLeft: 'auto' }}>
            <button
              className="btn ghost sm"
              aria-pressed={bookmarked}
              onClick={() => toggleIn('bookmarks', q.id)}
              title="북마크"
            >
              {bookmarked ? '★ 북마크됨' : '☆ 북마크'}
            </button>
          </span>
        </div>
      )}
      <h2 className="qstem">
        {no !== undefined && <span className="qno">{no}.</span>}
        <span>{q.stem}</span>
      </h2>
      {q.code && <pre className="qcode">{q.code}</pre>}
      <ol className="choices">
        {q.choices.map((c, i) => {
          const n = i + 1;
          const isPicked = picked === n;
          const isAnswer = reveal && n === q.answer;
          const isWrongPick = reveal && isPicked && !correct;
          return (
            <li key={i}>
              <button
                className={`choice${isAnswer ? ' correct' : ''}${isWrongPick ? ' wrong' : ''}`}
                aria-pressed={isPicked}
                disabled={!onPick}
                onClick={() => onPick?.(n)}
              >
                <span className="mark">{n}</span>
                <span className="ctext">{c}</span>
                {isAnswer && <span className="verdict">정답</span>}
                {isAnswer && <PenCircle className="gmark" />}
                {isWrongPick && <PenSlash className="gmark" />}
              </button>
            </li>
          );
        })}
      </ol>
      {reveal && (
        <div className="explain">
          <div className="result-line" role="status">
            <span className="hand">{picked === null ? '미응답' : correct ? '정답입니다' : '틀렸습니다'}</span>
            <span className="muted small">
              정답 {CIRCLED[q.answer - 1]}
              {picked !== null && !correct && ` · 내가 고른 답 ${CIRCLED[picked - 1]}`}
            </span>
          </div>
          {q.explanation && (
            <>
              <h4 style={{ marginTop: 14 }}>해설</h4>
              <div className="body">{q.explanation}</div>
            </>
          )}
        </div>
      )}
    </article>
  );
}
