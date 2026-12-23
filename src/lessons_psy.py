from lessons_air import AF,PSY
# _N: the air handler that runs, on top of the airflow section's chart. _P: lessons that still use the older kit
_N=AF+PSY+['psy_ahu.js','lesson/psy_drill.js','lesson/psy_sys.js']
_P=['lesson/kit.js','lesson/air_kit.js','lesson/psy_kit.js']
L=[('psy-proc','Air processes on the chart','psychrometrics/air-processes',_N+['lesson/psy_proc.js']),
 ('psy-mix','Mixed air','psychrometrics/mixed-air',_N+['psy_box.js','lesson/psy_mix.js']),
 ('psy-hum','Winter humidity and humidifiers','psychrometrics/humidifiers',_N+['psy_house.js','lesson/psy_hum.js']),
 ('psy-evap','Evaporative cooling','psychrometrics/evaporative-cooling',_N+['psy_cooler.js','lesson/psy_evap.js']),
 ('psy-alt','Psychrometrics at altitude','psychrometrics/altitude',_P+['lesson/psy_alt.js'])]
