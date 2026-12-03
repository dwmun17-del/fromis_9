#!/bin/bash
# 스캔 PDF 한 쪽을 300dpi 회색조 PNG로 렌더링하고 Tesseract(kor+eng)로 OCR 한다.
# 사용법: tools/ocr/ocr.sh <PDF> <이미지 폴더> <텍스트 폴더> <쪽 번호>
# 전체: seq 1 378 | xargs -P4 -I{} tools/ocr/ocr.sh book.pdf img txt {}
# usage: ocr.sh PDF IMGDIR TXTDIR PAGE
PDF=$1; IMG=$2; TXT=$3; P=$4
N=$(printf "%03d" $P)
[ -s "$TXT/p$N.txt" ] && exit 0
pdftoppm -f $P -l $P -r 300 -gray -png "$PDF" "$IMG/tmp$N" >/dev/null 2>&1
F=$(ls $IMG/tmp$N*.png | head -1)
mv "$F" "$IMG/p$N.png"
OMP_THREAD_LIMIT=1 tesseract "$IMG/p$N.png" "$TXT/p$N" -l kor+eng --psm 3 >/dev/null 2>&1
