import { useMemo, type CSSProperties } from 'react';
import { useBank } from '../lib/bank';
import { useStore } from '../lib/store';
import { href } from '../lib/router';
import { roundsOf, roundLabel } from '../lib/rounds';
import { fmtDate } from '../lib/stats';
import { EXAM_RULES, SUBJECTS } from '../data/syllabus';
import { startExam } from './Exam';

/** 기출 회차별 풀기 — 교재에 실린 기출문제를 출제 회차별로 묶어 시험처럼 푼다 */
export default function Rounds() {
  const bank = useBank();
  const exams = useStore((s) => s.exams);
  const draft = useStore((s) => s.draft);
  const rounds = useMemo(() => roundsOf(bank.questions), [bank]);
  const missing = SUBJECTS.filter((s) => rounds.every((r) => r.bySubject[s.id] === 0));
  const years = useMemo(() => {
    const m = new Map<string, typeof rounds>();
    rounds.forEach((r) => m.set(r.year, [...(m.get(r.year) ?? []), r]));
    return [...m.entries()];
  }, [rounds]);
  const records = useMemo(() => {
    const m = new Map<string, { last: (typeof exams)[number]; best: number; count: number }>();
    for (const e of [...exams].sort((a, b) => a.at - b.at)) {
      if (e.kind !== 'round' || !e.round) continue;
      const cur = m.get(e.round);
      m.set(e.round, { last: e, best: Math.max(cur?.best ?? 0, e.average), count: (cur?.count ?? 0) + 1 });
    }
    return m;
  }, [exams]);

  if (!bank.ready) return <p className="muted">문제은행을 불러오는 중…</p>;

  const solve = (key: string) => {
    const r = rounds.find((x) => x.key === key)!;
    if (draft && !confirm('응시 중인 시험이 있습니다. 버리고 이 회차를 시작할까요?')) return;
    // 실제 시험 비율(80문항 120분)로 시간 배정
    const minutes = Math.max(5, Math.ceil((r.questions.length * EXAM_RULES.minutes) / EXAM_RULES.totalQuestions));
    startExam({ ids: r.questions.map((q) => q.id), kind: 'round', round: key, title: `${roundLabel(key)} 기출`, minutes });
  };

  return (
    <div className="stack">
      <div className="page-head">
        <div>
          <h1>기출 회차별 풀기</h1>
          <p className="muted">
            교재에 실린 기출문제를 출제된 회차별로 모았습니다. 한 문항이 여러 회차에 나왔다면 그 회차마다 들어갑니다.
            시간은 실제 시험과 같은 비율(문항당 1분 30초)로 주어집니다.
          </p>
        </div>
      </div>

      {rounds.length === 0 ? (
        <div className="empty">
          <p>
            출제 이력이 붙은 문제가 없습니다. 교재에서 만든 문제 팩을 불러오면 회차별로 묶어 드립니다.
          </p>
          <a className="btn primary" href={href('/data')}>
            문제 팩 불러오기
          </a>
        </div>
      ) : (
        <>
          <p className="notice">
            2026년까지는 5과목 100문항 체제였습니다. 문항은 2027 개정 과목(4과목)으로 다시 묶었고, 교재가 비슷한 문제가 나온 회차까지 함께 표기하므로
            한 회차의 문항 수가 실제 시험(100문항)과 조금 다를 수 있습니다.
            {missing.length > 0 && (
              <>
                {' '}
                지금은 {missing.map((s) => `${s.id}과목`).join('·')} 기출이 없습니다. 교재{' '}
                {[...new Set(missing.map((s) => (s.id <= 2 ? '1권' : '2권')))].join('·')} 팩을 불러오면 함께 묶입니다.
              </>
            )}
          </p>
          {years.map(([year, list]) => (
            <section className="panel" key={year} aria-labelledby={`y-${year}`}>
              <div className="panel-head">
                <h2 id={`y-${year}`}>{year}년</h2>
                <span className="muted small">{list.length}회분</span>
              </div>
              <div className="round-list">
                {list.map((r) => {
                  const rec = records.get(r.key);
                  return (
                    <div className="round-row" key={r.key}>
                      <div className="round-name">
                        <b>{r.no}회</b>
                        <span className="muted small num">{r.questions.length}문항</span>
                      </div>
                      <div className="round-mix" aria-label="과목별 문항 수">
                        {SUBJECTS.map((s) => (
                          <span key={s.id} className={`mix${r.bySubject[s.id] ? '' : ' zero'}`} style={{ '--c': s.color } as CSSProperties}>
                            <i />
                            {s.id}과목 <b className="num">{r.bySubject[s.id]}</b>
                          </span>
                        ))}
                      </div>
                      <div className="round-rec small">
                        {rec ? (
                          <a href={href('/exam', { review: rec.last.id })}>
                            최근 <b className="num">{rec.last.average}점</b>
                            <span className="muted"> · 최고 {rec.best} · {fmtDate(rec.last.at)}</span>
                          </a>
                        ) : (
                          <span className="muted">아직 안 풂</span>
                        )}
                      </div>
                      <div className="round-act">
                        <a className="btn ghost sm" href={href('/practice', { ids: r.questions.map((q) => q.id).join(',') })}>
                          연습
                        </a>
                        <button className="btn sm primary" onClick={() => solve(r.key)}>
                          {rec ? '다시 응시' : '시험처럼 풀기'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </>
      )}
    </div>
  );
}
