import type { CSSProperties } from 'react';
import { EXAM_RULES, OLD_TO_NEW, REVISION_CHANGES, SUBJECTS } from '../data/syllabus';
import { href } from '../lib/router';

const STRATEGY: Record<number, string> = {
  1: '기존 소프트웨어 설계와 소프트웨어 개발이 한 과목으로 합쳐져 범위가 가장 넓습니다. 응집도·결합도, 디자인 패턴, UML, 테스트 기법(화이트박스/블랙박스), 형상 관리처럼 반복 출제되는 키워드부터 확실히 잡으세요.',
  2: 'SQL 문법(DDL·DML·DCL), 관계대수, 정규화와 이상 현상, 트랜잭션(ACID)·동시성 제어가 핵심입니다. SQL 결과를 직접 계산하는 문제가 꾸준히 나옵니다.',
  3: 'C·Java·Python 코드 실행 결과를 추적하는 문제 비중이 큽니다. 운영체제(스케줄링·페이지 교체·교착상태)와 네트워크(OSI 7계층·IP 주소·프로토콜)도 계산 문제로 자주 나옵니다.',
  4: '개발방법론(비용 산정·일정 관리), IT 신기술 용어, 보안(암호 알고리즘·공격 기법·보안 솔루션)이 출제됩니다. 신기술 용어는 생소한 문제가 섞이므로 보기를 꼼꼼히 비교하는 연습이 필요합니다.',
};

export default function Guide() {
  return (
    <div className="stack">
      <div className="page-head">
        <div>
          <h1>2027 개정 출제기준 안내</h1>
          <p>
            정보처리기사 출제기준 적용기간 {EXAM_RULES.version}. 2027년 1회 필기부터 4과목 80문항, 2시간으로 바뀝니다.
          </p>
        </div>
      </div>

      <section className="panel">
        <div className="panel-head">
          <h2>무엇이 바뀌나</h2>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>항목</th>
                <th>~2026</th>
                <th>2027~</th>
              </tr>
            </thead>
            <tbody>
              {REVISION_CHANGES.map((r) => (
                <tr key={r.item}>
                  <td>
                    <b>{r.item}</b>
                  </td>
                  <td className="muted">{r.before}</td>
                  <td>{r.after}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>과목이 어디로 이동했나</h2>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>기존 과목</th>
                <th>주요항목</th>
                <th>2027 과목</th>
              </tr>
            </thead>
            <tbody>
              {OLD_TO_NEW.map((r) => (
                <tr key={r.old}>
                  <td className="muted">{r.old}</td>
                  <td>{r.items}</td>
                  <td>
                    <b>{r.to}</b>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="notice" style={{ marginTop: 14 }}>
          일부 정리 자료는 「소프트웨어 개발방법론 활용」이 1과목으로 옮겨졌다고 소개합니다. 2027 수제비 기본서는 이 장을 1과목(1권) 목차에 두지 않고 4과목(2권) 1장에서 다룹니다.
          교재는 학습 흐름에 맞춰 일부 세부항목의 위치를 조정했다고 밝히고 있으며(예: 자료구조는 1과목 7장 「논리 데이터 저장소 확인」), 이 시스템도 교재 구성을 따랐습니다.
          세부항목은 큐넷 출제기준 자료실의 원문으로 최종 확인하세요.
        </p>
      </section>

      <section className="stack">
        <h2>과목별 출제기준과 학습 전략</h2>
        <div className="grid g2">
          {SUBJECTS.map((s) => (
            <article key={s.id} className="panel subject-card" style={{ '--c': s.color } as CSSProperties}>
              <div className="spread">
                <h3>
                  {s.id}과목 {s.name}
                </h3>
                <span className="muted small">{s.questions}문항</span>
              </div>
              <p className="small" style={{ margin: '10px 0 12px', color: 'var(--ink-2)' }}>
                {STRATEGY[s.id]}
              </p>
              <ol style={{ margin: 0, paddingLeft: 20 }}>
                {s.chapters.map((c) => (
                  <li key={c.id} style={{ marginBottom: 6 }}>
                    <b>{c.name}</b>
                    <div className="small muted">{c.sections.map((x) => x.name).join(', ')}</div>
                  </li>
                ))}
              </ol>
              <a className="btn sm" style={{ marginTop: 12 }} href={href('/study', { s: s.id })}>
                {s.short} 학습하기
              </a>
            </article>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>참고 자료</h2>
        </div>
        <ul style={{ margin: 0, paddingLeft: 18 }}>
          <li>
            <a href="https://www.q-net.or.kr/crf005.do?id=crf00503&jmCd=1320" target="_blank" rel="noreferrer">
              큐넷 정보처리기사 종목 상세정보
            </a>{' '}
            — 출제기준(2027.1.1~2029.12.31) 원문, 시험 일정
          </li>
          <li>
            <a href="https://www.nugunapass.com/community/jeonghocheorigisa-pilgi-guide-2026" target="_blank" rel="noreferrer">
              정보처리기사 필기 2027 개편(80문항 2시간) 정리
            </a>
          </li>
          <li>
            <a href="https://keyzard.cc/views/nb/MzApOjMmLTFvZm9qZWVtbWtrZ21qbGhvbm8" target="_blank" rel="noreferrer">
              2027년 4과목 80문항·설계 항목 통합 요약
            </a>
          </li>
        </ul>
        <p className="muted small" style={{ marginTop: 10 }}>
          2026년 12월 기준으로 조사한 내용입니다. 시험 일정과 세부 기준은 큐넷 공고가 우선합니다.
        </p>
      </section>
    </div>
  );
}
