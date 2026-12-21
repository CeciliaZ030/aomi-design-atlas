from pathlib import Path as P
import base64
def data(f,typ='image/jpeg'):return 'data:'+typ+';base64,'+base64.b64encode(P(f).read_bytes()).decode()
fonts=''
for name,file,style in [('PT','pt-serif-regular',''),('PT','pt-serif-italic','font-style:italic;'),('PT','pt-serif-bold','font-weight:700;'),('Geist','geist','font-weight:100 900;'),('Mono','geist-mono','')]:
 fonts+='@font-face{font-family:'+name+';src:url('+data(file+'-latin.woff2','font/woff2')+');'+style+'}'
s=P('page').read_text().replace('LOGO',P('aomi-logo.svg').read_text()).replace('STYLE',fonts+P('style').read_text()).replace('CODE',P('art.js').read_text()+P('app').read_text())
for f in P('.').glob('*.jpg'):s=s.replace('@'+f.name+'@',data(f))
P('atlas.html').write_text(s)
copies='\n'.join(f.read_text() for f in sorted(P('.').glob('*LICENSE.txt')))
P('atlas.html').write_text(s.replace('</html>','<!--\n'+copies+'\n--></html>'))
