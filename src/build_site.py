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
import html as _html
_home=open('home.html').read()
# meta description for each card page: the card's own one-line summary on the home page
CARD_DESC={m.group(2):re.sub(r'<[^>]+>','',m.group(1)) for m in re.finditer(r'<h3>[^<]*</h3><p>(.*?)</p>.*?<div class="path"><span>/([a-z0-9-]+)</span>',_home,flags=re.S)}
def meta_desc(t):return '<meta name="description" content="'+_html.escape(_html.unescape(t).strip(),quote=True)+'">\n' if t else ''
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
    head,body=wrap(s)
    desc=CARD_DESC.get(d) or 'A hot water and steam boiler simulator for HVAC apprentices: run it, change the settings, break a part and find the fault.'
    page='<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'+meta_desc(desc)+head+'\n'+CRUMB_CSS+lnav(d)+'</head>\n<body>\n'+crumb(name)+body+lesson_row(d)+'\n</body>\n</html>\n'
    os.makedirs(f'{OUT}/{d}',exist_ok=True);open(f'{OUT}/{d}/index.html','w').write(page)
def lead_of(files):
    for f in files[::-1]:
        m=re.search(r'lead:"([^"]*)"',open(f).read())
        if m:return m.group(1)
    return ''
# lesson pages (built by build_lessons.py)
for slug,title,path,files in LESSONS+TOOLS:
    s=open(T+f'lesson-{slug}.html').read()
    s=re.sub(r'<title>(.*?) FB-Enable</title>',r'<title>\1 | HVAC '+('Trainers' if (slug,title,path,files) in TOOLS else 'Lessons')+'</title>',s,count=1)
    head,body=wrap(s)
    page='<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'+meta_desc(CARD_DESC.get(path) or lead_of(files))+head+'\n</head>\n<body>\n'+body+'\n</body>\n</html>\n'
    os.makedirs(f'{OUT}/{path}',exist_ok=True);open(f'{OUT}/{path}/index.html','w').write(page)
# old /boiler-trainer/<lesson>/ URLs forward to the lesson's new folder
for sl,t,p,fs in LESSONS:
    if p.split('/')[0] in ('hydronics','steam'):
        os.makedirs(f'{OUT}/boiler-trainer/{p.split("/")[1]}',exist_ok=True)
        open(f'{OUT}/boiler-trainer/{p.split("/")[1]}/index.html','w').write(f'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Moved</title><link rel="canonical" href="/{p}/"><meta http-equiv="refresh" content="0; url=/{p}/"></head><body><p>This lesson moved to <a href="/{p}/">/{p}/</a>.</p></body></html>\n')
# home
h=open('home.html').read()
h=re.sub(r'\s*<div class="mock">.*?</div>\n','\n',h,count=1,flags=re.S)
for d,url in [('refrigeration','LYU9ZjW3aQ8bJqC5Q5iszU'),('heating','Q5JVax7hThLeunQarc1fvT'),('controls','DamkVP1NTQ6rKw4SjNqyjo'),('wiring','5Bee3Hzv2vQscFB31JCkiD'),('ladder','VH5NNdtGGCvp2cR1wgf12J'),('threephase','SCKwfycGjKMTrXEVSF9ovd'),('motors','4SWomubu3YxGtYdp8TAWfW'),('airflow','7UT14W2drD8bSnHt5RJZrb'),('combustion','X1A5NuSUnAPLiaQyNFFTo4'),('chiller','FwymfU92pf9g7su4G34psU'),('hx','QHZgqT4nHpHyFkXHjksrNS')]:
    a=f'href="https://claude.ai/artifact/{url}" target="_blank" rel="noopener"'
    assert a in h,d; h=h.replace(a,f'href="/{d}/"')
assert 'claude.ai' not in h

# "What's inside" bullets on each home card: the trainer's own system tabs, then its main tools.
# Tabs are read from the built page, so new tabs show up here without editing this list.
EXTRA={'refrigeration':['Gauges, PT charts and six refrigerants','Service calls and hidden faults'],
 'heating':['Cutaways to tap, board flash codes, draft, flame signal, temperature rise','Oil: smoke, CO₂, draft and pump pressure','50 service calls that need proof, plus hidden faults'],
 'boiler-trainer':['<b>Tabs:</b> Hot water, Steam, Reducing station, Trap station','A two-story house with a cut-open boiler you can run','48 service calls: take readings, test, then name the fault','Explosions, dry firing and water hammer in slow motion'],
 'airflow':['Manometer, flow hood and thermo-hygrometers you place yourself','Test sheet: static budget, blower curve and psychrometric chart, filled in as you measure','16 service calls that need proof, plus hidden faults','PSC or constant-airflow ECM blower, iced coil, tripped limit'],
 'combustion':['Manometer and stopwatch on the gas piping, natural gas or propane','Furnace and water heater on one chimney: analyzer, draft, smoke test and worst-case CAZ test','23 service calls that need proof, plus hidden faults'],
 'chiller':['Chiller, tower and pumps with your own tools on them','Log sheet: approaches, lift, kW per ton, heat balance','21 service calls that need proof, plus hidden faults'],
 'hx':['11 exchangers cut open and running, each with a temperature graph to drag along','Thermometers, gauges, manometer and flow meter you place yourself, and a test sheet that works out the rest','91 service calls that need proof, plus hidden faults','Backflush a plate, thaw a core, see where water drops out of flue gas'],
 'controls':['Gauge, thermometer, meter and amp clamp you place yourself, and a test sheet','71 service calls that need proof, plus hidden faults','PID tuning on live curves, then rooms with a complaint','Calibration bench: Honeywell TP970/TP971, JCI T-4002, Siemens TH 192, TK-1001/1101, and a fail-safe check'],
 'wiring':['Air conditioner, air handler, furnace, heat pump, walk-in, freezer defrost, hard start kit, boiler zones, start-stop','Every board is also a ladder diagram, and the ladder draws itself','12 build jobs, 12 meter exercises, 153 service calls that need proof','Your own board: checked for mistakes, saved, shared by link'],
 'ladder':['Ten ladders that run: start-stop, air conditioner, lockout, two furnaces, boiler, freezer, heat pump, two pumps, makeup air','Reading practice, and 15 ladders to draw yourself, tested by running them','178 service calls that need proof','Your own ladder: checked for mistakes, saved, shared by link'],
 'threephase':['Nine starters that run: start-stop, Hand-Off-Auto, reversing, two motors in order, wye-delta, part-winding, rooftop unit, duct heater, jog','Every board is also a schematic, power circuit and control ladder, and it draws itself','17 build jobs, 14 meter exercises, 159 service calls that need proof','Your own board: checked for mistakes, saved, shared by link'],
 'motors':['Five drives and a nine-lead motor that run: 0-10 V, 4-20 mA with PID, damper interlock, cooling tower, bypass','A keypad with its real menus, and a meter with amps, mA, diode test and megger','14 build jobs, 14 meter exercises, 142 service calls that need proof','Your own board: checked for mistakes, saved, shared by link'],
 'mini-split':['<b>Tabs:</b> Run it, Look inside, Service calls, Error codes','1 to 4 wall heads on a working remote, with frost and defrost in winter','19 faults, 22 service calls, gauges, probes and a meter'],
 'carlyle-06d':['<b>Tabs:</b> Run it, Look inside, Take it apart, Service calls, Specs','Start-up, pump-down valve test, unloader and oil switch on a running compressor','Valve plate and bearing head jobs with tools, torques and consequences','12 service calls that need proof'],
 'psychrometrics':['<b>Tabs:</b> Read the air, Before and after, Mixed air, Air handler, Practice','Drag a point, or type any two readings, at your elevation','An air handler with four valves, and its path on the chart','Blank charts to print'],
 'ph-chart':['<b>Tabs:</b> Chart, Calculator, Property table, Practice','R-410A, R-454B, R-32, R-22, R-134a and R-404A','Calculator laid out like the class P/E sheet, with both methods side by side']}
EXTRA['hydronics']=['Hot water boiler with circulator, zone valves, expansion tank and air separator','Move a pressure gauge and a thermometer around the pipes','13 service calls, 17 faults, boiler explosion and dry firing']
EXTRA['steam']=['<b>Tabs:</b> Steam, Reducing station, Trap station','Two-pipe or one-pipe, with or without the Hartford loop','100 to 15 psi reducing station and a steam trap station, cut open','35 service calls: gauge glass, test valve, blow-off, thermometer']
EXTRA['steam-traps']=['<b>Tabs:</b> Cut open, Which one?, Test round, Size and cost','13 traps to run and to break, each also from outside','A test round past 8 traps, with new faults every time','Sizes from a maker\'s table, and what a bad trap costs']
EXTRA['pneumatics']=['Nine systems to run and to break, with a chart of the last hour','11 build jobs and 20 ways to pipe a 3-way valve, tested on the spot','35 service calls that need proof','Your own board: 49 parts for air, water, duct and wires, a build check, a diagram to print, a link to share']
EXTRA['ecm']=['<b>Tabs:</b> Run it, Inside the motor, Plugs and meter, Service calls, Bench test and field card']
def tabs_of(d):
    if d in ONLY:return []
    f={'boiler-trainer':'boiler'}.get(d,d)
    try:s=open(f'dist/{f}-trainer.html').read()
    except FileNotFoundError:return []
    row=re.search(r'<div class="seg"[^>]*aria-label="(?:Simulator|Part of this page)"[^>]*>(.*?)</div>',s,re.S)
    return re.findall(r'<button[^>]*>([^<]+)<',row.group(1)) if row else []
for d in EXTRA:
    t=tabs_of(d)
    li=([f'<li><b>Tabs:</b> {", ".join(t)}</li>'] if len(t)>1 else [])+[f'<li>{x}</li>' for x in EXTRA[d]]
    h=h.replace(f'<!--inside:{d}-->','<ul class="inside">'+''.join(li)+'</ul>')
assert '<!--inside:' not in h
# System rows: header, then the simulator card beside its lesson tiles.
NAMES={d:n for d,f,n in SITES}
NAMES['chiller']='Chiller and cooling tower';NAMES['combustion']='Combustion and gas';NAMES['ph-chart']='P-H charts';NAMES['mini-split']='Mini-splits';NAMES['carlyle-06d']='Carlyle 06D compressor';NAMES['psychrometrics']='Psychrometrics';NAMES['steam-traps']='Steam traps';NAMES['ecm']='ECM blower motors'
def sysblock(d,card):
    ls=[(t,p,fs) for sl,t,p,fs in section(d)]
    if not ls:return None
    tiles=''.join(f'<a class="ltile" href="/{p}/"><span class="ln">Lesson {i+1}</span><b>{t}</b><p>{lead_of(fs)}</p><em>/{p}</em></a>' for i,(t,p,fs) in enumerate(ls))
    cnt=f'{len(ls)} lesson'+('s' if len(ls)!=1 else '')
    return f'      <div class="sys">\n'+card+f'      <details class="les"><summary>{cnt}</summary><div class="lessons">{tiles}</div></details></div>\n'
# Every card stays in the grid. A card with lessons gets a folded "N lessons" bar under it; opening it widens that card to a full row.
def regroup(m):
    cards=re.findall(r'      <a class="card" href="/([a-z0-9-]+)/">.*?</a>\n',m.group(1),flags=re.S)
    full=re.findall(r'(      <a class="card" href="/[a-z0-9-]+/">.*?</a>\n)',m.group(1),flags=re.S)
    assert len(cards)==len(full)
    return '<div class="grid">\n'+''.join(sysblock(d,c) or c for d,c in zip(cards,full))+'    </div>\n'
h=re.sub(r'<div class="grid">\n(.*?)    </div>\n(?=  </section>)',regroup,h,flags=re.S)
# What's new: the newest 3 as one-line expandable bullets on the home page, everything on /whats-new/.
_i=h.index('<section class="news"');_j=h.index('</section>',_i)+10
NEWS=re.findall(r'<li data-s="([^"]*)"><time datetime="([^"]+)">([^<]+)</time><span>(.*?)</span></li>',h[_i:_j],flags=re.S)
assert len(NEWS)==h[_i:_j].count('<li'),'every What\'s new entry needs data-s'
h=h[:_i]+'<section class="news" aria-labelledby="new">\n    <div class="newsHead"><h2 id="new">What\'s new</h2><a href="/whats-new/">Full change log →</a></div>\n'+''.join(f'    <details class="nw"><summary><time datetime="{d}">{l}</time><span>{s_}</span></summary><p>{x}</p></details>\n' for s_,d,l,x in NEWS[:3])+'  </section>'+h[_j:]
THEME_JS='<script>try{const t=localStorage.getItem("hvac-theme");if(t)document.documentElement.dataset.theme=t}catch(e){}</script>'
_style=h[:h.index('</style>')+8].replace('<title>HVAC Trainers Home</title>','<title>What\'s new | HVAC Trainers</title>')
_log=''.join(f'<article><time datetime="{d}">{l}, {d[:4]}</time><h3>{s_}</h3><p>{x}</p></article>\n' for s_,d,l,x in NEWS)
os.makedirs(f'{OUT}/whats-new',exist_ok=True)
open(f'{OUT}/whats-new/index.html','w').write('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'+meta_desc('Every change to the HVAC Trainers site, newest first.')+_style+'\n'+THEME_JS+'\n</head>\n<body>\n<main class="wrap">\n  <header class="plate"><i></i><i></i><i></i><i></i>\n    <a class="backHome" href="/">← All trainers</a>\n    <h1>What\'s new</h1>\n    <p class="lede">Every change to the site, newest first.</p>\n  </header>\n  <section class="log" aria-label="Change log">\n'+_log+'  </section>\n</main>\n</body>\n</html>\n')
h=h.replace('<!--nlessons-->',str(len(LESSONS)))
h=h.replace('<!--ncards-->',str(len(re.findall(r'<a class="card" href="/[a-z0-9-]+/">',h))))
h=h.replace('<title>HVAC Trainers Home</title>','<title>HVAC Trainers</title>')
_lede=re.search(r'<p class="lede">(.*?)</p>',h,flags=re.S).group(1)
open(f'{OUT}/index.html','w').write('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'+meta_desc(_lede)+h.replace('</style>','</style>\n'+THEME_JS+'\n</head>\n<body>',1)+'\n</body>\n</html>\n')
open(f'{OUT}/CNAME','w').write('training.colvinj.com\n')
open(f'{OUT}/.nojekyll','w').write('')  # plain HTML site: skip GitHub's Jekyll step
NF_CSS=':root{color-scheme:light dark;--bg:#e7e9ea;--card:#fbfaf7;--ink:#1d262c;--mut:#4f5a61;--brass:#86601a}@media(prefers-color-scheme:dark){:root{--bg:#14191c;--card:#1f262b;--ink:#e8ecee;--mut:#aab4ba;--brass:#d2a24c}}body{margin:0;min-height:100vh;display:grid;place-items:center;background:var(--bg);color:var(--ink);font:16px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}main{max-width:26rem;margin:1rem;padding:1.6rem 1.8rem;background:var(--card);border-radius:10px;box-shadow:0 2px 10px #0002}h1{margin:0 0 .4rem;font-size:1.4rem}p{margin:.4rem 0;color:var(--mut)}a{color:var(--brass);font-weight:700}'
open(f'{OUT}/404.html','w').write('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found | HVAC Trainers</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="8; url=/"><style>'+NF_CSS+'</style></head><body><main><h1>Page not found</h1><p>This page does not exist or has moved.</p><p><a href="/">Go to all trainers</a></p><p>You will be taken there in a few seconds.</p></main></body></html>\n')
print('site written')
