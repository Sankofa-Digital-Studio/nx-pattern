import {Client} from '@neondatabase/serverless'
import {randomBytes,createHash,timingSafeEqual,scrypt} from 'node:crypto'
import {promisify} from 'node:util'

const digest=s=>createHash('sha256').update(s).digest('hex')
const fail=status=>{throw Object.assign(Error(),{status})}
const fields={
 acknowledge:['scope'],brief:['objective'],baseline:['method','minutes'],assignment:['team','due'],
 submit:['reference','observed','count','evidence'],budget:['ceiling','conditions'],observation:['note'],
 business:['buyer','outcome'],finance:['price','cost','capex','opex'],verify:['finding'],return:['finding'],
 approve:['reason'],reject:['reason']
}
export function validate(action,data){
 if(!Object.hasOwn(fields,action)||!data||typeof data!=='object')fail(400)
 const values={}
 for(const key of fields[action]){
  const v=data[key]
  if(typeof v!=='string'||!v.trim()||v.length>2500)fail(400)
  if(['count','minutes','ceiling','price','cost','capex','opex'].includes(key)&&!/^\d{1,9}$/.test(v))fail(400)
  if(['due','observed'].includes(key)&&(!/^\d{4}-\d\d-\d\d$/.test(v)||isNaN(Date.parse(v))||new Date(v).toISOString().slice(0,10)!==v))fail(400)
  if(key==='observed'&&v>new Date().toISOString().slice(0,10))fail(400)
  values[key]=v.trim()
 }
 return values
}
const validatePassword=async(key,stored)=>{
 const [salt,value]=(stored||'dummy:'+ '0'.repeat(128)).split(':')
 const derived=await promisify(scrypt)(key,salt,64,{N:131072,maxmem:256*1024*1024})
 return timingSafeEqual(derived,Buffer.from(value,'hex'))&&!!stored
}
export default async function handle(req,res){
 res.setHeader('Content-Type','application/json')
 res.setHeader('Cache-Control','private, no-store')
 const send=(code,obj)=>{res.statusCode=code;res.end(JSON.stringify(obj))}
 let db
 try{
 const local=/^127\.0\.0\.1:\d+$/.test(req.headers.host)&&!process.env.VERCEL
 if(req.method!=='POST'||!req.headers['content-type']?.startsWith('application/json')||
 req.headers.origin!==(local?'http://':'https://')+req.headers.host||req.headers['x-nx']!=='1')fail(403)
 if(!process.env.NX_WORKFLOW_URL)fail(503)
 let input=req.body
 if(!input){let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>12000)fail(413)}
 try{input=JSON.parse(raw)}catch{fail(400)}}
 if(!input||JSON.stringify(input).length>12000)fail(400)
 const {action,username,password,revision,data}=input
 const cookie=local?'nx_local':'__Host-nx'
 const token=(req.headers.cookie||'').split(';').map(v=>v.trim()).find(v=>v.startsWith(cookie+'='))?.slice(cookie.length+1)||''
 const setCookie=(v,age)=>res.setHeader('Set-Cookie',cookie+'='+v+'; Max-Age='+age+'; Path=/; HttpOnly; SameSite=Strict'+(local?'':'; Secure'))
 if(!token&&!['login','logout'].includes(action))fail(401)
 db=new Client({connectionString:process.env.NX_WORKFLOW_URL})
 await db.connect()
 const query=async(sql,args=[])=>(await db.query(sql,args)).rows
 if(action==='login'){
  if(typeof username!=='string'||!/^[a-z0-9-]{3,60}$/.test(username)||typeof password!=='string'||password.length>128)fail(400)
  const [limit]=await query(`INSERT INTO nx.throttle AS t VALUES($1,1,now()+interval '10 minutes')
   ON CONFLICT(bucket) DO UPDATE SET hits=CASE WHEN t.resets<now() THEN 1 ELSE t.hits+1 END,
   resets=CASE WHEN t.resets<now() THEN excluded.resets ELSE t.resets END RETURNING hits`,[digest(username)])
  if(limit.hits>12)fail(429)
  const [member]=await query('SELECT verifier FROM nx.member WHERE username=$1 AND enabled',[username])
  if(!await validatePassword(password,member?.verifier))fail(401)
  const key=randomBytes(32).toString('hex')
  await query('DELETE FROM nx.session WHERE expires<now() OR token=$1',[digest(token)])
  await query("INSERT INTO nx.session VALUES($1,$2,now()+interval '2 hours')",[digest(key),username])
  setCookie(key,7200)
  return send(200,{ok:true})
 }
 if(action==='logout'){
  await query('DELETE FROM nx.session WHERE token=$1',[digest(token)])
  setCookie('',0);return send(200,{ok:true})
 }
 await query('BEGIN')
 const [member]=await query('SELECT m.username,m.org,m.duty FROM nx.session s JOIN nx.member m USING(username) WHERE token=$1 AND expires>now() AND enabled',[digest(token)])
 if(!member)fail(401)
 await query("SELECT set_config('nx.org',$1,true)",[member.org])
 if(action!=='read'){
  const body=validate(action,data)
  await query('SELECT pg_advisory_xact_lock(hashtext($1))',[member.org])
  const [last]=await query('SELECT coalesce(max(revision),0) AS rev FROM nx.log')
  if(last.rev!==revision)fail(409)
  await query('INSERT INTO nx.log(org,revision,actor,duty,action,body) VALUES($1,$2,$3,$4,$5,$6)',[member.org,revision+1,member.username,member.duty,action,body])
 }
 const events=await query('SELECT revision,actor,duty,action,body,created FROM nx.log ORDER BY revision')
 await query('COMMIT')
 send(200,{username:member.username,duty:member.duty,events})
 }catch(e){
 if(db)await db.query('ROLLBACK').catch(()=>{})
 send(e.status||({'42501':403,'23505':409}[e.code]||503),{ok:false})
 }finally{if(db)await db.end().catch(()=>{})}
}
