// 2027 정보처리기사 필기 출제기준 (적용기간 2027.1.1 ~ 2029.12.31)
//
// - 4과목 80문항(과목당 20문항), 시험시간 2시간, 객관식 4지 택일
// - 합격기준: 과목당 40점 이상 + 전 과목 평균 60점 이상 (100점 만점 환산)
// - 기존(~2026) 5과목 100문항 2시간 30분 → 2027년 1회부터 4과목 80문항 2시간
// - 기존 「소프트웨어 설계」 과목은 폐지되고 그 주요항목(요구사항 확인·화면 설계·
//   애플리케이션 설계·인터페이스 설계)이 「소프트웨어 개발」 과목으로 통합
//
// 장/절 구성은 2027 수제비 정보처리기사 필기 기본서 목차를 따른다
// (1·2과목은 1권, 3·4과목은 2권). bookRef 는 각 절 이론이 시작하는 교재 쪽이다.
// 교재는 학습 흐름에 맞춰 일부 세부항목의 위치를 조정했다
// (예: 자료구조 → 1과목 7장 「논리 데이터 저장소 확인」, 개발방법론 → 4과목 1장).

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
          { id: '1-1-1', name: '요구사항 확인', bookRef: '1권 1-2', keyPoints: ['요구사항 분석 기법·기능/비기능 요구사항', '구조적 분석 도구(DFD·자료 사전 기호)', 'UML 구성요소(사물·관계·다이어그램)', 'UML 다이어그램(유스케이스·클래스·시퀀스·상태·활동)', '애자일(XP 가치·원리, 스크럼 역할·이벤트)'] },
          { id: '1-1-2', name: '분석 모델 확인', bookRef: '1권 1-35', keyPoints: ['소프트웨어 모델링의 특징', 'CASE 도구(상위·하위·통합 CASE)', '요구사항 관리 도구'] },
        ],
      },
      {
        id: '1-2',
        name: '화면 설계',
        sections: [
          { id: '1-2-1', name: 'UI 요구사항 확인', bookRef: '1권 1-42', keyPoints: ['UI 유형(CLI·GUI·NUI·OUI)', 'UI 설계 원칙(직관성·유효성·학습성·유연성)', 'UI 설계 지침·화면 요소', '와이어프레임·스토리보드·프로토타입'] },
        ],
      },
      {
        id: '1-3',
        name: '애플리케이션 설계',
        sections: [
          { id: '1-3-1', name: '공통 모듈 설계', bookRef: '1권 1-51', keyPoints: ['모듈화·설계 지침(상위/하위 설계, 하향식/상향식)', '응집도·결합도 순서', '팬인·팬아웃', '공통 모듈 명세 기법·재사용 범위', '코드 설계(순차·블록·10진·표의 숫자 코드, 코드 오류)', '아키텍처 패턴(파이프-필터·MVC·마스터-슬레이브)·4+1 뷰·HIPO'] },
          { id: '1-3-2', name: '객체 지향 설계', bookRef: '1권 1-81', keyPoints: ['객체·클래스·메시지·인스턴스', '캡슐화·상속·다형성·추상화·정보 은닉', 'SOLID 원칙', 'GoF 디자인 패턴(생성·구조·행위)'] },
        ],
      },
      {
        id: '1-4',
        name: '인터페이스 설계',
        sections: [
          { id: '1-4-1', name: '인터페이스 요구사항 확인', bookRef: '1권 1-106', keyPoints: ['요구공학 프로세스(도출→분석→명세→확인)', '요구사항 도출 기법(인터뷰·브레인스토밍 등)', '요구사항 명세 기법(정형·비정형)', '요구사항 검증(동료 검토·워크스루·인스펙션)·FTR 지침'] },
          { id: '1-4-2', name: '인터페이스 대상 식별', bookRef: '1권 1-115', keyPoints: ['송신·수신·중계 시스템', '인터페이스 시스템 구성요소'] },
          { id: '1-4-3', name: '인터페이스 상세 설계', bookRef: '1권 1-118', keyPoints: ['미들웨어 솔루션(DB·RPC·MOM·TP-Monitor·ORB·WAS)', '미들웨어 특징'] },
        ],
      },
      {
        id: '1-5',
        name: '통합 구현',
        sections: [
          { id: '1-5-1', name: '모듈 구현', bookRef: '1권 1-124', keyPoints: ['단위 모듈 구현 절차', '재사용·재공학(분석·재구성·역공학·이관)', '정보 은닉·컴포넌트', '테스트와 디버깅'] },
          { id: '1-5-2', name: '통합 구현 관리', bookRef: '1권 1-131', keyPoints: ['IDE 도구', '형상 관리 개념·절차(식별→통제→감사→기록)·관리 항목', '버전 관리 용어(체크인·체크아웃·커밋)', '협업 도구'] },
        ],
      },
      {
        id: '1-6',
        name: '제품 소프트웨어 패키징',
        sections: [
          { id: '1-6-1', name: '제품 소프트웨어 패키징', bookRef: '1권 1-140', keyPoints: ['패키징 도구 활용 시 고려사항', 'DRM 구성요소(클리어링하우스·패키저·DRM 컨트롤러·보안 컨테이너)', 'DRM 기술'] },
          { id: '1-6-2', name: '제품 소프트웨어 매뉴얼 작성', bookRef: '1권 1-150', keyPoints: ['설치·사용자 매뉴얼 작성 절차와 항목', '소프트웨어 품질 목표(정확성·신뢰성·효율성·사용 용이성·이식성)', 'ISO/IEC 9126·25000·12119 품질 표준', 'SPICE·CMMI 프로세스 성숙도', '소프트웨어 공학 기본 원칙'] },
          { id: '1-6-3', name: '제품 소프트웨어 버전 관리', bookRef: '1권 1-166', keyPoints: ['버전 관리 방식(공유 폴더·클라이언트/서버·분산 저장소)', 'Git·SVN·CVS', '빌드 자동화 도구(Jenkins·Gradle)'] },
        ],
      },
      {
        id: '1-7',
        name: '애플리케이션 테스트 관리',
        sections: [
          { id: '1-7-1', name: '애플리케이션 테스트 케이스 설계', bookRef: '1권 1-174', keyPoints: ['테스트 원리(파레토·살충제 패러독스·오류-부재의 궤변)', '화이트박스·블랙박스 테스트 기법', '검증(Verification)·확인(Validation)', '테스트 레벨(단위→통합→시스템→인수, 알파·베타)·V 모델', '테스트 케이스·테스트 오라클'] },
          { id: '1-7-2', name: '애플리케이션 통합 테스트', bookRef: '1권 1-194', keyPoints: ['하향식(스텁)·상향식(드라이버)·빅뱅 통합', '테스트 자동화 도구(정적 분석·테스트 실행·성능 테스트·테스트 통제)', '결함 관리'] },
          { id: '1-7-3', name: '논리 데이터 저장소 확인', bookRef: '1권 1-210', keyPoints: ['선형 구조(배열·스택·큐·데크·리스트)', '비선형 구조(트리·그래프)', '트리 순회(전위·중위·후위)', '수식 표기법(전위·중위·후위)'] },
          { id: '1-7-4', name: '애플리케이션 성능 개선', bookRef: '1권 1-233', keyPoints: ['알고리즘 설계 기법·시간 복잡도(빅오)', '정렬(버블·삽입·선택·퀵·힙)', '이진 검색·해싱 함수', '맥케이브 순환 복잡도', '클린 코드·외계인 코드·소스 코드 품질 분석 도구'] },
        ],
      },
      {
        id: '1-8',
        name: '인터페이스 구현',
        sections: [
          { id: '1-8-1', name: '인터페이스 설계 확인', bookRef: '1권 1-253', keyPoints: ['인터페이스 기능·데이터 표준 확인', 'EAI 유형(Point-to-Point·Hub & Spoke·Message Bus·Hybrid)', 'ESB'] },
          { id: '1-8-2', name: '인터페이스 기능 구현', bookRef: '1권 1-257', keyPoints: ['데이터 포맷(JSON·XML·AJAX·YAML)', '인터페이스 보안(IPSec·SSL/TLS·S-HTTP)', '인터페이스 구현 검증 도구(xUnit·STAF·FitNesse·NTAF·Selenium·watir)'] },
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
          { id: '2-1-1', name: '절차형 SQL 작성', bookRef: '1권 2-2', keyPoints: ['프로시저·사용자 정의 함수·트리거', 'SQL 연산자(BETWEEN·LIKE·IS NULL·논리 연산자)', 'DDL 대상 객체(스키마·도메인·테이블·뷰·인덱스)'] },
          { id: '2-1-2', name: '응용 SQL 작성', bookRef: '1권 2-7', keyPoints: ['DDL·DML·DCL 분류', 'SELECT·INSERT·UPDATE·DELETE', 'ORDER BY·집계 함수', 'GRANT·REVOKE·COMMIT·ROLLBACK'] },
        ],
      },
      {
        id: '2-2',
        name: 'SQL 활용',
        sections: [
          { id: '2-2-1', name: '기본 SQL 작성', bookRef: '1권 2-24', keyPoints: ['트랜잭션 특성(ACID)·상태 변화', 'COMMIT·ROLLBACK', '병행 제어(로킹 단위·2PL·타임스탬프)', '회복 기법(로그·즉시/지연 갱신)·2PC'] },
          { id: '2-2-2', name: '고급 SQL 작성', bookRef: '1권 2-42', keyPoints: ['뷰의 특징과 장단점', 'GROUP BY·HAVING', '조인·서브쿼리·집합 연산 결과 계산', '인덱스'] },
        ],
      },
      {
        id: '2-3',
        name: '논리 데이터베이스 설계',
        sections: [
          { id: '2-3-1', name: '관계 데이터베이스 모델', bookRef: '1권 2-63', keyPoints: ['릴레이션 구조와 특징(튜플·속성·차수·카디널리티·도메인)', '관계 대수(σ·π·⋈·÷·카티션 프로덕트)', '관계 해석(∀·∃)', '시스템 카탈로그'] },
          { id: '2-3-2', name: '데이터 모델링 및 설계', bookRef: '1권 2-77', keyPoints: ['개념→논리→물리 설계 단계별 작업', '데이터 모델 구성요소(구조·연산·제약조건)', 'E-R 다이어그램 기호', '이상 현상·함수 종속', '정규화(1NF→2NF→3NF→BCNF→4NF→5NF)'] },
        ],
      },
      {
        id: '2-4',
        name: '물리 데이터베이스 설계',
        sections: [
          { id: '2-4-1', name: '물리 요소 조사 분석', bookRef: '1권 2-99', keyPoints: ['분산 데이터베이스 구성과 목표', '분산 투명성(위치·중복·병행·장애)', '접근 통제(MAC·DAC·RBAC)'] },
          { id: '2-4-2', name: 'DB 물리 속성 설계', bookRef: '1권 2-109', keyPoints: ['파티셔닝 유형(레인지·해시·리스트·컴포지트)', '파티셔닝 장점', '클러스터·인덱스 설계'] },
          { id: '2-4-3', name: '데이터베이스 무결성과 키', bookRef: '1권 2-114', keyPoints: ['개체·참조·도메인 무결성', '슈퍼키·후보키·기본키·대체키·외래키', '유일성·최소성'] },
          { id: '2-4-4', name: 'DB 반정규화', bookRef: '1권 2-122', keyPoints: ['반정규화 기법(테이블 병합·분할·추가, 중복 속성 추가)', '반정규화 고려사항'] },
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
