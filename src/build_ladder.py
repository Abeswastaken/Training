"""The Ladder Builder page. ladder.js holds the page. The files named in PARTS go in at its first marker, in this order, the four other tabs (ladder_tabs.js) at its second.
The pictures of the real parts are those of the Wiring Board, in a scope of their own (lad_pre.js to lad_pics.js), because both pages call their list of parts T."""
css=''.join(open(f).read() for f in ['base.css','board_page.css','wboard.css','lad_board.css','wiring.css','ladder.css'])
body=open('ladder-body.html').read();js=open('ladder.js').read()
PARTS=['rz.js','txv_art.js','rz_cards.js','real.js','board_kit.js','wire_sim.js','lad_sym.js','lad_parts.js','lad_doc.js','lad_view.js','lad_pre.js','wire_parts.js','wire_art.js','lad_art.js','lad_pics.js',
 'wire_tools.js','lad_sys.js','lad_jobs.js','lad_quiz.js','lad_calls.js','wire_src.js','lad_cards.js','lad_check.js','wire_bench.js','lad_bench.js']
assert js.count('/*@PARTS@*/')==1 and js.count('/*@TABS@*/')==1 and js.startswith('(()=>{'), 'ladder.js marker missing'
js=js.replace('/*@PARTS@*/','\n'.join(open(f).read() for f in PARTS)+'\nrzEnsureDefs();rEnsure();\n',1).replace('/*@TABS@*/',open('ladder_tabs.js').read(),1)
hd='''<title>Ladder Builder FB-Enable</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@500&display=swap">
'''
frag=hd+'<style>\n'+css+'</style>\n'+body+'<script>\n'+js+'</script>\n'
open('dist/ladder-trainer.html','w').write(frag)
open('dist/fullladder.html','w').write('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'+hd+'<style>\n'+css+'</style>\n</head>\n<body>\n'+body+'<script>\n'+js+'</script>\n</body>\n</html>\n')
