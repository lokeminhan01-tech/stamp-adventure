import {spawn} from 'node:child_process'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {once} from 'node:events'
import assert from 'node:assert/strict'
const dir=mkdtempSync(tmpdir()+'/stamp-'),password=crypto.randomUUID()
let server,url,cookie
async function start(){
 server=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:'0',ADMIN_PASSWORD:password,DATA_DIR:dir,RENDER:''},stdio:['ignore','pipe','inherit']})
 const [s]=await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Startup failed')})])
 url='http://localhost:'+s.toString().trim().split(' ').pop()
 const r=await fetch(url+'/login',{method:'POST',body:new URLSearchParams({password}),redirect:'manual'})
 assert.equal(r.status,303);cookie=r.headers.get('set-cookie').split(';')[0]
}
async function stop(){if(server.exitCode===null&&server.signalCode===null){server.kill();await once(server,'exit')}}
async function api(b,admin=false){return (await fetch(url+'/api',{method:'POST',body:JSON.stringify(b),headers:{'x-stamp':'1',cookie:admin?cookie:''}})).json()}
try{
await start()
assert.equal((await api({op:'list'})).admin,false)
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64')
const {key}=await (await fetch(url+'/api',{method:'POST',body:png,headers:{cookie,'x-stamp':'1','content-type':'image/png'}})).json()
assert(key)
const {id}=await api({op:'save',title:'Trial',names:['One','Two'],logo:key},true)
const {keys,crew}=(await api({op:'list'},true)).events[0]
const b={op:'guest',id,device:crypto.randomUUID(),name:'Guest',tap:keys[0]}
assert.equal((await api(b)).ticket,null)
assert.equal((await api(b)).message,'Already collected')
const updated={op:'save',id,title:'Trial',names:['One','Two'],logo:key,rev:1,order:[1,0],symbols:[35,13],places:['Foyer','Hall']}
assert((await api({...updated,order:[0,0]},true)).error)
assert.equal((await api(updated,true)).id,id)
assert.deepEqual((await api({op:'list'},true)).events[0].keys,keys)
const state=await api(b)
assert.deepEqual(state.order,[1,0])
assert.deepEqual(state.symbols,[35,13])
assert.deepEqual(state.places,['Foyer','Hall'])
assert.deepEqual(Object.keys(state.marks),['0'])
assert(!state.keys)
assert((await api({...b,tap:keys[1],expected:0})).error)
assert((await api({...b,tap:'invalid',expected:1})).error)
assert.deepEqual(Object.keys((await api(b)).marks),['0'])
const {ticket}=await api({...b,tap:keys[1],expected:1})
assert(ticket)
assert((await api({op:'redeem',id,ticket})).error)
const r={op:'redeem',id,crew,ticket}
assert.equal((await api(r)).name,'Guest')
await stop();await start()
assert.deepEqual((await api(b)).order,[1,0])
assert((await api(r)).error)
assert((await api({op:'stats',id},true)).rows[0].redeemed)
assert.deepEqual(Buffer.from(await (await fetch(url+'/api?image='+key)).arrayBuffer()),png)
console.log('Login, upload, taps, redemption and restart checks passed.')
}finally{await stop();rmSync(dir,{recursive:true,force:true})}
