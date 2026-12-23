from pathlib import Path as P
import base64,json
def data(f,typ='image/jpeg'):return 'data:'+typ+';base64,'+base64.b64encode(P(f).read_bytes()).decode()
fonts=''
for name,file,style in [('PT','pt-serif-regular',''),('PT','pt-serif-italic','font-style:italic;'),('PT','pt-serif-bold','font-weight:700;'),('Geist','geist','font-weight:100 900;'),('Mono','geist-mono','')]:
 fonts+='@font-face{font-family:'+name+';src:url('+data(file+'-latin.woff2','font/woff2')+');'+style+'}'
js=lambda f:json.dumps(P(f).read_text())
code=(P('art.js').read_text()+P('app').read_text()).replace('GLYPHS',P('registry/glyphs.json').read_text()).replace('PRODUCT',js('tokens/design-tokens.css'))
s=P('page').read_text().replace('LOGO',P('aomi-logo.svg').read_text()).replace('STYLE',fonts+P('style').read_text()).replace('CODE',code)
for f in P('.').glob('*.jpg'):s=s.replace('@'+f.name+'@',data(f))
copies='\n'.join(f.read_text() for f in sorted(P('.').glob('*LICENSE.txt')))
P('atlas.html').write_text(s.replace('</html>','<!--\n'+copies+'\n--></html>'))
