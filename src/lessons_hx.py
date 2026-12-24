# HX: the trainer's rigs inside a lesson. hx_pre.js stands in for the trainer's frame, hx_run.js runs the rigs
def HX(*rigs):return ['lesson/kit.js','heat_art.js','lesson/hx_pre.js','hx_core.js']+[f'hx_{r}.js' for r in rigs]+['lesson/run.js','lesson/hx_run.js']
L=[('hx-flow','Counterflow vs parallel flow','hx/counterflow-vs-parallel',HX('pipe','plate','coil')+['lesson/hx_flow.js']),
 ('hx-lmtd','Approach, LMTD and effectiveness','hx/approach-lmtd-effectiveness',['lesson/kit.js','lesson/hx_kit.js','lesson/hx_lmtd.js']),
 ('hx-plate','Plate heat exchangers','hx/plate-heat-exchangers',['lesson/kit.js','lesson/hx_kit.js','lesson/hx_plate.js']),
 ('hx-steam','Steam converters','hx/steam-converters',['lesson/kit.js','lesson/hx_kit.js','lesson/hx_steam.js']),
 ('hx-erv','HRV and ERV','hx/hrv-and-erv',['lesson/kit.js','lesson/hx_kit.js','lesson/hx_erv.js'])]
