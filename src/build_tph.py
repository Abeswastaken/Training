"""The 3-Phase Motor Control page: the page of the Wiring Board (wiring.js) with other parts, systems, jobs and calls. What differs is in tph_page.js."""
css=open('base.css').read()+open('board_page.css').read()+open('wboard.css').read()+open('wiring.css').read()+open('tph.css').read()
body=open('tph-body.html').read();js=open('wiring.js').read()
PARTS=['rz.js','txv_art.js','rz_cards.js','real.js','board_kit.js','wire_sim.js','wire_parts.js','tph_parts.js','lad_sym.js','wire_art.js','tph_art.js','wire_draw.js','wire_sheet.js','wire_lad.js','tph_lad.js','wire_tools.js','wire_mk.js','tph_sys.js','tph_kit.js','tph_jobs.js','tph_tasks.js','call_kit.js','tph_calls.js','wire_src.js','wire_cards.js','tph_cards.js','wire_check.js','tph_check.js','wire_bench.js','tph_set.js','tph_page.js']
assert js.count('/*@PARTS@*/')==1 and js.startswith('(()=>{'), 'wiring.js marker missing'
js=js.replace('/*@PARTS@*/','\n'.join(open(f).read() for f in PARTS)+'\nrzEnsureDefs();rEnsure();\n',1)
hd='''<title>3-Phase Motor Control FB-Enable</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@500&display=swap">
'''
frag=hd+'<style>\n'+css+'</style>\n'+body+'<script>\n'+js+'</script>\n'
open('dist/threephase-trainer.html','w').write(frag)
open('dist/fulltph.html','w').write('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'+hd+'<style>\n'+css+'</style>\n</head>\n<body>\n'+body+'<script>\n'+js+'</script>\n</body>\n</html>\n')
