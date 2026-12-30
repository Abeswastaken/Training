# Lesson pages: one HTML per lesson, sharing lesson.css/lesson.js and the rz drawing defs.
# the trainer's running plant inside a lesson: model, drawings and tools of /chiller/, with lesson/hx_pre.js in front and lesson/chill_run.js behind
CP=['lesson/kit.js','heat_art.js','lesson/hx_pre.js','hx_core.js','chill_sim.js','chill_art.js','chill.js','lesson/run.js','lesson/hx_run.js','lesson/plot.js','lesson/chill_run.js']
LESSONS=[('chill-how','How a centrifugal chiller works','chiller/how-it-works',CP+['lesson/chill_how.js']),
 ('chill-evap','Evaporator approach','chiller/evaporator-approach',CP+['lesson/chill_evap.js']),
 ('chill-cond','Condenser approach','chiller/condenser-approach',CP+['lesson/chill_cond.js']),
 ('chill-lift','Lift','chiller/lift',CP+['lesson/chill_lift.js']),
 ('chill-surge','Surge','chiller/surge',CP+['lesson/chill_surge.js']),
 ('chill-kwt','kW per ton','chiller/kw-per-ton',CP+['lesson/chill_kwt.js']),
 ('chill-tower','Cooling tower range and approach','chiller/cooling-tower',CP+['psy_air.js','lesson/chill_tower.js']),
 ('chill-water','Tower water treatment','chiller/water-treatment',CP+['lesson/chill_water.js']),
 ('chill-safe','Chiller safeties','chiller/safeties',CP+['lesson/chill_safe.js']),
 ('chill-purge','Purge unit and non-condensables','chiller/purge',CP+['lesson/chill_purge.js'])]
RF=['lesson/kit.js','lesson/refdata.js','lesson/phdata.js','lesson/ref.js','lesson/ph_kit.js']
# tool pages use the lesson shell with their own tabs (not counted as lessons)
PHF=RF+['lesson/ref_kit.js','lesson/ref_art.js']
PH=[('ph-read','Reading the P-H chart','ph-chart/reading-the-chart',PHF+['lesson/ph_read.js']),
 ('ph-plot','Plotting a cycle from gauge readings','ph-chart/plotting-a-cycle',PHF+['lesson/ph_plot.js']),
 ('ph-energy','NRE, HOC, heat of rejection and COP','ph-chart/nre-hoc-cop',PHF+['lesson/ph_energy.js']),
 ('ph-flow','Mass flow and capacity','ph-chart/mass-flow',PHF+['lesson/ph_flow.js']),
 ('ph-faults','What faults look like on the chart','ph-chart/faults',PHF+['lesson/ph_faults.js']),
 ('ph-compare','Comparing refrigerants','ph-chart/comparing-refrigerants',PHF+['lesson/ph_compare.js'])]
LESSONS+=PH
MSF=RF+['lesson/ref_kit.js','lesson/ref_art.js','lesson/ms.js','lesson/ms_kit.js','lesson/ms_art.js','lesson/ms_look.js']
MSL=[('ms-vs','How a mini-split differs from a ducted split','mini-split/vs-ducted-split',MSF+['lesson/ms_vs.js']),
 ('ms-inv','Inverter compressors and variable speed','mini-split/inverter-compressors',MSF+['lesson/ms_inv.js']),
 ('ms-eev','EEVs and the thermistors the board reads','mini-split/eev-and-thermistors',MSF+['lesson/ms_eev.js']),
 ('ms-install','Install: line set, flares, vacuum and added charge','mini-split/install',MSF+['lesson/ms_install.js']),
 ('ms-charge','Charging and checking charge on a variable-speed system','mini-split/charging',MSF+['lesson/ms_charge.js']),
 ('ms-heat','Heating mode, defrost and low-ambient units','mini-split/heating-and-defrost',MSF+['lesson/ms_heat.js']),
 ('ms-multi','Multi-zone systems and reading error codes','mini-split/multi-zone-and-codes',MSF+['lesson/ms_multi.js'])]
LESSONS+=MSL
# Phase 3+ sections register their lessons in lessons_<sec>.py as L=[(slug,title,path,files),...]
import os as _os
for _sec in ['ref','boil','hx','heat','comb','air','psy','ctl','wire','lad','tph','mot','comp']:
  _f=_os.path.join(_os.path.dirname(_os.path.abspath(__file__)),f'lessons_{_sec}.py')
  if _os.path.exists(_f):
    _ns={'RF':RF,'MSF':MSF};exec(open(_f).read(),_ns);LESSONS+=_ns['L']
TOOLS=[('ph-tool','Pressure-enthalpy chart','ph-chart',PHF+['lesson/ph_tool.js']),('ms-tool','Mini-split simulator','mini-split',MSF+['lesson/ms_tool.js']),('comp-tool','Carlyle 06D compressor','carlyle-06d',RF+['lesson/comp_kit.js','lesson/comp_sim.js','lesson/comp_ext.js','lesson/comp_tear.js','lesson/comp_bench.js','lesson/comp_jobs.js','lesson/comp_calls.js','lesson/comp_tool.js']),('psy-tool','Psychrometric chart','psychrometrics',['lesson/kit.js','heat_art.js','air_sim.js','air_art.js','air_chart.js','lesson/run.js','lesson/air_run.js','psy_air.js','psy_chart.js','psy_art.js','psy_ahu.js','lesson/psy_run.js','lesson/psy_drill.js','lesson/psy_sys.js','lesson/psy_tool.js']),('trap-tool','Steam traps','steam-traps',['lesson/kit.js','heat_art.js','lesson/trap_art.js','lesson/trap_out.js','lesson/run.js','lesson/trap_run.js','lesson/trap_tool.js','lesson/trap_round.js','lesson/trap_size.js']),('ecm-tool','ECM blower motors','ecm',['lesson/kit.js','lesson/ecm_art.js','lesson/ecm_sim.js','lesson/ecm_tool.js']),('xw-tool','Crosswords','crosswords',['board_kit.js','dist/xw_core.js','dist/xw_data.js','lesson/xw_tool.js'])]
# A section's lessons in page order. ALSO: lessons that cover two systems and are listed in both.
ALSO={'hydronics':['steam/low-water-cutoffs'],'steam':['hydronics/relief-valves']}
def section(d):
  """the lessons of a trainer: its own first, then the ones it shares with another trainer"""
  return [l for l in LESSONS if l[2].split('/')[0]==d]+[l for l in LESSONS if l[2].split('/')[0]!=d and l[2] in ALSO.get(d,[])]
SEC={'refrigeration':'refrigeration','ph-chart':'P-H chart','mini-split':'mini-split','carlyle-06d':'Carlyle 06D','heating':'heating','combustion':'combustion','hydronics':'hydronics','steam':'steam','airflow':'airflow','psychrometrics':'psychrometrics','hx':'heat exchanger','chiller':'chiller','controls':'controls','wiring':'wiring','ladder':'ladder','threephase':'3-phase','motors':'motor'}
PRACTICE={'ph-chart':'Open the P-H chart tool','mini-split':'Practice on the mini-split simulator','carlyle-06d':'Open the 06D cutaway and teardown','psychrometrics':'Open the psychrometric chart tool','wiring':'Practice on the wiring board','ladder':'Practice on the ladder builder'}
def nav(slug,path):
  import json
  d=path.split('/')[0];ls=section(d) if d in SEC else []
  if not ls:return 'window.LNAV=null;'
  i=next((k for k,l in enumerate(ls) if l[0]==slug),-1)
  return 'window.LNAV='+json.dumps({'name':SEC[d],'home':[PRACTICE.get(d,f'Practice on the {SEC[d]} trainer'),f'/{d}/'],'list':[[t,f'/{p}/',sl] for sl,t,p,_ in ls],'i':i},ensure_ascii=False,separators=(',',':'))+';\n'
# A tap on a part in a lesson's drawing says what it is, in the words of the trainer (part_names.json, written by tests/mkindex.js). {start of the lesson's path: the systems its drawings show}
PARTS_OF={'airflow/static-pressure':['air'],'chiller/':['chill'],'combustion/sizing-gas-pipe':['gas'],'combustion/clocking-a-meter':['gas'],'combustion/':['burn'],
 'controls/ddc-points':['ddc'],'controls/sensors-and-signals':['ddc'],'controls/sequencing':['pneu','ddc'],'controls/pid':['hw'],'controls/':['pneu'],
 'heating/oil-burner':['oil'],'heating/hydronic-air-handler':['ahu'],'heating/':['furnace'],
 'hx/counterflow-vs-parallel':['xpipe','xgask','xcoil'],'hx/approach-lmtd-effectiveness':['xgask','xshel'],'hx/plate-heat-exchangers':['xgask','xbraz'],'hx/steam-converters':['xstm'],'hx/hrv-and-erv':['xhrv','xahr'],
 'hydronics/':['hyd'],'steam/low-water-cutoffs':['steam','hyd'],'steam/steam-traps':['steam','trp'],'steam/prv-and-drip-stations':['prv','trp'],'steam/':['steam']}
def part_names(path):
  import json
  k=next((k for k in sorted(PARTS_OF,key=len,reverse=True) if path.startswith(k)),None)
  if not k:return ''
  N=json.load(open('part_names.json'));home={h.split('/')[1]:p for p,d in json.load(open('site_index.json'))['pages'].items() for _,h,*_ in d.get('parts',[]) if h.startswith('part/')}
  return 'window.KTRAIN='+json.dumps([[f'/{home[s]}/#part/{s}/',N[s]] for s in PARTS_OF[k]],ensure_ascii=False,separators=(',',':'))+';\n'
if __name__=='__main__':
  css=open('base.css').read()+open('lesson/lesson.css').read()
  body=open('lesson/lesson-body.html').read()
  rz=open('finger.js').read()+open('rz.js').read()+open('txv_art.js').read()+open('rz_cards.js').read()+open('real.js').read()+open('real_cards.js').read()+open('lesson/grow.js').read()
  eng=open('lesson/lesson.js').read()
  css0=css
  import sys as _sys
  only=_sys.argv[1] if len(_sys.argv)>1 else ''   # build_lessons.py mot- builds only the lessons whose name has that in it
  for slug,title,path,files in LESSONS+TOOLS:
    if only not in slug:continue
    css=css0+(open('air_sheet.css').read()+open('hx.css').read() if 'hx_core.js' in files else '')+(open('chill.css').read() if 'chill.js' in files else '')+(open('pid.css').read() if 'pid_art.js' in files else '')+(''.join(open(f).read() for f in ('board_page.css','wboard.css')+(('lad_board.css',) if 'lad_bench.js' in files else ())+('wiring.css',)+(('tph.css',) if 'tph_parts.js' in files else ())+(('mot.css',) if 'mot_parts.js' in files else ())+(('ladder.css','lesson/wire_les.css','lesson/lad_les.css') if 'lad_bench.js' in files else ('lesson/wire_les.css',)+(('lesson/tph_les.css',) if 'tph_parts.js' in files else ())+(('lesson/mot_les.css',) if 'mot_parts.js' in files else ()))) if 'wire_bench.js' in files else '')+(open('lesson/xw.css').read() if 'lesson/xw_tool.js' in files else '')
    # the crosswords draw nothing, so they go without the drawing library
    js='(()=>{\n'+('' if slug=='xw-tool' else rz+'\nrzEnsureDefs();\n')+''.join(open(f).read()+'\n' for f in files)+'})();\n'+nav(slug,path)+part_names(path)+eng
    hd=f'''<title>{title} FB-Enable</title>
  <meta name="claude:viewport-fit-sides" content="cover">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@500&display=swap">
  '''
    open(f'dist/lesson-{slug}.html','w').write(hd+'<style>\n'+css+'</style>\n'+body+'<script>\n'+js+'</script>\n')
    open(f'dist/full-{"tool" if (slug,title,path,files) in TOOLS else "lesson"}-{slug}.html','w').write('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'+hd+'<style>\n'+css+'</style>\n</head>\n<body>\n'+body+'<script>\n'+js+'</script>\n</body>\n</html>\n')
    print('built',slug)
