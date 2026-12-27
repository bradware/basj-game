# Sends the site's files to Cloudflare Pages and writes the list (manifest) that the deployment needs.
# usage: CF_JWT=<upload token of the Pages project> python3 upload.py <site folder> <manifest.json>
import os,sys,json,base64,mimetypes,urllib.request
from blake3 import blake3
D,OUT=sys.argv[1:3];J=os.environ.get('CF_JWT')
mimetypes.add_type('image/webp','.webp');mimetypes.add_type('font/woff2','.woff2');mimetypes.add_type('text/javascript','.js')
F={};M={}
for r,_,n in os.walk(D):
    for x in n:
        p=os.path.join(r,x);k='/'+os.path.relpath(p,D)
        if k in('/_redirects','/_headers'):continue
        b=base64.b64encode(open(p,'rb').read()).decode()
        h=blake3((b+os.path.splitext(x)[1][1:]).encode()).hexdigest()[:32]
        M[k]=h;F[h]=(b,mimetypes.guess_type(x)[0] or 'application/octet-stream')
json.dump(M,open(OUT,'w'),separators=(',',':'));print(len(M),'files in the list')
if not J:sys.exit('no token: nothing sent')
def post(u,d):
    q=urllib.request.Request('https://api.cloudflare.com/client/v4/pages/assets/'+u,json.dumps(d).encode(),{'Authorization':'Bearer '+J,'Content-Type':'application/json'})
    return json.load(urllib.request.urlopen(q,timeout=120)).get('result')
miss=post('check-missing',{'hashes':list(F)});print(len(miss),'to send')
batch=[];size=0
def send():
    global batch,size
    if batch:post('upload',batch);print('sent',len(batch),flush=True)
    batch=[];size=0
for h in miss:
    b,t=F[h]
    if size+len(b)>20e6:send()
    batch.append({'key':h,'value':b,'metadata':{'contentType':t},'base64':True});size+=len(b)
send();post('upsert-hashes',{'hashes':list(F)});print('done')
