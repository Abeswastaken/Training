"""The home page and /whats-new/, made by build_site.py: home_data.py (sections, cards), home_art.py (pictures), news.html (what's new), site_index.json (what the search knows), home.css, home.js."""
import re,json,html,os
import home_art as A
from home_data import SECTIONS,CARDS,ALSO,WORDS
from build_lessons import LESSONS,section
URL='https://training.colvinj.com'
INDEX=json.load(open('site_index.json'))
TITLE={p:t for sl,t,p,fs in LESSONS}
FILES={p:fs for sl,t,p,fs in LESSONS}
CARD=[c for s in SECTIONS for c in s[2]]
assert sorted(CARD)==sorted(CARDS)==sorted(A.ORDER),'home_data.py and home_art.py have to name the same pages'
# a page or lesson that is new: the index gets it from the built pages, so the first build goes on without
for _p in CARD:
    if _p not in INDEX['pages']:INDEX['pages'][_p]={};print('site_index.json has no',_p,'- run node tests/mkindex.js and build again')
for _s,_t,_p,_f in LESSONS:
    if _p not in INDEX['lessons']:INDEX['lessons'][_p]={'id':_s,'tasks':1,'steps':[]};print('site_index.json has no',_p,'- run node tests/mkindex.js and build again')
def lead_of(files):
    for f in files[::-1]:
        m=re.search(r'lead:"([^"]*)"',open(f).read())
        if m:return m.group(1)
    return ''
def calls(p):return INDEX['pages'][p].get('calls') or 0
def desc(p):return CARDS[p][1]
def lessons(p):
    """the lessons of a card: its own section, then the ones from other sections that fit"""
    l=[x[2] for x in section(p)];return l+[x for x in ALSO.get(p,[]) if x not in l]
def owner(path):
    """the card whose picture stands for a page"""
    d=path.strip('/').split('/')[0];return d if d in CARDS else {'boiler-trainer':'hydronics'}.get(d)
_news=re.sub(r'<!--.*?-->','',open('news.html').read(),flags=re.S)
NEWS=re.findall(r'<li(?: data-to="([^"]*)")? data-s="([^"]*)"><time datetime="([^"]+)">([^<]+)</time><span>(.*?)</span></li>',_news,flags=re.S)
assert len(NEWS)==_news.count('<li'),"every What's new entry needs data-s, a time and a span"
assert all(not n[0] or n[0] in CARDS for n in NEWS),'data-to names a page that is not there'
e=lambda t:html.escape(t,quote=True)
B=open('base.css').read()
TOKENS=B[B.index(':root{'):B.index('[hidden]')]   # the colors and fonts of the whole site
FONTS='<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@500&display=swap">\n'
THEME_JS='<script>try{const t=localStorage.getItem("hvac-theme");if(t)document.documentElement.dataset.theme=t}catch(e){}</script>\n'
def head_tags(path,title,text):
    """for the tab, the phone's home screen, search engines, and the picture and title that show when somebody shares the link. path: '' or 'motors/drive-faults'"""
    u=URL+'/'+(path+'/' if path else '');p=owner(path) or 'home'
    return (f'<link rel="canonical" href="{u}">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link rel="icon" href="/favicon.svg" type="image/svg+xml">\n<link rel="apple-touch-icon" href="/apple-touch-icon.png">\n<link rel="manifest" href="/site.webmanifest">\n'
     '<meta name="theme-color" content="#e7e9ea" media="(prefers-color-scheme:light)">\n<meta name="theme-color" content="#14191c" media="(prefers-color-scheme:dark)">\n'
     f'<meta property="og:type" content="website">\n<meta property="og:site_name" content="HVAC Trainers">\n<meta property="og:title" content="{e(title)}">\n<meta property="og:description" content="{e(text)}">\n<meta property="og:url" content="{u}">\n'
     f'<meta property="og:image" content="{URL}/og/{p}.jpg">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta name="twitter:card" content="summary_large_image">\n')
def page(path,title,text,body,js=''):
    """a whole page in the look of the home page; path None: one that search engines leave out"""
    css=TOKENS+open('home.css').read()
    return ('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
     f'<title>{e(title)}</title>\n<meta name="description" content="{e(text)}">\n'+('<meta name="robots" content="noindex">\n<link rel="icon" href="/favicon.svg" type="image/svg+xml">\n' if path is None else head_tags(path,title,text))+FONTS+f'<style>\n{css}</style>\n'+THEME_JS+f'</head>\n<body>\n{body}\n{js}</body>\n</html>\n')

# ---------- the cards ----------
def use(p):return f'<svg viewBox="0 0 320 180" aria-hidden="true"><use href="#a-{p}"/></svg>'
def card(p):
    n,d,tags,ins,_=CARDS[p];k=len(lessons(p));art=A.svg(p).replace('<svg class="art"',f'<svg class="art" id="a-{p}" preserveAspectRatio="xMidYMid slice"',1)
    return (f'<div class="card" id="c-{p}"><a href="/{p}/">{art}<div class="tx"><h3>{e(n)}</h3><p class="d">{e(d)}</p><p class="t">{e(", ".join(tags))}</p></div></a>'
     f'<button type="button" data-in="{p}" aria-haspopup="dialog"><span>{f"{k} lesson"+("s" if k>1 else "") if k else "What is inside"}</span></button></div>\n')
def sheet(p):
    n,d,tags,ins,_=CARDS[p];I=INDEX['pages'][p];o=[f'<p>{e(d)}</p>',f'<a class="go" href="/{p}/">Open {e(n)}</a>']
    pl=[(t,h) for t,h in I.get('tabs') or I.get('sys') or []]
    if len(pl)>1:o.append(f'<div><h3>Go straight to</h3><div class="chips">'+''.join(f'<a href="/{p}/#{e(h)}">{e(t)}</a>' for t,h in pl)+'</div></div>')
    L=lessons(p)
    if L:
        li=''
        for x in L:
            q=INDEX['lessons'][x];li+=f'<li><a href="/{x}/" data-l="{q["id"]}" data-n="{q["tasks"]}"><div><b>{e(TITLE[x])}</b><small>{e(lead_of(FILES[x]))}</small></div><em>{q["tasks"]} tasks</em></a></li>'
        o.append(f'<div><h3>Lessons</h3><ol class="ls">{li}</ol></div>')
    o.append('<div><h3>What is inside</h3><ul class="in">'+''.join(f'<li>{e(x.replace("{calls}",str(calls(p))))}</li>' for x in ins)+'</ul></div>')
    return f'<dialog id="in-{p}" aria-labelledby="t-{p}"><div class="shT">{use(p)}<h2 id="t-{p}">{e(n)}</h2><button type="button" class="shX" data-x aria-label="Close">×</button></div><div class="shB">{"".join(o)}</div></dialog>\n'

# ---------- what the search knows ----------
_rules=[(re.compile(r,re.I),w) for r,w in WORDS]
def more(t):return ' '.join(dict.fromkeys(' '.join(w for r,w in _rules if r.search(t)).split()))
def index():
    """[pages, lessons, entries]. An entry is [kind, name, page or lesson (its number), hash, where, other words]; kinds: 1 system, 2 part, 3 exercise, 4 tab. The steps of a lesson are kept with it"""
    P=[[p,CARDS[p][0],' '.join(CARDS[p][2])+' '+CARDS[p][4]+' '+more(CARDS[p][0])] for p in CARD];LS=[];E=[]
    for p in sorted(TITLE,key=lambda x:(CARD.index(owner(x)),[y[2] for y in LESSONS].index(x))):
        q=INDEX['lessons'][p];LS.append([p,TITLE[p],CARD.index(owner(p)),q['id'],q['tasks'],lead_of(FILES[p]),more(TITLE[p]),[[s,(more(s)+' '+w).strip()] for s,w in q['steps']]])
    for i,p in enumerate(CARD):
        I=INDEX['pages'][p]
        for t,h in I.get('sys',[]):E.append([1,t,i,h,'',more(t)])
        for t,h in I.get('tabs',[]):
            if t not in('Crossword',):E.append([4,t,i,h,'',more(t)])
        for t,h,s in I.get('parts',[]):E.append([2,t,i,h,s if len(I.get('sys',[]))>1 or p=='mini-split' else '',more(t)])
        for t,h in I.get('jobs',[]):E.append([3,t,i,h,'',more(t)])
    return json.dumps([P,LS,E],ensure_ascii=False,separators=(',',':')).replace('</','<\\/')

GLASS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>'
def news_line(n):
    to,s,d,l,x=n;return f'<li><a href="{f"/{to}/" if to else "/whats-new/"}"><time datetime="{d}">{l}</time><span>{s}</span></a></li>'
def home():
    tot=sum(calls(p) for p in CARD)
    lede='Run the system, break a part, and find the fault with your gauges and a meter. Free, no sign-in, works on a phone.'
    wall=''
    for i,(k,t,cs) in enumerate(SECTIONS):
        half=' half' if len(cs)==2 and i+1<len(SECTIONS) and len(SECTIONS[i+1][2])==1 else ''
        wall+=f'<section class="sec n{len(cs)}{half}" id="{k}" aria-labelledby="h-{k}"><h2 id="h-{k}">{t}</h2>\n'+''.join(card(c) for c in cs)+'</section>\n'
    how=[('Run it','Every trainer starts out running. Change a setting and watch pressures, temperatures and flows follow.'),('Break it','Break a part yourself, or take a service call: a customer complains, and you find the fault with gauges, a meter and tests.'),('Look into it','Tap a part to see how it works and how it fails. The lessons go step by step, and each one ends with tasks to try.')]
    short={'cooling':'Cooling','air':'Air','elec':'Electrical'}
    body=(f'<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>{A.DEFS}</defs></svg>\n<div class="wrap">\n'
     f'<header class="plate"><i></i><i></i><i></i><i></i>\n<div class="site"><span>training.colvinj.com</span><button type="button" class="thm" id="theme">Theme</button></div>\n'
     f'<div class="ttl"><h1>HVAC Trainers</h1><p class="lede">{lede}</p><div class="nums"><span><b>{len(CARD)}</b> trainers</span><span><b>{len(LESSONS)}</b> lessons</span><span><b>{tot:,}</b> service calls</span></div></div>\n'
     f'<form class="find" id="find" role="search"><label for="q">Find a part, a system or a lesson</label><div class="fbox">{GLASS}<input id="q" type="search" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" aria-controls="res" placeholder="Search"><button type="button" id="qx" aria-label="Clear the search" hidden>×</button></div>'
     '<div id="res" hidden></div><div class="eg" aria-label="Examples">'+''.join(f'<button type="button">{x}</button>' for x in ['TXV','Superheat','Water hammer','Megger','Flame sensor'])+'</div></form>\n</header>\n'
     '<div class="two" id="two"><section class="box" id="last" aria-labelledby="h-last" hidden><div class="boxH"><h2 id="h-last">Go on where you stopped</h2><button type="button" id="lastX">Clear</button></div><ul id="lastL"></ul></section>\n'
     '<section class="box" aria-labelledby="h-new"><div class="boxH"><h2 id="h-new">What\'s new</h2><a href="/whats-new/">All changes</a></div><ul>'+''.join(news_line(n) for n in NEWS[:3])+'</ul></section></div>\n'
     '<nav class="jump" id="jump" aria-label="Sections">'+''.join(f'<a href="#{k}">{short.get(k,t)}</a>' for k,t,cs in SECTIONS)+'</nav>\n'
     f'<main class="wall">\n{wall}<section class="how" aria-label="How the trainers work">'+''.join(f'<div><b>{a}</b><p>{b}</p></div>' for a,b in how)+'</section>\n</main>\n'
     '<footer><span>Training aid only. Always follow the manufacturer\'s instructions and your local code.</span><span>Spot something wrong? Use Feedback on any page.</span></footer>\n</div>\n'+''.join(sheet(p) for p in CARD))
    return page('','HVAC Trainers',lede,body,f'<script type="application/json" id="idx">{index()}</script>\n<script>\n{open("home.js").read()}</script>\n')
MONTH=['January','February','March','April','May','June','July','August','September','October','November','December']
def log():
    t='Every change to the site, newest first.';o='';was=''
    for to,s,d,l,x in NEWS:
        m=d[:7]
        if m!=was:o+=('</div></section>\n' if was else '')+f'<section aria-labelledby="m{m}"><h2 id="m{m}">{MONTH[int(m[5:])-1]} {m[:4]}</h2><div class="day">\n';was=m
        go=f' <a href="/{to}/">Open {e(CARDS[to][0])}</a>' if to else ''
        o+=f'<details><summary><time datetime="{d}">{l}</time><span>{s}</span></summary><p>{x}{go}</p></details>\n'
    body=('<div class="wrap">\n<header class="plate"><i></i><i></i><i></i><i></i>\n<div class="site"><a href="/">← All trainers</a></div>\n'
     f'<div class="ttl"><h1>What\'s new</h1><p class="lede">{t} Tap a line for the details.</p></div>\n</header>\n<main class="log">\n{o}</div></section>\n</main>\n</div>')
    return page('whats-new',"What's new | HVAC Trainers",'Every change to the HVAC Trainers site, newest first.',body)
def lost():
    body=('<div class="wrap">\n<header class="plate"><i></i><i></i><i></i><i></i>\n<div class="site"><a href="/">← All trainers</a></div>\n'
     '<div class="ttl"><h1>Page not found</h1><p class="lede">There is no page at this address, or it has moved. Search for it, or start from the list of all trainers.</p></div>\n'
     f'<form class="find" action="/" role="search"><label for="q">Find a part, a system or a lesson</label><div class="fbox">{GLASS}<input id="q" name="q" type="search" autocomplete="off" autocapitalize="off" enterkeyhint="search" placeholder="Search"></div></form>\n</header>\n</div>')
    return page(None,'Page not found | HVAC Trainers','There is no page at this address.',body)
# every page notes for "Go on where you stopped" that you were there, on this device only: [path, hash, time, system]
LAST_JS='<script>{const f=()=>{if(performance.now()<8000)return;try{const k="hvac-last",u=location.pathname,l=JSON.parse(localStorage.getItem(k)||"[]").filter(x=>x[0]!==u);l.unshift([u,location.hash,Date.now(),window.__rt?__rt.cur().name:""]);localStorage.setItem(k,JSON.stringify(l.slice(0,12)))}catch(e){}};addEventListener("pagehide",f);document.addEventListener("visibilitychange",()=>{if(document.hidden)f()})}</script>\n'
def write(OUT):
    os.makedirs(f'{OUT}/whats-new',exist_ok=True)
    open(f'{OUT}/index.html','w').write(home());open(f'{OUT}/whats-new/index.html','w').write(log());open(f'{OUT}/404.html','w').write(lost())
    open(f'{OUT}/sitemap.xml','w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'<url><loc>{URL}/{p}</loc></url>\n' for p in ['']+[x+'/' for x in CARD+sorted(TITLE)]+['whats-new/'])+'</urlset>\n')
    open(f'{OUT}/robots.txt','w').write(f'User-agent: *\nDisallow: /src/\n\nSitemap: {URL}/sitemap.xml\n')
    open(f'{OUT}/site.webmanifest','w').write(json.dumps({'name':'HVAC Trainers','short_name':'HVAC Trainers','start_url':'/','display':'browser','background_color':'#e7e9ea','theme_color':'#2b3236','icons':[{'src':'/icon-192.png','sizes':'192x192','type':'image/png'},{'src':'/icon-512.png','sizes':'512x512','type':'image/png'}]},indent=1)+'\n')
