# OCR 텍스트의 쪽 하단 표기(예: "3-56")를 읽어 PDF 쪽 → 교재 쪽 대응을 출력한다.
# 사용법: python3 -I tools/ocr/pagemap.py <텍스트 폴더> [부 번호들, 기본 12345]
import re, sys, os, json
txtdir = sys.argv[1]
files = sorted(f for f in os.listdir(txtdir) if f.endswith('.txt'))
res = {}
parts = sys.argv[2] if len(sys.argv) > 2 else '12345'
pat = re.compile(r'(?<![\d-])([' + parts + r'])\s*[-–]\s*(\d{1,3})(?![\d])')
for f in files:
    p = int(f[1:4])
    lines = [l.strip() for l in open(os.path.join(txtdir, f), encoding='utf-8') if l.strip()]
    tail = lines[-4:]
    found = None
    for l in reversed(tail):
        m = pat.search(l)
        if m and (any(k in l for k in ('활용', '관리', '구축', '특별', '기본서', '개발', '설계', '구현', '확인')) or len(l) < 40):
            found = f'{m.group(1)}-{m.group(2)}'
            break
    res[p] = found
# report
for p in sorted(res):
    print(p, res[p])
