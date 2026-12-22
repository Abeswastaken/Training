# ---- service calls, status line, comparison box and checks, shared with the framework trainers (code lives in ../app.js and ../fw_plus.js) ----
app=open('../app.js').read()
svc=app[app.index('// ---- Service call mode'):app.index('// ---- end service call ----')].replace('"rt-svc-','"bt-svc-')
def cut(a,e,s=app):
    i=s.index(a);return s[i:s.index(e,i)]
B('function renderFailures(){const sim=cur;',open('../fw_plus.js').read()+svc+'function renderFailures(){const sim=cur;')
B('function reset(sim,quiet){sim.F={};sim.faults.forEach(f=>sim.F[f[0]]=false);sim.mystery=null;','function reset(sim,quiet){sim.F={};sim.faults.forEach(f=>sim.F[f[0]]=false);sim.mystery=null;sim.call=null;sim.chk={};')
B('at(sim.p+"wreck","opacity",0);renderAll()}}','at(sim.p+"wreck","opacity",0);renderAll();fwCmpSync()}}')
B('on?"w":"");syncFaults()}\nfunction explode','on?"w":"");syncFaults();if(sim===cur)fwCmpSync()}\nfunction explode')
# controls: drop-down switches and the button that puts every setting back
B('function sliderRow(sim,s){const v=sim.V[s.k];','function sliderRow(sim,s){const v=Math.round(sim.V[s.k]*100)/100;')
B(cut('${sim.switches.map((w,i)=>','</div>',b),cut('${sim.switches.map((w,i)=>','</div>'))
B('They turn red outside the normal range.</p>${main.map(s=>sliderRow(sim,s)).join("")}</div>','They turn red outside the normal range.</p>${main.map(s=>sliderRow(sim,s)).join("")}<div class="btns"><button class="btn" id="normal">Back to normal settings</button></div></div>')
B(cut('function syncSwitches(){','\nfunction ',b),cut('function syncSwitches(){','\n'))
# failures tab: same layout as the other trainers
B(cut('  $("p-failures").innerHTML=`','  syncFaults()}\n',b),cut('  $("p-failures").innerHTML=`','  syncFaults()}\n').replace('sim.txvOnly.includes(f[0])','(sim.txvOnly||[]).includes(f[0])').replace('<h3>Failure scenarios</h3>','<h3>Catastrophe scenarios</h3>'))
B(cut('  const mt=$("mysteryTxt")','let boxes',b),cut('  const sb=$("svcBox"),pk=','let boxes'))
_a=b.index('    case "mystery":');_e=b.index('    case "clearF":')
b=b[:_a]+cut('    case "svcNew":','    case "clearF":')+b[_e:]
B('    case "clearF":cur.mystery=null;','    case "clearF":if(cur.call&&!cur.call.done)svcGiveUp(cur);cur.mystery=null;')
B('case "restart":case "boomReset":reset(cur);','case "restart":case "boomReset":if(cur.call&&!cur.call.done)svcAgain(cur);else reset(cur);')
B('.act(cur);syncSwitches();return}','.act(cur);syncSwitches();fwCmpSync();return}\n  if(t.dataset.chk){fwCheck(cur,t.dataset.chk);return}')
B('if(i.id==="speed"){speed=+i.value;return}',cut('if(i.id==="speed"){speed=+i.value;return}','if(i.dataset&&i.dataset.f)'))
B('outside(cur,s)?"w":"")}});','outside(cur,s)?"w":"");fwCmpSync()}});')
B('computeBoxes();renderAll();closeSheet();','computeBoxes();fwSetup();fwParts();renderAll();closeSheet();fwCmpSync();')
B('function syncStrip(){const S=cur.S;','function syncStrip(){const S=cur.S;fwStatus();')
B('if($("reads").innerHTML!==rd)$("reads").innerHTML=rd;',cut('if($("reads").innerHTML!==rd)','\n'))
B('let lastAlerts="";','let lastAlerts=null;') if 'let lastAlerts="";' in b else None
B('  if(d.f)h+=`<h4>When it goes wrong</h4><p>${d.f}</p>`;\n','  if(d.f)h+=`<h4>When it goes wrong</h4><p>${d.f}</p>`;\n  h+=fwLearn(sim,k);\n')
css=open('../base.css').read()
B('.mystery{font-size:14px;color:var(--bad-t);font-weight:600}','.mystery{font-size:14px;color:var(--bad-t);font-weight:600}\n'+css[css.index('.ticket{border'):css.index('/* System tabs')])
B('\n})();\n</script>','\nwindow.__rt={SIMS,reset,svc:{start:svcStart,guess:svcGuess,hint:svcHint,quit:svcGiveUp,C:COMPLAINTS},cur:()=>cur,step:(n,dt=0.5)=>{for(let i=0;i<n&&!cur.S.dead;i++)cur.step(dt)}};\n})();\n</script>')
i=b.index('</style>');b=b[:i]+css[css.index('/* Status line, comparison box'):]+b[i:]
