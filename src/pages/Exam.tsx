import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useBank } from '../lib/bank';
import { recordAnswer, setState, updateSettings, useStore, type ExamDraft, type ExamRecord } from '../lib/store';
import { href, navigate, useRoute } from '../lib/router';
import { EXAM_RULES, SUBJECTS, subjectById, type SubjectId } from '../data/syllabus';
import type { Question } from '../data/types';
import QuestionView, { CIRCLED, SubjectChip } from '../components/QuestionView';
import { VerdictStamp } from './Dashboard';
import { fmtDate, fmtTime, scoreOf, shuffle } from '../lib/stats';

type Origin = 'all' | 'book' | 'sample';

function buildExam(all: Question[], subjects: SubjectId[], origin: Origin) {
  const ids: string[] = [];
  const short: { subject: SubjectId; have: number }[] = [];
  for (const sid of subjects) {
    const pool = all.filter((q) => q.subject === sid && (origin === 'all' || q.origin === origin));
    const chosen = shuffle(pool).slice(0, EXAM_RULES.perSubject);
    if (chosen.length < EXAM_RULES.perSubject) short.push({ subject: sid, have: chosen.length });
    // 같은 과목 안에서는 단원 순서대로 배치 (실제 시험지처럼)
    chosen.sort((a, b) => (a.section ?? 'z').localeCompare(b.section ?? 'z'));
    ids.push(...chosen.map((q) => q.id));
  }
  return { ids, short };
}

/** 시험지를 만들어 응시 화면으로 이동 */
export function startExam(o: { ids: string[]; kind: ExamDraft['kind']; title: string; minutes: number; round?: string }) {
  const d: ExamDraft = {
    id: `exam-${Date.now()}`,
    kind: o.kind,
    round: o.round,
    title: o.title,
    startedAt: Date.now(),
    limitSec: o.minutes * 60,
    elapsedSec: 0,
    qids: o.ids,
    picks: o.ids.map(() => null),
    current: 0,
  };
  setState((st) => ({ ...st, draft: d }));
  navigate('/exam', { run: 1 });
}

export default function Exam() {
  const route = useRoute();
  const bank = useBank();
  const draft = useStore((s) => s.draft);
  const reviewId = route.params.get('review');
  const running = route.params.get('run') === '1' && draft;

  if (!bank.ready && (reviewId || running)) return <p className="muted">문제은행을 불러오는 중…</p>;

  if (reviewId) return <Review id={reviewId} />;
  if (running) return <Runner draft={draft} />;
  return <Lobby />;
}

function Lobby() {
  const bank = useBank();
  const s = useStore((x) => x);
  const [origin, setOrigin] = useState<Origin>('all');
  const [kind, setKind] = useState<'full' | SubjectId>('full');
  const hasBook = bank.questions.some((q) => q.origin === 'book');
  const subjects: SubjectId[] = kind === 'full' ? [1, 2, 3, 4] : [kind];
  const preview = useMemo(() => {
    return subjects.map((sid) => ({
      sid,
      have: bank.questions.filter((q) => q.subject === sid && (origin === 'all' || q.origin === origin)).length,
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bank, origin, kind]);
  const total = preview.reduce((a, b) => a + Math.min(b.have, EXAM_RULES.perSubject), 0);
  const minutes = kind === 'full' ? EXAM_RULES.minutes : 30;

  const start = () => {
    const { ids } = buildExam(bank.questions, subjects, origin);
    startExam({
      ids,
      kind: kind === 'full' ? 'full' : 'subject',
      title: kind === 'full' ? '실전 모의고사' : `${kind}과목 ${subjectById(kind).short} 미니`,
      minutes,
    });
  };

  const history = [...s.exams].sort((a, b) => b.at - a.at);

  return (
    <div className="stack">
      <div className="page-head">
        <div>
          <h1>CBT 모의고사</h1>
          <p>실제 CBT 시험 화면처럼 문제를 풀고, 오른쪽 답안 표기란에 마킹한 뒤 제출합니다.</p>
        </div>
      </div>

      {s.draft && (
        <section className="notice spread">
          <span>
            응시 중인 시험이 있습니다: <b>{s.draft.title}</b> ({s.draft.picks.filter((x) => x !== null).length}/{s.draft.qids.length} 마킹, 남은 시간{' '}
            {fmtTime(Math.max(0, s.draft.limitSec - s.draft.elapsedSec))})
          </span>
          <span className="row">
            <button className="btn primary sm" onClick={() => navigate('/exam', { run: 1 })}>
              이어서 응시
            </button>
            <button className="btn ghost sm danger" onClick={() => confirm('응시 중인 시험을 버릴까요? 기록되지 않습니다.') && setState((st) => ({ ...st, draft: undefined }))}>
              버리기
            </button>
          </span>
        </section>
      )}

      <div className="grid g2">
        <section className="panel stack">
          <h2>시험 구성</h2>
          <div className="field">
            <span>유형</span>
            <div className="seg" role="group" aria-label="시험 유형">
              <button aria-pressed={kind === 'full'} onClick={() => setKind('full')}>
                실전 80문항
              </button>
              {SUBJECTS.map((x) => (
                <button key={x.id} aria-pressed={kind === x.id} onClick={() => setKind(x.id)}>
                  {x.id}과목 20문항
                </button>
              ))}
            </div>
          </div>
          {hasBook && (
            <div className="field">
              <span>출제 범위</span>
              <div className="seg" role="group" aria-label="출제 범위">
                <button aria-pressed={origin === 'all'} onClick={() => setOrigin('all')}>
                  전체 문제은행
                </button>
                <button aria-pressed={origin === 'book'} onClick={() => setOrigin('book')}>
                  교재 기출만
                </button>
                <button aria-pressed={origin === 'sample'} onClick={() => setOrigin('sample')}>
                  샘플만
                </button>
              </div>
            </div>
          )}
          <label className="field">
            <span>수험자 이름 (화면 표시용)</span>
            <input className="input" defaultValue={s.settings.name} onBlur={(e) => updateSettings({ name: e.target.value || '수험자' })} />
          </label>
          <table className="table">
            <tbody>
              {preview.map((p) => (
                <tr key={p.sid}>
                  <td>
                    <SubjectChip subject={p.sid} />
                  </td>
                  <td className="r num">
                    {Math.min(p.have, EXAM_RULES.perSubject)}문항
                    {p.have < EXAM_RULES.perSubject && <div className="small" style={{ color: 'var(--grade)' }}>문제은행에 {p.have}문항뿐입니다</div>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="spread">
            <span className="muted">
              총 <b className="num">{total}</b>문항 · 제한 시간 <b className="num">{minutes}</b>분
            </span>
            <button className="btn primary lg" onClick={start} disabled={total === 0}>
              {s.draft ? '새 시험 시작' : '시험 시작'}
            </button>
          </div>
        </section>

        <section className="panel stack">
          <h2>응시 안내 (2027 출제기준)</h2>
          <dl className="kv">
            <dt>문항</dt>
            <dd>4과목 × 20문항 = 80문항, 4지 택일</dd>
            <dt>시간</dt>
            <dd>2시간 (과목 미니 30분)</dd>
            <dt>합격</dt>
            <dd>과목당 40점 이상 + 평균 60점 이상</dd>
            <dt>환산</dt>
            <dd>과목당 8문항 이상, 전체 48문항 이상</dd>
          </dl>
          <ul className="small muted" style={{ margin: 0, paddingLeft: 18 }}>
            <li>숫자키 1~4로 마킹하고, ← → 키로 문제를 이동할 수 있습니다.</li>
            <li>시간이 끝나면 자동으로 제출됩니다. 창을 닫아도 진행 상황이 저장됩니다.</li>
            <li>제출하면 마킹한 문제가 학습 기록과 오답노트에 반영됩니다.</li>
          </ul>
        </section>
      </div>

      <section className="panel">
        <div className="panel-head">
          <h2>응시 기록</h2>
          <span className="muted small">{history.length}회</span>
        </div>
        {history.length === 0 ? (
          <p className="muted">아직 응시 기록이 없습니다.</p>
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
                  <th className="r">소요</th>
                  <th>판정</th>
                </tr>
              </thead>
              <tbody>
                {history.map((e) => (
                  <tr key={e.id}>
                    <td>
                      <a href={href('/exam', { review: e.id })}>{fmtDate(e.at)}</a>
                    </td>
                    <td>{e.title}</td>
                    {SUBJECTS.map((x) => {
                      const sc = e.scores[x.id];
                      const v = sc ? scoreOf(sc) : null;
                      return (
                        <td key={x.id} className="r num" style={{ color: v !== null && v < 40 ? 'var(--grade)' : undefined }}>
                          {v ?? '—'}
                        </td>
                      );
                    })}
                    <td className="r num">
                      <b>{e.average}</b>
                    </td>
                    <td className="r num">{fmtTime(e.usedSec)}</td>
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

function finalize(draft: ExamDraft, byId: Map<string, Question>, usedSec: number): ExamRecord {
  const scores: ExamRecord['scores'] = {};
  draft.qids.forEach((id, i) => {
    const q = byId.get(id);
    if (!q) return;
    const sc = (scores[q.subject] ??= { correct: 0, total: 0 });
    sc.total++;
    const pick = draft.picks[i];
    if (pick === q.answer) sc.correct++;
    if (pick !== null) recordAnswer(q.id, pick === q.answer);
  });
  const vals = Object.values(scores).map((sc) => scoreOf(sc));
  const average = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
  const passed = vals.length > 0 && vals.every((v) => v >= EXAM_RULES.subjectCutoff) && average >= EXAM_RULES.averageCutoff;
  return {
    id: draft.id,
    at: Date.now(),
    kind: draft.kind,
    round: draft.round,
    title: draft.title,
    usedSec: Math.min(usedSec, draft.limitSec),
    limitSec: draft.limitSec,
    qids: draft.qids,
    picks: draft.picks,
    scores,
    average,
    passed,
  };
}

function Runner({ draft }: { draft: ExamDraft }) {
  const bank = useBank();
  const settings = useStore((s) => s.settings);
  const [cur, setCur] = useState(draft.current);
  const [picks, setPicks] = useState(draft.picks);
  const [elapsed, setElapsed] = useState(draft.elapsedSec);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [omrOpen, setOmrOpen] = useState(false);
  const startRef = useRef({ wall: Date.now(), base: draft.elapsedSec });
  const qs = useMemo(() => draft.qids.map((id) => bank.byId.get(id)).filter(Boolean) as Question[], [draft.qids, bank]);
  const remaining = Math.max(0, draft.limitSec - elapsed);
  const unanswered = picks.filter((p) => p === null).length;
  const submitted = useRef(false);
  const omrListRef = useRef<HTMLDivElement>(null);

  // 현재 문항의 답안 표기란 줄이 보이도록 패널만 스크롤
  useEffect(() => {
    const list = omrListRef.current;
    const row = list?.querySelector<HTMLElement>('.omr-row.cur');
    if (!list || !row) return;
    const lr = list.getBoundingClientRect();
    const rr = row.getBoundingClientRect();
    if (rr.top < lr.top || rr.bottom > lr.bottom) {
      list.scrollTop += rr.top - lr.top - (lr.height - rr.height) / 2;
    }
  }, [cur]);

  const save = useCallback(
    (patch: Partial<ExamDraft>) => setState((s) => (s.draft && s.draft.id === draft.id ? { ...s, draft: { ...s.draft, ...patch } } : s)),
    [draft.id],
  );

  // draft prop 은 자동 저장 때마다 새 객체가 되므로, 처음 받은 값을 고정해 쓴다
  const draftRef = useRef(draft);
  const lastSaved = useRef(draft.elapsedSec);

  const submit = useCallback(() => {
    if (submitted.current) return;
    submitted.current = true;
    const rec = finalize({ ...draftRef.current, picks }, bank.byId, elapsed);
    setState((s) => ({ ...s, draft: undefined, exams: [...s.exams, rec] }));
    navigate('/exam', { review: rec.id });
  }, [picks, bank, elapsed]);

  // 타이머
  useEffect(() => {
    const t = setInterval(() => {
      const e = startRef.current.base + Math.floor((Date.now() - startRef.current.wall) / 1000);
      setElapsed(e);
    }, 500);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (elapsed - lastSaved.current >= 5) {
      lastSaved.current = elapsed;
      save({ elapsedSec: elapsed });
    }
    if (remaining <= 0) submit();
  }, [elapsed, remaining, save, submit]);

  const mark = useCallback(
    (qi: number, n: number) => {
      const next = [...picks];
      next[qi] = picks[qi] === n ? null : n; // 같은 번호를 다시 누르면 마킹 취소
      setPicks(next);
      save({ picks: next, current: qi, elapsedSec: elapsed });
    },
    [picks, save, elapsed],
  );
  const go = useCallback(
    (i: number) => {
      const n = Math.max(0, Math.min(qs.length - 1, i));
      setCur(n);
      save({ current: n });
    },
    [qs.length, save],
  );

  // 키보드: 1~4 마킹, ←/→ 이동
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (confirmOpen || (e.target as HTMLElement)?.tagName === 'INPUT' || (e.target as HTMLElement)?.tagName === 'TEXTAREA') return;
      if (['1', '2', '3', '4'].includes(e.key)) mark(cur, Number(e.key));
      else if (e.key === 'ArrowRight') go(cur + 1);
      else if (e.key === 'ArrowLeft') go(cur - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cur, mark, go, confirmOpen]);

  if (qs.length === 0)
    return (
      <div className="empty">
        <p>시험 문제를 불러오지 못했습니다. 문제 팩이 삭제되었을 수 있습니다.</p>
        <button className="btn" onClick={() => setState((s) => ({ ...s, draft: undefined }))}>
          시험 버리기
        </button>
      </div>
    );

  const q = qs[cur];
  const subj = subjectById(q.subject);
  const groups = SUBJECTS.map((s) => ({ s, idx: qs.map((x, i) => (x.subject === s.id ? i : -1)).filter((i) => i >= 0) })).filter((g) => g.idx.length);
  const nextUnanswered = () => {
    for (let k = 1; k <= qs.length; k++) {
      const i = (cur + k) % qs.length;
      if (picks[i] === null) return go(i);
    }
  };

  return (
    <div className="cbt" role="application" aria-label="CBT 시험">
      <div className="cbt-top">
        <div className="who">
          <span>
            수험자 <b>{settings.name}</b>
          </span>
          <span>
            시험 <b>{draft.title}</b>
          </span>
          <span>
            전체 <b className="num">{qs.length}</b> · 안 푼 문제 <b className="num" style={{ color: unanswered ? 'var(--grade)' : undefined }}>{unanswered}</b>
          </span>
        </div>
        <div className={`timer${remaining < 600 ? ' low' : ''}`} role="timer" aria-live="off">
          <small>남은 시간</small>
          {fmtTime(remaining)}
        </div>
        <div className="cbt-tools">
          <div className="seg" role="group" aria-label="글자 크기">
            {[1, 1.25, 1.5].map((f) => (
              <button key={f} aria-pressed={settings.fontScale === f} onClick={() => updateSettings({ fontScale: f })}>
                {f === 1 ? '가' : f === 1.25 ? '가+' : '가++'}
              </button>
            ))}
          </div>
          <button className="btn sm only-mobile" onClick={() => setOmrOpen(true)}>
            답안지 ({qs.length - unanswered}/{qs.length})
          </button>
        </div>
      </div>

      <div className="cbt-body">
        <div className="cbt-q">
          <div className="cbt-subject">
            <span style={{ color: subj.color, fontWeight: 700 }}>
              {subj.id}과목 {subj.name}
            </span>
            <span className="num">
              {cur + 1} / {qs.length}
            </span>
          </div>
          <QuestionView q={q} no={cur + 1} picked={picks[cur]} onPick={(n) => mark(cur, n)} fontScale={settings.fontScale} showMeta={false} />
        </div>

        <aside className={`omr${omrOpen ? ' open' : ''}`} aria-label="답안 표기란">
          <div className="omr-head">
            <b>답안 표기란</b>
            <span className="small muted num">
              {qs.length - unanswered}/{qs.length}
            </span>
            <button className="btn ghost sm only-mobile" onClick={() => setOmrOpen(false)}>
              닫기
            </button>
          </div>
          <div className="omr-list" ref={omrListRef}>
            {groups.map((g) => (
              <div key={g.s.id}>
                <div className="omr-sec">
                  {g.s.id}과목 {g.s.name}
                </div>
                {g.idx.map((i) => (
                  <div key={i} className={`omr-row${i === cur ? ' cur' : ''}`}>
                    <button className="n" onClick={() => { go(i); setOmrOpen(false); }} aria-label={`${i + 1}번 문제로 이동`}>
                      {i + 1}
                    </button>
                    {[1, 2, 3, 4].map((n) => (
                      <button
                        key={n}
                        className={`bubble${picks[i] === n ? ' on' : ''}`}
                        onClick={() => { mark(i, n); go(i); }}
                        aria-label={`${i + 1}번 ${n}번 마킹`}
                        aria-pressed={picks[i] === n}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div className="omr-foot">
            <button className="btn primary" onClick={() => setConfirmOpen(true)}>
              답안 제출
            </button>
          </div>
        </aside>
      </div>

      <div className="cbt-bottom">
        <div className="row">
          <button className="btn" onClick={() => go(cur - 1)} disabled={cur === 0}>
            ◀ 이전
          </button>
          <button className="btn" onClick={() => go(cur + 1)} disabled={cur === qs.length - 1}>
            다음 ▶
          </button>
        </div>
        <div className="row">
          <button className="btn" onClick={nextUnanswered} disabled={unanswered === 0}>
            안 푼 문제로 ({unanswered})
          </button>
          <button className="btn ghost" onClick={() => { save({ elapsedSec: elapsed, picks, current: cur }); navigate('/exam'); }}>
            잠시 나가기
          </button>
          <button className="btn primary" onClick={() => setConfirmOpen(true)}>
            답안 제출
          </button>
        </div>
      </div>

      {confirmOpen && (
        <div className="modal-back" role="dialog" aria-modal="true" aria-labelledby="submit-h">
          <div className="modal">
            <h2 id="submit-h">답안을 제출할까요?</h2>
            <p>
              {unanswered > 0 ? (
                <>
                  안 푼 문제가 <b style={{ color: 'var(--grade)' }}>{unanswered}문항</b> 있습니다. 제출하면 오답으로 처리됩니다.
                </>
              ) : (
                '모든 문제에 답을 표기했습니다.'
              )}
            </p>
            <div className="row" style={{ justifyContent: 'flex-end' }}>
              <button className="btn" onClick={() => setConfirmOpen(false)} autoFocus>
                계속 풀기
              </button>
              <button className="btn primary" onClick={submit}>
                제출하고 채점
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Review({ id }: { id: string }) {
  const bank = useBank();
  const exam = useStore((s) => s.exams.find((e) => e.id === id));
  const fontScale = useStore((s) => s.settings.fontScale);
  const [filter, setFilter] = useState<'all' | 'wrong' | 'blank'>('wrong');

  if (!exam)
    return (
      <div className="empty">
        <p>시험 기록을 찾을 수 없습니다.</p>
        <a className="btn" href={href('/exam')}>
          모의고사로
        </a>
      </div>
    );

  const rows = exam.qids.map((qid, i) => ({ q: bank.byId.get(qid), pick: exam.picks[i], i }));
  const wrongIds = rows.filter((r) => r.q && r.pick !== r.q.answer).map((r) => r.q!.id);
  const status = exam.passed ? 'pass' : Object.values(exam.scores).some((sc) => scoreOf(sc) < EXAM_RULES.subjectCutoff) ? 'cutoff' : 'fail';
  const totalCorrect = Object.values(exam.scores).reduce((a, sc) => a + (sc?.correct ?? 0), 0);
  const shown = rows.filter((r) => r.q && (filter === 'all' || (filter === 'wrong' ? r.pick !== r.q.answer : r.pick === null)));

  return (
    <div className="stack">
      <div className="page-head">
        <div>
          <h1>{exam.title} 결과</h1>
          <p>
            {fmtDate(exam.at)} 응시 · 소요 시간 {fmtTime(exam.usedSec)} / {fmtTime(exam.limitSec)}
          </p>
        </div>
        <a className="btn ghost" href={href('/exam')}>
          모의고사 목록
        </a>
      </div>

      <section className="panel">
        <div className="grid g2" style={{ alignItems: 'center' }}>
          <div style={{ textAlign: 'center' }}>
            <div className="hand" style={{ fontSize: '5rem', lineHeight: 1 }}>
              {exam.average}점
            </div>
            <p className="muted" style={{ marginTop: 6 }}>
              {exam.qids.length}문항 중 {totalCorrect}문항 정답 · 점수는 과목별 100점 환산의 평균
            </p>
            <div style={{ marginTop: 14 }}>
              <VerdictStamp status={status} animate />
            </div>
          </div>
          <table className="table">
            <thead>
              <tr>
                <th>과목</th>
                <th className="r">정답</th>
                <th className="r">점수</th>
                <th>판정</th>
              </tr>
            </thead>
            <tbody>
              {SUBJECTS.filter((x) => exam.scores[x.id]).map((x) => {
                const sc = exam.scores[x.id]!;
                const v = scoreOf(sc);
                return (
                  <tr key={x.id}>
                    <td>
                      <SubjectChip subject={x.id} />
                    </td>
                    <td className="r num">
                      {sc.correct}/{sc.total}
                    </td>
                    <td className="r num">
                      <b>{v}</b>
                    </td>
                    <td>{v < EXAM_RULES.subjectCutoff ? <b style={{ color: 'var(--grade)' }}>✕ 과락</b> : <span className="muted">통과</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="row" style={{ justifyContent: 'center', marginTop: 18 }}>
          {wrongIds.length > 0 && (
            <a className="btn primary" href={href('/practice', { ids: wrongIds.join(','), t: Date.now() })}>
              틀린 {wrongIds.length}문항 다시 풀기
            </a>
          )}
          <a className="btn" href={href('/exam')}>
            새 모의고사
          </a>
        </div>
      </section>

      <section className="stack">
        <div className="spread">
          <h2>문항별 채점</h2>
          <div className="seg" role="group" aria-label="보기 필터">
            <button aria-pressed={filter === 'wrong'} onClick={() => setFilter('wrong')}>
              틀린 문제
            </button>
            <button aria-pressed={filter === 'blank'} onClick={() => setFilter('blank')}>
              미응답
            </button>
            <button aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>
              전체
            </button>
          </div>
        </div>
        <div className="panel" style={{ padding: 14 }}>
          <div className="row" style={{ gap: 6 }}>
            {rows.map((r) => {
              const ok = r.q && r.pick === r.q.answer;
              return (
                <a
                  key={r.i}
                  href={`#q-${r.i}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setFilter('all');
                    setTimeout(() => document.getElementById(`q-${r.i}`)?.scrollIntoView({ behavior: 'smooth' }), 30);
                  }}
                  className="chip num"
                  style={{ '--c': ok ? 'var(--ok)' : 'var(--grade)', color: ok ? 'var(--ok)' : 'var(--grade)', textDecoration: 'none' } as CSSProperties}
                  title={r.pick === null ? '미응답' : ok ? '정답' : `오답 (고른 답 ${CIRCLED[(r.pick ?? 1) - 1]})`}
                >
                  {r.i + 1} {ok ? '○' : '✕'}
                </a>
              );
            })}
          </div>
        </div>
        {shown.length === 0 && <p className="muted">해당하는 문제가 없습니다.</p>}
        {shown.map((r) => (
          <div id={`q-${r.i}`} key={r.i}>
            <QuestionView q={r.q!} no={r.i + 1} picked={r.pick} reveal fontScale={fontScale} />
          </div>
        ))}
      </section>
    </div>
  );
}
