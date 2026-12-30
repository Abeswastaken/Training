/* ============ MOTORS PAGE: the keypad of the drive ============
 kpKey(p,k,B)    one key is pressed: s1 s2 the two soft keys, up down left right, help, hand off auto
 kpView(p,B)     what its screen shows: {hl mode, st what the arrow says, hr speed asked for, t title, big [[name,number,unit]], rows [[name,value]], sel, foot [left,right], code, name, txt}
 kpRead(p,B,pg)  the same numbers as a reading that can be written down and compared: {t title, l [[name, text, number, how far off still counts as the same]]}
 p.st.scr is where one is in the menus: {at screen, sel row, up the screens above it, ed a value that is being changed}. It lives on the drive, so a copy of the board shows the same */
const KPS={
 opt:{t:"Options",go:[["Reference","!ref"],["Active faults","faults"],["Active warnings","warns"],["What keeps it from running","inhib"]]},
 menu:{t:"Main menu",go:[["Primary settings","prim"],["I/O","io"],["Diagnostics","diag"],["System info","info"]]},
 prim:{t:"Primary settings",go:[["Motor nominal values","motor"],["Start, stop, reference","start"],["Ramps","ramps"],["Limits","limits"],["PID control","pid"]]},
 diag:{t:"Diagnostics",go:[["Active faults","faults"],["Active warnings","warns"],["What keeps it from running","inhib"],["Fault log","flog"]]},
 motor:{t:"Motor nominal values",set:1},start:{t:"Start, stop, reference",set:1},ramps:{t:"Ramps",set:1},limits:{t:"Limits",set:1},pid:{t:"PID control",set:1},io:{t:"I/O"},faults:{t:"Active faults"},warns:{t:"Active warnings"},inhib:{t:"Keeps it from running"},flog:{t:"Fault log"},info:{t:"System info"}};
const kpSets=k=>Object.keys(VP).filter(q=>VP[q][1]===k);
const MODES={hand:"Hand",off:"Off",auto:"Auto"};
const kpPct=x=>x==null?"lost":x.toFixed(0)+" %",onoff=(s,n)=>s.di>>n-1&1?"1":"0";
/* what a screen lists: [name, value, the setting behind it, number, tolerance] */
function kpRows(p,B,at){const s=p.st,A=VAMP[s.hp];
 if(KPS[at]&&KPS[at].set)return kpSets(at).map(k=>[VP[k][0],vpTxt(s,k),k]);
 if(at==="io")return [["DI1 Start/stop",onoff(s,1)],...[2,3,4].map(n=>[`DI${n} ${VP["d"+n][2][s["d"+n]]}`,onoff(s,n),"d"+n]),["DI5 Not used",onoff(s,5)],["DI6 Not used",onoff(s,6)],["AI1",s.a1==="ma"?(B.dcI(p,"a1")*1e3).toFixed(1)+" mA":B.dcV(tkey(p.id,"AI1"),tkey(p.id,"AG3")).toFixed(1)+" V",null,s.a1==="ma"?B.dcI(p,"a1")*1e3:B.dcV(tkey(p.id,"AI1"),tkey(p.id,"AG3")),.35],["AI2",s.a2==="ma"?(B.dcI(p,"a2")*1e3).toFixed(1)+" mA":B.dcV(tkey(p.id,"AI2"),tkey(p.id,"AG6")).toFixed(1)+" V",null,s.a2==="ma"?B.dcI(p,"a2")*1e3:B.dcV(tkey(p.id,"AI2"),tkey(p.id,"AG6")),.6],
  [`RO1 ${VP.r1[2][s.r1]}`,s.r1o?"1":"0","r1"],["RO2 Running",s.r2o?"1":"0"],["RO3 Fault (-1)",s.r3o?"1":"0"],["AO1",(s.o1||0).toFixed(1)+" V",null,s.o1||0,.4],["AO2",(s.o2||0).toFixed(1)+" mA",null,s.o2||0,.8]];
 if(at==="faults")return s.flt?[[`${s.flt} ${VF[s.flt]}`,""]]:[["No active faults",""]];
 if(at==="warns")return s.wn?[[`${s.wn} ${VW[s.wn]}`,""]]:[["No active warnings",""]];
 if(at==="flog")return (s.log||[]).length?s.log.map(l=>[`${l[1]} ${VF[l[1]]}`,`${(+l[2]).toFixed(0)} Hz, ${l[3]} V DC`,null,l[2],8]):[["The log is empty",""]];
 if(at==="info")return [["Drive",`${s.hp} hp, 480 V`],["Rated current",A.toFixed(1)+" A"],["Heatsink",Math.round(s.t*1.8+32)+" °F",null,s.t*1.8+32,18]];
 if(at==="inhib"){const l=[],D=n=>s.di>>n-1&1;if(s.flt)l.push(["Fault "+s.flt,""]);if(s.mode==="off")l.push(["Off was pressed",""]);if(s.mode==="auto"&&!D(1))l.push(["No start command at DI1",""]);if(s.d4==="lock"&&!D(4))l.push(["Start interlock 1, DI4 is open",""]);if(s.d2==="permit"&&!D(2))l.push(["Run permissive, DI2 is open",""]);if(s.nap)l.push(["PID sleep",""]);if(!l.length&&s.run&&(s.ref0||0)<.6)l.push(["Speed asked for is 0 Hz",""]);return l.length?l:[["Nothing",""]]}
 return []}
/* the three numbers of a home view. The arrows left and right go to the next one */
const kpHome=(p,B,pg)=>{const s=p.st,o=s.run?vfdOut(s):{v:0},un=VUN[s.un||"psi"];if(pg===1)return [["DC voltage",Math.round(s.vdc),"V",8],["Output voltage",Math.round(o.v),"V",8],["Output power",(+s.kw||0),"kW",.35]];
 if(pg===2)return [["PID setpoint",+s.sp,un,.05],["PID feedback",s.s2==null?null:s.s2/100*s.full,un,Math.max(.6,s.full*.02)],["PID output",s.run?s.hz/s.mHz*100:0,"%",5]];
 return [["Output frequency",s.hz||0,"Hz",1.2],["Motor current",s.i||0,"A",.5],s.ref==="pid"?["PID feedback",s.s2==null?null:s.s2/100*s.full,un,Math.max(.6,s.full*.02)]:s.ref==="const"?["Constant speed 1",+s.cf,"Hz",.4]:["Speed signal "+(s.ref==="ai2"?"AI2":"AI1"),s.ref==="ai2"?s.s2:s.s1,"%",3]]};
const kpNum=(v,u)=>v==null?"---":u==="V"||u==="%"?v.toFixed(0):v.toFixed(1);
/* hints for a fault, as its help key gives them */
const KPH={2310:"Load, ramp times, motor data, motor cable, a contactor in the motor cable, earth fault.",2330:"Motor and motor cable: measure their insulation, with the drive disconnected.",2340:"Motor and motor cable: look for a short.",3130:"Line volts at L1, L2, L3. A fuse or a loose wire.",3181:"Line and motor wires are swapped, or an earth fault.",3210:"Line volts too high, or the deceleration time is too short.",3220:"Line volts too low, a lost phase, a blown fuse, or the rectifier.",3381:"Motor wires T1, T2, T3 and whatever is between drive and motor.",4310:"Room temperature, cooling fan, dust on the heatsink, load.",7121:"The motor doesn't turn. Load, bearings, motor data.",7122:"Motor current is too high for too long. Load, motor data.","80A0":"The signal at an analog input is below its minimum. Its wires and its sender.",
 AFEE:"DI4 is open. The drive can't start until every safety switch on it is closed.",AFED:"DI2 is open. The drive waits for it, for example for the damper.",A8A0:"The signal at an analog input is below its minimum.",AF8C:"Not a fault: there is nothing to do, and it starts by itself.",A783:"Motor current is too high."};
const kpS=s=>s.scr||{at:"home",pg:0,sel:0,up:[]};
/* the value that is being changed: digits one by one, or the next one of a list */
const kpPlaces=k=>{const [,,[a,b,st]]=VP[k],l=[];if(st<1)l.push(-1);l.push(0);if(b>=10)l.push(1);if(b>=100)l.push(2);if(b>=1000)l.push(3);return l};
function kpKey(p,k,B){const s=p.st;if(!s.pw||s.tb<3||s.burnt)return;const kp=s.scr=JSON.parse(JSON.stringify(kpS(s))),home=()=>{Object.assign(kp,{at:"home",sel:0,up:[],ed:null,help:false})},go=at=>{kp.up.push([kp.at,kp.sel]);kp.at=at;kp.sel=0;kp.help=false},back=()=>{const u=kp.up.pop();if(u){kp.at=u[0];kp.sel=u[1]}else home();kp.help=false};
 if(k==="hand"){if(s.mode!=="hand"){if(s.mode==="auto"&&s.run)s.hr=Math.round(s.hz);s.mode="hand"}return}
 if(k==="off"){s.mode="off";return}if(k==="auto"){s.mode="auto";return}
 if(k==="help"){kp.help=!kp.help;return}
 const al=s.flt&&!s.hide?"f":s.wn&&s.hidw!==s.wn&&!s.flt?"w":"";
 if(al&&!kp.ed){if(kp.help){if(k==="s1"||k==="s2")kp.help=false;return}if(k==="s1"){if(al==="f")s.hide=true;else s.hidw=s.wn;return}if(k==="s2"){if(al==="f")kpReset(p,B);else kp.help=true;return}return}
 if(kp.ed){const e=kp.ed,d=VP[e.k];if(k==="s1"){kp.ed=null;return}if(k==="s2"){s[e.k]=e.v;kp.ed=null;if(e.k==="hr")s.hr=e.v;return}
  if(e.k==="hr"||vpIsNum(e.k)){const [a,b,st]=e.k==="hr"?[0,s.hi,1]:d[2],l=e.k==="hr"?[-1,0,1]:kpPlaces(e.k);if(k==="left")e.at=l[Math.min(l.length-1,l.indexOf(e.at)+1)];if(k==="right")e.at=l[Math.max(0,l.indexOf(e.at)-1)];if(k==="up"||k==="down"){const q=(k==="up"?1:-1)*Math.pow(10,e.at);e.v=Math.round(clampv(e.v+(Math.abs(q)<st&&st<10?Math.sign(q)*st:q),a,b)*100)/100}}
  else{const l=Object.keys(d[2]),i=l.indexOf(e.v);if(k==="up")e.v=l[Math.max(0,i-1)];if(k==="down")e.v=l[Math.min(l.length-1,i+1)]}return}
 if(kp.at==="home"){if(k==="s1")return go("opt");if(k==="s2")return go("menu");const n=s.ref==="pid"?3:2;if(k==="right")kp.pg=(kp.pg+1)%n;if(k==="left")kp.pg=(kp.pg+n-1)%n;if((k==="up"||k==="down")&&s.mode==="hand")s.hr=clampv(Math.round(s.hr||0)+(k==="up"?1:-1),s.lo,s.hi);return}
 const G=KPS[kp.at],rows=G.go||kpRows(p,B,kp.at);
 if(k==="up"||k==="left")kp.sel=Math.max(0,kp.sel-1);if(k==="down"||k==="right")kp.sel=Math.min(rows.length-1,kp.sel+1);if(k==="s1")return back();
 if(k==="s2"){/* a fault that was hidden is reset where it still stands */if(kp.at==="faults"&&s.flt)return kpReset(p,B);if(G.go){const t=G.go[kp.sel][1];if(t==="!ref"){if(s.ref==="pid"&&s.mode!=="hand"){kp.ed={k:"sp",v:s.sp,at:0}}else kp.ed={k:"hr",v:s.hr||0,at:0};return}return go(t)}const q=rows[kp.sel]&&rows[kp.sel][2];if(q){kp.ed=vpIsNum(q)?{k:q,v:s[q],at:0}:{k:q,v:s[q]}}}}
function kpReset(p,B){const s=p.st;if(!s.flt)return;if(s.flt==="4310"&&s.t>85){B.say("The fault comes right back: the heatsink is still too hot.");return}s.flt=0;s.hide=false;s.oh=Math.min(s.oh||0,.6);s.ti1=s.to1=s.st1=0;s.ig=0;s.gt=0;s.scr=null}
function kpView(p,B){const s=p.st,kp=kpS(s);if(!s.pw)return {k:"dark"};if(s.tb<3)return {k:"boot",t:"Starting"};
 const r=s.mode==="hand"?s.hr||0:s.ref==="pid"?null:s.ref0||0,V={hl:MODES[s.mode],st:s.flt?"flt":s.run?Math.abs(s.hz-(s.ref0||0))<.4?"run":"ramp":"stop",hr:s.ref==="pid"&&s.mode!=="hand"?`${(+s.sp).toFixed(1)} ${VUN[s.un]}`:HZ(r||0),sel:kp.sel,foot:["",""]};
 const al=s.flt&&!s.hide?s.flt:s.wn&&s.hidw!==s.wn&&!s.flt?s.wn:0;
 if(al&&!kp.ed){const f=al===s.flt&&!!s.flt;return {...V,k:"alarm",f,code:al,name:f?VF[al]:VW[al],t:f?"Fault":"Warning",txt:kp.help?KPH[al]:"",foot:kp.help?["Back",""]:f?["Hide","Reset"]:["Hide","How to fix"]}}
 if(kp.ed){const e=kp.ed,d=e.k==="hr"?["Speed in Hand","",[0,60,.1,"Hz"]]:VP[e.k];if(e.k==="hr"||vpIsNum(e.k)){const st=d[2][2],u=e.k==="sp"||e.k==="full"?VUN[s.un]:d[2][3];return {...V,k:"num",t:d[0],v:st<1?e.v.toFixed(1):String(Math.round(e.v)),at:e.at,u,foot:["Cancel","Save"]}}return {...V,k:"list",t:d[0],rows:Object.keys(d[2]).map(q=>[d[2][q],s[e.k]===q?"now":""]),sel:Object.keys(d[2]).indexOf(e.v),foot:["Cancel","Save"]}}
 if(kp.at==="home")return {...V,k:"home",pg:kp.pg,big:kpHome(p,B,kp.pg),txt:kp.help?"Left and right show other numbers. In Hand, up and down change the speed.":"",foot:["Options","Menu"]};
 const G=KPS[kp.at],rows=G.go?G.go.map(q=>[q[0],""]):kpRows(p,B,kp.at).map(q=>[q[0],q[1],q[2]]),ed=!G.go&&rows[kp.sel]&&rows[kp.sel][2];return {...V,k:"list",t:G.t,rows,txt:kp.help?"Up and down choose a line.":"",foot:[kp.up.length>1?"Back":"Exit",G.go?"Select":ed?"Edit":kp.at==="faults"&&s.flt?"Reset":""]}}
/* its numbers stand still: it doesn't speed up or slow down. Settings and lists always do */
const kpCalm=p=>{const s=p.st,pg=kpAt(p);return !s.run||Math.abs(s.hz-(s.hq||0))<.4||!!pg&&!/^(home|io|info)/.test(pg)};
/* the page the screen shows now, null when there is nothing on it to write down */
const kpAt=p=>{const s=p.st,kp=kpS(s);if(!s.pw||s.tb<3||kp.ed)return null;if(s.flt&&!s.hide)return "faults";if(s.wn&&s.hidw!==s.wn&&!s.flt)return "warns";return kp.at==="home"?"home"+kp.pg:KPS[kp.at].go?null:kp.at};
function kpRead(p,B,pg){const s=p.st;if(!s.pw)return {t:"Keypad",l:[["","dark"]]};if(/^home/.test(pg))return {t:"Keypad, home view",l:kpHome(p,B,+pg[4]).map(([n,v,u,tol])=>[n,`${kpNum(v,u)} ${u}`,v==null?-999:v,tol])};return {t:"Keypad, "+low1st(KPS[pg].t),l:kpRows(p,B,pg).map(([n,v,,x,tol])=>x===undefined?[n,v]:[n,v,x,tol])}}
