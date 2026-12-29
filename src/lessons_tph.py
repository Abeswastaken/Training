# WX is the 3-Phase page here: its files (build_tph.py) between wire_pre.js and tph_post.js, on the bench of the wiring lessons (WL). TL is what these four lessons share
TX=['lesson/kit.js','lesson/wire_pre.js','board_kit.js','wire_sim.js','wire_parts.js','tph_parts.js','lad_sym.js','wire_art.js','tph_art.js','wire_draw.js','wire_sheet.js','wire_lad.js','tph_lad.js','wire_tools.js','wire_mk.js','tph_sys.js','tph_jobs.js','tph_tasks.js','call_kit.js','tph_calls.js','wire_src.js','wire_cards.js','tph_cards.js','wire_check.js','tph_check.js','wire_bench.js','tph_set.js','lesson/tph_post.js','lesson/wire_run.js','lesson/wire_try.js','lesson/wire_scene.js','lesson/tph_run.js']
TK=['lesson/kit.js','lesson/tph_kit.js']
L=[('tph-starters','Starters and overloads','threephase/starters-and-overloads',TX+['lesson/tph_starters.js'])]
L+=[('tph-reversing','Reversing and interlocks','threephase/reversing-and-interlocks',TX+['lesson/tph_reversing.js'])]
L+=[('tph-wyedelta','Wye-delta starting','threephase/wye-delta-starting',TX+['lesson/tph_wyedelta.js'])]
L+=[('tph-imbalance','Single phasing and voltage imbalance','threephase/single-phasing-and-imbalance',TX+['lesson/tph_imbalance.js'])]
