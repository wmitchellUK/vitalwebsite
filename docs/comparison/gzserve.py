import gzip,os,sys,re
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from urllib.parse import unquote
ROOT=sys.argv[1]
TYPES=[('.css','text/css'),('.js','application/javascript'),('.html','text/html'),('.svg','image/svg+xml'),('.json','application/json'),('.woff2','font/woff2'),('.woff','font/woff'),('.mp4','video/mp4'),('.webp','image/webp'),('.png','image/png'),('.jpg','image/jpeg'),('.jpeg','image/jpeg'),('.gif','image/gif')]
class H(SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=ROOT,**k)
    def log_message(s,*a): pass
    def do_GET(s):
        p=unquote(s.path.split('?')[0].split('#')[0])
        fp=os.path.join(ROOT,p.lstrip('/'))
        if os.path.isdir(fp): fp=os.path.join(fp,'index.html')
        if not os.path.isfile(fp):
            q=os.path.join(ROOT,unquote(s.path).lstrip('/'))  # literal ?ver= in filename
            if os.path.isfile(q): fp=q
            else:
                s.send_response(404); s.end_headers(); return
        name=os.path.basename(fp).lower(); ct='application/octet-stream'
        for ext,t in TYPES:
            if re.search(re.escape(ext)+r'($|[?%])',name): ct=t; break
        data=open(fp,'rb').read()
        s.send_response(200); s.send_header('Content-Type',ct)
        if ct.startswith(('text/','application/javascript','application/json','image/svg')) and 'gzip' in s.headers.get('Accept-Encoding',''):
            data=gzip.compress(data,6); s.send_header('Content-Encoding','gzip')
        s.send_header('Content-Length',str(len(data))); s.end_headers(); s.wfile.write(data)
ThreadingHTTPServer(('127.0.0.1',int(sys.argv[2])),H).serve_forever()
