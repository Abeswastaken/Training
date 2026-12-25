"""The Pneumatic Builder page. pneu.js holds the page; the files named in PARTS go in at its marker, in this order."""
css=open('base.css').read()+open('pneu.css').read()+open('board_page.css').read()
body=open('pneu-body.html').read();js=open('pneu.js').read()
PARTS=['rz.js','txv_art.js','rz_cards.js','board_kit.js','pneu_parts.js','pneu_sim.js','pneu_draw.js','pneu_sys.js','pneu_jobs.js','pneu_calls.js','pneu_cards.js','pneu_check.js']
assert js.count('/*@PARTS@*/')==1 and js.startswith('(()=>{'), 'pneu.js marker missing'
js=js.replace('/*@PARTS@*/','\n'.join(open(f).read() for f in PARTS)+'\nrzEnsureDefs();\n',1)
hd='''<title>Pneumatic Builder FB-Enable</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@500&display=swap">
'''
frag=hd+'<style>\n'+css+'</style>\n'+body+'<script>\n'+js+'</script>\n'
open('dist/pneumatics-trainer.html','w').write(frag)
open('dist/fullpneu.html','w').write('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'+hd+'<style>\n'+css+'</style>\n</head>\n<body>\n'+body+'<script>\n'+js+'</script>\n</body>\n</html>\n')
