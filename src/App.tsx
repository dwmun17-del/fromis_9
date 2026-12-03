import { useEffect, useMemo, useState } from 'react';
import { useRoute, href } from './lib/router';
import { useBank } from './lib/bank';
import { useStore } from './lib/store';
import { wrongNoteIds } from './lib/stats';
import Dashboard from './pages/Dashboard';
import Study from './pages/Study';
import Practice from './pages/Practice';
import Exam from './pages/Exam';
import Rounds from './pages/Rounds';
import WrongNote from './pages/WrongNote';
import Stats from './pages/Stats';
import Guide from './pages/Guide';
import DataPage from './pages/DataPage';

const NAV = [
  { group: '학습', items: [
    { path: '/', label: '대시보드' },
    { path: '/study', label: '과목별 학습' },
    { path: '/practice', label: '문제 풀기' },
    { path: '/rounds', label: '기출 회차별' },
    { path: '/exam', label: 'CBT 모의고사' },
    { path: '/wrong', label: '오답노트', badge: 'wrong' },
  ] },
  { group: '정보', items: [
    { path: '/stats', label: '학습 통계' },
    { path: '/guide', label: '2027 개정 안내' },
    { path: '/data', label: '문제은행·데이터' },
  ] },
];

export default function App() {
  const route = useRoute();
  const bank = useBank();
  const state = useStore((s) => s);
  const [menuOpen, setMenuOpen] = useState(false);
  const wrongCount = useMemo(() => wrongNoteIds(bank.questions, state).length, [bank, state]);

  useEffect(() => setMenuOpen(false), [route]);
  useEffect(() => {
    const t = state.settings.theme;
    if (t === 'system') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', t);
  }, [state.settings.theme]);

  let page;
  switch (route.path) {
    case '/study':
      page = <Study />;
      break;
    case '/practice':
      page = <Practice />;
      break;
    case '/exam':
      page = <Exam />;
      break;
    case '/rounds':
      page = <Rounds />;
      break;
    case '/wrong':
      page = <WrongNote />;
      break;
    case '/stats':
      page = <Stats />;
      break;
    case '/guide':
      page = <Guide />;
      break;
    case '/data':
      page = <DataPage />;
      break;
    default:
      page = <Dashboard />;
  }

  return (
    <div className="shell">
      <header className="topbar">
        <button className="btn ghost sm" aria-label="메뉴 열기" onClick={() => setMenuOpen(true)}>
          ☰
        </button>
        <b>정처기 필기 CBT</b>
      </header>
      <aside className={`side${menuOpen ? ' open' : ''}`} aria-label="주 메뉴">
        <a className="brand" href="#/">
          <b>정처기 필기 CBT</b>
          <span>2027 출제기준 · 4과목 80문항</span>
        </a>
        <nav className="nav">
          {NAV.map((g) => (
            <div key={g.group}>
              <div className="nav-group">{g.group}</div>
              {g.items.map((it) => (
                <a key={it.path} href={href(it.path)} aria-current={route.path === it.path ? 'page' : undefined}>
                  {it.label}
                  {it.badge === 'wrong' && wrongCount > 0 && <span className="count">{wrongCount}</span>}
                </a>
              ))}
            </div>
          ))}
        </nav>
        <div className="side-foot">
          <span>문제은행 {bank.questions.length.toLocaleString()}문항</span>
          <span>학습 기록은 이 브라우저에만 저장됩니다.</span>
        </div>
      </aside>
      {menuOpen && <div className="sr-only" aria-live="polite">메뉴 열림</div>}
      <main className="main" onClick={() => menuOpen && setMenuOpen(false)}>
        {page}
      </main>
    </div>
  );
}
