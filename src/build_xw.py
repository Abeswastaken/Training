"""Crosswords page data. Run from src/ (build_all.py runs it with no arguments).

  python3 build_xw.py                     # rebuild dist/xw_core.js + dist/xw_data.js from the committed files
  python3 build_xw.py --words <folder>    # first import new word files (exported study notes) into crosswords/words.json

The raw word files stay OUT of this public repo: they carry private note links and file names.
Only topic, answer, clue and the source label text go into crosswords/words.json.
crossword.ts is the builder shared with the Obsidian plugin: keep it byte-identical so puzzle numbers match.
crossword.js is its tsc output, committed so the build needs no TypeScript; it is recompiled when the .ts changes.
"""
import hashlib,json,os,re,shutil,subprocess,sys
here=os.path.dirname(os.path.abspath(__file__));os.chdir(here)
X='crosswords/'
ts=open(X+'crossword.ts','rb').read();h=hashlib.sha256(ts).hexdigest()[:16]
js_path=X+'crossword.js'
def compiled_hash():
    try:return re.match(r'// ts-sha256:(\w+)',open(js_path).read()).group(1)
    except Exception:return None
if compiled_hash()!=h:
    tsc=shutil.which('tsc') or sys.exit('crossword.ts changed and tsc is not installed: npm i -g typescript, then run again')
    subprocess.run([tsc,'--target','es2020','--module','es2020','--outDir','/tmp/xw_tsc',X+'crossword.ts'],check=True)
    open(js_path,'w').write(f'// ts-sha256:{h} (generated from crossword.ts by build_xw.py; do not edit)\n'+open('/tmp/xw_tsc/crossword.js').read())
    print('compiled crossword.ts')
if '--words' in sys.argv:
    src=sys.argv[sys.argv.index('--words')+1]
    files=[]
    for f in sorted(os.listdir(src)):
        if not f.endswith('.md') or 'TEST' in f:continue
        t=open(os.path.join(src,f),encoding='utf-8').read()
        fm=re.match(r'---\n(.*?)\n---',t,re.S)
        if not fm or not re.search(r'^\s*(tags:.*\bcrossword\b|-\s*crossword\s*$)',fm.group(1),re.M):continue
        files.append(os.path.join(src,f))
    if not files:sys.exit('no crossword word files in '+src)
    # one file per subject: a second copy (e.g. "Crossword-HVAC (1).md") would double every word and break puzzle numbers
    subj={}
    for f in files:
        for s in set(re.findall(r'^#crossword/([^/\s]+)',open(f,encoding='utf-8').read(),re.M)):
            if s in subj:sys.exit(f'two files hold subject {s}: {os.path.basename(subj[s])} and {os.path.basename(f)}. Keep one.')
            subj[s]=f
    bad=0
    for f in files:
        r=subprocess.run([sys.executable,'-I',X+'check_crossword.py',f],capture_output=True,text=True)
        print(os.path.basename(f)+': '+r.stdout.strip().splitlines()[0])
        if not re.search(r'rejected 0\b',r.stdout):print(r.stdout);bad=1
    if bad:sys.exit('word files have rejected entries (above): fix them in the notes and export again')
    data=subprocess.run(['node',X+'make_data.mjs',js_path,*files],capture_output=True,text=True,check=True).stdout
    open(X+'words.json','w').write(data+'\n')
    d=json.loads(data);print(f'words.json: {len(d["e"])} entries, {len(d["decks"])} topics from',', '.join(os.path.basename(f) for f in files))
core=open(js_path).read()
core=re.sub(r'^//.*\n','',core,count=1)
core=re.sub(r'^export ','',core,flags=re.M)
assert 'export' not in re.sub(r'"[^"\n]*"','',core),'unexpected export left in crossword.js'
os.makedirs('dist',exist_ok=True)
open('dist/xw_core.js','w').write('/* crossword builder (crosswords/crossword.ts) */\n'+core)
data=open(X+'words.json').read().strip()
# the lessons for each topic, with their titles. A topic or a lesson that doesn't exist stops the build
from build_lessons import LESSONS
from part_lessons import TOPIC_LESSONS
title={p:t for sl,t,p,fs in LESSONS};decks=set(json.loads(data)['decks'])
for t,l in TOPIC_LESSONS.items():
    assert 'crossword/'+t in decks,t
    for p in l:assert p in title,(t,p)
open('dist/xw_data.js','w').write('const XW_DATA='+data+';\nconst XW_READ='+json.dumps({t:[[title[p],p] for p in l] for t,l in TOPIC_LESSONS.items()},ensure_ascii=False,separators=(',',':'))+';\n')
print('xw data written')
