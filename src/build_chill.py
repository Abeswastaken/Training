# Chiller plant: one system on the shared trainer frame (app.js), with the tools and the sheet of the heat exchangers (hx_core.js)
exec(open("inline.py").read())
app=open('app.js').read()
head=app[:app.index("const SPLIT_LAMPS")]
glob=app[app.index("let speed=10"):app.index("/* ============ SPLIT AC")]
fw=app[app.index("const SIMS="):]
sim='\n'.join(open(f).read() for f in ['heat_art.js','hx_core.js','chill_sim.js','chill_art.js','chill.js','chill_page.js','card_kit.js','chill_cards.js'])+'\n'
def rep(s,a,b):
    assert a in s,a
    return s.replace(a,b)
fw=rep(fw,"const SIMS={split:SPLIT,hp:HP,cooler:COOLER,freezer:FREEZER};","const SIMS={chill:CHILL};")
a,b=fw.index("const COMPLAINTS={"),fw.index("function svcPool(sim)")
fw=fw[:a]+"const COMPLAINTS=HXC;\n"+fw[b:]
fw=rep(fw,"if(meter&&sim===SPLIT)","if(meter&&sim.id===\"split\")")
fw=rep(fw,'let startSim="split"','let startSim="chill"')
fw=rep(fw,"cur=SIMS[startSim]||SPLIT","cur=SIMS[startSim]||CHILL")
fw=fw.replace('"rt-','"ch-')
fw=rep(fw,"function fbContext(){return `Refrigeration trainer (${cur.name}, ${cur.S.meter}), t=${Math.round(cur.S.t)}s, charge ${Math.round(cur.V.charge)}%,","function fbContext(){return `Chiller plant (${CHV[cur.view][0]}), t=${Math.round(cur.S.t)}s,")
fw=rep(fw,'"[Refrigeration] "+text','"[Chiller] "+text')
fw=rep(fw,'setSpeed(60);running=true','setSpeed(sc.speed||60);running=true')
fw=fw.replace('Runs at 60x.','Runs sped up.')
fw=rep(fw,'so you can see what a wrong setting or wrong charge does.','so you can see what a wrong setting does.')
fw=rep(fw,'Each one stacks failures that a single working safety would have caught.','What happens when nobody looks, or when somebody bridges a safety.')
fw=rep(fw,'try{localStorage.setItem("ch-sim",id)}catch(e){}','hxNav();')
js=head+glob+sim+"\n"+fw
css=''.join(open(f).read() for f in ['base.css','extra.css','air_sheet.css','hx.css','chill.css'])
body=open('body_chill.html').read()
hd='''<title>Chiller Plant FB-Enable</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@500&display=swap">
'''
open('dist/chiller-trainer.html','w').write(hd+'<style>\n'+css+'</style>\n'+body+'<script>\n'+js+'</script>\n')
open('dist/fullchill.html','w').write('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'+hd+'<style>\n'+css+'</style>\n</head>\n<body>\n'+body+'<script>\n'+js+'</script>\n</body>\n</html>\n')
