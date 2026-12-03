import { useMemo, type CSSProperties } from 'react';
import { useBank } from '../lib/bank';
import { toggleIn, useStore } from '../lib/store';
import { href, navigate, useRoute } from '../lib/router';
import { SUBJECTS, subjectById } from '../data/syllabus';
import { sectionSummaries } from '../lib/stats';

export default function Study() {
  const route = useRoute();
  const sid = Number(route.params.get('s') ?? 1) || 1;
  const subject = subjectById(sid);
  const bank = useBank();
  const s = useStore((x) => x);
  const secStats = useMemo(() => sectionSummaries(bank.questions, s), [bank, s]);
  const chapterCount = (chId: string) => bank.questions.filter((q) => q.chapter === chId).length;
  const allIds = subject.chapters.flatMap((c) => c.sections.map((x) => x.id));
  const doneCount = allIds.filter((id) => s.studied.includes(id)).length;
  const unsectioned = bank.questions.filter((q) => q.subject === sid && !q.section).length;

  return (
    <div className="stack">
      <div className="page-head">
        <div>
          <h1>과목별 학습</h1>
          <p>2027 출제기준의 주요항목과 세부항목 순서로 학습합니다. 다 본 세부항목은 체크해 두세요.</p>
        </div>
      </div>

      <div className="tabs" role="tablist" aria-label="과목">
        {SUBJECTS.map((x) => (
          <button
            key={x.id}
            role="tab"
            aria-selected={x.id === sid}
            style={{ '--c': x.color } as CSSProperties}
            onClick={() => navigate('/study', { s: x.id })}
          >
            {x.id}과목 {x.name}
          </button>
        ))}
      </div>

      <div className="spread">
        <div className="row">
          <span className="muted">
            학습 완료 <b className="num" style={{ color: 'var(--ink)' }}>{doneCount}</b> / {allIds.length} 세부항목
          </span>
          <div className="meter" style={{ width: 160, '--c': subject.color } as CSSProperties}>
            <i style={{ width: `${(doneCount / allIds.length) * 100}%` }} />
          </div>
        </div>
        <a className="btn primary" href={href('/practice', { subject: sid, count: 20, autostart: 1 })}>
          {subject.short} 20문항 풀기
        </a>
      </div>

      {subject.chapters.map((c, ci) => (
        <section key={c.id} className="chapter" aria-labelledby={`ch-${c.id}`}>
          <div className="chapter-head">
            <h2 id={`ch-${c.id}`}>
              <span className="muted num" style={{ marginRight: 8 }}>
                {ci + 1}
              </span>
              {c.name}
            </h2>
            <div className="row">
              <span className="muted small">문제 {chapterCount(c.id)}개</span>
              {chapterCount(c.id) > 0 && (
                <a className="btn sm" href={href('/practice', { section: c.id, count: 20, autostart: 1 })}>
                  단원 문제 풀기
                </a>
              )}
            </div>
          </div>
          {c.sections.map((sec) => {
            const st = secStats.get(sec.id);
            const done = s.studied.includes(sec.id);
            return (
              <div key={sec.id} className={`section-row${done ? ' done' : ''}`}>
                <button
                  className={`check${done ? ' on' : ''}`}
                  aria-pressed={done}
                  aria-label={`${sec.name} 학습 완료 표시`}
                  onClick={() => toggleIn('studied', sec.id)}
                >
                  {done ? '✓' : ''}
                </button>
                <div>
                  <h3>{sec.name}</h3>
                  {sec.bookRef && <div className="muted small">교재 {sec.bookRef}쪽</div>}
                  <div className="kp" aria-label="핵심 키워드">
                    {sec.keyPoints.map((k) => (
                      <span key={k}>{k}</span>
                    ))}
                  </div>
                </div>
                <div className="section-side">
                  {st ? (
                    <>
                      <span className="small muted num">
                        {st.attempted}/{st.total}문항 풀이
                        {st.accuracy !== null && (
                          <>
                            {' '}· 정답률 <b style={{ color: st.accuracy < 60 ? 'var(--grade)' : 'var(--ink)' }}>{st.accuracy}%</b>
                          </>
                        )}
                      </span>
                      <a className="btn sm" href={href('/practice', { section: sec.id, count: 10, autostart: 1 })}>
                        문제 풀기
                      </a>
                    </>
                  ) : (
                    <span className="small muted">문제 없음</span>
                  )}
                </div>
              </div>
            );
          })}
        </section>
      ))}

      {unsectioned > 0 && (
        <p className="notice">
          단원이 지정되지 않은 {subject.short} 문제 {unsectioned}개(유비무환 특별문제 등)는 과목 전체 풀기에 포함됩니다.
        </p>
      )}
    </div>
  );
}
