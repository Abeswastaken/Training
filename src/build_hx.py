# Heat Exchangers: rigs hx_*.js on the shared trainer frame (app.js)
exec(open("inline.py").read())
app=open('app.js').read()
head=app[:app.index("const SPLIT_LAMPS")]
glob=app[app.index("let speed=10"):app.index("/* ============ SPLIT AC")]
fw=app[app.index("const SIMS="):]
RIGS=['pipe','plate','braz','shell','steam','coax','coil','tank','hrv','air','furn']
rigs='\n'.join(open(f).read() for f in ['heat_art.js','hx_core.js']+[f'hx_{r}.js' for r in RIGS]+['card_kit.js','hx_cards.js','hx.js'])+'\n'
ids=['xpipe','xgask','xbraz','xshel','xstm','xcoax','xcoil','xtank','xhrv','xahr','xfurn']
def rep(s,a,b):
    assert a in s,a
    return s.replace(a,b)
fw=rep(fw,"const SIMS={split:SPLIT,hp:HP,cooler:COOLER,freezer:FREEZER};","const SIMS={"+','.join(f"{i}:{i.upper()}" for i in ids)+"};")
a,b=fw.index("const COMPLAINTS={"),fw.index("function svcPool(sim)")
fw=fw[:a]+"const COMPLAINTS=HXC;\n"+fw[b:]
fw=rep(fw,"if(meter&&sim===SPLIT)","if(meter&&sim.id===\"split\")")
fw=rep(fw,'let startSim="split"','let startSim="xpipe"')
fw=rep(fw,"cur=SIMS[startSim]||SPLIT","{const h=HXHASH[location.hash.slice(1)];if(h){startSim=h[0];if(h[1]){SIMS[h[0]].V.dev=h[1];reset(SIMS[h[0]],true)}}}cur=SIMS[startSim]||XPIPE")
fw=fw.replace('"rt-','"xt-')
fw=rep(fw,"function fbContext(){return `Refrigeration trainer (${cur.name}, ${cur.S.meter}), t=${Math.round(cur.S.t)}s, charge ${Math.round(cur.V.charge)}%,","function fbContext(){return `Heat exchangers (${cur.name}), t=${Math.round(cur.S.t)}s,")
fw=rep(fw,'"[Refrigeration] "+text','"[Heat exchangers] "+text')
fw=rep(fw,'setSpeed(60);running=true','setSpeed(sc.speed||60);running=true')
fw=fw.replace('Runs at 60x.','Runs sped up.')
fw=rep(fw,'so you can see what a wrong setting or wrong charge does.','so you can see what a wrong setting does.')
fw=rep(fw,'Each one stacks failures that a single working safety would have caught.','Each one stacks problems that often show up together.')
fw=rep(fw,'try{localStorage.setItem("xt-sim",id)}catch(e){}','try{localStorage.setItem("xt-sim",id)}catch(e){}hxNav();')
js=head+glob+rigs+"\n"+fw
css=open('base.css').read()+open('extra.css').read()+open('air_sheet.css').read()+open('hx.css').read()
body=open('body_hx.html').read()
hd='''<title>Heat Exchangers FB-Enable</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@500&display=swap">
'''
open('dist/hx-trainer.html','w').write(hd+'<style>\n'+css+'</style>\n'+body+'<script>\n'+js+'</script>\n')
open('dist/fullhx.html','w').write('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'+hd+'<style>\n'+css+'</style>\n</head>\n<body>\n'+body+'<script>\n'+js+'</script>\n</body>\n</html>\n')
