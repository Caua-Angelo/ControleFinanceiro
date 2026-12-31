# Junta o build da prévia (/tmp/previa-out) num arquivo só: /tmp/pub/index.html
import glob,re
h=open('/tmp/previa-out/index.html').read()
js=open(glob.glob('/tmp/previa-out/assets/*.js')[0]).read().replace('</script','<\\/script').replace('<!--','<\\!--')
css=open(glob.glob('/tmp/previa-out/assets/*.css')[0]).read()
h=re.sub(r'\s*<script type="module"[^>]*></script>','',h);h=re.sub(r'\s*<link rel="stylesheet"[^>]*>','',h)
h=h.replace('</head>','<style>'+css+'</style>\n</head>').replace('</body>','<script type="module">'+js+'</script></body>')
open('/tmp/pub/index.html','w').write(h)
