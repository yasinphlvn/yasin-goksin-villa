# kaynak/ klasöründen tek dosyalık index.html üretir: npm install && npm run build
import re,base64,glob,os,subprocess,shutil
os.makedirs('.yap',exist_ok=True)
for f in glob.glob('kaynak/*.js'): shutil.copy(f,'.yap/')
s=open('.yap/uygulama.js').read()
f={os.path.basename(p)[:-4]:'data:image/jpeg;base64,'+base64.b64encode(open(p,'rb').read()).decode() for p in glob.glob('kaynak/foto/*.jpg')}
s,n=re.subn(r"`foto/\$\{(.*?)\}\.jpg`",r"FOTOLAR[\1]",s); assert n==1,n
import json
open('.yap/uygulama.js','w').write("const FOTOLAR = "+json.dumps(f)+";\n"+s)
subprocess.check_call(['npx','esbuild','.yap/uygulama.js','--bundle','--minify','--format=esm','--charset=utf8','--legal-comments=eof','--outfile=.yap/out.js','--log-level=warning'])
js=open('.yap/out.js').read().replace('</script','<\\/script')
h=open('kaynak/index.html').read(); css=open('kaynak/stil.css').read()
h,n=re.subn(r'<meta name="claude:search"[^>]*>',lambda m:'<meta name="description" content="Yasin Gökşin villa projesi: evi 3B gezin, malzemeleri değiştirin.">\n<meta property="og:title" content="Yasin Gökşin | Villa render stüdyosu">\n<meta property="og:description" content="Evi 3B gezin, malzemeleri değiştirin, bahçeye yeni alanlar çizin.">\n<meta property="og:url" content="https://yasinphlvn.github.io/yasin-goksin-villa/">\n<meta property="og:image" content="https://yasinphlvn.github.io/yasin-goksin-villa/onizleme.jpg">\n<meta property="og:locale" content="tr_TR">\n<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 48 48\'%3E%3Cpath d=\'M24 2 46 17v29H2V17z\' fill=\'%23b9451b\'/%3E%3C/svg%3E">',h); assert n==1
h,n=re.subn(r'<script type="importmap">.*?</script>','',h,flags=re.S); assert n==1
a='<link rel="stylesheet" href="stil.css">'; assert a in h; h=h.replace(a,'<style>'+css+'</style>')
a='<script type="module" src="uygulama.js"></script>'; assert a in h; h=h.replace(a,'<script type="module">'+js+'</script>')
open('index.html','w').write(h)
