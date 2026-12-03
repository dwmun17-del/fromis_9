import { useMemo, useState, type CSSProperties } from 'react';
import { useBank } from '../lib/bank';
import { todayKey, useStore } from '../lib/store';
import { href } from '../lib/router';
import { EXAM_RULES, SUBJECTS, allSections } from '../data/syllabus';
import { ColumnChart, ScoreChart } from '../components/Charts';
import { PenCircle } from '../components/QuestionView';
import { dday, fmtDate, lastNDays, passVerdict, pct, sectionSummaries, streakDays, subjectSummaries, wrongNoteIds } from '../lib/stats';
import { JOURNEY_STEPS, journey, nextStep } from '../lib/coach';
import { roundsOf, topicShares } from '../lib/rounds';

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

/** 학습 단계 진행 막대 — 이론 30 · 문제풀이 70 · 모의고사 100 */
function JourneyTrack({ progress }: { progress: number }) {
  const current = [...JOURNEY_STEPS].reverse().find((s) => progress >= s.at) ?? JOURNEY_STEPS[0];
  return (
    <div className="journey" role="img" aria-label={`학습 진행 ${progress}% — ${current.label} 단계`}>
      <div className="journey-track">
        <i style={{ width: `${Math.max(progress, 1)}%` }} />
        {JOURNEY_STEPS.map((s) => (
          <span key={s.label} className={`journey-node${progress >= s.at ? ' done' : ''}`} style={{ left: `${s.at}%` }} />
        ))}
      </div>
      <div className="journey-labels">
        {JOURNEY_STEPS.map((s) => (
          <span key={s.label} style={{ left: `${s.at}%` }} className={s === current ? 'cur' : ''}>
            {s.label}
          </span>
        ))}
      </div>
    </div>
  );
}

/** 학습 달력 — 공부한 날은 OMR 칸처럼 칠하고, 시험일은 빨간 펜으로 동그라미 */
function StudyCalendar({ daily, examDate, goal }: { daily: Record<string, number>; examDate: string; goal: number }) {
  const now = new Date();
  const examMonthOffset = (() => {
    const [y, m] = examDate.split('-').map(Number);
    return (y - now.getFullYear()) * 12 + (m - 1 - now.getMonth());
  })();
  const [offset, setOffset] = useState(0);
  const first = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const y = first.getFullYear(),
    m = first.getMonth();
  const days = new Date(y, m + 1, 0).getDate();
  const today = todayKey();
  const cells: ({ d: number; key: string } | null)[] = [
    ...Array.from({ length: first.getDay() }, () => null),
    ...Array.from({ length: days }, (_, i) => ({ d: i + 1, key: todayKey(new Date(y, m, i + 1)) })),
  ];
  const monthKeys = cells.filter(Boolean).map((c) => c!.key);
  const studiedDays = monthKeys.filter((k) => (daily[k] ?? 0) > 0).length;
  const monthTotal = monthKeys.reduce((a, k) => a + (daily[k] ?? 0), 0);
  const dd = dday(examDate);

  return (
    <section className="panel cal" aria-labelledby="cal-h">
      <div className="cal-head">
        <button className="btn ghost sm" onClick={() => setOffset(offset - 1)} aria-label="이전 달">
          ‹
        </button>
        <h2 id="cal-h" className="num">
          {y}년 {m + 1}월
        </h2>
        <button className="btn ghost sm" onClick={() => setOffset(offset + 1)} aria-label="다음 달">
          ›
        </button>
      </div>
      <div className="cal-grid" role="grid">
        {['일', '월', '화', '수', '목', '금', '토'].map((w, i) => (
          <span key={w} className={`cal-dow${i === 0 ? ' sun' : ''}`} role="columnheader">
            {w}
          </span>
        ))}
        {cells.map((c, i) => {
          if (!c) return <span key={`b${i}`} />;
          const n = daily[c.key] ?? 0;
          const cls = ['cal-day', n >= goal ? 'full' : n > 0 ? 'some' : '', c.key === today ? 'today' : '', c.key === examDate ? 'exam' : '']
            .filter(Boolean)
            .join(' ');
          const label = `${m + 1}월 ${c.d}일${n ? `, ${n}문항 풀이` : ''}${c.key === examDate ? ', 시험일' : ''}`;
          return (
            <span key={c.key} className={cls} role="gridcell" aria-label={label} title={label}>
              <b className="num">{c.d}</b>
              {c.key === examDate && <PenCircle className="cal-exam" />}
            </span>
          );
        })}
      </div>
      <div className="cal-foot small">
        <span>
          이번 달 <b className="num">{studiedDays}</b>일 · <b className="num">{monthTotal}</b>문항
        </span>
        {examMonthOffset !== offset && dd >= 0 ? (
          <button className="linklike" onClick={() => setOffset(examMonthOffset)}>
            시험일 보기
          </button>
        ) : (
          <a href={href('/data')}>시험일 바꾸기</a>
        )}
      </div>
      <div className="cal-legend small muted">
        <span>
          <i className="lg full" />
          목표 달성
        </span>
        <span>
          <i className="lg some" />
          조금 풂
        </span>
        <span>
          <i className="lg exam" />
          시험일
        </span>
      </div>
    </section>
  );
}

export default function Dashboard() {
  const bank = useBank();
  const s = useStore((x) => x);
  const summaries = useMemo(() => subjectSummaries(bank.questions, s), [bank, s]);
  const sections = useMemo(() => sectionSummaries(bank.questions, s), [bank, s]);
  const wrong = useMemo(() => wrongNoteIds(bank.questions, s), [bank, s]);
  const jr = useMemo(() => journey(bank.questions, s), [bank, s]);
  const advice = useMemo(() => nextStep(bank.questions, s, summaries, sections, wrong.length), [bank, s, summaries, sections, wrong]);
  const rounds = useMemo(() => roundsOf(bank.questions), [bank]);
  const shares = useMemo(() => topicShares(bank.questions), [bank]);
  const days = lastNDays(14, s.daily);
  const today = days[days.length - 1].count;
  const dd = dday(s.settings.examDate);
  const verdict = passVerdict(summaries.map((x) => x.estimate));
  const streak = streakDays(s.daily);
  const secNames = new Map(allSections().map((x) => [x.id, x]));
  const weak = [...sections.values()]
    .filter((x) => x.accuracy !== null)
    .sort((a, b) => (a.accuracy ?? 0) - (b.accuracy ?? 0))
    .slice(0, 5);
  const recentExams = [...s.exams].sort((a, b) => b.at - a.at).slice(0, 5);
  const fullExams = s.exams.filter((e) => e.kind === 'full');
  const bestFull = fullExams.reduce((a, e) => Math.max(a, e.average), 0);
  const triedRounds = new Set(s.exams.filter((e) => e.kind === 'round').map((e) => e.round)).size;
  const chapterCount = SUBJECTS.reduce((a, x) => a + x.chapters.length, 0);
  const bookPacks = bank.packs.filter((p) => p.source !== 'builtin');
  const allAppear = shares.reduce((a, x) => a + x.appearances, 0);
  const roundYears = rounds.length ? `${rounds[rounds.length - 1].year.slice(2)}~${rounds[0].year.slice(2)}년` : '';

  const path = [
    {
      title: '이론 정리',
      meta: `4과목 · ${chapterCount}장 · ${jr.sectionTotal}개 세부항목`,
      stat: `${jr.studied}/${jr.sectionTotal} 학습 완료`,
      ratio: pct(jr.studied, jr.sectionTotal),
      cta: '핵심 키워드 보기',
      to: href('/study'),
    },
    {
      title: '과목별 문제풀이',
      meta: `단원별 · 즉시 채점`,
      stat: `${jr.attempted.toLocaleString()}/${bank.questions.length.toLocaleString()}문항 풂`,
      ratio: pct(jr.attempted, bank.questions.length),
      cta: '이어서 풀기',
      to: href('/practice'),
    },
    {
      title: '기출 회차별',
      meta: rounds.length ? `${rounds.length}회분 · 교재 수록 기출` : '교재 팩을 불러오면 열립니다',
      stat: rounds.length ? `${triedRounds}/${rounds.length}회분 응시` : '—',
      ratio: pct(triedRounds, rounds.length),
      cta: '회차 고르기',
      to: href('/rounds'),
    },
    {
      title: '실전 모의고사',
      meta: `${EXAM_RULES.totalQuestions}문항 · ${EXAM_RULES.minutes}분 · OMR 답안지`,
      stat: fullExams.length ? `${fullExams.length}회 응시 · 최고 ${bestFull}점` : '아직 응시 전',
      ratio: Math.min(100, Math.round((fullExams.length / 3) * 100)),
      cta: s.draft ? '이어서 응시' : '응시하기',
      to: href('/exam'),
    },
    {
      title: '오답노트',
      meta: '두 번 연속 맞히면 졸업',
      stat: wrong.length ? `${wrong.length}문항 복습 대기` : '쌓인 오답 없음',
      ratio: null,
      cta: '복습하기',
      to: href('/wrong'),
    },
  ];

  return (
    <div className="stack">
      <div className="dash-top">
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
              <span>
                학습 진행 <b>{jr.progress}</b>%
              </span>
            </div>
            <JourneyTrack progress={jr.progress} />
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
        <StudyCalendar daily={s.daily} examDate={s.settings.examDate} goal={s.settings.dailyGoal} />
      </div>

      <div className="coach-row">
        <div className="coach" role="note">
          <span className="coach-tag hand">다음 할 일</span>
          <p>{advice.text}</p>
          <a className="btn sm" href={advice.to}>
            {advice.cta}
          </a>
        </div>
        <ul className="notices" aria-label="알림">
          <li>
            <span className="ntag">개정</span>
            <span>2027~2029 출제기준: 4과목 80문항 120분</span>
            <a href={href('/guide')}>바로가기</a>
          </li>
          <li>
            <span className="ntag">문제</span>
            <span title={bookPacks.map((p) => p.title).join(', ')}>
              {bookPacks.length
                ? `교재 문제 ${bookPacks.reduce((a, p) => a + p.count, 0)}문항 + 샘플 ${bank.questions.length - bookPacks.reduce((a, p) => a + p.count, 0)}문항`
                : `자체 샘플 ${bank.questions.length}문항만 있음 — 교재 팩을 불러오세요`}
            </span>
            <a href={href('/data')}>관리</a>
          </li>
        </ul>
      </div>

      <ol className="path" aria-label="학습 순서">
        {path.map((p, i) => (
          <li key={p.title} className="path-step">
            <span className="path-no num" aria-hidden="true">
              {i + 1}
            </span>
            <h3>{p.title}</h3>
            <p className="muted small">{p.meta}</p>
            <p className="path-stat small">{p.stat}</p>
            {p.ratio !== null && (
              <div className="meter" aria-hidden="true">
                <i style={{ width: `${p.ratio}%` }} />
              </div>
            )}
            <a className="btn sm" href={p.to}>
              {p.cta}
            </a>
          </li>
        ))}
      </ol>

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
        <ScoreChart scores={summaries.map((x) => x.estimate)} captions={summaries.map((x) => `${x.attempted}/${x.total}문항 풀이`)} />
        {verdict.status !== 'unknown' && (
          <p className="small" style={{ marginTop: 14 }}>
            예상 평균 <b className="num">{verdict.average}점</b>
            {verdict.status === 'cutoff' && ' — 40점 미만 과목이 있어 평균과 관계없이 불합격입니다.'}
            {verdict.status === 'fail' && ' — 평균 60점까지 조금 더 필요합니다.'}
            {verdict.status === 'pass' && ' — 이 페이스를 유지하세요.'}
          </p>
        )}
      </section>

      <section className="panel" aria-labelledby="share-h">
        <div className="panel-head">
          <div>
            <h2 id="share-h">{roundYears ? `${roundYears} 기출 ${rounds.length}회분 단원별 출제 비중` : '단원별 기출 출제 비중'}</h2>
            <p className="muted small" style={{ marginTop: 4 }}>
              {allAppear
                ? `교재에 실린 기출문제가 어느 회차에 나왔는지(${allAppear.toLocaleString()}회 출제)를 세부항목별로 세었습니다. 비율은 과목 안에서 계산하고, 단원이 정해지지 않은 특별문제는 뺐습니다.`
                : '출제 이력이 붙은 교재 문제 팩을 불러오면 세부항목별 출제 비중을 보여 드립니다.'}
            </p>
          </div>
          <a className="small" href={href('/study')}>
            단원별로 공부하기
          </a>
        </div>
        <div className="grid g4 shares">
          {shares.map((sh) => {
            const sub = SUBJECTS.find((x) => x.id === sh.subject)!;
            const top = sh.items.slice(0, 6);
            const restCount = sh.items.slice(6).reduce((a, x) => a + x.count, 0);
            return (
              <div key={sh.subject} className="share-col" style={{ '--c': sub.color } as CSSProperties}>
                <h3>
                  {sub.id}과목 {sub.short}
                  {sh.appearances > 0 && <span className="muted small num"> {sh.appearances}회 출제</span>}
                </h3>
                {sh.appearances === 0 ? (
                  <p className="muted small share-empty">교재 {sub.id <= 2 ? '1권' : '2권'} 문제 팩을 불러오면 표시됩니다.</p>
                ) : (
                  <ul>
                    {top.map((it) => (
                      <li key={it.id}>
                        <div className="spread">
                          <a href={href('/practice', { section: it.id, count: 10, autostart: 1 })} title="이 단원 10문항 풀기">
                            {it.name}
                          </a>
                          <span className="muted num">
                            {it.count} · {it.share.toFixed(1)}%
                          </span>
                        </div>
                        <div className="meter">
                          <i style={{ width: `${it.share}%` }} />
                        </div>
                      </li>
                    ))}
                    {restCount > 0 && (
                      <li className="muted small">
                        그 밖의 단원 {restCount}회 ({((restCount / sh.appearances) * 100).toFixed(1)}%)
                      </li>
                    )}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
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
              <h3>
                {sub.id}과목 {sub.name}
              </h3>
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
          <h2 id="exam-h">최근 응시 기록</h2>
          <a className="small" href={href('/exam')}>
            모의고사 전체 기록
          </a>
        </div>
        {recentExams.length === 0 ? (
          <div className="empty">
            <p>아직 응시한 시험이 없습니다. 실제 시험과 같은 80문항·120분으로 실력을 점검해 보세요.</p>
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
                  <th>시험</th>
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

      <section className="panel" aria-labelledby="guide-h">
        <h2 id="guide-h" style={{ marginBottom: 6 }}>
          합격 가이드
        </h2>
        <div className="guide-links">
          <a href={href('/guide')}>
            <b>시험 구성과 합격선</b>
            <span className="muted small">4과목 80문항 · 과목당 40점, 평균 60점</span>
          </a>
          <a href={href('/guide')}>
            <b>2027 개정에서 바뀐 점</b>
            <span className="muted small">5과목에서 4과목으로, 옛 과목이 어디로 갔는지</span>
          </a>
          <a href={href('/study')}>
            <b>과목별 핵심 키워드</b>
            <span className="muted small">출제기준 세부항목별로 꼭 외울 것</span>
          </a>
          <a href={href('/data')}>
            <b>학습 기록 백업</b>
            <span className="muted small">기록은 이 브라우저에만 있으니 가끔 파일로 받아 두세요</span>
          </a>
        </div>
      </section>
    </div>
  );
}
