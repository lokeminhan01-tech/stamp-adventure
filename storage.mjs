import {DatabaseSync} from 'node:sqlite'
import {mkdirSync,readFileSync} from 'node:fs'
const dir=process.env.DATA_DIR||'./data'
if(process.env.RENDER && dir!='/var/data') throw Error('Set DATA_DIR and mount the persistent disk at /var/data')
mkdirSync(dir,{recursive:true})
const db=new DatabaseSync(dir+'/adventure.db')
db.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS assets(id TEXT PRIMARY KEY, mime TEXT, content BLOB);')
db.exec(readFileSync('schema.sql','utf8'))
export const env={
 DB:{prepare:s=>({bind:(...v)=>({first:()=>db.prepare(s).get(...v),run:()=>({meta:db.prepare(s).run(...v)}),all:()=>({results:db.prepare(s).all(...v)})})})},
 BUCKET:{put(key,bytes,meta){
 const b=Buffer.from(bytes),mime=meta.httpMetadata.contentType
 if(mime==='image/jpeg'?b.readUIntBE(0,3)!==0xffd8ff:b.subarray(0,8).toString('hex')!=='89504e470d0a1a0a') throw Error('Invalid image')
 db.prepare('insert into assets values(?,?,?)').run(key,mime,b)
 },get(key){
 const r=db.prepare('select * from assets where id=?').get(key)
 return r&&{body:r.content,httpMetadata:{contentType:r.mime}}
 }}
}
