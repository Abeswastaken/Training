BH=['lesson/kit.js','heat_art.js','comb_sim.js','comb_art.js','boil_sim.js','boil_art.js','lesson/run.js','lesson/boil_run.js']
BS=['lesson/kit.js','heat_art.js','comb_sim.js','comb_art.js','boil_sim.js','boil_art.js','boil_steam.js','lesson/run.js','lesson/boil_run.js']
# the two steam stations: their model and drawing have to come before boil_run.js
BT=['lesson/kit.js','heat_art.js','comb_sim.js','comb_art.js','boil_sim.js','boil_art.js','boil_steam.js','lesson/trap_art.js','sta_sim.js','sta_art.js','lesson/run.js','lesson/boil_run.js']
# Hydronics (hot water boilers) and Steam each have their own home card and folder.
# ALSO lists lessons that cover both and are shown under the other card too.
L=[('boil-basics','Hot water boiler basics','hydronics/hot-water-basics',BH+['lesson/boil_basics.js'])]
L+=[('boil-tank','Expansion tank and fill pressure','hydronics/expansion-tank',BH+['lesson/boil_tank.js'])]
L+=[('boil-air','Air elimination','hydronics/air-elimination',BH+['lesson/boil_air.js'])]
L+=[('boil-relief','Relief valves','hydronics/relief-valves',BH+['lesson/boil_relief.js'])]
L+=[('boil-steam','Steam basics: one-pipe and two-pipe','steam/steam-basics',BS+['lesson/boil_rad.js','lesson/boil_steam.js'])]
L+=[('boil-hartford','The Hartford loop and the water line','steam/hartford-loop',BS+['lesson/boil_hartford.js'])]
L+=[('boil-lwco','Low-water cutoffs','steam/low-water-cutoffs',BS+['lesson/boil_lwco.js'])]
L+=[('boil-traps','Steam traps','steam/steam-traps',BS+['lesson/trap_art.js','lesson/boil_rad.js','lesson/boil_traps.js'])]
L+=[('boil-stations','PRV, trap and drip stations','steam/prv-and-drip-stations',BT+['lesson/boil_stations.js'])]
