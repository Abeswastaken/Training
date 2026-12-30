/* ============ MOTORS PAGE: cards of its own parts, and the keypad of the drive to press ============ The fields are explained in wire_cards.js */
/* ---------- the keypad in the card ----------
 Its keys are buttons that stay where they are. Only the screen above them is drawn again (kpLive) */
const KPB=[["s1",""],["s2",""],["up","Up"],["left","Left"],["right","Right"],["down","Down"],["help","Help"],["hand","Hand"],["off","Off"],["auto","Auto"]];
const kpCard=(p,B)=>{const V=kpView(p,B),f=V.foot||["",""],sym={up:"M12 5l7 12H5z",down:"M12 19l7 -12H5z",left:"M5 12l12 -7v14z",right:"M19 12l-12 -7v14z"};
 return `<div class="kpd" data-kp="${p.id}" role="group" aria-label="Keypad of ${pName(p)}"><div class="kpL"><svg viewBox="0 0 200 98" role="img" aria-label="${esc(kpSay(p,B))}">${kpLcd(p,B)}</svg></div><i class="kpI" data-l="${kpLamp(p,B)}"></i>
 ${KPB.map(([k,t])=>`<button data-a="key" data-v="${k}" class="kp-${k}" aria-label="${k==="s1"||k==="s2"?esc(f[k==="s1"?0:1]||"No function now"):t}">${sym[k]?`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${sym[k]}"/></svg>`:k==="help"?"?":k==="s1"||k==="s2"?"":t}</button>`).join("")}</div>`};
/* the screen in words, for those who can't see it */
const kpSay=(p,B)=>{const V=kpView(p,B);return V.k==="dark"?"The screen is dark":V.k==="boot"?"Starting":V.k==="alarm"?`${V.t} ${V.code} ${V.name}`:V.k==="home"?`${V.hl}. `+V.big.map(([n,v,u])=>`${n} ${kpNum(v,u)} ${u}`).join(", "):V.k==="num"?`${V.t}: ${V.v} ${V.u}`:`${V.t}: `+V.rows.map((r,i)=>(i===V.sel?"chosen: ":"")+r.slice(0,2).filter(x=>x).join(" ")).join(", ")};
function kpLive(BN,p){const e=BN.$("sheetB").querySelector(".kpd");if(!e||e.dataset.kp!==p.id)return;const B=BN.B,s=kpLcd(p,B),v=e.querySelector(".kpL svg");e.querySelector(".kpI").dataset.l=kpLamp(p,B);if(e._s===s)return;e._s=s;v.innerHTML=s;v.setAttribute("aria-label",kpSay(p,B));const f=(kpView(p,B).foot)||["",""];["s1","s2"].forEach((k,i)=>e.querySelector(".kp-"+k).setAttribute("aria-label",f[i]||"No function now"))}
Object.assign(WSRC,{
 vfem:["The Engineering Mindset: how a variable frequency drive works, rectifier, capacitors, inverter",EMU+"variable-frequency-drives-explained/"],
 abT:["ABB ACH580, a drive for fans and pumps: its control terminals and what each one does",MLB+"1940240/Abb-Ach580-Series.html?page=31"],
 abW:["ABB ACH580: wait 5 minutes for the capacitors, then measure L1-L2-L3, T1-T2-T3 and UDC+ and UDC- to ground",MLB+"2936072/Abb-Ach580-01.html?page=22"],
 abI:["ABB ACH580: no insulation tests on the drive, and the DC bus stays dangerous after it is switched off",MLB+"2936072/Abb-Ach580-01.html?page=23"],
 abO:["ABB ACH580: the +24 V output gives 250 mA at most",MLB+"2936072/Abb-Ach580-01.html?page=141"],
 abD:["ABB ACS580: a digital input is off below 4 V and on above 8 V",MLB+"1372417/Abb-Acs580-01.html?page=186"],
 abF:["ABB ACS580: the fault codes, their causes and what to check, pages 393 to 400",MLB+"1636864/Abb-Acs580.html?page=393"],
 abH:["ABB ACH580: what the keys Hand, Off and Auto do",MLB+"1940240/Abb-Ach580-Series.html?page=38"],
 abL:["ABB ACS580: what the light of the keypad means",MLB+"1261097/Abb-Acs580-01.html?page=131"],
 abX:["ABB ACS580: how a two-wire transmitter is fed from +24 V, and why it needs 4-20 mA",MLB+"1261097/Abb-Acs580-01.html?page=103"],
 flkv:["Fluke: measuring on drives, why a meter without a filter reads 20 to 30 % too much on the output","https://www.fluke.com/en-us/learn/blog/motors-drives-pumps-compressors/multimeter-measurements-on-adjustable-speed-drives-utilizing-the-new-fluke-87v-dmm"],
 flkt:["Fluke: the DC bus has about 1.414 times the volts of the line","https://www.fluke.com/en-us/learn/blog/digital-multimeters/how-to-use-a-multimeter-to-troubleshoot-variable-frequency-drives"],
 dfs:["Danfoss: static test of a drive with the diode function, 0.3 to 0.7 V one way, open the other way","https://support.trane.com/hc/en-us/article_attachments/39828654464269"],
 dfb2:["Danfoss: bypass panel with contactors M1, M2 and M3, and how to check the rotation in both ways","https://files.danfoss.com/test/Drives/BAS-SVX22A-EN_Bypass-Panel_IOM.pdf"],
 irst:["A Stitch in Time: insulation tests, volts to test with, one and ten minutes, discharge the winding afterwards","https://weh.maritime.edu/EN-3111/references/a-stitch-in-time.pdf"],
 irfl:["Fluke: insulation reads half for every 10 °C warmer, values are compared at 40 °C","https://www.fluke.com/en-us/learn/blog/insulation-testers/use-insulation-resistance-testing-data-to-avert-unexpected-downtime"],
 abDm:["ABB technical note 052: the drive opens the damper, waits for its end switch, and keeps it open until the fan has slowed down","https://library.e.abb.com/public/e22edae5a37d4ab4aa98ae093a4bec2f/Technical_Note_052_Advanced_Damper_Control.pdf"],
 irie:["Reliamag on IEEE 43: at least 5 MΩ for motors under 1,000 V, 100 MΩ for large form-wound ones","https://reliamag.com/articles/insulation-testing-ieee-standards-43-and-p97/"]
});
{const HP=p=>`${p.st.hp} hp`,meg="With the megger from any lead to the bare metal: hundreds of MΩ on a dry motor, and never less than 5 MΩ after one minute. Every 18°F that the winding is warmer cut the reading in half, so write down its temperature next to it.",
 add=(k,q)=>{const c=CARD[k],y=c.y,s=c.src;CARD[k]={...c,y:p=>(typeof y==="function"?y(p):y)+" "+q,src:[...s,"irie","irst","irfl"],faults:p=>(typeof c.faults==="function"?c.faults(p):c.faults).concat([["It has got damp",{damp:.65}]])}};
Object.assign(CARD,{
vfd:{s:p=>`Makes three phases of its own, with any Hz from 0 to 60 and the volts to go with them. This one is for a motor of ${HP(p)}: ${VAMP[p.st.hp].toFixed(1)} A at most, all day long.`,
 w:"Three stages. The rectifier, six diodes, turns the line into direct current. Two capacitors hold it: that is the DC bus, with about 1.4 times the volts of the line. The inverter, six fast switches, chops it into pulses, thousands every second. The motor is a coil, so it feels only their average, and that is a smooth wave. The volts go along with the Hz: 460 V at 60, 230 V at 30. The small terminals on the right tell the drive when to run and how fast. The relays on the left tell others what it does.",
 y:"Running: 480 V on each pair of L1, L2 and L3. About 650 V DC from + to − of the bus. The same volts on all three pairs of T1, T2 and T3, with the meter on V filter. 24 V DC from +24V to DGND. Dead, and the bus under 50 V: with the diode test, 0.3 to 0.7 V one way and OL the other way, from each of L1 to T3 to + and to −.",
 f:"Read the keypad first. It says why it stopped, or what it is waiting for, and a drive that waits is not broken. Then check what goes in and what comes out. After you switch it off, wait 5 minutes and measure the DC bus before you touch anything. Never put the line on T1, T2 and T3, and never use a megger on it.",
 src:["vfem","abT","abW","abI","abD","abF","abH","abL","flkv","flkt","dfs"],
 faults:[["One leg of its rectifier is open",{rx:"3"}],["One of its input diodes is shorted",{sho:"L2+"}],["One of its output switches is shorted",{sho:"T2-"}],["One output leg is dead",{uo:"2"}],["Its 24 V supply is gone",{no24:true}],["Input DI1 is dead",{d1x:true},"DI1"],["Relay 1 doesn't pull in",{rbad:"R1"},"R1C R1A R1B"],["Relay 2 doesn't pull in",{rbad:"R2"},"R2C R2A R2B"],["Its control board is dead",{dark:true}],["Dust between its cooling fins",{fins:true}],["Its own cooling fan is dead",{cfan:true}]]},
ddc:{s:"The building's automation system, one box of it. It tells the drive when to run and how fast, and it listens whether it does.",
 w:"C1 and NO1 are the contact of a relay: closed means run. AO1 gives 0 to 10 V DC to COM, and 10 V ask for full speed. UI1 watches a contact in the drive that closes while the motor runs. If it stays open for a minute after a start, the controller raises an alarm.",
 y:p=>`Start light on: 0 V across C1 and NO1. It asks for ${Math.round(p.st.pct)} %, so AO1 has ${(p.st.pct/10).toFixed(1)} V DC to COM.`,f:"Its lights show what it wants, not what arrives. Measure at the terminals of the drive before you blame either one.",src:["abT"],
 faults:p=>[["Its start relay doesn't close",{fail:true},"C1 NO1"],["Its start relay is stuck closed",{stuck:true},"C1 NO1"],["It gives no speed signal",{dead:true},"AO"]]},
pot:{s:"A knob to ask for a speed.",w:"A strip of 10 kΩ with a slider on it. The drive puts its 10 V across the strip, from 3 to 1, and the slider picks a part of them for terminal 2. Half way is 5 V, and that is half speed.",
 y:p=>`10 V DC from 3 to 1. From 2 to 1 now ${(p.st.pct/10).toFixed(1)} V. Wires off: 10 kΩ from 3 to 1.`,f:"The wire on 1 comes off: the slider sees the full 10 V, and the motor races at full speed wherever the knob stands. The wire on 3 comes off: 0 V, and it stands still.",src:["abT"],
 faults:[["Its strip is broken at end 1",{open:"1"},"1 2"],["Its strip is broken at end 3",{open:"3"},"2 3"]]},
tx:{s:p=>`Turns ${{dp:"a pressure",st:"the pressure in a duct",t:"a temperature"}[p.st.q]} into a current: 4 mA for 0, 20 mA for ${p.st.full} ${TXK[p.st.q].u}.`.replace(" °F","°F"),
 w:"Two wires carry everything. It gets 24 V DC at +, and lets through as much current as fits what it measures. It lives on the first 4 mA. That's why 0 mA is never a low value: it's a broken wire. A current is the same all along its wire, so even a long one doesn't change the message.",
 y:p=>`mA = 4 + 16 × value ÷ ${p.st.full}. The middle of its range is 12 mA. From + to − it keeps most of the 24 V DC for itself.`,
 f:"0 mA: a wire is off, or + and − are swapped. The right mA and the wrong number on the keypad: the drive is set to another range. mA that never move: the line to it is plugged, or its valve is shut.",src:["abX","abT"],
 faults:p=>[["It's dead: no current",{open:true}],["Stuck at 4 mA",{ma:4}],...(p.st.q==="t"?[]:[["The line to it is plugged",{plug:true}]]),["It reads a fifth too low",{gain:.8}]]},
dmp:{s:"Opens a damper when it gets 24 V AC, and a spring closes it when it gets none.",
 w:p=>`The motor needs ${p.st.tr} s to open it, and then it holds still against the spring. When it's nearly open, the end switch S1-S2 closes. That's the message a drive waits for before it starts the fan. When it stops the fan, it lets go of the damper only after the fan has come down its ramp.`,
 y:"1 to 2: 24 V AC as long as it should be open. S1 to S2: closed when it's open, so 0 V across it.",f:"The end switch feels the actuator, not the blades. If the clamp on the shaft slips, the switch says open while the damper is shut. So look at the blades.",src:["abDm","abO"],
 faults:[["Its motor is dead",{dead:true}],["The blades are stuck shut",{stuck:true}],["It slips on the shaft",{slip:true}],["The end switch doesn't close",{sf:true},"S1 S2"],["The end switch is stuck closed",{sw:true},"S1 S2"]]},
hstat:{s:"Stops the fan when the pressure in the duct gets too high, before the duct bursts.",w:p=>`The pressure of the duct pushes on a diaphragm. At ${p.st.sp} in. w.c. it opens the contact, and that stays open until somebody pushes the red button.`,
 y:"Button in: closed, 0 V across it. Button out: open.",f:"Find out why the pressure went up before you push the button: a fire damper has shut, all the boxes closed, or a drive runs flat out because its sensor is lost. Never bridge it.",src:["abT"],faults:[["Has tripped",{open:true}],NOCL]},
dob:{s:"Chooses how the motor runs: through the drive, not at all, or straight from the line.",w:"Two contacts. In Drive 1-2 is closed, in Bypass 3-4, in Off neither. The contactors behind it do the rest.",y:"0 V across the contact that is closed, the full 120 V across the other one, as long as nothing else is open.",
 f:"In Bypass the fan runs at full speed. The automation system can't slow it down any more, and only safety switches that sit before this switch still stop it.",src:["dfb2"],faults:[["Drive, 1-2, doesn't close",{hf:true},"1 2"],["Bypass, 3-4, doesn't close",{af:true},"3 4"]]},
x24:{s:"Makes 24 V AC out of two legs of the line, for the damper.",w:"The drive has 24 V of its own, but that's direct current, and only 250 mA of it: enough for contacts, not for a motor. So an actuator gets a transformer of its own.",
 y:"H1 to H2 480 V. X1 to X2 about 26 V with little on it.",f:"If the wires to the actuator touch, the transformer burns. Read ohms from X1 to X2 with a wire off, and look for the short before you put in a new one.",src:["abO","xfem"],faults:[["Its primary is burnt open",{open:"pri"}],["Its 24 V winding is burnt open",{open:"sec"}]]}
});
add("m3",meg);add("m9",meg)}
