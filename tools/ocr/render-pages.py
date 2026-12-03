"""문제 페이지를 판독하기 좋은 크기(가로 1150px, 회색조 JPEG)로 렌더링한다.

사용법: python3 -I tools/ocr/render-pages.py <PDF> <출력 폴더> <쪽 범위...>
  예) python3 -I tools/ocr/render-pages.py book1.pdf work/qimg 11 14 17 61-86
다음 쪽(+1)도 함께 렌더링한다 — 문제·해설이 다음 쪽으로 이어지는 경우 판독용.
"""
import os
import subprocess
import sys
import tempfile

from PIL import Image

pdf, out, *specs = sys.argv[1:]
os.makedirs(out, exist_ok=True)
pages = set()
for s in specs:
    a, _, b = s.partition('-')
    pages.update(range(int(a), int(b or a) + 1))
pages |= {p + 1 for p in pages}

with tempfile.TemporaryDirectory() as tmp:
    for p in sorted(pages):
        r = subprocess.run(['pdftoppm', '-f', str(p), '-l', str(p), '-r', '200', '-gray', '-png', pdf, f'{tmp}/x'], capture_output=True)
        files = [f for f in os.listdir(tmp) if f.endswith('.png')]
        if r.returncode or not files:
            continue
        im = Image.open(os.path.join(tmp, files[0])).convert('L')
        w, h = im.size
        im.resize((1150, int(h * 1150 / w)), Image.LANCZOS).save(f'{out}/p{p:03d}.jpg', quality=82)
        for f in files:
            os.remove(os.path.join(tmp, f))
print(f'{len(pages)}쪽 렌더링 → {out}')
