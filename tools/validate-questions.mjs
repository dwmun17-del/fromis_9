#!/usr/bin/env node
// public/packs/*.json 문제 팩 형식 검사: node tools/validate-questions.mjs [파일...]
import fs from 'node:fs';
import path from 'node:path';

let files = process.argv.slice(2);
if (!files.length) {
  const dir = 'public/packs';
  files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.json') && f !== 'index.json').map((f) => path.join(dir, f)) : [];
}
if (!files.length) {
  console.log('검사할 문제 팩이 없습니다. (public/packs/*.json)');
  process.exit(0);
}
let failed = 0;
for (const f of files) {
  const pack = JSON.parse(fs.readFileSync(f, 'utf8'));
  const errs = [];
  if (pack.format !== 'jcg-qbank@1') errs.push('format 값 오류');
  const ids = new Set();
  for (const q of pack.questions ?? []) {
    if (ids.has(q.id)) errs.push(`${q.id}: 중복 id`);
    ids.add(q.id);
    if (![1, 2, 3, 4].includes(q.subject)) errs.push(`${q.id}: subject`);
    if (!Array.isArray(q.choices) || q.choices.length !== 4) errs.push(`${q.id}: 보기 수`);
    if (![1, 2, 3, 4].includes(q.answer)) errs.push(`${q.id}: answer`);
    if (!q.stem) errs.push(`${q.id}: stem`);
  }
  const by = [1, 2, 3, 4].map((s) => (pack.questions ?? []).filter((q) => q.subject === s).length);
  console.log(`${f}: ${pack.questions?.length ?? 0}문항 (과목별 ${by.join('/')}) ${errs.length ? `오류 ${errs.length}건` : 'OK'}`);
  errs.slice(0, 20).forEach((e) => console.log('  - ' + e));
  if (errs.length) failed++;
}
process.exit(failed ? 1 : 0);
