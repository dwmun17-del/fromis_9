#!/usr/bin/env node
// PC에서 더블클릭으로 여는 단일 HTML 파일을 만든다 (앱 + 문제 팩을 한 파일에 담음).
// 사용법: npm run build && node tools/build-standalone.mjs <출력.html> [팩 폴더 (기본 public/packs)]
// 팩 폴더에 index.json 이 없으면 자체 제작 샘플 문제만 담긴다.
// 교재 팩이 들어간 결과 파일은 저작물을 포함하므로 공개 저장소·웹에 올리지 말 것.
import fs from 'node:fs';
import path from 'node:path';

const [outFile, packDir = 'public/packs'] = process.argv.slice(2);
if (!outFile) {
  console.error('사용법: node tools/build-standalone.mjs <출력.html> [팩 폴더]');
  process.exit(1);
}
const dist = 'dist';
const read = (f) => fs.readFileSync(path.join(dist, f), 'utf8');
let html = read('index.html');

// CSS·JS 파일을 문서 안으로 옮긴다 (file:// 에서 열어도 동작하도록)
html = html.replace(/<link rel="stylesheet"[^>]*href="\.\/(assets\/[^"]+\.css)"[^>]*>/g, (_, f) => `<style>${read(f).replace(/<\/style/gi, '<\\/style')}</style>`);
html = html.replace(/<script type="module"[^>]*src="\.\/(assets\/[^"]+\.js)"[^>]*><\/script>/g, (_, f) => {
  const js = read(f);
  if (js.includes('<!--')) {
    console.error(`${f}: "<!--" 가 들어 있어 <script> 안에 그대로 넣을 수 없습니다.`);
    process.exit(1);
  }
  return `<script type="module">${js.replace(/<\/script/gi, '<\\/script')}</script>`;
});
const left = html.match(/(?:src|href)="\.\/assets\/[^"]+"/g);
if (left) {
  console.error('옮기지 못한 파일 참조:', left);
  process.exit(1);
}

// 문제 팩을 JSON 데이터 블록으로 담는다 (src/lib/bank.ts 의 readBundledPacks 가 읽음)
const packs = [];
const indexFile = path.join(packDir, 'index.json');
if (fs.existsSync(indexFile)) {
  for (const name of JSON.parse(fs.readFileSync(indexFile, 'utf8'))) {
    const file = path.join(packDir, name);
    if (fs.existsSync(file)) packs.push(JSON.parse(fs.readFileSync(file, 'utf8')));
    else console.warn(`팩 파일 없음: ${file}`);
  }
}
if (packs.length) {
  const data = JSON.stringify(packs).replace(/</g, '\\u003c');
  html = html.replace('</head>', () => `<script type="application/json" id="bundled-packs">${data}</script>\n</head>`);
}

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, html);
const count = packs.reduce((n, p) => n + p.questions.length, 0);
const mb = (fs.statSync(outFile).size / 1024 / 1024).toFixed(1);
console.log(`${outFile} (${mb}MB) — 팩 ${packs.length}개 · 교재 문제 ${count}문항${packs.length ? '' : ' (샘플만)'}`);
