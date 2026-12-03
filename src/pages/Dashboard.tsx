import { useMemo, type CSSProperties } from 'react';
import { useBank } from '../lib/bank';
import { useStore } from '../lib/store';
import { href } from '../lib/router';
import { EXAM_RULES, SUBJECTS, allSections } from '../data/syllabus';
import { ColumnChart, ScoreChart } from '../components/Charts';
import { dday, fmtDate, lastNDays, passVerdict, pct, sectionSummaries, streakDays, subjectSummaries, wrongNoteIds } from '../lib/stats';

export function VerdictStamp({ status, animate }: { status: 'pass' | 'fail' | 'cutoff' | 'unknown'; animate?: boolean }) {
  const text = { pass: '합격권', fail: '평균 미달', cutoff: '과락 위험', unknown: '기록 부족' }[status];
  return (
    <span className={`stamp ${status}${animate ? ' animate' : ''}`} role="status" aria-label={`예상 판정: ${text}`}>
      {status === 'pass' && (
        <svg viewBox="0 0 160 80" preserveAspectRatio="none" aria-hidden="true">
          <path d="M84 6C40 4 6 20 8 42c2 22 40 34 80 32 40-2 70-16 66-38C150 14 116 4 76 8" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      )}
      {text}
    </span>
  );
}

export default function Dashboard() {
  const bank = useBank();
  const s = useStore((x) => x);
  const summaries = useMemo(() => subjectSummaries(bank.questions, s), [bank, s]);
  const sections = useMemo(() => sectionSummaries(bank.questions, s), [bank, s]);
  const wrong = useMemo(() => wrongNoteIds(bank.questions, s), [bank, s]);
  const days = lastNDays(14, s.daily);
  const today = days[days.length - 1].count;
  const dd = dday(s.settings.examDate);
  const verdict = passVerdict(summaries.map((x) => x.estimate));
  const streak = streakDays(s.daily);
  const unsolved = bank.questions.filter((q) => !s.qstats[q.id]).length;
  const secNames = new Map(allSections().map((x) => [x.id, x]));
  const weak = [...sections.values()]
    .filter((x) => x.accuracy !== null)
    .sort((a, b) => (a.accuracy ?? 0) - (b.accuracy ?? 0))
    .slice(0, 5);
  const recentExams = [...s.exams].sort((a, b) => b.at - a.at).slice(0, 5);

  return (
    <div className="stack">
      <section className="ticket" aria-label="시험 정보">
        <div className="ticket-stub">
          <span className="dd">{dd > 0 ? `D-${dd}` : dd === 0 ? 'D-DAY' : `D+${-dd}`}</span>
          <small>{s.settings.examDate.replace(/-/g, '. ')} 목표</small>
        </div>
        <div className="ticket-body">
          <h1>2027 정보처리기사 필기</h1>
          <div className="ticket-meta">
            <span>
              4과목 <b>{EXAM_RULES.totalQuestions}</b>문항 · <b>{EXAM_RULES.minutes}</b>분
            </span>
            <span>
              오늘 <b>{today}</b> / {s.settings.dailyGoal}문항
            </span>
            <span>
              연속 학습 <b>{streak}</b>일
            </span>
          </div>
        </div>
        <div className="ticket-side">
          <a className="btn primary" href={href('/exam')}>
            CBT 모의고사 응시
          </a>
          <a className="btn ghost sm" href={href('/data')}>
            시험일·목표 바꾸기
          </a>
        </div>
      </section>

      <section className="panel" aria-labelledby="estimate-h">
        <div className="panel-head">
          <div>
            <h2 id="estimate-h">지금 실력으로 시험을 본다면</h2>
            <p className="muted small" style={{ marginTop: 4 }}>
              과목별로 마지막으로 푼 결과의 정답률입니다. 과목마다 40점 이상, 평균 60점 이상이면 합격입니다.
            </p>
          </div>
          <VerdictStamp status={verdict.status} animate />
        </div>
        <ScoreChart
          scores={summaries.map((x) => x.estimate)}
          captions={summaries.map((x) => `${x.attempted}/${x.total}문항 풀이`)}
        />
        {verdict.status !== 'unknown' && (
          <p className="small" style={{ marginTop: 14 }}>
            예상 평균 <b className="num">{verdict.average}점</b>
            {verdict.status === 'cutoff' && ' — 40점 미만 과목이 있어 평균과 관계없이 불합격입니다.'}
            {verdict.status === 'fail' && ' — 평균 60점까지 조금 더 필요합니다.'}
            {verdict.status === 'pass' && ' — 이 페이스를 유지하세요.'}
          </p>
        )}
      </section>

      <section className="grid g4" aria-label="바로 풀기">
        <a className="panel" href={href('/exam')} style={{ textDecoration: 'none', color: 'inherit' }}>
          <h3>실전 모의고사</h3>
          <p className="muted small">과목당 20문항씩 80문항, 120분</p>
        </a>
        <a className="panel" href={href('/practice', { filter: 'weak', count: 20, autostart: 1 })} style={{ textDecoration: 'none', color: 'inherit' }}>
          <h3>약점 단원 20문항</h3>
          <p className="muted small">정답률이 낮은 단원에서 골라 풉니다</p>
        </a>
        <a className="panel" href={href('/wrong')} style={{ textDecoration: 'none', color: 'inherit' }}>
          <h3>
            오답 다시 풀기 {wrong.length > 0 && <span className="hand" style={{ fontSize: '1.4rem' }}>{wrong.length}</span>}
          </h3>
          <p className="muted small">두 번 연속 맞히면 오답노트에서 빠집니다</p>
        </a>
        <a className="panel" href={href('/practice', { filter: 'unsolved', count: 20, autostart: 1 })} style={{ textDecoration: 'none', color: 'inherit' }}>
          <h3>안 푼 문제 20문항</h3>
          <p className="muted small">아직 {unsolved.toLocaleString()}문항이 남았습니다</p>
        </a>
      </section>

      <section className="grid g4" aria-label="과목별 진도">
        {SUBJECTS.map((sub, i) => {
          const sm = summaries[i];
          const secIds = sub.chapters.flatMap((c) => c.sections.map((x) => x.id));
          const done = secIds.filter((id) => s.studied.includes(id)).length;
          return (
            <a
              key={sub.id}
              className="panel subject-card"
              href={href('/study', { s: sub.id })}
              style={{ '--c': sub.color, textDecoration: 'none', color: 'inherit' } as CSSProperties}
            >
              <div className="spread">
                <h3>
                  {sub.id}과목 {sub.name}
                </h3>
              </div>
              <div className="bignum" style={{ marginTop: 10 }}>
                {sm.solves ? `${pct(sm.okSolves, sm.solves)}%` : '—'}
                <span className="muted small" style={{ fontWeight: 500, marginLeft: 6 }}>
                  누적 정답률
                </span>
              </div>
              <div className="meter" style={{ marginTop: 12 }} aria-label={`문제 진도 ${pct(sm.attempted, sm.total)}%`}>
                <i style={{ width: `${pct(sm.attempted, sm.total)}%` }} />
              </div>
              <dl className="kv" style={{ marginTop: 10 }}>
                <dt>푼 문항</dt>
                <dd>
                  {sm.attempted} / {sm.total}
                </dd>
                <dt>학습 완료</dt>
                <dd>
                  {done} / {secIds.length} 세부항목
                </dd>
              </dl>
            </a>
          );
        })}
      </section>

      <div className="grid g2">
        <section className="panel" aria-labelledby="act-h">
          <div className="panel-head">
            <h2 id="act-h">최근 2주 학습량</h2>
            <span className="muted small">빨간 점선: 하루 목표 {s.settings.dailyGoal}문항</span>
          </div>
          <ColumnChart data={days} goal={s.settings.dailyGoal} />
        </section>

        <section className="panel" aria-labelledby="weak-h">
          <div className="panel-head">
            <h2 id="weak-h">보완이 필요한 단원</h2>
            <a className="small" href={href('/stats')}>
              전체 통계 보기
            </a>
          </div>
          {weak.length === 0 ? (
            <div className="empty">
              <p>단원별로 3문항 이상 풀면 정답률이 낮은 단원을 보여 드립니다.</p>
              <a className="btn sm" href={href('/practice', { count: 20, autostart: 1 })}>
                랜덤 20문항 풀기
              </a>
            </div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>단원</th>
                  <th className="r">정답률</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {weak.map((w) => {
                  const sec = secNames.get(w.section);
                  return (
                    <tr key={w.section}>
                      <td>
                        {sec?.name ?? w.section}
                        <div className="muted small">{sec ? `${sec.subject}과목` : ''}</div>
                      </td>
                      <td className="r num">
                        {w.accuracy}%<div className="muted small">{w.attempted}문항</div>
                      </td>
                      <td className="r">
                        <a className="btn sm" href={href('/practice', { section: w.section, count: 10, autostart: 1 })}>
                          10문항
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </section>
      </div>

      <section className="panel" aria-labelledby="exam-h">
        <div className="panel-head">
          <h2 id="exam-h">최근 모의고사</h2>
          <a className="small" href={href('/exam')}>
            모의고사 전체 기록
          </a>
        </div>
        {recentExams.length === 0 ? (
          <div className="empty">
            <p>아직 응시한 모의고사가 없습니다. 실제 시험과 같은 80문항·120분으로 실력을 점검해 보세요.</p>
            <a className="btn primary" href={href('/exam')}>
              모의고사 시작
            </a>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>응시일</th>
                  <th>유형</th>
                  {SUBJECTS.map((x) => (
                    <th key={x.id} className="r">
                      {x.id}과목
                    </th>
                  ))}
                  <th className="r">평균</th>
                  <th>판정</th>
                </tr>
              </thead>
              <tbody>
                {recentExams.map((e) => (
                  <tr key={e.id}>
                    <td>
                      <a href={href('/exam', { review: e.id })}>{fmtDate(e.at)}</a>
                    </td>
                    <td>{e.title}</td>
                    {SUBJECTS.map((x) => {
                      const sc = e.scores[x.id];
                      const v = sc && sc.total ? Math.round((sc.correct / sc.total) * 100) : null;
                      return (
                        <td key={x.id} className="r num" style={{ color: v !== null && v < 40 ? 'var(--grade)' : undefined }}>
                          {v ?? '—'}
                        </td>
                      );
                    })}
                    <td className="r num">
                      <b>{e.average}</b>
                    </td>
                    <td>{e.passed ? <span className="hand" style={{ fontSize: '1.25rem' }}>합격</span> : <span className="muted">불합격</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
