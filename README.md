# 정처기 필기 CBT — 2027 정보처리기사 필기 학습 지원 시스템

2027년 개정 출제기준(적용기간 2027.1.1 ~ 2029.12.31)에 맞춘 정보처리기사 필기 학습 웹앱입니다.
엑셀퀘스트 CBT의 「컴활 1급 필기」 대시보드 구성(학습 단계 진행 → 이론 → 과목별 문제풀이 → 기출 회차별 → 실전 모의고사 → 오답노트, 시험 달력, 기출 출제 비중, 합격 가이드)을 참고했습니다.

## 2027 개정 핵심

| 항목 | ~2026 | 2027~ |
|---|---|---|
| 과목 | 5과목 | **4과목** (소프트웨어 설계 → 소프트웨어 개발로 통합) |
| 문항 / 시간 | 100문항 / 2시간 30분 | **80문항 / 2시간** |
| 합격 기준 | 과목당 40점, 평균 60점 | 동일 (과목당 8문항, 전체 48문항 이상) |

과목 구성: ① 소프트웨어 개발 ② 데이터베이스 구축 ③ 프로그래밍 언어 활용 ④ 정보시스템 구축 관리.
과목별 장·절은 2027 수제비 기본서 목차를 따릅니다(1·2과목은 1권, 3·4과목은 2권). 교재처럼 자료구조는 1과목 7장 「논리 데이터 저장소 확인」에, 「소프트웨어 개발방법론 활용」은 4과목 1장에 둡니다.

## 기능

- **대시보드**: 시험일 D-day와 학습 단계 진행(이론 30 → 문제풀이 70 → 모의고사 100), 학습 달력(공부한 날을 OMR 칸처럼 칠함), 기록에 따라 바뀌는 「다음 할 일」, 학습 순서 5단계, 과목별 예상 점수와 과락선(40)·합격선(60), 단원별 기출 출제 비중, 최근 학습량, 약점 단원, 합격 가이드
- **과목별 학습**: 출제기준 주요항목/세부항목별 핵심 키워드, 교재 쪽수, 학습 완료 체크, 단원별 문제 풀기
- **문제 풀기**: 과목·단원·출처·범위(안 푼/오답/북마크/약점 우선) 선택, 즉시 채점과 해설, 메모
- **기출 회차별**: 교재 문제의 출제 이력(예: 24년 2회)으로 회차별 시험지를 만들어 시간 재며 풀기, 회차별 최근·최고 점수
- **CBT 모의고사**: 실전 80문항·120분 또는 과목별 20문항·30분, OMR 답안 표기란, 숫자키 마킹, 자동 저장·이어 풀기, 과락 판정, 문항별 채점
- **오답노트·북마크**: 틀린 문제 자동 수집, 두 번 연속 맞히면 졸업, '외웠어요' 처리
- **학습 통계**: 과목·단원별 정답률, 30일 학습량, 모의고사 점수 추이
- **문제은행·데이터**: 문제 팩(JSON) 불러오기, 학습 기록 백업·복원

학습 기록은 브라우저 `localStorage`에만 저장됩니다(서버 없음).

## 실행

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/ 정적 파일 생성 (어느 정적 호스팅에나 배포 가능)
```

## 문제 데이터

- `src/data/sampleQuestions.ts` — 출제기준 키워드로 **새로 작성한** 샘플 106문항. 저장소에 포함되어 교재 없이도 모든 기능이 동작합니다.
- **교재 문제 팩** — 스캔한 교재에서 추출한 문제는 저작물이므로 **이 공개 저장소에 올리지 않습니다** (`.gitignore`의 `public/packs/`).
  로컬에서 `public/packs/`에 팩 파일과 `index.json`(`["파일명.json"]`)을 두면 앱이 자동으로 불러오고,
  배포된 사이트에서는 **문제은행·데이터 → 파일 선택**으로 불러오면 그 브라우저에 저장됩니다.

### 교재 스캔본 → 문제 팩 만들기

```bash
# 1) 분할 압축 해제 후 OCR — 쪽 번호 대응표용
seq 1 378 | xargs -P4 -I{} tools/ocr/ocr.sh book.pdf work/img work/txt {}
python3 -I tools/ocr/pagemap.py work/txt      # "PDF쪽 교재쪽" 대응 확인 → book-map 의 offset 결정

# 2) 문제 페이지 이미지 렌더링 (목차의 '지피지기 기출문제' 쪽 범위)
python3 -I tools/ocr/render-pages.py book.pdf work/qimg 11 14 17 61-86 ...

# 3) 쪽마다 문제 JSON 작성 (tools/ocr/TRANSCRIBE_PROMPT.md 형식) → work/qjson/pNNN.json

# 4) 팩으로 합치기 + 검증
node tools/build-pack.mjs work/qjson tools/book-map-vol1.json public/packs/sinagong-2027-vol1.json   # 1권: 1·2과목
node tools/build-pack.mjs work/qjson tools/book-map-vol2.json public/packs/sinagong-2027-vol2.json   # 2권: 3·4과목 + 유비무환
node tools/validate-questions.mjs
python3 -I tools/codecheck.py public/packs/sinagong-2027-vol2.json work/codecheck   # 코드 문제 실행 검증
```

`book-map-vol*.json`에는 PDF 쪽 → 교재 쪽 대응(`pdfToBook`)과 절별 기출문제 쪽 범위(`sections`)만 들어 있습니다.

## 구조

```
src/
  data/syllabus.ts         2027 출제기준(과목·주요항목·세부항목·핵심 키워드), 개정 비교표
  data/sampleQuestions.ts  자체 제작 샘플 문제
  lib/store.ts             학습 기록(localStorage)
  lib/bank.ts              문제은행(샘플 + 불러온 팩)
  lib/stats.ts             예상 점수·합격 판정·통계 계산
  lib/rounds.ts            기출 회차 묶기, 단원별 출제 비중
  lib/coach.ts             학습 단계 진행률, 「다음 할 일」 안내
  pages/                   대시보드, 과목별 학습, 문제 풀기, 기출 회차별, 모의고사, 오답노트, 통계, 개정 안내, 데이터
tools/                     OCR·판독·팩 생성·검증 스크립트
```
