# Controls: a pneumatic and a digital system on the shared trainer frame (app.js), with the tools and the sheet of the heat exchangers (hx_core.js).
# Three more plants (loop_*.js) sit on the same frame. PID tuning and calibration are parts of the same page with scripts of their own
exec(open("inline.py").read())
app=open('app.js').read()
head=app[:app.index("const SPLIT_LAMPS")]
glob=app[app.index("let speed=10"):app.index("/* ============ SPLIT AC")]
fw=app[app.index("const SIMS="):]
sim='\n'.join(open(f).read() for f in ['heat_art.js','hx_core.js','ctl_sim.js','ctl_art.js','ctl.js','card_kit.js','ctl_cards.js','loop_sim.js','loop_art.js','loop.js','loop_parts.js','loop_cards.js','pid_sim.js','pid_art.js','cal_sim.js','cal_art.js'])+'\n'
def rep(s,a,b):
    assert a in s,a
    return s.replace(a,b)
fw=rep(fw,"const SIMS={split:SPLIT,hp:HP,cooler:COOLER,freezer:FREEZER};","const SIMS={pneu:PNEU,ddc:DDC,hw:HWL,mau:MAU,rel:REL};\n"+open('ctl_page.js').read())
a,b=fw.index("const COMPLAINTS={"),fw.index("function svcPool(sim)")
fw=fw[:a]+"const COMPLAINTS=HXC;\n"+fw[b:]
fw=rep(fw,'["split","hp"].forEach(','[].forEach(')
fw=rep(fw,"if(meter&&sim===SPLIT)","if(meter&&sim.id===\"split\")")
fw=rep(fw,'let startSim="split"','let startSim="pneu"')
fw=rep(fw,'localStorage.getItem("rt-sim")||"split"','localStorage.getItem("rt-sim")||"pneu"')
fw=rep(fw,"cur=SIMS[startSim]||SPLIT","cur=SIMS[startSim]||PNEU")
fw=fw.replace('"rt-','"ct-')
# the drawings are not all equally high
fw=rep(fw,'function switchSim(id){cur=SIMS[id];','function switchSim(id){cur=SIMS[id];$("svg").setAttribute("viewBox",`0 0 800 ${cur.H||600}`);')
fw=rep(fw,"function fbContext(){return `Refrigeration trainer (${cur.name}, ${cur.S.meter}), t=${Math.round(cur.S.t)}s, charge ${Math.round(cur.V.charge)}%,","function fbContext(){return `Controls trainer (${cur.name}, ${CTV[cur.id][cur.view][0]}), t=${Math.round(cur.S.t)}s,")
fw=rep(fw,'"[Refrigeration] "+text','"[Controls] "+text')
fw=rep(fw,'setSpeed(60);running=true','setSpeed(sc.speed||60);running=true')
fw=rep(fw,'showTab(startTab);setSpeed(10);','showTab(startTab);setSpeed(cur.speed||10);')
fw=fw.replace('Runs at 60x.','Runs sped up.')
fw=rep(fw,'so you can see what a wrong setting or wrong charge does.','so you can see what a wrong setting does.')
fw=rep(fw,'Each one stacks failures that a single working safety would have caught.','What happens when nobody looks, or when somebody bridges a safety.')
fw=rep(fw,'try{localStorage.setItem("ct-sim",id)}catch(e){}','try{localStorage.setItem("ct-sim",id)}catch(e){}hxNav();')
js=head+glob+sim+"\n"+fw
# the other parts of the page live inside the same function, so they can use the drawings and CTSEC (ctl_page.js)
js=js.rstrip();assert js.endswith('})();');js=js[:-5]+'\n'.join(open(f).read() for f in ['ctl_pid.js','ctl_cal.js'])+'})();\n'
css=''.join(open(f).read() for f in ['base.css','extra.css','air_sheet.css','hx.css','ctl.css','pid.css','ctl_pid.css','ctl_cal.css'])
body=open('body_ctl.html').read()
_lay='\n</div>\n</main>\n\n<div class="modal" id="disc"'
body=rep(body,_lay,'\n</div>\n'+open('ctl_pid.html').read()+open('ctl_cal.html').read()+'</main>\n\n<div class="modal" id="disc"')
hd='''<title>Controls Trainer FB-Enable</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@500&display=swap">
'''
open('dist/controls-trainer.html','w').write(hd+'<style>\n'+css+'</style>\n'+body+'<script>\n'+js+'</script>\n')
open('dist/fullctl.html','w').write('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'+hd+'<style>\n'+css+'</style>\n</head>\n<body>\n'+body+'<script>\n'+js+'</script>\n</body>\n</html>\n')
print(len(body)+len(js)+len(css))
