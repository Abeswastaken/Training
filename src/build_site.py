import re,os,shutil
T='dist/'
OUT='..'  # the repo root is the published site
CRUMB_CSS='<style>.lesW{padding-top:0!important}.lesW h2{font:700 14px var(--display);letter-spacing:.12em;text-transform:uppercase;color:var(--brass-t);margin:0}.lesW ol{margin:0;padding:10px 14px 10px 36px;background:var(--paper);border:1px solid var(--panel-edge);border-radius:8px;display:grid;gap:0 30px}.lesW li{font-size:15px;line-height:1.35;padding:6px 0;color:var(--muted)}.lesW a{color:var(--cold-t)}@media (min-width:760px){.lesW ol{grid-template-columns:1fr 1fr}}.crumb{display:flex;gap:6px;align-items:center;font:600 13px "Barlow Condensed","Arial Narrow",system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;padding:8px max(16px,env(safe-area-inset-left,0px)) 0;color:var(--muted,#5b666d)}.crumb a{color:#816021;color:color-mix(in srgb,var(--brass,#9a6f1f) 80%,var(--ink,#1d2327));text-decoration:none}.crumb a:hover,.crumb a:focus-visible{text-decoration:underline}</style>\n'
def crumb(name):return f'<nav class="crumb" aria-label="Breadcrumb"><a href="/">← All trainers</a><span aria-hidden="true">/</span><span>{name}</span></nav>\n'
def wrap(frag):
    m=re.search(r'<title>.*?</title>',frag)
    i=frag.index('<style>');j=frag.index('</style>',i)+8
    head=frag[:j];body=frag[j:]
    return head,body
from build_home import CARDS,desc,lead_of,head_tags,LAST_JS,write as write_home
def top(path,s,text):
    """head of a page from its fragment: title and styles as built, then what the browser tab, search engines and shared links need"""
    head,body=wrap(s);title=re.search(r'<title>(.*?)</title>',head).group(1)
    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n<meta name="description" content="'+_html.escape(text,quote=True)+'">\n'+head_tags(path,_html.unescape(title),text)+head+'\n',body
import html as _html
SITES=[('refrigeration','refrigeration-trainer.html','Refrigeration'),('heating','heating-trainer.html','Heating'),('controls','controls-trainer.html','Controls'),
 ('wiring','wiring-trainer.html','Wiring Board'),('pneumatics','pneumatics-trainer.html','Pneumatic Builder'),('ladder','ladder-trainer.html','Ladder Builder'),('threephase','threephase-trainer.html','3-Phase Motor Control'),('motors','motors-trainer.html','Motors + VFD'),('boiler-trainer','boiler-trainer.html','Boiler'),('airflow','airflow-trainer.html','Airflow'),('combustion','combustion-trainer.html','Combustion and Gas'),('chiller','chiller-trainer.html','Chiller and Cooling Tower'),('hx','hx-trainer.html','Heat Exchangers')]
# Hydronics and Steam: the boiler trainer locked to one system (the combined page stays at /boiler-trainer/ for old links).
from build_lessons import LESSONS,TOOLS,section
from part_lessons import PART_LESSONS,BENCH_LESSONS
import json
_LT={p:t for sl,t,p,fs in LESSONS}
for _s,_m in {**PART_LESSONS,**BENCH_LESSONS}.items():
    for _k,_l in _m.items():
        for _p in _l:assert _p in _LT,(_s,_k,_p)
# lesson links under every trainer: its own section, or the lessons that go with it
WITH={'boiler-trainer':['hydronics','steam'],'pneumatics':['controls']}
def lesson_row(d):
    ls=[]
    for x in WITH.get(d,[d]):ls+=[l for l in section(x) if l not in ls]
    if d=='pneumatics':ls=[l for l in ls if l[2] in ('controls/pneumatic-basics','controls/spring-ranges','controls/sequencing')]
    if not ls:return ''
    return '<nav class="wrap lesW" aria-labelledby="lesH"><h2 id="lesH">Lessons that go with this trainer</h2><ol>'+''.join(f'<li><a href="/{p}/">{t}</a></li>' for sl,t,p,fs in ls)+'</ol></nav>\n'
SIM_IDS={'refrigeration':['split','hp','cooler','freezer'],'heating':['furnace','oil','ahu'],'controls':['pneu','ddc','hw','mau','rel'],'airflow':['air'],'combustion':['gas','burn'],'chiller':['chill'],'hx':['xpipe','xgask','xbraz','xshel','xstm','xcoax','xcoil','xtank','xhrv','xahr','xfurn'],'boiler-trainer':['hyd','steam','prv','trp'],'hydronics':['hyd'],'steam':['steam','prv','trp']}
def lnav(d):
    ids=SIM_IDS.get(d,[]);links=lambda m:{k:[[_LT[p],f'/{p}/'] for p in l] for k,l in m.items()}
    nav={'parts':{i:links(PART_LESSONS[i]) for i in ids}} if ids else {'types':links(BENCH_LESSONS[d])} if d in BENCH_LESSONS else None
    return '<script>window.LNAV='+json.dumps(nav,ensure_ascii=False,separators=(',',':'))+'</script>\n' if nav else ''
ONLY={'hydronics':('hyd','Hydronic Boiler Trainer','.seg[aria-label="Simulator"]'),'steam':('steam','Steam Boiler Trainer','#simHyd')}
SITES+=[('hydronics','boiler-trainer.html','Hydronics'),('steam','boiler-trainer.html','Steam')]
for d,f,name in SITES:
    s=open(T+f).read()
    if d in ONLY:
        sim,h1,hide=ONLY[d]
        a='cur=SIMS[startSim]||HYD;switchSim(cur.id);';assert s.count(a)==1,d
        s=s.replace(a,f'cur=SIMS["{sim}"];switchSim(cur.id);')
        s=s.replace('<title>Boiler Trainer FB-Enable</title>',f'<title>{h1} FB-Enable</title>',1).replace('<h1>Boiler Trainer ',f'<h1>{h1} ',1)
        s=s.replace('</style>',hide+'{display:none!important}\n</style>',1)
    s=s.replace('<small style="font-size:12px;color:var(--muted);letter-spacing:.08em">FB-Enable</small>','')
    s=re.sub(r'<title>(.*?) FB-Enable</title>',r'<title>\1</title>',s,count=1)
    assert '>FB-Enable<' not in s and 'FB-Enable</title>' not in s,f
    head,body=top(d,s,desc(d) if d in CARDS else 'A hot water and steam boiler simulator for HVAC apprentices: run it, change the settings, break a part and find the fault.')
    page=head+CRUMB_CSS+lnav(d)+'</head>\n<body>\n'+crumb(name)+body+lesson_row(d)+LAST_JS+'</body>\n</html>\n'
    os.makedirs(f'{OUT}/{d}',exist_ok=True);open(f'{OUT}/{d}/index.html','w').write(page)
# lesson pages (built by build_lessons.py)
for slug,title,path,files in LESSONS+TOOLS:
    s=open(T+f'lesson-{slug}.html').read()
    s=re.sub(r'<title>(.*?) FB-Enable</title>',r'<title>\1 | HVAC '+('Trainers' if (slug,title,path,files) in TOOLS else 'Lessons')+'</title>',s,count=1)
    head,body=top(path,s,desc(path) if path in CARDS else lead_of(files))
    page=head+'</head>\n<body>\n'+body+LAST_JS+'</body>\n</html>\n'
    os.makedirs(f'{OUT}/{path}',exist_ok=True);open(f'{OUT}/{path}/index.html','w').write(page)
# old /boiler-trainer/<lesson>/ URLs forward to the lesson's new folder
for sl,t,p,fs in LESSONS:
    if p.split('/')[0] in ('hydronics','steam'):
        os.makedirs(f'{OUT}/boiler-trainer/{p.split("/")[1]}',exist_ok=True)
        open(f'{OUT}/boiler-trainer/{p.split("/")[1]}/index.html','w').write(f'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Moved</title><link rel="canonical" href="/{p}/"><meta http-equiv="refresh" content="0; url=/{p}/"></head><body><p>This lesson moved to <a href="/{p}/">/{p}/</a>.</p></body></html>\n')
# home page, change log, sitemap; the icons and the pictures for shared links (tests/mkpics.js draws them)
write_home(OUT)
for f in os.listdir('pics'):
    if os.path.isdir('pics/'+f):shutil.copytree('pics/'+f,f'{OUT}/{f}',dirs_exist_ok=True)
    else:shutil.copy('pics/'+f,f'{OUT}/{f}')
open(f'{OUT}/CNAME','w').write('training.colvinj.com\n')
open(f'{OUT}/.nojekyll','w').write('')  # plain HTML site: skip GitHub's Jekyll step
NF_CSS=':root{color-scheme:light dark;--bg:#e7e9ea;--card:#fbfaf7;--ink:#1d262c;--mut:#4f5a61;--brass:#86601a}@media(prefers-color-scheme:dark){:root{--bg:#14191c;--card:#1f262b;--ink:#e8ecee;--mut:#aab4ba;--brass:#d2a24c}}body{margin:0;min-height:100vh;display:grid;place-items:center;background:var(--bg);color:var(--ink);font:16px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}main{max-width:26rem;margin:1rem;padding:1.6rem 1.8rem;background:var(--card);border-radius:10px;box-shadow:0 2px 10px #0002}h1{margin:0 0 .4rem;font-size:1.4rem}p{margin:.4rem 0;color:var(--mut)}a{color:var(--brass);font-weight:700}'
open(f'{OUT}/404.html','w').write('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found | HVAC Trainers</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="8; url=/"><style>'+NF_CSS+'</style></head><body><main><h1>Page not found</h1><p>This page does not exist or has moved.</p><p><a href="/">Go to all trainers</a></p><p>You will be taken there in a few seconds.</p></main></body></html>\n')
print('site written')
