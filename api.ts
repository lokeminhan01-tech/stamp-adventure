import {env} from "./storage.mjs"
const uuid=()=>crypto.randomUUID()
const send=(data:any)=>Response.json(data,{headers:{'Cache-Control':'no-store'}})
function check(ok:any,msg='Access denied'){if(!ok)throw Error(msg)}
export async function GET(req:Request){
 const key=new URL(req.url).searchParams.get('image')||''
 const obj=/^[a-f0-9-]{36}$/.test(key)&&await env.BUCKET!.get(key)
 return obj?new Response(obj.body as any,{headers:{'Content-Type':obj.httpMetadata?.contentType||'image/jpeg','Cache-Control':'public,max-age=86400','X-Content-Type-Options':'nosniff'}}):new Response(null,{status:404})
}
export async function POST(req:Request,authorized:boolean){
 try{
 const db=env.DB!,sql=(s:string,...v:any[])=>db.prepare(s).bind(...v)
 check(req.headers.get('x-stamp')==='1')
 const admin=authorized
 if(req.headers.get('content-type')?.startsWith('image/')){
 check(admin)
 const type=req.headers.get('content-type')!,bytes=await req.arrayBuffer(),key=uuid()
 check(['image/jpeg','image/png'].includes(type)&&bytes.byteLength<=5000000,'Use a JPEG or PNG under 5 MB')
 await env.BUCKET!.put(key,bytes,{httpMetadata:{contentType:type}})
 return send({key})
 }
 const b:any=await req.json(),{op,id}=b
 if(op==='list'){
 const rows=admin?(await sql('select * from events order by rowid desc').all()).results:[]
 return send({admin,events:rows.map((r:any)=>({...JSON.parse(r.config),id:r.id,crew:r.crew,closed:r.closed,rev:r.rev}))})
 }
 const e=id?await sql('select * from events where id=?',id).first<any>():null
 const c=e&&JSON.parse(e.config)
 if(op==='save'){
 check(admin)
 const {title,names,logo,bg}=b
 check(title.trim()&&title.length<=80&&Array.isArray(names)&&names.length>=1&&names.length<=36&&names.every(n=>typeof n==='string'&&n.trim()&&n.length<=50),'Enter an event title and a name for every station')
 check([logo,bg].every(k=>!k||/^[a-f0-9-]{36}$/.test(k)))
 const ids=names.map((_:string,i:number)=>i)
 const {order=ids,symbols=ids.map((i:number)=>i%15),places=ids.map(()=>'')}=b
 check([order,symbols,places].every(a=>Array.isArray(a)&&a.length===ids.length)&&new Set(order).size===ids.length&&order.every((i:number)=>ids.includes(i))&&symbols.every((v:number)=>Number.isInteger(v)&&v>=0&&v<36)&&places.every((v:string)=>typeof v==='string'&&v.length<=60),'Invalid stamp settings')
 const config=JSON.stringify({title,names,logo,bg,order,symbols,places,keys:names.map((_:string,i:number)=>c?.keys[i]||uuid())})
 if(!id){const key=uuid();await sql('insert into events(id,config,crew) values(?,?,?)',key,config,uuid()).run();return send({id:key})}
 check(e)
 const result=await sql('update events set config=?,rev=rev+1 where id=? and rev=? and (?=1 or not exists(select 1 from guests where event=?))',config,id,b.rev,+(names.length===c.names.length),id).run()
 check(result.meta.changes,'Refresh the event. Stamp count is locked after the first registration.')
 return send({id})
 }
 check(e,'Event unavailable')
 if(op==='close'){check(admin);await sql('update events set closed=?,rev=rev+1 where id=?',+!!b.closed,id).run();return send({})}
 if(op==='stats'){
 check(admin)
 return send({rows:(await sql('select name,joined,redeemed,marks from guests where event=? order by joined desc',id).all()).results})
 }
 const now=new Date().toISOString()
 if(op==='crew'||op==='redeem'){
 check(admin||b.crew===e.crew)
 if(op==='crew')return send({title:c.title,closed:e.closed})
 check(!e.closed,'Event closed')
 const g=await sql('select * from guests where event=? and ticket=?',id,b.ticket||'').first<any>()
 check(g,'Invalid code for this event')
 check(Object.keys(JSON.parse(g.marks)).length===c.names.length,'Passport incomplete')
 const res=await sql('update guests set redeemed=? where id=? and redeemed is null and exists(select 1 from events where id=? and closed=0)',now,g.id,id).run()
 check(res.meta.changes,'Already redeemed or event closed')
 return send({name:g.name})
 }
 check(op==='guest'&&/^[a-f0-9-]{36}$/.test(b.device))
 const gid=id+b.device
 if(!e.closed&&b.name?.trim()){
 check(b.name.length<=60)
 await sql('insert or ignore into guests(id,event,name,ticket,joined) select ?,?,?,?,? where exists(select 1 from events where id=? and closed=0)',gid,id,b.name.trim(),uuid().slice(0,8)+uuid().slice(0,4),now,id).run()
 }
 const i=c.keys.indexOf(b.tap)
 if(b.expected!==undefined){
 check(!e.closed,'Event closed')
 check(i>=0,'This QR code is not a station for this event.')
 check(i===b.expected,'Wrong station. Scan the code for '+(c.names[b.expected]||'the selected stamp')+'.')
 }
 let added=false
 if(i>=0&&!e.closed){
 const path='$."'+i+'"'
 added=!!(await sql('update guests set marks=json_insert(marks,?,?) where id=? and json_extract(marks,?) is null and exists(select 1 from events where id=? and closed=0 and rev=?)',path,now,gid,path,id,e.rev).run()).meta.changes
 }
 const g=await sql('select * from guests where id=?',gid).first<any>()
 const marks=JSON.parse(g?.marks||'{}')
 return send({...c,keys:undefined,closed:e.closed,marks,name:g?.name,redeemed:g?.redeemed,ticket:Object.keys(marks).length===c.names.length?g.ticket:null,message:g&&b.tap?(i<0?'Unknown station':added?c.names[i]+' collected!':'Already collected'):''})
 }catch(err:any){return send({error:err.message?.includes('D1')?'Database unavailable. Please retry.':err.message})}
}
