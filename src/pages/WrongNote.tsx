import { Fragment, useMemo, useState } from 'react';
import { useBank } from '../lib/bank';
import { toggleIn, useStore, setMemo } from '../lib/store';
import { href } from '../lib/router';
import { SUBJECTS } from '../data/syllabus';
import QuestionView from '../components/QuestionView';
import { fmtDate, wrongNoteIds } from '../lib/stats';

export default function WrongNote() {
  const bank = useBank();
  const s = useStore((x) => x);
  const [subject, setSubject] = useState(0);
  const [tab, setTab] = useState<'wrong' | 'bookmark'>('wrong');
  const [open, setOpen] = useState<string | null>(null);
  const wrongIds = useMemo(() => wrongNoteIds(bank.questions, s), [bank, s]);
  const ids = tab === 'wrong' ? wrongIds : s.bookmarks.filter((id) => bank.byId.has(id));
  const list = ids
    .map((id) => bank.byId.get(id)!)
    .filter((q) => !subject || q.subject === subject)
    .sort((a, b) => (s.qstats[b.id]?.lastAt ?? 0) - (s.qstats[a.id]?.lastAt ?? 0));

  return (
    <div className="stack">
      <div className="page-head">
        <div>
          <h1>오답노트</h1>
          <p>틀린 문제가 자동으로 모입니다. 두 번 연속 맞히거나 '외웠어요'를 누르면 목록에서 빠집니다.</p>
        </div>
        {list.length > 0 && (
          <a className="btn primary" href={href('/practice', { ids: list.map((q) => q.id).join(','), t: Date.now() })}>
            {list.length}문항 다시 풀기
          </a>
        )}
      </div>

      <div className="spread">
        <div className="seg" role="group" aria-label="목록">
          <button aria-pressed={tab === 'wrong'} onClick={() => setTab('wrong')}>
            틀린 문제 {wrongIds.length}
          </button>
          <button aria-pressed={tab === 'bookmark'} onClick={() => setTab('bookmark')}>
            북마크 {s.bookmarks.length}
          </button>
        </div>
        <div className="seg" role="group" aria-label="과목">
          <button aria-pressed={subject === 0} onClick={() => setSubject(0)}>
            전체
          </button>
          {SUBJECTS.map((x) => (
            <button key={x.id} aria-pressed={subject === x.id} onClick={() => setSubject(x.id)}>
              {x.id}과목
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <div className="empty">
          <p>{tab === 'wrong' ? '오답노트가 비어 있습니다. 문제를 풀다 틀리면 여기에 모입니다.' : '북마크한 문제가 없습니다. 문제 화면의 ☆ 버튼으로 추가하세요.'}</p>
          <a className="btn" href={href('/practice')}>
            문제 풀러 가기
          </a>
        </div>
      ) : (
        <section className="panel" style={{ padding: 0 }}>
          <table className="table">
            <thead>
              <tr>
                <th style={{ paddingLeft: 18 }}>문제</th>
                <th className="r">틀린 횟수</th>
                <th className="r">마지막 풀이</th>
              </tr>
            </thead>
            <tbody>
              {list.map((q) => {
                const st = s.qstats[q.id];
                const isOpen = open === q.id;
                return (
                  <Fragment key={q.id}>
                    <tr>
                      <td style={{ paddingLeft: 18 }}>
                        <button
                          className="btn ghost sm"
                          style={{ padding: 0, textAlign: 'left', whiteSpace: 'normal', fontWeight: 500 }}
                          aria-expanded={isOpen}
                          onClick={() => setOpen(isOpen ? null : q.id)}
                        >
                          <span className="muted small" style={{ marginRight: 6 }}>
                            {q.subject}과목
                          </span>
                          {q.stem.length > 70 ? q.stem.slice(0, 70) + '…' : q.stem}
                        </button>
                        {s.memos[q.id] && <div className="small" style={{ color: 'var(--grade)', marginTop: 2 }}>메모: {s.memos[q.id]}</div>}
                      </td>
                      <td className="r num">{st ? st.n - st.ok : 0}</td>
                      <td className="r small muted">{st ? fmtDate(st.lastAt) : '—'}</td>
                    </tr>
                    {isOpen && (
                      <tr>
                        <td colSpan={3} style={{ padding: 16, background: 'var(--surface-2)' }}>
                          <QuestionView q={q} picked={null} reveal fontScale={s.settings.fontScale} />
                          <div className="row" style={{ marginTop: 12 }}>
                            <textarea
                              className="input"
                              style={{ flex: 1, minWidth: 200 }}
                              defaultValue={s.memos[q.id] ?? ''}
                              placeholder="메모"
                              onBlur={(e) => setMemo(q.id, e.target.value)}
                            />
                            {tab === 'wrong' && (
                              <button className="btn" onClick={() => toggleIn('mastered', q.id)}>
                                외웠어요
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
