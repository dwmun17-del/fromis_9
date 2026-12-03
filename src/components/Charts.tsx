import { useState, type CSSProperties } from 'react';
import { EXAM_RULES, SUBJECTS } from '../data/syllabus';

/** 과목별 예상 점수 — 과락선(40)과 평균 합격선(60)을 함께 표시 */
export function ScoreChart({ scores, captions }: { scores: (number | null)[]; captions?: string[] }) {
  return (
    <div className="scorechart" role="table" aria-label="과목별 예상 점수">
      {SUBJECTS.map((s, i) => {
        const v = scores[i];
        const cut = v !== null && v < EXAM_RULES.subjectCutoff;
        return (
          <div className="sc-row" key={s.id} role="row">
            <div className="sc-label" role="rowheader">
              <span>
                {s.id}과목 {s.short}
              </span>
              {captions?.[i] && <small>{captions[i]}</small>}
            </div>
            <div className="sc-track" role="cell" title={v === null ? '풀이 기록 부족' : `${v}점`}>
              {v === null ? (
                <div className="sc-bar none" />
              ) : (
                <div className="sc-bar" style={{ width: `${v}%`, '--c': s.color } as CSSProperties} />
              )}
              <div className="sc-rule" style={{ left: `${EXAM_RULES.subjectCutoff}%` }} />
              <div className="sc-rule avg" style={{ left: `${EXAM_RULES.averageCutoff}%` }} />
            </div>
            <div className="sc-val" role="cell">
              {v === null ? <span className="muted small">—</span> : v}
              {cut && <span className="cut">✕ 과락</span>}
            </div>
          </div>
        );
      })}
      <div className="sc-axis" aria-hidden="true">
        <span />
        <div className="ticks">
          {[0, 20, 40, 60, 80, 100].map((t) => (
            <span key={t} style={{ left: `${t}%` }}>
              {t}
            </span>
          ))}
        </div>
        <span />
      </div>
      <div className="legend">
        <span>
          <i style={{ borderTop: '1.5px dashed var(--ink-3)' }} />
          과락 기준 40점
        </span>
        <span>
          <i style={{ borderTop: '2px solid var(--grade)' }} />
          평균 합격선 60점
        </span>
        <span>
          <i style={{ height: 8, background: 'repeating-linear-gradient(135deg, var(--line) 0 3px, transparent 3px 6px)', border: 0 }} />
          5문항 이상 풀면 표시
        </span>
      </div>
    </div>
  );
}

/** 일별 학습량 막대 차트 (단일 계열) */
export function ColumnChart({ data, goal }: { data: { label: string; count: number; key: string }[]; goal?: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 640,
    H = 180,
    padL = 30,
    padB = 24,
    padT = 10;
  const max = Math.max(goal ?? 0, ...data.map((d) => d.count), 10);
  const niceMax = Math.ceil(max / 10) * 10;
  const bw = (W - padL) / data.length;
  const y = (v: number) => padT + (H - padT - padB) * (1 - v / niceMax);
  const ticks = [0, niceMax / 2, niceMax];
  return (
    <div className="colchart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="최근 학습량">
        <g className="grid">
          {ticks.map((t) => (
            <line key={t} x1={padL} x2={W} y1={y(t)} y2={y(t)} />
          ))}
        </g>
        <g className="axis">
          {ticks.map((t) => (
            <text key={t} x={padL - 6} y={y(t) + 4} textAnchor="end">
              {t}
            </text>
          ))}
          {data.map((d, i) =>
            i % 2 === (data.length - 1) % 2 ? (
              <text key={d.key} x={padL + bw * i + bw / 2} y={H - 6} textAnchor="middle">
                {d.label}
              </text>
            ) : null,
          )}
        </g>
        {goal ? <line x1={padL} x2={W} y1={y(goal)} y2={y(goal)} stroke="var(--grade)" strokeDasharray="4 4" strokeWidth={1.5} /> : null}
        {data.map((d, i) => {
          const x = padL + bw * i + 2;
          const w = Math.max(bw - 4, 2);
          const h = H - padB - y(d.count);
          return (
            <g key={d.key} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <rect x={padL + bw * i} y={padT} width={bw} height={H - padT - padB} fill="transparent" />
              {d.count > 0 && (
                <path
                  d={`M${x},${H - padB} V${y(d.count) + Math.min(4, h)} q0,-4 4,-4 h${w - 8} q4,0 4,4 V${H - padB} Z`}
                  fill={hover === i ? 'var(--pen)' : 'color-mix(in srgb, var(--pen) 75%, var(--surface))'}
                />
              )}
            </g>
          );
        })}
      </svg>
      {hover !== null && (
        <div className="tip" style={{ left: `${((padL + bw * hover + bw / 2) / W) * 100}%`, top: `${(y(data[hover].count) / H) * 100}%` }}>
          {data[hover].label} · {data[hover].count}문항
        </div>
      )}
    </div>
  );
}

/** 모의고사 평균 점수 추이 (단일 계열 + 합격선) */
export function LineChart({ points }: { points: { label: string; value: number; passed: boolean }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 640,
    H = 200,
    padL = 30,
    padB = 24,
    padT = 12,
    padR = 12;
  const x = (i: number) => (points.length === 1 ? (padL + W - padR) / 2 : padL + ((W - padL - padR) * i) / (points.length - 1));
  const y = (v: number) => padT + (H - padT - padB) * (1 - v / 100);
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${x(i)},${y(p.value)}`).join(' ');
  return (
    <div className="colchart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="모의고사 점수 추이">
        <g className="grid">
          {[0, 20, 40, 60, 80, 100].map((t) => (
            <line key={t} x1={padL} x2={W - padR} y1={y(t)} y2={y(t)} />
          ))}
        </g>
        <g className="axis">
          {[0, 40, 60, 100].map((t) => (
            <text key={t} x={padL - 6} y={y(t) + 4} textAnchor="end">
              {t}
            </text>
          ))}
        </g>
        <line x1={padL} x2={W - padR} y1={y(60)} y2={y(60)} stroke="var(--grade)" strokeWidth={1.5} />
        <line x1={padL} x2={W - padR} y1={y(40)} y2={y(40)} stroke="var(--ink-3)" strokeDasharray="4 4" />
        <path d={d} fill="none" stroke="var(--pen)" strokeWidth={2} strokeLinejoin="round" />
        {points.map((p, i) => (
          <g key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
            <rect x={x(i) - 16} y={padT} width={32} height={H - padT - padB} fill="transparent" />
            <circle cx={x(i)} cy={y(p.value)} r={hover === i ? 6 : 4.5} fill="var(--surface)" stroke="var(--pen)" strokeWidth={2} />
          </g>
        ))}
      </svg>
      {hover !== null && (
        <div className="tip" style={{ left: `${(x(hover) / W) * 100}%`, top: `${(y(points[hover].value) / H) * 100}%` }}>
          {points[hover].label} · 평균 {points[hover].value}점 · {points[hover].passed ? '합격' : '불합격'}
        </div>
      )}
    </div>
  );
}
