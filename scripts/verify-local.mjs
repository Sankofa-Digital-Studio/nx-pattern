await import('./serve.js')
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
const {chromium}=createRequire(import.meta.url)(process.env.PW)
const users=JSON.parse(process.env.NX_QA)
delete process.env.NX_QA
const browser=await chromium.launch({channel:'msedge'})
const url='http://127.0.0.1:42882'
let page
const panel=()=>page.locator('#privatePilot')
async function shot(n){
 await page.waitForTimeout(300)
 await panel().evaluate(el=>el.scrollIntoView({behavior:'instant'}))
 const size=await page.evaluate(()=>[innerWidth,document.body.scrollWidth])
 console.log(n,size)
 await page.screenshot({path:process.env.OUT+'/pilot-'+n+'.png'})
}
async function login(role,width=390,group='qa'){
 page=await browser.newPage({viewport:{width,height:950}})
 page.setDefaultTimeout(150000)
 page.on('response',r=>{if(r.url().endsWith('workflow'))console.log('response',r.status())})
 page.on('pageerror',e=>console.log('Browser error',e.message))
 await page.route('https://**/*',r=>r.abort())
 await page.goto(url)
 await page.getByText('Stakeholder sign in',{exact:true}).first().click()
 await page.getByText('Sign in to open this record.').waitFor()
 if(role==='submitter')await shot('login')
 const name=group+'-'+role
 await panel().locator('[name=username]').fill(name)
 await panel().locator('[name=password]').fill(users[name])
 await panel().locator('form button').click()
 await page.waitForFunction(()=>{const t=document.querySelector('#privatePilot [role=status]')?.textContent;return t&&!t.includes('Checking')&&!t.includes('open this record')});console.log(await panel().locator('[role=status]').innerText());await panel().locator('#module').waitFor()
 return page
}
async function go(i){
 await panel().locator('#module').selectOption(String(i-1))
 await panel().locator('h2').waitFor()
 await page.waitForTimeout(300)
}
async function send(i,data,action){
 await go(i)
 for(const [name,value] of Object.entries(data))await panel().locator('[name='+name+']').fill(value)
 const req=page.waitForResponse(r=>r.url().endsWith('workflow'))
 await panel().locator(action?'button[value='+action+']':'form button.primary').click()
 const res=await req
 if(res.status()!==200)throw Error('save '+i+' '+res.status())
 await panel().getByText(/Saved to Neon/).waitFor()
 await shot(action||i)
}
const raw=async(action,data={},revision=0)=>page.evaluate(async input=>{
 const r=await fetch('/api/workflow',{method:'POST',headers:{'content-type':'application/json','X-NX':'1'},body:JSON.stringify(input)})
 return [r.status,await r.json()]
},{action,data,revision})
try{
 const a=await login('submitter')
 let log=(await raw('read'))[1].events
 let step=log.length
 console.log('resume',step)
 if(step<1)await send(1,{scope:'Independent BS5 training exercise'})
 if(step<2)await send(2,{objective:'Compare a meter replacement claim to dated records.'})
 if(step<3)await send(3,{method:'Manual spreadsheet review',minutes:'65'})
 if(step<4)await send(4,{team:'Example infrastructure desk',due:'2027-02-01'})
 if(step<5)await send(5,{reference:'EXAMPLE-01',observed:'2025-09-30',count:'22',evidence:'Synthetic register lists 22 installations. Sign-off missing.'})
 if(step===0){
 assert.equal((await raw('verify',{finding:'self'},5))[0],403)
 assert.equal((await raw('observation',{note:'stale'},4))[0],409)
 }
 const b=await login('reviewer',1440)
 if(step<6)await send(10,{finding:'Attach dated sign-off to support the training count.'},'return')
 page=a
 await raw('read')
 await panel().locator('[data-do=read]').click()
 await panel().getByText('Record loaded.').waitFor()
 if(step<7)await send(5,{reference:'EXAMPLE-02',observed:'2025-09-30',count:'21',evidence:'Synthetic signed completion register confirms 21 distinct entries. One duplicate removed.'},'submit')
 const c=await login('approver',1440)
 if(step<8){assert.equal((await raw('approve',{reason:'premature'},7))[0],403);await send(6,{ceiling:'23460',conditions:'No payment. Discovery scope only.'})}
 page=a
 await panel().locator('[data-do=read]').click()
 await panel().getByText('Record loaded.').waitFor()
 if(step<9)await send(7,{note:'Practice review requested a summary of the duplicate correction.'})
 page=c
 await panel().locator('[data-do=read]').click()
 await panel().getByText('Record loaded.').waitFor()
 if(step<10)await send(8,{buyer:'Example sponsor',outcome:'Reduce review time by 25 percent.'})
 if(step<11)await send(9,{price:'39500',cost:'23460',capex:'0',opex:'23460'})
 page=b
 await panel().locator('[data-do=read]').click()
 await panel().getByText('Record loaded.').waitFor()
 if(step<12)await send(10,{finding:'Checked EXAMPLE-02 against 21 synthetic signatures. Duplicate excluded.'},'verify')
 page=c
 await panel().locator('[data-do=read]').click()
 await panel().getByText('Record loaded.').waitFor()
 if(step<13)await send(11,{reason:'Independent check complete for the fictional record only.'},'approve')
 await go(11)
 const dl=page.waitForEvent('download')
 await panel().locator('[data-do=export]').click()
 await (await dl).saveAs(process.env.OUT+'/BS5-synthetic-audit.json')
 page=await login('observer')
 await go(11);await shot('observer')
 assert.equal((await raw('read'))[1].events.length,13)
 assert.equal((await raw('observation',{note:'blocked'},13))[0],403)
 await panel().locator('[data-do=logout]').click()
 await panel().getByText('Signed out.').waitFor()
 assert.equal((await raw('read'))[0],401)
 page=await login('observer',390,'control')
 assert.equal((await raw('read'))[1].events.length,0)
 console.log('PASS')
}finally{await browser.close();setTimeout(()=>process.exit(process.exitCode||0),1000)}
