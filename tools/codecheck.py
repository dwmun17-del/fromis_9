# 코드 문제를 실제로 컴파일·실행해 출력이 정답 보기와 같은지 확인한다 (gcc, javac, python3 필요).
# 사용법: python3 -I tools/codecheck.py <문제 팩.json> <작업 폴더>
import json,re,subprocess,sys,os,tempfile
pack, work = sys.argv[1], sys.argv[2]
d=json.load(open(pack,encoding='utf-8'))
def strip_ln(code):
    lines=code.split('\n')
    if sum(1 for l in lines if re.match(r'^\d{2}( |$)',l))>=len(lines)*0.6:
        lines=[re.sub(r'^\d{2} ?','',l) for l in lines]
    return '\n'.join(l for l in lines if not l.strip().startswith('[') and '생략' not in l)
norm=lambda s: re.sub(r'\s+','',s)
res={'ok':[], 'mismatch':[], 'unknown':[]}
for q in d['questions']:
    c=q.get('code')
    if not c or not re.search(r'결과|출력|값은|실행',q['stem']): continue
    code=strip_ln(c)
    with tempfile.TemporaryDirectory(dir=work) as t:
        try:
            if 'System.out' in code:
                if 'class' not in code: res['unknown'].append((q['id'],'java-noclass')); continue
                m=re.search(r'public\s+class\s+(\w+)',code); name=m.group(1) if m else None
                if not name:
                    m=re.search(r'class\s+(\w+)[^{]*\{[^}]*static\s+void\s+main',code,re.S); name=m.group(1) if m else 'Main'
                    code=code
                open(f'{t}/{name}.java','w').write(code)
                r=subprocess.run(['javac',f'{name}.java'],cwd=t,capture_output=True,text=True,timeout=60)
                if r.returncode: res['unknown'].append((q['id'],'javac',r.stderr[:200])); continue
                r=subprocess.run(['java','-cp',t,name],capture_output=True,text=True,timeout=10)
            elif '#include' in code or 'printf' in code:
                if '#include' not in code: code='#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n'+code
                if 'main' not in code: res['unknown'].append((q['id'],'c-nomain')); continue
                open(f'{t}/a.c','w').write(code)
                r=subprocess.run(['gcc','-w','-o','a','a.c'],cwd=t,capture_output=True,text=True,timeout=60)
                if r.returncode: res['unknown'].append((q['id'],'gcc',r.stderr[:200])); continue
                r=subprocess.run([f'{t}/a'],capture_output=True,text=True,timeout=10)
            elif 'print' in code:
                open(f'{t}/a.py','w').write(code)
                r=subprocess.run(['python3','-I',f'{t}/a.py'],capture_output=True,text=True,timeout=10,cwd=t)
                if r.returncode: res['unknown'].append((q['id'],'py',r.stderr[-200:])); continue
            else:
                res['unknown'].append((q['id'],'lang')); continue
        except subprocess.TimeoutExpired:
            res['unknown'].append((q['id'],'timeout')); continue
        out=norm(r.stdout)
        hits=[i+1 for i,ch in enumerate(q['choices']) if norm(ch)==out]
        if not hits: hits=[i+1 for i,ch in enumerate(q['choices']) if out and norm(ch) and (out.endswith(norm(ch)) )]
        if q['answer'] in hits and len(hits)==1: res['ok'].append(q['id'])
        elif hits: res['mismatch'].append((q['id'],'out='+r.stdout[:80],'hits',hits,'ans',q['answer']))
        else: res['unknown'].append((q['id'],'nomatch','out='+r.stdout[:80], [x[:30] for x in q['choices']], q['answer']))
print('ok',len(res['ok']),'mismatch',len(res['mismatch']),'unknown',len(res['unknown']))
for m in res['mismatch']: print('MISMATCH',m)
for u in res['unknown']: print('UNK',u)
