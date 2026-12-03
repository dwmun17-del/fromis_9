import { useMemo, type CSSProperties } from 'react';
import { useBank } from '../lib/bank';
import { useStore } from '../lib/store';
import { href } from '../lib/router';
import { SUBJECTS } from '../data/syllabus';
import { ColumnChart, LineChart, ScoreChart } from '../components/Charts';
import { fmtDate, lastNDays, pct, sectionSummaries, streakDays, subjectSummaries } from '../lib/stats';

export default function Stats() {
  const bank = useBank();
  const s = useStore((x) => x);
  const subs = useMemo(() => subjectSummaries(bank.questions, s), [bank, s]);
  const secs = useMemo(() => sectionSummaries(bank.questions, s), [bank, s]);
  const days = lastNDays(30, s.daily);
  const totalSolves = Object.values(s.qstats).reduce((a, b) => a + b.n, 0);
  const totalOk = Object.values(s.qstats).reduce((a, b) => a + b.ok, 0);
  const fullExams = [...s.exams].filter((e) => e.kind === 'full').sort((a, b) => a.at - b.at);

  return (
    <div className="stack">
      <div className="page-head">
        <div>
          <h1>학습 통계</h1>
          <p>풀이 기록으로 과목·단원별 실력을 확인합니다.</p>
        </div>
      </div>

      <section className="grid g4">
        <div className="panel">
          <div className="muted small">총 풀이</div>
          <div className="bignum">{totalSolves.toLocaleString()}</div>
        </div>
        <div className="panel">
          <div className="muted small">누적 정답률</div>
          <div className="bignum">{totalSolves ? `${pct(totalOk, totalSolves)}%` : '—'}</div>
        </div>
        <div className="panel">
          <div className="muted small">모의고사 응시</div>
          <div className="bignum">{s.exams.length}회</div>
        </div>
        <div className="panel">
          <div className="muted small">연속 학습</div>
          <div className="bignum">{streakDays(s.daily)}일</div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>과목별 예상 점수</h2>
        </div>
        <ScoreChart scores={subs.map((x) => x.estimate)} captions={subs.map((x) => `${x.attempted}/${x.total}문항`)} />
      </section>

      <div className="grid g2">
        <section className="panel">
          <div className="panel-head">
            <h2>최근 30일 학습량</h2>
          </div>
          <ColumnChart data={days} goal={s.settings.dailyGoal} />
        </section>
        <section className="panel">
          <div className="panel-head">
            <h2>실전 모의고사 평균 점수</h2>
          </div>
          {fullExams.length === 0 ? (
            <div className="empty">
              <p>실전 모의고사(80문항)를 응시하면 점수 추이가 나타납니다.</p>
              <a className="btn" href={href('/exam')}>
                모의고사 응시
              </a>
            </div>
          ) : (
            <>
              <LineChart points={fullExams.map((e) => ({ label: fmtDate(e.at), value: e.average, passed: e.passed }))} />
              <div className="legend" style={{ marginTop: 8 }}>
                <span>
                  <i style={{ borderTop: '2px solid var(--grade)' }} />
                  합격선 60점
                </span>
                <span>
                  <i style={{ borderTop: '1.5px dashed var(--ink-3)' }} />
                  과락 40점
                </span>
              </div>
            </>
          )}
        </section>
      </div>

      <section className="panel">
        <div className="panel-head">
          <h2>단원별 정답률</h2>
          <span className="muted small">마지막 풀이 기준 · 3문항 이상 푼 단원만 정답률 표시</span>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>과목 / 단원</th>
                <th className="r">문제</th>
                <th className="r">풀이</th>
                <th style={{ width: '32%' }}>정답률</th>
              </tr>
            </thead>
            <tbody>
              {SUBJECTS.flatMap((sub) =>
                sub.chapters.flatMap((c) =>
                  c.sections.map((sec) => {
                    const st = secs.get(sec.id);
                    return (
                      <tr key={sec.id}>
                        <td>
                          <span className="muted small">
                            {sub.id}과목 · {c.name}
                          </span>
                          <div>{sec.name}</div>
                        </td>
                        <td className="r num">{st?.total ?? 0}</td>
                        <td className="r num">{st?.attempted ?? 0}</td>
                        <td>
                          {st?.accuracy != null ? (
                            <div className="row" style={{ flexWrap: 'nowrap' }}>
                              <div className="meter" style={{ flex: 1, '--c': st.accuracy < 40 ? 'var(--grade)' : sub.color } as CSSProperties}>
                                <i style={{ width: `${st.accuracy}%` }} />
                              </div>
                              <span className="num small" style={{ width: 40, textAlign: 'right' }}>
                                {st.accuracy}%
                              </span>
                            </div>
                          ) : (
                            <span className="muted small">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  }),
                ),
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
