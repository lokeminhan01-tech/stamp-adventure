import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {randomBytes,timingSafeEqual,createHash} from 'node:crypto'
import {GET,POST} from './api.mjs'
const pass=process.env.ADMIN_PASSWORD
if(!pass||pass.length<16)throw Error('Set ADMIN_PASSWORD to at least 16 characters.')
const digest=s=>createHash('sha256').update(s).digest()
const sessions=new Map(),fails=new Map()
const html='<!doctype html><meta charset=utf-8><meta name="viewport" content="width=device-width, initial-scale=1"><title>Stamp Adventure</title><link rel="stylesheet" href="/client.css">'
const client=html+'<div id="root"></div><script src="/client.js"></script>'
const assets={'/client.js':readFileSync('client.js'),'/client.css':readFileSync('client.css')}
setInterval(()=>{for(const map of [sessions,fails])for(const [key,v] of map)if(v.until<Date.now())map.delete(key)},60000).unref()
createServer(async(req,res)=>{
 const end=(status,body='',mime='text/plain')=>{res.setHeader('Content-Type',mime);res.writeHead(status);res.end(body)}
 try{
 res.setHeader('Cache-Control','no-store');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Frame-Options','DENY');res.setHeader('X-Content-Type-Options','nosniff')
 const url=new URL(req.url,'http://localhost'),p=url.pathname
 if(p==='/health')return end(200,'ok')
 if(Object.hasOwn(assets,p))return end(200,assets[p],p.endsWith('js')?'text/javascript':'text/css')
 const token=req.headers.cookie?.match(/(?:^|; *)stamp=([a-f0-9]+)/)?.[1],admin=sessions.get(token)?.until>Date.now()
 const redirect=path=>{res.setHeader('Location',path);end(303)}
 if(p==='/logout'){sessions.delete(token);return redirect('/admin')}
 if(req.method==='GET'&&(p==='/'||p==='/admin')){
 if(url.searchParams.has('id')||admin)return end(200,client,'text/html')
 res.setHeader('Referrer-Policy','same-origin')
 return end(200,html+'<main style="max-width:470px"><form class="box" method="post" action="/login"><h2>Stamp Adventure</h2><p>Event organiser sign-in</p><input type="password" name="password" autocomplete="current-password" placeholder="Admin password" required><button>Sign in</button></form></main>','text/html')
 }
 if(p!=='/api'&&p!=='/login')return end(404)
 if(req.method==='GET'&&p==='/api'){
 const r=await GET(new Request(url));return end(r.status,Buffer.from(await r.arrayBuffer()),r.headers.get('content-type')||'text/plain')
 }
 if(req.method!=='POST')return end(405)
 // A form submitted with no-referrer can have a literal "null" Origin.
 // Only accept that fallback when the browser confirms a same-origin login.
 const origin=req.headers.origin
 const sameSiteLogin=p==='/login'&&origin==='null'&&req.headers['sec-fetch-site']==='same-origin'
 const matchesHost=origin==='https://'+req.headers.host||(!process.env.RENDER&&origin==='http://'+req.headers.host)
 if(origin!==undefined&&!sameSiteLogin&&!matchesHost){
  return end(403,'Could not verify this request. Open /admin directly in your browser, refresh, and retry.')
 }
 const chunks=[];let size=0
 for await(const chunk of req){size+=chunk.length;if(size>(p==='/login'?4096:5000000))return end(413);chunks.push(chunk)}
 const body=Buffer.concat(chunks)
 if(p==='/login'){
 const ip=req.headers['cf-connecting-ip']||req.headers['x-forwarded-for']?.split(',').at(-1)||req.socket.remoteAddress
 const bucket=fails.get(ip)||{until:Date.now()+60000,n:0}
 if(bucket.n>=8&&bucket.until>Date.now())return end(429,'Try again in one minute.')
 if(!timingSafeEqual(digest(pass),digest(new URLSearchParams(body.toString()).get('password')||''))){bucket.n++;fails.set(ip,bucket);return end(401,'Incorrect password. Go back to try again.')}
 fails.delete(ip)
 const key=randomBytes(32).toString('hex')
 sessions.set(key,{until:Date.now()+43200000})
 res.setHeader('Set-Cookie','stamp='+key+'; HttpOnly; Path=/; SameSite=Lax; Max-Age=43200'+(process.env.RENDER?'; Secure':''))
 return redirect('/admin')
 }
 // Keep the original event passport if browser local storage alone is lost.
 let payload=body
 if(req.headers['content-type']?.startsWith('application/json')){
  const b=JSON.parse(body.toString())
  if(b.op==='guest'&&/^[a-f0-9-]{36}$/.test(b.id)&&/^[a-f0-9-]{36}$/.test(b.device)){
   const name='passport_'+b.id
   const saved=req.headers.cookie?.split(/; */).find(v=>v.startsWith(name+'='))?.slice(name.length+1)
   if(saved&&/^[a-f0-9-]{36}$/.test(saved)){
    b.device=saved
    payload=Buffer.from(JSON.stringify(b))
   }else res.setHeader('Set-Cookie',name+'='+b.device+'; HttpOnly; Path=/api; SameSite=Lax; Max-Age=2592000'+(process.env.RENDER?'; Secure':''))
  }
 }
 const result=await POST(new Request(url,{method:'POST',body:payload,headers:{'content-type':req.headers['content-type']||'','x-stamp':req.headers['x-stamp']||''}}),admin)
 return end(result.status,await result.text(),'application/json')
 }catch{if(!res.headersSent)end(500,'Request failed')}
}).listen(Number(process.env.PORT||3000),'0.0.0.0',function(){console.log('Listening on '+this.address().port)})
