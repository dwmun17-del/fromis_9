import { useEffect, useMemo, useState } from 'react';
import { useBank } from '../lib/bank';
import { getState, recordAnswer, useStore, isInWrongNote, setMemo } from '../lib/store';
import { href, navigate, useRoute } from '../lib/router';
import { SUBJECTS, subjectById } from '../data/syllabus';
import type { Question } from '../data/types';
import QuestionView from '../components/QuestionView';
import { pct, sectionSummaries, shuffle } from '../lib/stats';

type Filter = 'all' | 'unsolved' | 'wrong' | 'bookmark' | 'weak';

interface Config {
  subject: number; // 0 = 전체
  section: string; // '' = 전체
  origin: 'all' | 'book' | 'sample' | 'custom';
  filter: Filter;
  count: number; // 0 = 전부
  order: 'random' | 'seq';
}

function pickQuestions(all: Question[], cfg: Config): Question[] {
  const s = getState();
  let qs = all.filter(
    (q) =>
      (!cfg.subject || q.subject === cfg.subject) &&
      (!cfg.section || q.section === cfg.section || q.chapter === cfg.section) &&
      (cfg.origin === 'all' || q.origin === cfg.origin),
  );
  if (cfg.filter === 'unsolved') qs = qs.filter((q) => !s.qstats[q.id]);
  if (cfg.filter === 'wrong') qs = qs.filter((q) => isInWrongNote(s, q.id));
  if (cfg.filter === 'bookmark') qs = qs.filter((q) => s.bookmarks.includes(q.id));
  if (cfg.filter === 'weak') {
    const secs = sectionSummaries(qs, s);
    const ranked = [...secs.values()].sort((a, b) => (a.accuracy ?? 101) - (b.accuracy ?? 101));
    const order = new Map(ranked.map((r, i) => [r.section, i]));
    // 정답률 낮은 단원 → 안 푼 단원 순, 단원 안에서는 마지막에 틀린 문제 우선
    qs = shuffle(qs).sort((a, b) => {
      const ra = order.get(a.section ?? '') ?? 999;
      const rb = order.get(b.section ?? '') ?? 999;
      if (ra !== rb) return ra - rb;
      const la = s.qstats[a.id]?.last === false ? 0 : 1;
      const lb = s.qstats[b.id]?.last === false ? 0 : 1;
      return la - lb;
    });
    return cfg.count ? qs.slice(0, cfg.count) : qs;
  }
  if (cfg.order === 'random') qs = shuffle(qs);
  return cfg.count ? qs.slice(0, cfg.count) : qs;
}

export default function Practice() {
  const route = useRoute();
  const bank = useBank();
  const p = route.params;
  const initial: Config = {
    subject: Number(p.get('subject') ?? 0),
    section: p.get('section') ?? '',
    origin: (p.get('origin') as Config['origin']) ?? 'all',
    filter: (p.get('filter') as Filter) ?? 'all',
    count: p.has('count') ? Number(p.get('count')) : 20,
    order: (p.get('order') as Config['order']) ?? 'random',
  };
  if (initial.section && !initial.subject) initial.subject = Number(initial.section.split('-')[0]);
  const [cfg, setCfg] = useState<Config>(initial);
  const [session, setSessionState] = useState<Question[] | null>(null);
  // 새 세션마다 풀이 화면을 새로 그린다 (결과 화면에서 '다시 풀기'로 바로 넘어갈 때 이전 답이 남지 않도록)
  const [sessionNo, setSessionNo] = useState(0);
  const setSession = (qs: Question[] | null) => {
    setSessionState(qs);
    if (qs) setSessionNo((n) => n + 1);
  };
  const ids = p.get('ids');

  // 라우트 파라미터로 바로 시작 (대시보드·오답노트에서 진입)
  useEffect(() => {
    if (!bank.ready) return; // 문제 팩을 다 불러온 뒤에 출제
    if (ids) {
      const list = ids.split(',').map((id) => bank.byId.get(id)).filter(Boolean) as Question[];
      setSession(shuffle(list));
      return;
    }
    if (p.get('autostart')) {
      setCfg(initial);
      setSession(pickQuestions(bank.questions, initial));
    } else setSession(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route, bank.ready]);

  if (!bank.ready) return <p className="muted">문제은행을 불러오는 중…</p>;
  if (session) return <Session key={sessionNo} questions={session} onExit={() => navigate('/practice')} />;
  return <Setup cfg={cfg} setCfg={setCfg} onStart={() => setSession(pickQuestions(bank.questions, cfg))} />;
}

function Setup({ cfg, setCfg, onStart }: { cfg: Config; setCfg: (c: Config) => void; onStart: () => void }) {
  const bank = useBank();
  const s = useStore((x) => x);
  const available = useMemo(() => pickQuestions(bank.questions, { ...cfg, count: 0, order: 'seq' }).length, [bank, cfg, s]);
  const subject = cfg.subject ? subjectById(cfg.subject) : null;
  const origins = useMemo(() => new Set(bank.questions.map((q) => q.origin)), [bank]);
  const set = (patch: Partial<Config>) => setCfg({ ...cfg, ...patch });

  return (
    <div className="stack">
      <div className="page-head">
        <div>
          <h1>문제 풀기</h1>
          <p>한 문제씩 풀고 바로 채점과 해설을 확인합니다. 범위와 문항 수를 고르세요.</p>
        </div>
      </div>
      <section className="panel stack">
        <div className="field">
          <span>과목</span>
          <div className="seg" role="group" aria-label="과목">
            <button aria-pressed={cfg.subject === 0} onClick={() => set({ subject: 0, section: '' })}>
              전체
            </button>
            {SUBJECTS.map((x) => (
              <button key={x.id} aria-pressed={cfg.subject === x.id} onClick={() => set({ subject: x.id, section: '' })}>
                {x.id}과목 {x.short}
              </button>
            ))}
          </div>
        </div>
        {subject && (
          <label className="field">
            <span>단원</span>
            <select className="input" value={cfg.section} onChange={(e) => set({ section: e.target.value })}>
              <option value="">{subject.name} 전체</option>
              {subject.chapters.map((c) => (
                <optgroup key={c.id} label={c.name}>
                  <option value={c.id}>{c.name} 전체</option>
                  {c.sections.map((sec) => (
                    <option key={sec.id} value={sec.id}>
                      {sec.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
        )}
        <div className="field">
          <span>문제 범위</span>
          <div className="seg" role="group" aria-label="문제 범위">
            {(
              [
                ['all', '전체'],
                ['unsolved', '안 푼 문제'],
                ['wrong', '오답노트'],
                ['bookmark', '북마크'],
                ['weak', '약점 단원 우선'],
              ] as [Filter, string][]
            ).map(([k, label]) => (
              <button key={k} aria-pressed={cfg.filter === k} onClick={() => set({ filter: k })}>
                {label}
              </button>
            ))}
          </div>
        </div>
        {origins.size > 1 && (
          <div className="field">
            <span>출처</span>
            <div className="seg" role="group" aria-label="출처">
              <button aria-pressed={cfg.origin === 'all'} onClick={() => set({ origin: 'all' })}>
                전체
              </button>
              {origins.has('book') && (
                <button aria-pressed={cfg.origin === 'book'} onClick={() => set({ origin: 'book' })}>
                  교재 기출
                </button>
              )}
              <button aria-pressed={cfg.origin === 'sample'} onClick={() => set({ origin: 'sample' })}>
                샘플
              </button>
              {origins.has('custom') && (
                <button aria-pressed={cfg.origin === 'custom'} onClick={() => set({ origin: 'custom' })}>
                  직접 추가
                </button>
              )}
            </div>
          </div>
        )}
        <div className="grid g2">
          <div className="field">
            <span>문항 수</span>
            <div className="seg" role="group" aria-label="문항 수">
              {[10, 20, 40, 0].map((n) => (
                <button key={n} aria-pressed={cfg.count === n} onClick={() => set({ count: n })}>
                  {n ? `${n}문항` : '전부'}
                </button>
              ))}
            </div>
          </div>
          <div className="field">
            <span>순서</span>
            <div className="seg" role="group" aria-label="순서">
              <button aria-pressed={cfg.order === 'random'} onClick={() => set({ order: 'random' })} disabled={cfg.filter === 'weak'}>
                무작위
              </button>
              <button aria-pressed={cfg.order === 'seq'} onClick={() => set({ order: 'seq' })} disabled={cfg.filter === 'weak'}>
                교재 순서
              </button>
            </div>
          </div>
        </div>
        <div className="spread" style={{ borderTop: '1px solid var(--line-2)', paddingTop: 16 }}>
          <span className="muted">
            조건에 맞는 문제 <b className="num" style={{ color: 'var(--ink)' }}>{available}</b>문항
            {cfg.count > 0 && available > 0 && ` 중 ${Math.min(cfg.count, available)}문항 출제`}
          </span>
          <button className="btn primary lg" disabled={available === 0} onClick={onStart}>
            풀기 시작
          </button>
        </div>
      </section>
      {bank.packs.length === 1 && (
        <p className="notice">
          지금은 자체 제작 샘플 문제만 있습니다. 교재에서 추출한 문제 팩(JSON)을{' '}
          <a href={href('/data')}>문제은행·데이터</a> 메뉴에서 불러오면 교재 기출문제로 풀 수 있습니다.
        </p>
      )}
    </div>
  );
}

function Session({ questions, onExit }: { questions: Question[]; onExit: () => void }) {
  const [idx, setIdx] = useState(0);
  const [picks, setPicks] = useState<(number | null)[]>(() => questions.map(() => null));
  const [revealed, setRevealed] = useState<boolean[]>(() => questions.map(() => false));
  const memos = useStore((s) => s.memos);
  const fontScale = useStore((s) => s.settings.fontScale);
  const done = revealed.every(Boolean);
  const [showSummary, setShowSummary] = useState(false);

  if (questions.length === 0)
    return (
      <div className="empty">
        <p>조건에 맞는 문제가 없습니다. 범위를 넓혀 다시 시도하세요.</p>
        <button className="btn" onClick={onExit}>
          설정으로 돌아가기
        </button>
      </div>
    );

  const q = questions[idx];
  const pick = (n: number) => {
    if (revealed[idx]) return;
    const np = [...picks];
    np[idx] = n;
    setPicks(np);
    const nr = [...revealed];
    nr[idx] = true;
    setRevealed(nr);
    recordAnswer(q.id, n === q.answer);
  };
  const correctCount = questions.filter((qq, i) => revealed[i] && picks[i] === qq.answer).length;
  const answered = revealed.filter(Boolean).length;

  if (showSummary) {
    const wrongIds = questions.filter((qq, i) => revealed[i] && picks[i] !== qq.answer).map((qq) => qq.id);
    return (
      <div className="stack">
        <div className="page-head">
          <div>
            <h1>풀이 결과</h1>
            <p>
              {answered}문항 중 {correctCount}문항 정답
            </p>
          </div>
        </div>
        <section className="panel" style={{ textAlign: 'center' }}>
          <div className="hand" style={{ fontSize: '4rem', lineHeight: 1 }}>
            {pct(correctCount, answered)}점
          </div>
          <p className="muted" style={{ marginTop: 8 }}>
            틀린 문제는 오답노트에 자동으로 모였습니다.
          </p>
          <div className="row" style={{ justifyContent: 'center', marginTop: 18 }}>
            {wrongIds.length > 0 && (
              <a className="btn primary" href={href('/practice', { ids: wrongIds.join(','), t: Date.now() })}>
                틀린 {wrongIds.length}문항 다시 풀기
              </a>
            )}
            <button className="btn" onClick={onExit}>
              새로 풀기
            </button>
            <a className="btn ghost" href={href('/')}>
              대시보드
            </a>
          </div>
        </section>
        <section className="stack">
          {questions.map((qq, i) =>
            revealed[i] ? <QuestionView key={qq.id} q={qq} no={i + 1} picked={picks[i]} reveal fontScale={fontScale} /> : null,
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="stack">
      <div className="spread">
        <div className="row">
          <button className="btn ghost sm" onClick={onExit}>
            ← 그만 풀기
          </button>
          <span className="muted small num">
            {idx + 1} / {questions.length} · 정답 {correctCount}
          </span>
        </div>
        <div className="progress-dots" aria-label="진행 상황">
          {questions.map((qq, i) => (
            <i
              key={qq.id}
              className={`${revealed[i] ? (picks[i] === qq.answer ? 'ok' : 'ng') : ''}${i === idx ? ' cur' : ''}`}
              title={`${i + 1}번`}
            />
          ))}
        </div>
      </div>
      <QuestionView q={q} no={idx + 1} picked={picks[idx]} onPick={revealed[idx] ? undefined : pick} reveal={revealed[idx]} fontScale={fontScale} />
      {revealed[idx] && (
        <label className="field">
          <span>내 메모 (오답노트에 함께 표시)</span>
          <textarea className="input" defaultValue={memos[q.id] ?? ''} key={q.id} onBlur={(e) => setMemo(q.id, e.target.value)} placeholder="헷갈린 이유, 암기 포인트 등을 적어 두세요" />
        </label>
      )}
      <div className="spread">
        <button className="btn" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>
          이전 문제
        </button>
        {idx < questions.length - 1 ? (
          <button className={`btn${revealed[idx] ? ' primary' : ''}`} onClick={() => setIdx(idx + 1)}>
            {revealed[idx] ? '다음 문제' : '건너뛰기'}
          </button>
        ) : (
          <button className="btn primary" onClick={() => setShowSummary(true)} disabled={answered === 0}>
            {done ? '결과 보기' : '여기까지 채점 결과 보기'}
          </button>
        )}
      </div>
    </div>
  );
}
