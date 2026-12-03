import { useRef, useState } from 'react';
import { importPack, removePack, useBank, validatePack } from '../lib/bank';
import { defaultState, getState, replaceState, updateSettings, useStore, type State } from '../lib/store';
import { SUBJECTS } from '../data/syllabus';

const PACK_EXAMPLE = `{
  "format": "jcg-qbank@1",
  "id": "my-pack",
  "title": "내 문제 모음",
  "questions": [
    {
      "id": "my-001",
      "subject": 3,
      "section": "3-3-1",
      "stem": "다음 중 비선점 스케줄링 기법은?",
      "code": null,
      "choices": ["RR", "SRT", "HRN", "MLFQ"],
      "answer": 3,
      "explanation": "HRN은 비선점 기법이다.",
      "history": ["24년 2회"],
      "origin": "custom",
      "ref": "직접 작성"
    }
  ]
}`;

function download(name: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export default function DataPage() {
  const bank = useBank();
  const settings = useStore((s) => s.settings);
  const [msg, setMsg] = useState<{ ok: boolean; text: string; details?: string[] } | null>(null);
  const [over, setOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const backupRef = useRef<HTMLInputElement>(null);

  const handlePackFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    for (const f of Array.from(files)) {
      try {
        const data = JSON.parse(await f.text());
        const { pack, errors } = validatePack(data);
        if (!pack) {
          setMsg({ ok: false, text: `${f.name}: 문제 팩 형식이 아닙니다.`, details: errors });
          continue;
        }
        importPack(pack);
        setMsg({
          ok: true,
          text: `${f.name}: '${pack.title}' ${pack.questions.length}문항을 불러왔습니다.`,
          details: errors.length ? [`건너뛴 문항 ${errors.length}개`, ...errors.slice(0, 5)] : undefined,
        });
      } catch (e) {
        setMsg({ ok: false, text: `${f.name}: ${(e as Error).message || 'JSON을 읽을 수 없습니다.'}` });
      }
    }
  };

  const restoreBackup = async (files: FileList | null) => {
    const f = files?.[0];
    if (!f) return;
    try {
      const data = JSON.parse(await f.text()) as State;
      if (data.v !== 1 || typeof data.qstats !== 'object') throw new Error('학습 기록 백업 파일이 아닙니다.');
      if (!confirm('현재 학습 기록을 백업 파일 내용으로 바꿀까요?')) return;
      replaceState(data);
      setMsg({ ok: true, text: '학습 기록을 복원했습니다.' });
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    }
  };

  const perSubject = SUBJECTS.map((s) => ({ s, n: bank.questions.filter((q) => q.subject === s.id).length }));

  return (
    <div className="stack">
      <div className="page-head">
        <div>
          <h1>문제은행·데이터</h1>
          <p>시험 목표를 정하고, 교재에서 추출한 문제 팩을 불러오고, 학습 기록을 백업합니다.</p>
        </div>
      </div>

      {msg && (
        <div className="notice" role="status" style={{ borderLeftColor: msg.ok ? 'var(--ok)' : 'var(--grade)' }}>
          <b>{msg.text}</b>
          {msg.details && (
            <ul className="small" style={{ margin: '6px 0 0', paddingLeft: 18 }}>
              {msg.details.map((d, i) => (
                <li key={i}>{d}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      <section className="panel stack">
        <h2>시험 목표</h2>
        <div className="grid g3">
          <label className="field">
            <span>목표 시험일</span>
            <input className="input" type="date" value={settings.examDate} onChange={(e) => e.target.value && updateSettings({ examDate: e.target.value })} />
          </label>
          <label className="field">
            <span>하루 목표 문항 수</span>
            <input
              className="input"
              type="number"
              min={5}
              max={300}
              value={settings.dailyGoal}
              onChange={(e) => updateSettings({ dailyGoal: Math.max(1, Number(e.target.value) || 1) })}
            />
          </label>
          <div className="field">
            <span>화면 테마</span>
            <div className="seg" role="group" aria-label="테마">
              {(
                [
                  ['system', '시스템'],
                  ['light', '밝게'],
                  ['dark', '어둡게'],
                ] as const
              ).map(([k, l]) => (
                <button key={k} aria-pressed={settings.theme === k} onClick={() => updateSettings({ theme: k })}>
                  {l}
                </button>
              ))}
            </div>
          </div>
        </div>
        <p className="muted small">2027년 1회 필기 일정은 큐넷 공고를 확인해 입력하세요.</p>
      </section>

      <section className="panel stack">
        <div className="spread">
          <h2>문제은행</h2>
          <span className="muted small">
            {perSubject.map(({ s, n }) => `${s.id}과목 ${n}`).join(' / ')}
          </span>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>문제 팩</th>
              <th>위치</th>
              <th className="r">문항</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {bank.packs.map((p) => (
              <tr key={p.id}>
                <td>
                  <b>{p.title}</b>
                  {p.description && <div className="muted small">{p.description}</div>}
                </td>
                <td className="small">{{ builtin: '기본 포함', imported: '이 브라우저', 'local-folder': 'public/packs 폴더', bundled: '이 파일에 포함' }[p.source]}</td>
                <td className="r num">{p.count}</td>
                <td className="r">
                  {p.source === 'imported' && (
                    <button className="btn sm danger" onClick={() => confirm(`'${p.title}' 팩을 삭제할까요? 학습 기록은 남습니다.`) && removePack(p.id)}>
                      삭제
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div
          className={`drop${over ? ' over' : ''}`}
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            handlePackFiles(e.dataTransfer.files);
          }}
        >
          <p>문제 팩 JSON 파일을 여기에 끌어다 놓거나</p>
          <button className="btn primary" style={{ marginTop: 10 }} onClick={() => fileRef.current?.click()}>
            파일 선택
          </button>
          <input ref={fileRef} type="file" accept="application/json,.json" multiple hidden onChange={(e) => handlePackFiles(e.target.files)} />
        </div>
        <details>
          <summary className="small" style={{ cursor: 'pointer' }}>
            문제 팩 JSON 형식 보기
          </summary>
          <pre className="qcode" style={{ fontSize: '0.8rem' }}>
            {PACK_EXAMPLE}
          </pre>
          <p className="small muted">
            subject: 1~4 과목, section: 과목별 학습의 세부항목 id(선택), answer: 정답 번호 1~4. 교재 데이터는 저작권이 있으므로 공개 저장소에 올리지 말고 이 화면에서 불러오거나 로컬 public/packs 폴더에 두세요.
          </p>
        </details>
      </section>

      <section className="panel stack">
        <h2>학습 기록 백업</h2>
        <p className="muted small">학습 기록은 이 브라우저(localStorage)에만 저장됩니다. 다른 기기로 옮기거나 브라우저 데이터를 지우기 전에 백업하세요.</p>
        <div className="row">
          <button className="btn" onClick={() => download(`jcg-backup-${new Date().toISOString().slice(0, 10)}.json`, getState())}>
            백업 파일 받기
          </button>
          <button className="btn" onClick={() => backupRef.current?.click()}>
            백업에서 복원
          </button>
          <input ref={backupRef} type="file" accept="application/json,.json" hidden onChange={(e) => restoreBackup(e.target.files)} />
          <button
            className="btn danger"
            style={{ marginLeft: 'auto' }}
            onClick={() => confirm('모든 풀이 기록, 오답노트, 모의고사 기록을 지울까요? 되돌릴 수 없습니다.') && replaceState({ ...defaultState(), settings })}
          >
            학습 기록 초기화
          </button>
        </div>
      </section>
    </div>
  );
}
