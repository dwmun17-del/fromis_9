#!/usr/bin/env node
// 페이지별로 추출한 문제 JSON(qjson/pNNN.json)을 앱에서 불러올 수 있는 문제 팩으로 합친다.
// 사용법: node tools/build-pack.mjs <qjson 폴더> <book-map.json> <출력 파일>
import fs from 'node:fs';
import path from 'node:path';

const [dir, mapFile, outFile] = process.argv.slice(2);
if (!dir || !mapFile || !outFile) {
  console.error('사용법: node tools/build-pack.mjs <qjson 폴더> <book-map.json> <출력 파일>');
  process.exit(1);
}
const map = JSON.parse(fs.readFileSync(mapFile, 'utf8'));

const toBook = (pdf) => {
  const r = map.pdfToBook.find((x) => pdf >= x.from && pdf <= x.to);
  return r ? { part: r.part, page: pdf - r.offset } : null;
};
const sectionOf = (part, page) => map.sections.find((s) => s.part === part && page >= s.from && page <= s.to)?.section;

const files = fs.readdirSync(dir).filter((f) => /^p\d{3}\.json$/.test(f)).sort();
const questions = [];
const problems = [];
const seen = new Set();

for (const f of files) {
  const data = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  const book = toBook(data.pdfPage);
  if (!book) {
    problems.push(`${f}: 쪽 번호 매핑 없음`);
    continue;
  }
  const bookPage = `${book.part}-${book.page}`;
  for (const q of data.questions ?? []) {
    let subject, section, chapter;
    // '20년 1회, 4회' 처럼 연도가 생략된 회차는 앞 항목의 연도를 이어 붙인다
    let year = '';
    const history = (q.history ?? []).filter(Boolean).map((h) => {
      const m = String(h).trim().match(/^(\d{2})년\s*(\d)회$/);
      if (m) {
        year = m[1];
        return `${m[1]}년 ${m[2]}회`;
      }
      const only = String(h).trim().match(/^(\d)회$/);
      return only && year ? `${year}년 ${only[1]}회` : String(h).trim();
    });
    if (book.part === map.specialPart) {
      subject = map.chapterHeaderToSubject[(q.chapterHeader ?? '').trim()];
    } else {
      section = sectionOf(book.part, book.page);
      subject = section ? Number(section.split('-')[0]) : undefined;
      chapter = section?.split('-').slice(0, 2).join('-');
    }
    const no = String(q.no).padStart(2, '0');
    const id = `${map.idPrefix}-${bookPage}${book.part === map.specialPart ? `-s${subject}` : ''}-${no}`;
    const where = `${f} ${no}번`;
    if (!subject) problems.push(`${where}: 과목을 정할 수 없음 (chapterHeader=${q.chapterHeader})`);
    if (!Array.isArray(q.choices) || q.choices.length !== 4) problems.push(`${where}: 보기 ${q.choices?.length ?? 0}개`);
    if (![1, 2, 3, 4].includes(q.answer)) problems.push(`${where}: 정답 값 ${q.answer}`);
    if (!q.stem) problems.push(`${where}: 문제 없음`);
    if (seen.has(id)) problems.push(`${where}: 중복 id ${id}`);
    if (q.note) problems.push(`${where}: [메모] ${q.note}`);
    if (!subject || seen.has(id) || q.choices?.length !== 4 || ![1, 2, 3, 4].includes(q.answer)) continue;
    seen.add(id);
    questions.push({
      id,
      subject,
      ...(chapter ? { chapter, section } : {}),
      stem: q.stem.trim(),
      ...(q.code ? { code: q.code.replace(/\s+$/, '') } : {}),
      choices: q.choices.map((c) => String(c).trim()),
      answer: q.answer,
      ...(q.explanation ? { explanation: q.explanation.trim() } : {}),
      history: book.part === map.specialPart ? [map.specialTag, ...history] : history,
      origin: 'book',
      ref: `${map.refPrefix} ${bookPage}쪽`,
    });
  }
}

const pack = {
  format: 'jcg-qbank@1',
  id: map.packId,
  title: map.title,
  description: map.description,
  createdAt: new Date().toISOString(),
  questions,
};
fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, JSON.stringify(pack, null, 1));

const bySubject = [1, 2, 3, 4].map((s) => `${s}과목 ${questions.filter((q) => q.subject === s).length}`).join(', ');
console.log(`문제 ${questions.length}개 → ${outFile} (${bySubject})`);
if (problems.length) {
  console.log(`\n확인 필요 ${problems.length}건:`);
  problems.forEach((p) => console.log(' - ' + p));
}
