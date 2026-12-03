// 2027 정보처리기사 필기 출제기준 (적용기간 2027.1.1 ~ 2029.12.31)
//
// - 4과목 80문항(과목당 20문항), 시험시간 2시간, 객관식 4지 택일
// - 합격기준: 과목당 40점 이상 + 전 과목 평균 60점 이상 (100점 만점 환산)
// - 기존(~2026) 5과목 100문항 2시간 30분 → 2027년 1회부터 4과목 80문항 2시간
// - 기존 「소프트웨어 설계」 과목은 폐지되고 그 주요항목(요구사항 확인·화면 설계·
//   애플리케이션 설계·인터페이스 설계)이 「소프트웨어 개발」 과목으로 통합
//
// 3·4과목 장/절 구성은 2027 수제비 정보처리기사 필기 기본서 2권 목차를 따른다.
// 1·2과목은 NCS 기반 출제기준 주요항목/세부항목 기준으로 구성했으며,
// 교재 1권이 추가되면 bookRef 를 채운다.

export type SubjectId = 1 | 2 | 3 | 4;

export interface Section {
  id: string; // 예: "3-2-1"
  name: string;
  bookRef?: string; // 교재 쪽수 (예: "2권 3-13")
  keyPoints: string[]; // 핵심 키워드 (자체 정리)
}

export interface Chapter {
  id: string; // 예: "3-2"
  name: string;
  sections: Section[];
}

export interface Subject {
  id: SubjectId;
  name: string;
  short: string;
  color: string; // CSS 변수명
  questions: number;
  chapters: Chapter[];
}

export const EXAM_RULES = {
  version: '2027.1.1 ~ 2029.12.31',
  totalQuestions: 80,
  perSubject: 20,
  minutes: 120,
  subjectCutoff: 40,
  averageCutoff: 60,
  choices: 4,
} as const;

export const SUBJECTS: Subject[] = [
  {
    id: 1,
    name: '소프트웨어 개발',
    short: 'SW개발',
    color: 'var(--s1)',
    questions: 20,
    chapters: [
      {
        id: '1-1',
        name: '요구사항 확인',
        sections: [
          { id: '1-1-1', name: '소프트웨어 생명주기·개발 프로세스', keyPoints: ['폭포수/프로토타입/나선형/반복적 모델', '애자일(XP·스크럼)', 'V 모델'] },
          { id: '1-1-2', name: '현행 시스템 분석', keyPoints: ['플랫폼·DBMS·미들웨어 분석', '운영체제·네트워크 분석'] },
          { id: '1-1-3', name: '요구사항 확인·분석', keyPoints: ['기능/비기능 요구사항', '요구공학 프로세스(도출→분석→명세→확인)', '요구사항 명세 기법(정형/비정형)'] },
          { id: '1-1-4', name: '분석 모델 확인', keyPoints: ['구조적 분석(DFD·DD·Mini-Spec)', 'UML 다이어그램·관계', '객체지향 분석 방법론'] },
        ],
      },
      {
        id: '1-2',
        name: '화면 설계',
        sections: [
          { id: '1-2-1', name: 'UI 요구사항 확인', keyPoints: ['UI 유형(CLI·GUI·NUI·OUI)', 'UI 설계 원칙(직관성·유효성·학습성·유연성)', 'UX'] },
          { id: '1-2-2', name: 'UI 설계', keyPoints: ['와이어프레임·스토리보드·프로토타입', 'UI 품질 요구사항(ISO/IEC 9126)', '감성공학'] },
        ],
      },
      {
        id: '1-3',
        name: '애플리케이션 설계',
        sections: [
          { id: '1-3-1', name: '소프트웨어 아키텍처', keyPoints: ['아키텍처 패턴(계층·MVC·파이프필터·클라이언트-서버)', '아키텍처 평가(SAAM·ATAM·CBAM)'] },
          { id: '1-3-2', name: '공통 모듈 설계', keyPoints: ['응집도(기능>순차>교환>절차>시간>논리>우연)', '결합도(자료<스탬프<제어<외부<공통<내용)', '팬인·팬아웃'] },
          { id: '1-3-3', name: '객체지향 설계', keyPoints: ['캡슐화·상속·다형성·추상화', 'SOLID 원칙', 'GoF 디자인 패턴(생성·구조·행위)'] },
        ],
      },
      {
        id: '1-4',
        name: '인터페이스 설계',
        sections: [
          { id: '1-4-1', name: '인터페이스 요구사항 확인', keyPoints: ['인터페이스 요구사항 명세', '요구사항 검증(동료검토·워크스루·인스펙션)'] },
          { id: '1-4-2', name: '인터페이스 대상 식별·상세 설계', keyPoints: ['송·수신 시스템 식별', 'EAI(Point-to-Point·Hub&Spoke·Message Bus·Hybrid)', 'ESB'] },
        ],
      },
      {
        id: '1-5',
        name: '데이터 입출력 구현',
        sections: [
          { id: '1-5-1', name: '논리 데이터 저장소 확인', keyPoints: ['데이터 모델 구성요소', '개체·속성·관계'] },
          { id: '1-5-2', name: '자료구조', keyPoints: ['스택·큐·데크', '트리 순회(전위·중위·후위)', '정렬 알고리즘 시간복잡도', '해싱·이진 탐색'] },
          { id: '1-5-3', name: '데이터 조작 프로시저', keyPoints: ['DML·커서', '저장 프로시저·트리거'] },
        ],
      },
      {
        id: '1-6',
        name: '통합 구현',
        sections: [
          { id: '1-6-1', name: '모듈 구현·통합 구현 관리', keyPoints: ['단위 모듈 구현', 'IDE·빌드 도구', '협업 도구'] },
        ],
      },
      {
        id: '1-7',
        name: '제품소프트웨어 패키징',
        sections: [
          { id: '1-7-1', name: '패키징·DRM', keyPoints: ['패키징 도구', 'DRM 구성요소(클리어링하우스·패키저·DRM 컨트롤러)'] },
          { id: '1-7-2', name: '매뉴얼 작성·버전 관리', keyPoints: ['설치/사용자 매뉴얼', '형상 관리(식별·통제·감사·기록)', 'Git·SVN·CVS'] },
        ],
      },
      {
        id: '1-8',
        name: '애플리케이션 테스트 관리',
        sections: [
          { id: '1-8-1', name: '테스트 케이스 설계', keyPoints: ['화이트박스(구문·결정·조건·MC/DC·기본경로)', '블랙박스(동등분할·경계값·원인결과·오류예측)', '테스트 오라클'] },
          { id: '1-8-2', name: '통합 테스트', keyPoints: ['하향식(스텁)·상향식(드라이버)', '단위→통합→시스템→인수 테스트', '알파·베타 테스트'] },
          { id: '1-8-3', name: '성능 개선', keyPoints: ['시간복잡도(빅오)', '순환복잡도 V(G)=E-N+2', '소스코드 품질 분석(정적/동적)'] },
        ],
      },
      {
        id: '1-9',
        name: '인터페이스 구현',
        sections: [
          { id: '1-9-1', name: '인터페이스 기능 구현·검증', keyPoints: ['JSON·XML·AJAX·REST', '인터페이스 보안(IPSec·SSL/TLS·S-HTTP)', '테스트 도구(xUnit·STAF·FitNesse·NTAF·Selenium·watir)'] },
        ],
      },
    ],
  },
  {
    id: 2,
    name: '데이터베이스 구축',
    short: 'DB구축',
    color: 'var(--s2)',
    questions: 20,
    chapters: [
      {
        id: '2-1',
        name: 'SQL 응용',
        sections: [
          { id: '2-1-1', name: '절차형 SQL', keyPoints: ['프로시저·함수·트리거', '이벤트·커서'] },
          { id: '2-1-2', name: 'DDL·DML·DCL', keyPoints: ['CREATE/ALTER/DROP/TRUNCATE', 'SELECT/INSERT/UPDATE/DELETE', 'GRANT/REVOKE·COMMIT/ROLLBACK'] },
        ],
      },
      {
        id: '2-2',
        name: 'SQL 활용',
        sections: [
          { id: '2-2-1', name: '기본·고급 SQL', keyPoints: ['GROUP BY·HAVING·ORDER BY', '조인(내부·외부·셀프)', '서브쿼리·집합연산(UNION·INTERSECT·EXCEPT)', '윈도 함수'] },
          { id: '2-2-2', name: '트랜잭션·뷰·인덱스', keyPoints: ['ACID', '트랜잭션 상태', '뷰 특징', '인덱스 종류'] },
        ],
      },
      {
        id: '2-3',
        name: '논리 데이터베이스 설계',
        sections: [
          { id: '2-3-1', name: '데이터 모델링', keyPoints: ['개념→논리→물리 설계', 'E-R 다이어그램 기호', '관계형 모델 용어(튜플·애트리뷰트·차수·카디널리티)'] },
          { id: '2-3-2', name: '관계대수·관계해석', keyPoints: ['σ·π·⋈·÷', '합집합·차집합·카티션 프로덕트'] },
          { id: '2-3-3', name: '정규화·이상현상', keyPoints: ['삽입·삭제·갱신 이상', '1NF→2NF(부분함수종속 제거)→3NF(이행종속 제거)→BCNF→4NF→5NF', '함수 종속'] },
        ],
      },
      {
        id: '2-4',
        name: '물리 데이터베이스 설계',
        sections: [
          { id: '2-4-1', name: '무결성·키', keyPoints: ['개체·참조·도메인 무결성', '슈퍼키·후보키·기본키·대체키·외래키', '최소성·유일성'] },
          { id: '2-4-2', name: '반정규화·파티션', keyPoints: ['테이블 병합/분할', '중복 속성 추가', '레인지·해시·리스트 파티셔닝'] },
          { id: '2-4-3', name: '동시성 제어·회복', keyPoints: ['로킹·2PL·타임스탬프', '즉시/지연 갱신', 'REDO/UNDO·체크포인트'] },
        ],
      },
      {
        id: '2-5',
        name: '데이터 전환',
        sections: [
          { id: '2-5-1', name: '데이터 전환·정제', keyPoints: ['ETL', '전환 계획·검증', '데이터 정제'] },
        ],
      },
    ],
  },
  {
    id: 3,
    name: '프로그래밍 언어 활용',
    short: '프로그래밍',
    color: 'var(--s3)',
    questions: 20,
    chapters: [
      {
        id: '3-1',
        name: '서버 프로그램 구현',
        sections: [
          { id: '3-1-1', name: '개발환경 구축', bookRef: '2권 3-2', keyPoints: ['WAS(Tomcat·JEUS·WebLogic·WebSphere)', '빌드 도구(Ant·Maven·Gradle)', '형상 관리 도구'] },
          { id: '3-1-2', name: '서버 프로그램 구현', bookRef: '2권 3-7', keyPoints: ['프레임워크 특징', 'MVC', 'DAO·DTO·VO'] },
          { id: '3-1-3', name: '배치 프로그램 구현', bookRef: '2권 3-10', keyPoints: ['배치 필수 요소(대용량·자동화·견고성·안정성·성능)', '스케줄러(Spring Batch·Quartz·Cron)'] },
        ],
      },
      {
        id: '3-2',
        name: '프로그래밍 언어 활용',
        sections: [
          { id: '3-2-1', name: '기본문법 활용', bookRef: '2권 3-13', keyPoints: ['데이터 타입·변수·연산자 우선순위', '제어문·반복문', '배열·포인터·구조체', 'C·Java·Python 코드 결과 추적'] },
          { id: '3-2-2', name: '언어특성 활용', bookRef: '2권 3-82', keyPoints: ['절차적·객체지향·스크립트 언어', '선언형 언어(함수형·논리형)'] },
          { id: '3-2-3', name: '라이브러리 활용', bookRef: '2권 3-89', keyPoints: ['C 표준 라이브러리(stdio.h·stdlib.h·string.h·math.h)', 'Java·Python 라이브러리'] },
        ],
      },
      {
        id: '3-3',
        name: '응용 SW 기초 기술 활용',
        sections: [
          { id: '3-3-1', name: '운영체제 기초 활용', bookRef: '2권 3-99', keyPoints: ['프로세스 상태·PCB·스레드', 'CPU 스케줄링(FCFS·SJF·RR·HRN·SRT)', '교착상태(상호배제·점유와대기·비선점·환형대기)', '페이지 교체(FIFO·LRU·LFU·OPT)·스래싱·워킹셋', '리눅스/유닉스 명령어'] },
          { id: '3-3-2', name: '네트워크 기초 활용', bookRef: '2권 3-152', keyPoints: ['OSI 7계층·TCP/IP', 'IPv4 서브네팅·IPv6', 'TCP·UDP·ARP·ICMP', '라우팅 프로토콜(RIP·OSPF·BGP)', 'NAT·터널링'] },
        ],
      },
    ],
  },
  {
    id: 4,
    name: '정보시스템 구축 관리',
    short: '시스템관리',
    color: 'var(--s4)',
    questions: 20,
    chapters: [
      {
        id: '4-1',
        name: '소프트웨어 개발방법론 활용',
        sections: [
          { id: '4-1-1', name: '소프트웨어 개발방법론 선정', bookRef: '2권 4-2', keyPoints: ['구조적·정보공학·객체지향·CBD·애자일 방법론', '비용 산정(LOC·COCOMO·FP·Putnam)', '일정 관리(PERT·CPM·간트)', 'CMMI·SPICE'] },
          { id: '4-1-2', name: '소프트웨어 개발방법론 테일러링', bookRef: '2권 4-27', keyPoints: ['테일러링 고려사항(내부·외부)', '소프트웨어 개발 프레임워크(전자정부 표준프레임워크)'] },
        ],
      },
      {
        id: '4-2',
        name: 'IT 프로젝트 정보시스템 구축관리',
        sections: [
          { id: '4-2-1', name: '네트워크 구축관리', bookRef: '2권 4-38', keyPoints: ['네트워크 토폴로지', 'SDN·NFV·메시 네트워크', 'IoT·M2M 신기술'] },
          { id: '4-2-2', name: 'SW 구축관리', bookRef: '2권 4-51', keyPoints: ['소프트웨어 신기술(서비스 지향·블록체인·AI)', '소프트웨어 공학 도구'] },
          { id: '4-2-3', name: 'HW 구축관리', bookRef: '2권 4-59', keyPoints: ['RAID', '클라우드(IaaS·PaaS·SaaS)', '고가용성(HA)·스토리지(DAS·NAS·SAN)'] },
          { id: '4-2-4', name: 'DB 구축관리', bookRef: '2권 4-70', keyPoints: ['빅데이터(하둡·맵리듀스)', 'NoSQL', '데이터 마이닝'] },
        ],
      },
      {
        id: '4-3',
        name: '소프트웨어 개발 보안 구축',
        sections: [
          { id: '4-3-1', name: '소프트웨어 개발 보안 설계', bookRef: '2권 4-75', keyPoints: ['기밀성·무결성·가용성', 'Secure SDLC(CLASP·MS-SDL·Seven Touchpoints)', '대칭키·비대칭키 암호화·해시'] },
          { id: '4-3-2', name: '소프트웨어 개발 보안 구현', bookRef: '2권 4-88', keyPoints: ['시큐어 코딩 7대 항목', 'SQL 인젝션·XSS·CSRF', '세션 통제·에러 처리'] },
        ],
      },
      {
        id: '4-4',
        name: '시스템 보안 구축',
        sections: [
          { id: '4-4-1', name: '시스템 보안 설계', bookRef: '2권 4-105', keyPoints: ['서비스 거부 공격(SYN Flooding·Smurf·Land·Ping of Death·Teardrop)', '악성코드(웜·트로이목마·랜섬웨어)', '인증·접근통제(MAC·DAC·RBAC)'] },
          { id: '4-4-2', name: '시스템 보안 구현', bookRef: '2권 4-134', keyPoints: ['보안 솔루션(방화벽·IDS·IPS·VPN·NAC·SIEM)', '로그 분석', '취약점 관리'] },
        ],
      },
    ],
  },
];

export const subjectById = (id: number) => SUBJECTS.find((s) => s.id === id)!;

export const allChapters = () => SUBJECTS.flatMap((s) => s.chapters.map((c) => ({ ...c, subject: s.id })));

export const allSections = () =>
  SUBJECTS.flatMap((s) => s.chapters.flatMap((c) => c.sections.map((sec) => ({ ...sec, chapter: c.id, subject: s.id }))));

// 2026 → 2027 변경 요약 (개정 안내 페이지용)
export const REVISION_CHANGES = [
  { item: '과목 수', before: '5과목', after: '4과목' },
  { item: '문항 수', before: '100문항 (과목당 20)', after: '80문항 (과목당 20)' },
  { item: '시험 시간', before: '2시간 30분', after: '2시간' },
  { item: '소프트웨어 설계', before: '독립 과목 (1과목)', after: '폐지 → 소프트웨어 개발로 통합' },
  { item: '합격 기준', before: '과목당 40점, 평균 60점', after: '동일 (과목당 8문항, 전체 48문항 이상)' },
  { item: '실기', before: '필답형', after: '변경 없음 (주요항목 12개 동일)' },
];

export const OLD_TO_NEW = [
  { old: '1과목 소프트웨어 설계', items: '요구사항 확인 · 화면 설계 · 애플리케이션 설계 · 인터페이스 설계', to: '1과목 소프트웨어 개발' },
  { old: '2과목 소프트웨어 개발', items: '데이터 입출력 구현 · 통합 구현 · 제품소프트웨어 패키징 · 애플리케이션 테스트 관리 · 인터페이스 구현', to: '1과목 소프트웨어 개발' },
  { old: '3과목 데이터베이스 구축', items: 'SQL 응용 · SQL 활용 · 논리/물리 데이터베이스 설계 · 데이터 전환', to: '2과목 데이터베이스 구축' },
  { old: '4과목 프로그래밍 언어 활용', items: '서버 프로그램 구현 · 프로그래밍 언어 활용 · 응용 SW 기초 기술 활용', to: '3과목 프로그래밍 언어 활용' },
  { old: '5과목 정보시스템 구축 관리', items: '소프트웨어 개발방법론 활용 · IT 프로젝트 정보시스템 구축관리 · 소프트웨어 개발 보안 구축 · 시스템 보안 구축', to: '4과목 정보시스템 구축 관리' },
];
