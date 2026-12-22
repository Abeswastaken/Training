# Builds lesson/phdata.js, the lines drawn on the P-H charts, from CoolProp (pip install CoolProp). Run: python3 tools/gen_phdata.py
# Per refrigerant: c = critical point [°F, psia, Btu/lb]; L and V = the top of the dome from 150°F up to the critical point [[h, P], ...];
# t = constant-temperature lines {°F: [[h, P], ...]}; s = constant-entropy lines. Units °F, psia, Btu/lb, ASHRAE reference (0 for saturated liquid at -40°F).
import json, math, CoolProp.CoolProp as CP
FL=[('R-410A','HEOS::R410A'),('R-454B','HEOS::R32[0.8293]&R1234yf[0.1707]'),('R-32','HEOS::R32'),('R-22','HEOS::R22'),('R-134a','HEOS::R134a'),('R-404A','HEOS::R404A')]
CRIT={'R-454B':(172.9,769.3)}  # top of the blend's phase envelope; enthalpy there is 110 Btu/lb
K=lambda F:(F-32)/1.8+273.15
F=lambda k:(k-273.15)*1.8+32
psia=lambda P:P/6894.757
hB=lambda h:h/2326.0
def simplify(p,X,Y,tol):
    if len(p)<3:return p
    (x0,y0),(x1,y1)=(X(p[0][0]),Y(p[0][1])),(X(p[-1][0]),Y(p[-1][1]));L=math.hypot(x1-x0,y1-y0) or 1e-9;b=0;bi=0
    for i in range(1,len(p)-1):
        x,y=X(p[i][0]),Y(p[i][1]);d=abs((x1-x0)*(y0-y)-(x0-x)*(y1-y0))/L
        if d>b:b,bi=d,i
    if b<=tol:return [p[0],p[-1]]
    return simplify(p[:bi+1],X,Y,tol)[:-1]+simplify(p[bi:],X,Y,tol)
out={}
for name,f in FL:
    mix=None
    if '&' in f:
        import re
        c=re.findall(r'([A-Za-z0-9]+)\[([\d.]+)\]',f);mix=CP.AbstractState('HEOS','&'.join(x[0] for x in c));mix.set_mole_fractions([float(x[1]) for x in c]);mix.build_phase_envelope('')
    def P(o,a,b,c,d):
        if mix and a=='T' and c=='Q':  # the low-level call gets closer to the critical point of a blend
            try:
                mix.update(CP.QT_INPUTS,d,b);v={'P':mix.p,'H':mix.hmass,'S':mix.smass}[o]()
                if math.isfinite(v):return v
            except Exception:pass
        for e in (0,0.01,-0.01,0.03,-0.03,0.08,-0.08,0.15,-0.15):
            try:
                v=CP.PropsSI(o,a,b+(e if a=='T' else 0),c,d,f)
                if math.isfinite(v):return v
            except Exception:pass
        return None
    h0=P('H','T',K(-40),'Q',0);H=lambda v:hB(v-h0)
    if name in CRIT:Tc,Pc=CRIT[name]
    else:Tc,Pc=F(CP.PropsSI('Tcrit',f)),psia(CP.PropsSI('Pcrit',f))
    Lq,Vp=[],[]
    T=150.0
    while T<Tc-0.02:
        a=[P('H','T',K(T),'Q',0),P('P','T',K(T),'Q',0),P('H','T',K(T),'Q',1),P('P','T',K(T),'Q',1)]
        if None not in a and (not Lq or (H(a[0])>Lq[-1][0] and H(a[2])<=Vp[-1][0]+4)):Lq.append([H(a[0]),psia(a[1])]);Vp.append([H(a[2]),psia(a[3])])
        T+=max(0.05,min(4,(Tc-T)*0.3))
    hc=110.0 if name in CRIT else (Lq[-1][0]+Vp[-1][0])/2
    Lq=[q for q in Lq if q[0]<hc-0.2];Vp=[q for q in Vp if q[0]>hc+0.2]
    P0=psia(P('P','T',K(-45),'Q',1));P1=Pc*1.4
    hg40,hf40=H(P('H','T',K(40),'Q',1)),H(P('H','T',K(40),'Q',0));H0=math.floor((H(P('H','T',K(-50),'Q',0))-6)/10)*10;H1=math.ceil((hg40+(hg40-hf40)*0.62)/10)*10
    X=lambda h:(h-H0)/(H1-H0)*600
    Y=lambda p:(math.log(p)-math.log(P0))/(math.log(P1)-math.log(P0))*300
    lg=lambda a,b,n:[math.exp(math.log(a)+(math.log(b)-math.log(a))*i/n) for i in range(n+1)]
    iso={}
    for T in range(-40,321,20):
        seg=[]
        if T<Tc-1:
            Pb,Pd=P('P','T',K(T),'Q',0),P('P','T',K(T),'Q',1);hf,hg=P('H','T',K(T),'Q',0),P('H','T',K(T),'Q',1)
            if None in (Pb,Pd,hf,hg):print(name,'no saturation at',T);continue
            Pb,Pd=psia(Pb),psia(Pd)
            for p in lg(P1,Pb,8)[:-1]:
                h=P('H','T',K(T),'P',p*6894.757)
                if h is not None and H(h)<H(hf)+3:seg.append([H(h),p])
            seg+=[[H(hf),Pb],[H(hg),Pd]]
            for p in lg(Pd,P0*0.9,30)[1:]:
                h=P('H','T',K(T),'P',p*6894.757)
                if h is not None and H(h)>=H(hg)-0.01:seg.append([H(h),p])
        else:
            for p in lg(P1,P0*0.9,60):
                h=P('H','T',K(T),'P',p*6894.757)
                if h is not None:seg.append([H(h),p])
        seg=[q for q in seg if q[0]<H1+30]
        if len(seg)>1:iso[str(T)]=simplify(seg,X,Y,0.25)
    ent=[]
    sg=lambda T:P('S','T',K(T),'Q',1)
    s0,s1=sg(min(Tc-12,130)),sg(-40)+0.045*4186.8
    for j in range(7):
        sv=s0+(s1-s0)*j/6;seg=[]
        for p in lg(P0*0.9,P1,40):
            sd=P('S','P',p*6894.757,'Q',1) if p<Pc*0.985 else None
            if sd is not None and sv<sd:seg=[];continue
            h=None
            try:h=CP.PropsSI('H','P',p*6894.757,'S',sv,f)
            except Exception:pass
            if h is not None and math.isfinite(h):seg.append([H(h),p])
        if len(seg)>1:ent.append(simplify(seg,X,Y,0.25))
    rd=lambda a:[[round(h,1),float('%.4g'%p)] for h,p in a]
    out[name]={'c':[round(Tc,1),round(Pc,1),round(hc,1)],'H':[H0,H1],'L':rd(simplify(Lq,X,Y,0.15)),'V':rd(simplify(Vp,X,Y,0.15)),'t':{k:rd(v) for k,v in iso.items()},'s':[rd(a) for a in ent]}
    print(name,out[name]['c'],'last liquid',[round(v,1) for v in Lq[-1]],'last vapor',[round(v,1) for v in Vp[-1]],'iso',{k:len(v) for k,v in iso.items()},'ent',[len(a) for a in ent])
s='/* Lines drawn on the P-H charts, made by tools/gen_phdata.py from CoolProp. c: critical point [°F, psia, Btu/lb], H: enthalpy axis, L and V: top of the dome, t: constant temperature, s: constant entropy; points are [Btu/lb, psia]. */\nconst PHDATA='+json.dumps(out,separators=(',',':'))+';\n'
open('lesson/phdata.js','w').write(s);print(len(s),'bytes')
