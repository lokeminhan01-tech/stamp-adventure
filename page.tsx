'use client'
import {useState,useEffect,useRef} from 'react'
import {QRCodeSVG as QR} from 'qrcode.react'
import {Camera,Gamepad2,Palette,IceCreamCone,Music,Compass,Gift,Check,Star,Flag,MapPin,Flower2,Sun,Heart,Settings2,ChartColumn,QrCode,Plus,Minus,Download,Upload,ScanLine,Copy,Ticket,Cloud,Mountain,Plane,Pizza,Coffee,Drum,Popcorn,Bike,Trophy,Crown,Car,ShoppingBag,Mic,Candy,Cake,Cherry,Rocket,PartyPopper,Puzzle,Trees,Fish,Volleyball,BookOpen,Sparkles} from 'lucide-react'
const icons=[Camera,Palette,Gamepad2,IceCreamCone,Music,Compass,Flag,Star,MapPin,Flower2,Sun,Heart,Mountain,Plane,Ticket,Pizza,Coffee,Drum,Popcorn,Bike,Trophy,Crown,Car,ShoppingBag,Mic,Candy,Cake,Cherry,Rocket,PartyPopper,Puzzle,Trees,Fish,Volleyball,BookOpen,Sparkles]
const labels='Camera,Art,Game,Ice cream,Music,Compass,Flag,Star,Location,Flower,Sun,Heart,Mountain,Plane,Ticket,Pizza,Coffee,Drum,Popcorn,Bike,Trophy,Crown,Car,Shopping,Microphone,Candy,Cake,Cherry,Rocket,Party,Puzzle,Trees,Fish,Volleyball,Book,Sparkles'.split(',')
const sequence=(n:number)=>Array.from({length:n},(_,i)=>i)
function StampEditor({e,edit}:any){
 const [selected,pick]=useState(0)
 const picker=useRef<HTMLDialogElement>(null)
 const n=e.names.length,ids=sequence(n),order:number[]=e.order??ids
 const update=(field:string,i:number,v:any)=>edit({[field]:ids.map(j=>j===i?v:e[field]?.[j]??(field==='symbols'?j%15:''))})
 function move(i:number,to:number){
 const next=order.filter(j=>j!==i);next.splice(to,0,i);edit({order:next})
 }
 return <><div className="line"><strong>Stamp positions</strong><button className="light reset" disabled={order.every((v,i)=>v===i)} onClick={()=>edit({order:ids})}>Reset order</button></div>
 <p>Tap an icon to change it. Choose a position or drag a stamp in the preview. Station numbers stay with their NFC links.</p>
 {order.map((i,pos)=>{
 const Icon=icons[e.symbols?.[i]??i%15]
 return <div className="station" key={i}>
 <button className="choose" style={{background:colors[i%6]}} aria-label={'Choose icon for station '+(i+1)} title="Change icon" onClick={()=>{pick(i);picker.current?.showModal()}}><Icon/><span>{i+1}</span></button>
 <div><input aria-label={'Stamp '+(i+1)} placeholder="Stamp name" maxLength={50} value={e.names[i]} onChange={x=>update('names',i,x.target.value)}/>
 </div>
 <label className="pos">Position<select aria-label={'Position for station '+(i+1)} value={pos} onChange={x=>move(i,Number(x.target.value))}>{ids.map(j=><option key={j} value={j}>{j+1}</option>)}</select></label>
 </div>})}
 <dialog ref={picker} aria-label="Select stamp icon"><div className="line"><h3>Station {selected+1} icon</h3><button className="light" onClick={()=>picker.current?.close()}>Close</button></div>
 <div className="choices">{icons.map((Icon,j)=><button key={j} aria-pressed={(e.symbols?.[selected]??selected%15)===j} title={labels[j]} aria-label={labels[j]} onClick={()=>{update('symbols',selected,j);picker.current?.close()}}><Icon/></button>)}</div></dialog></>
}
const colors=['#ff9784','#c6aeff','#74debd','#ffcf59','#82ceff','#ffabd3']
const fresh={title:'Stamp Adventure',names:['Photo Booth','DIY Workshop','Game Zone','Snack Stop','Music Stage','Discovery Trail'],bg:'',logo:''}
const image=(key:string)=>'/api?image='+key
async function api(body:any){
const file=body instanceof File
const r=await fetch('/api',{method:'POST',headers:{'x-stamp':'1','content-type':file?body.type:'application/json'},body:file?body:JSON.stringify(body)})
if(!r.ok)throw Error('Connection failed. Try again.')
const d:any=await r.json();if(d.error)throw Error(d.error);return d
}
function layout(n:number){
const cols=n===4?2:3,rows=Math.ceil(n/cols)
return Array.from({length:rows},(_,i)=>Math.floor(n/rows)+Number(i<n%rows))
}
function Pass({e,children,edit,scan,busy}:any){
const n=e.names.length,m=e.marks||{},got=Object.keys(m).length
let k=0
return <section className="pass" style={e.bg?{backgroundImage:'url('+image(e.bg)+')'}:{}}>
{!e.bg&&<div className="sky"><Cloud size={75}/><Cloud size={46}/><Star size={20}/><Star size={26}/></div>}
<div className="head">{e.logo?<img src={image(e.logo)} alt="Event logo"/>:<div className="sun"><Sun size={80} fill="#ffdb54" strokeWidth={1.2}/><b>◡</b></div>}
<h1>{e.title}</h1></div>
<div className="paper">
{e.closed?<h2>Event closed</h2>:<>
<div className="line"><strong>{e.name?'Hi, '+e.name+'!':'My passport'}</strong><b className="pill">{got} / {n}</b></div>
<div className="bar"><div style={{width:got/n*100+'%'}}/></div>
<p>{got===n?'All stamps collected!':e.name?'Tap the NFC tag or press a stamp below to scan its QR code.':'Collect '+n+' '+(n===1?'stamp':'stamps')+' to unlock your gift!'}</p>
{layout(n).map((count,r)=><div className="row" key={r}>{Array.from({length:count},()=>{
const pos=k++,i=e.order?.[pos]??pos,Icon=icons[e.symbols?.[i]??i%15]
const canScan=scan&&e.name&&!m[i]
return <div className="badge" key={i} draggable={!!edit} onDragStart={x=>x.dataTransfer.setData('application/x-stamp',String(i))} onDragOver={x=>{if(edit)x.preventDefault()}} onDrop={x=>{
 if(!edit)return
 x.preventDefault()
 const value=x.dataTransfer.getData('application/x-stamp')
 if(!value||!sequence(n).includes(Number(value)))return
 const next=(e.order??sequence(n)).filter((j:number)=>j!==Number(value));next.splice(pos,0,Number(value));edit({order:next})
 }}><div className={'seal '+(m[i]?'done':'')} style={{background:colors[i%6]}}><Icon size={32} strokeWidth={2.4}/><b>{m[i]?<Check size={16}/>:i+1}</b></div>{e.names[i]||'Station '+(i+1)}{e.places?.[i]&&<small className="venue">{e.places[i]}</small>}{canScan&&<button type="button" className="scanStamp" disabled={busy} onClick={()=>scan(i)} aria-label={'Scan QR for '+e.names[i]}><QrCode size={15}/>Scan QR</button>}</div>})}</div>)}
<div className="reward"><Gift size={24}/>{e.redeemed?'Gift redeemed':got===n?'Show this code to the crew':'Gift unlocks at '+n+' / '+n}</div>
{e.ticket&&!e.redeemed&&<><QR value={e.ticket} size={155} marginSize={3}/><div>{e.ticket}</div></>}
{children}</>}</div></section>
}
function exportCSV(e:any,rows:any[]){
const data=[['Event','Guest','Joined UTC','Stamp count','Completed','Redeemed UTC',...e.names.map((s:string,i:number)=>(i+1)+' '+s+' UTC')],...rows.map(r=>{const m=JSON.parse(r.marks),n=Object.keys(m).length;return [e.title,r.name,r.joined,n,n===e.names.length?'Yes':'No',r.redeemed,...e.names.map((_:any,i:number)=>m[i])]})]
const csv=data.map(row=>row.map((x:any)=>'"'+String(x??'').replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(',')).join('\r\n')
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download=e.title+'-'+e.id.slice(0,6)+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function Scanner({set,fail}:any){
const video=useRef<HTMLVideoElement>(null)
useEffect(()=>{let dead=false,stream:MediaStream,timer:any
async function start(){
const qr=(await import('jsqr')).default
if(dead)return
stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}})
if(dead){stream.getTracks().forEach(t=>t.stop());return}
const v=video.current!;v.srcObject=stream;await v.play();if(dead)return
const c=document.createElement('canvas'),ctx=c.getContext('2d')!
timer=setInterval(()=>{c.width=v.videoWidth;c.height=v.videoHeight;if(!c.width)return;ctx.drawImage(v,0,0);const hit=qr(ctx.getImageData(0,0,c.width,c.height).data,c.width,c.height);if(hit&&!dead){clearInterval(timer);set(hit.data)}},240)}
start().catch(()=>{if(!dead)fail('Camera unavailable. Enter the code manually.')})
return ()=>{dead=true;clearInterval(timer);stream?.getTracks().forEach(t=>t.stop())}},[])
return <video ref={video} muted playsInline style={{width:'100%'}}/>
}
function StationCamera({name,accept,close}:any){
 const dialog=useRef<HTMLDialogElement>(null)
 const [blocked,setBlocked]=useState(false)
 useEffect(()=>{const d=dialog.current!;d.showModal();return ()=>d.close()},[])
 return <dialog className="stationCam" ref={dialog} onCancel={close} aria-label="Scan station QR">
 <h2>{name}</h2>
 {blocked?<p>Allow camera access in your browser and try again, or scan the station QR with your phone’s camera and open it in this same browser.</p>:<><p>Point your camera at this station’s QR code.</p><Scanner set={accept} fail={()=>setBlocked(true)}/></>}
 <button className="light" onClick={close}>Close scanner</button></dialog>
}
function stationKey(raw:string,origin:string,id:string){
 let url:URL
 try{url=new URL(raw)}catch{throw Error('Scan the QR printed at your station.')}
 const tap=url.searchParams.get('tap')
 if(url.origin!==origin||url.pathname!=='/'||url.searchParams.get('id')!==id||!tap)throw Error('Use a station QR from this event.')
 return tap
}
export default function App(){
const [target,setTarget]=useState<number|null>(null)
const [view,V]=useState('Loading'),[all,A]=useState<any[]>([]),[e,E]=useState<any>(fresh),[rows,R]=useState<any[]>([]),[msg,M]=useState(''),[busy,B]=useState(false),[q,Q]=useState<any>({}),[code,C]=useState(''),[cam,S]=useState(false),[f,F]=useState(''),[dirty,D]=useState(false),[origin,O]=useState('')
const err=(x:any)=>M(x.message||String(x))
async function run(fn:()=>Promise<any>){M('');B(true);try{await fn()}catch(x){err(x)}finally{B(false)}}
async function load(id?:string){const d=await api({op:'list'});if(!d.admin){V('Private');return}A(d.events);E(d.events.find((x:any)=>x.id===id)||d.events[0]||fresh);D(false);V('Setup')}
async function guest(params:any,name?:string,expected?:number){const d=await api({...params,name,expected,op:'guest'});E(d);V('Passport');if(d.message)M(d.message);if(d.name){Q({...params,tap:''});history.replaceState(null,'','?id='+params.id)}}
useEffect(()=>{O(location.origin);const p=Object.fromEntries(new URLSearchParams(location.search))
run(async()=>{if(!p.id)return load()
if(p.crew){Q(p);E(await api({...p,op:'crew'}));V('Redeem');return}
const key='stamp-'+p.id,device=localStorage.getItem(key)||crypto.randomUUID();localStorage.setItem(key,device);Q({...p,device});await guest({...p,device})})},[])
useEffect(()=>{if(!e.id)return;R([]);let active=true
const update=()=>api({op:'stats',id:e.id}).then(d=>{if(active)R(d.rows)}).catch(err)
update();const t=setInterval(update,5000);return ()=>{active=false;clearInterval(t)}},[e.id])
useEffect(()=>{if(view!=='Passport'||!e.ticket||e.redeemed)return;const t=setInterval(()=>guest(q).catch(err),4000);return ()=>clearInterval(t)},[view,e.ticket,e.redeemed])
useEffect(()=>{if(!msg)return;const t=setTimeout(()=>M(''),5500);return ()=>clearTimeout(t)},[msg])
const notice=msg&&<div role="status" onClick={()=>M('')}>{msg}</div>
if(view==='Loading'||view==='Private')return <main>{view==='Private'?'Open your event link to join.':msg||'Opening Stamp Adventure…'}{msg&&<button onClick={()=>location.reload()}>Retry</button>}</main>
if(view==='Passport')return <main className="mobile">{notice}{target!==null&&<StationCamera name={e.names[target]} close={()=>setTarget(null)} accept={(raw:string)=>{
 setTarget(null)
 run(()=>guest({...q,tap:stationKey(raw,location.origin,q.id)},undefined,target))
 }}/>}<Pass e={e} busy={busy} scan={(i:number)=>{M('');setTarget(i)}}>{!e.name&&<form onSubmit={x=>{x.preventDefault();const name=String(new FormData(x.currentTarget).get('name')).trim();if(name)run(()=>guest(q,name))}}><input name="name" placeholder="Your name or nickname" required maxLength={60}/><button disabled={busy}>Start collecting</button><small>Your name and activity are saved for this event. Use the same browser for each tap.</small></form>}</Pass></main>
const crew=<div className="box"><h2>Gift redemption</h2><p>{e.title}</p>{cam?<><Scanner set={(s:string)=>{C(s);S(false)}} fail={(s:string)=>{M(s);S(false)}}/><button onClick={()=>S(false)}>Cancel</button></>:<button className="light" onClick={()=>{S(true);M('')}}><ScanLine/> Scan gift QR</button>}
<input placeholder="Or enter gift code" value={code} onChange={x=>C(x.target.value)}/><button disabled={!code.trim()||busy||!!e.closed} onClick={()=>run(async()=>{const d=await api({...q,id:q.id||e.id,op:'redeem',ticket:code.trim().toLowerCase()});C('');M('Redeemed for '+d.name+' • Hand over one gift')})}>Confirm redemption</button>{!!e.closed&&<p>Event closed</p>}</div>
if(view==='Redeem')return <main className="mobile">{notice}{crew}</main>
const n=e.names.length,done=rows.filter(r=>Object.keys(JSON.parse(r.marks)).length===n).length,redeemed=rows.filter(r=>r.redeemed).length
const edit=(change:any)=>{E({...e,...change});D(true)}
const count=(num:number)=>{if(num>=1&&num<=36)edit({order:[...(e.order??sequence(n)).filter((j:number)=>j<num),...sequence(num).filter(j=>j>=n)],symbols:sequence(num).map(j=>e.symbols?.[j]??j%15),places:sequence(num).map(j=>e.places?.[j]??''),names:Array.from({length:num},(_,i)=>e.names[i]??'Station '+(i+1))})}
const link=origin+'/?id='+e.id
const canLeave=()=>!dirty||confirm('Discard unsaved edits?')
return <>{notice}<header><div><span className="brand"><Compass size={28}/>Stamp Adventure</span><div className="actions"><a href="/logout">Log out</a><select aria-label="Current event" value={e.id||''} onChange={x=>{if(canLeave())run(()=>load(x.target.value))}}>{!e.id&&<option value="">New event</option>}{all.map(a=><option key={a.id} value={a.id}>{a.title}{a.closed?' (closed)':''}</option>)}</select><button onClick={()=>{if(canLeave()){E(fresh);R([]);D(false);V('Setup')}}}><Plus/> New event</button></div></div></header>
<main><nav>{[Settings2,ChartColumn,QrCode,Gift].map((Icon,i)=>{const t=['Setup','Dashboard','Station links','Redemption'][i];return <button key={t} className={view===t?'active':''} onClick={()=>i&&(!e.id||dirty)?M('Save the event first'):V(t)}><Icon size={19}/>{t}</button>})}</nav>
{view==='Setup'?<div className="grid"><article><div className="line"><h2>Event setup</h2><button disabled={busy} onClick={()=>run(async()=>{const d=await api({...e,op:'save'});await load(d.id);M('Event saved • Station links are ready')})}><Check size={18}/>Save event</button></div>
<div className="box"><label>Event name<input maxLength={80} value={e.title} onChange={x=>edit({title:x.target.value})}/></label>
<div className="pair">{['bg','logo'].map(k=><div key={k}><label className="upload">{e[k]?<img src={image(e[k])} alt="Uploaded"/>:<Upload/>}{k==='bg'?'Background':'Event logo'}<small>{k==='bg'?'JPEG • Portrait':'PNG or JPEG'} · 5 MB</small><input type="file" disabled={busy} accept={k==='bg'?'image/jpeg':'image/png,image/jpeg'} onChange={x=>{const file=x.target.files?.[0];if(file)run(async()=>{if(file.size>5000000)throw Error('Maximum 5 MB');edit({[k]:(await api(file)).key})})}}/></label>{e[k]&&<button className="light" onClick={()=>edit({[k]:''})}>Remove</button>}</div>)}</div></div>
<div className="box"><div className="line"><strong>Number of stamps</strong><div className="step"><button aria-label="Less" disabled={n<=1||!!rows.length} onClick={()=>count(n-1)}><Minus/></button>{n}<button aria-label="More" disabled={n>=36||!!rows.length} onClick={()=>count(n+1)}><Plus/></button></div></div>
<p>{rows.length?'Count locked after registration. You can still rearrange stamps.':'Choose 1–36 stamps. Each row balances automatically.'}</p>
<StampEditor e={e} edit={edit}/></div></article>
<aside><div className="line"><strong>Guest preview</strong><small>Live preview</small></div><Pass edit={edit} e={{...e,closed:false}}/></aside></div>
:view==='Dashboard'?<><div className="line"><h2>Live dashboard</h2><button onClick={()=>run(async()=>exportCSV(e,(await api({op:'stats',id:e.id})).rows))}><Download/> Export CSV</button></div><p>{e.title} · {e.closed?'Closed':'Updates every 5 seconds'}</p><div className="metrics">{[rows.length,done,done-redeemed,redeemed].map((v,i)=><div className="box" key={i} style={{background:colors[i]}}>{['Registered','All stamps','Awaiting gift','Redeemed'][i]}<h2>{v}</h2></div>)}</div>
<div className="box"><h3>Station visits</h3>{e.names.map((s:string,i:number)=><div className="line" key={i}>{i+1}. {s}<b>{rows.filter(r=>JSON.parse(r.marks)[i]).length}</b></div>)}</div>
<div className="box"><h3>Guests</h3><input placeholder="Search guest names" value={f} onChange={x=>F(x.target.value)}/>{rows.filter(r=>r.name.toLowerCase().includes(f.toLowerCase())).map((r,i)=><div key={i} className="line">{r.name}<b>{r.redeemed?'Redeemed':Object.keys(JSON.parse(r.marks)).length+' / '+n}</b></div>)}</div><button className="light" onClick={()=>run(async()=>{if(confirm(e.closed?'Reopen this event?':'Stop collection and redemption? Records will remain available.')){await api({op:'close',id:e.id,closed:!e.closed});await load(e.id);V('Dashboard')}})}>{e.closed?'Reopen':'Close'} event</button></>
:view==='Station links'?<><h2>Station links</h2><p>Write each station URL to its NFC tag. Guests can also scan the matching QR. Static links can be shared.</p><div className="pair">{['Guest registration',...e.names].map((s:string,i:number)=>{const url=link+(i?'&tap='+e.keys[i-1]:'');return <div key={i} className="box qr"><h3>{i?i+'. ':''}{s}</h3>{i>0&&e.places?.[i-1]&&<p>{e.places[i-1]}</p>}<QR value={url} size={168} marginSize={3}/><input readOnly value={url} onFocus={x=>x.target.select()}/><button onClick={()=>run(async()=>{await navigator.clipboard.writeText(url);M('Link copied')})}><Copy/>Copy link</button><a href={url} target="_blank" rel="noreferrer">Open</a></div>})}</div></>
:<div className="pair">{crew}<div className="box"><h2>Crew access</h2><p>Keep this link private. Anyone with it and site access can redeem gifts for this event.</p><QR value={link+'&crew='+e.crew} size={180} marginSize={3}/><input readOnly value={link+'&crew='+e.crew} onFocus={x=>x.target.select()}/></div></div>}
</main></>}
