(()=>{
const modules=[
 ['Stakeholder access','acknowledge','all','Confirm scope',{scope:'Scope of your participation'}],
 ['Institutional brief','brief','submitter','Save brief',{objective:'Problem to resolve'}],
 ['Service baseline','baseline','submitter','Save baseline',{method:'Current review process',minutes:'Review time in minutes'}],
 ['Ward accountability','assignment','submitter','Assign follow-up',{team:'Responsible team',due:'Follow-up date'}],
 ['Delivery evidence','submit','submitter','Submit for review',{reference:'Document reference',observed:'Date of evidence',count:'Reported replacements',evidence:'Evidence text and limitations'}],
 ['Funding conditions','budget','approver','Save conditions',{ceiling:'Proposed cash ceiling (R)',conditions:'Release conditions'}],
 ['Civic response','observation','submitter reviewer','Record observation',{note:'Observation or disagreement'}],
 ['Business case','business','approver','Save business case',{buyer:'Proposed purchaser',outcome:'Outcome to measure'}],
 ['Financial assessment','finance','approver','Save assessment',{price:'Service price (R)',cost:'Direct cash cost (R)',capex:'Capital spend (R)',opex:'Operating spend (R)'}],
 ['Independent review','verify','reviewer','Verify evidence',{finding:'Independent finding and source check'}],
 ['Final decision','approve','approver','Approve evidence',{reason:'Reason for decision'}]
]
let user,idx=0,busy=false,opened=false,expiry
const el=document.createElement('section')
el.id='privatePilot'
el.className='bg-white rounded-2xl border border-themeBorder p-5 sm:p-8 space-y-4 shadow-sm'
const badge=document.createElement('button')
badge.className='nx-entry'
document.getElementById('nxStart').parentElement.classList.add('nx-actions')
badge.textContent='Stakeholder sign in'
document.getElementById('nxStart').before(badge)
const q=s=>el.querySelector(s)
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const types={due:'date',observed:'date',count:'number',minutes:'number',price:'number',cost:'number',capex:'number',opex:'number',ceiling:'number'}
const btn=(id,name)=>'<button type="button" data-do="'+id+'">'+name+'</button>'
function mount(){
 document.getElementById('view-'+routes[idx]).prepend(el)
 requestAnimationFrame(()=>el.scrollIntoView({behavior:'instant',block:'start'}))
}
function clear(){
 clearTimeout(expiry);user=null;badge.textContent='Stakeholder sign in';el.replaceChildren()
}
function show(message=''){
 if(!opened)return
 const [title,action,duty,label,fields]=modules[idx]
 const log=user?.events||[]

 const stage=log.findLast(e=>['submit','return','verify','approve','reject'].includes(e.action))?.action
 const status=({submit:'Awaiting independent review',return:'Correction requested',verify:'Awaiting final approval',approve:'Approved in pilot',reject:'Rejected · resubmit evidence'})[stage]||'Awaiting evidence'
 let allow=user&&user.duty!=='observer'&&(duty==='all' || duty.split(' ').includes(user.duty))
 if(idx===9)allow=allow&&stage==='submit'
 else if(idx===10)allow=allow&&stage==='verify'
 else if(idx>0)allow=allow&&stage!=='approve'&&(!(idx<=4)||!['submit','verify'].includes(stage))
 function card(event){
 const details=Object.entries(event.body).map(([k,v])=>'<p><b>'+esc(k)+'</b> · '+esc(v)+'</p>').join('')
 return '<article class="bg-themeSurface p-4 rounded-xl my-3"><strong>'+esc(event.revision+' · '+event.action+' · '+event.actor)+'</strong><small class="block">'+esc(new Date(event.created).toLocaleString())+'</small>'+details+(event.action==='finance'?'<p>Direct contribution · R'+(event.body.price-event.body.cost)+'</p>':'')+'</article>'
 }
 let content=''
 if(!user)content='<div class="nx-login"><div><small>MATJHABENG · BS5</small><h2>Stakeholder sign in</h2><p>Use your assigned pilot account. Changing the presentation persona does not change your access.</p></div><form><label>Username<input name="username" autocomplete="username" required></label><label>Password<input name="password" type="password" autocomplete="current-password" required></label><button class="primary">Sign in</button></form></div>'
 else{
 badge.textContent='Open pilot · '+user.duty
 content='<div class="nx-user flex flex-wrap items-center gap-2"><strong>'+esc(user.username)+'</strong>'+btn('read','Refresh')+btn('logout','Sign out')+'</div><label>BS5 · Matjhabeng · Synthetic pilot<select id="module">'+modules.map(([name],i)=>'<option value="'+i+'" '+(i===idx?'selected':'')+'>'+(i+1)+' / 11 · '+name+'</option>').join('')+'</select></label><progress aria-label="Current module" max="11" value="'+(idx+1)+'"></progress><h2>'+title+'</h2><div class="nx-status"><strong>'+status+' · Revision '+log.length+'</strong><p>'+({submit:'The independent reviewer can now check the evidence in module 10.',return:'The submitter can correct the record in module 5.',verify:'The approver can decide in module 11.',approve:'Download the decision history in module 11.',reject:'The submitter can revise the evidence in module 5.'}[stage]||'Start with the scope. Submit evidence in module 5.')+'</p></div>'
 if(idx===4||idx>=9)content+='<p>Plan target 25 · July–September 2025. This private exercise cannot change the public count or authorise payment.</p>'
 const relevant=log.filter(e=>e.action===action||((idx>=9||idx===4)&&['submit','return','verify','approve','reject','observation'].includes(e.action)))
 content+=relevant.slice(-5).reverse().map(card).join('')
 if(allow){
 content+='<form>'+Object.entries(fields).map(([key,text])=>'<label>'+text+(types[key]?'<input name="'+key+'" type="'+types[key]+'" '+(types[key]==='number'?'min="0" max="999999999"':'')+' required>':'<textarea name="'+key+'" maxlength="2500" rows="2" required></textarea>')+'</label>').join('')+'<button class="primary" value="'+action+'">'+label+'</button>'+(idx===9?'<button value="return">Return for correction</button>':idx===10?'<button value="reject">Reject</button>':'')+'</form>'
 }else content+='<p>Read only at this stage. Assigned role · '+duty+'</p>'
 content+='<div class="flex flex-wrap gap-2">'+(idx?btn('prev','← Previous'):'')+(idx<10?btn('next',modules[idx+1][0]+' →'):btn('export','Download decision history'))+'</div><details><summary>Full history ('+log.length+')</summary>'+log.map(card).join('')+'</details>'
 }
 el.innerHTML='<div class="nx-toolbar flex justify-between gap-2 items-center"><b class="text-xs text-themePrimary">PRIVATE PILOT · FICTIONAL ENTRIES ONLY</b>'+btn('close','Close')+'</div>'+content+'<p role="status" aria-live="polite">'+esc(message)+'</p><hr><p class="text-xs">The presentation below is a simulation. Only actions in this panel save to Neon.</p>'
 mount()
}
async function call(action,data={}){
 if(busy)return
 busy=true
 el.setAttribute("aria-busy","true")

 const notice=q('[role=status]')
 if(notice)notice.textContent='Checking with Neon…'
 try{
 const r=await fetch('/api/workflow',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json','X-NX':'1'},body:JSON.stringify(action==='login'?{action,...data}:{action,data,revision:user?.events.length}),signal:AbortSignal.timeout(125000)})
 if(!r.ok){
 if(r.status===401){clear();show(action==='login'?'Check your sign-in details.':'Sign in to open this record.');return}
 throw Error(({400:'Check all fields and dates.',403:'This role cannot take that action at this stage.',409:'Record changed. Copy your draft, refresh and review the new revision.',429:'Too many attempts. Wait ten minutes.'})[r.status]||'Private workflow unavailable. Refresh before retrying.')
 }
 const result=await r.json()
 if(action==='logout'){clear();show('Signed out.');return}
 if(action==='login'){busy=false;return await call('read')}
 user=result
 clearTimeout(expiry);expiry=setTimeout(()=>{clear();show('Sign in again to continue.')},120*60*1000)
 show(action==='read'?'Record loaded.':'Saved to Neon · revision '+user.events.length)
 }catch(e){
 if(action==='logout'){clear();show('Session revocation unconfirmed. Reconnect and sign out.')}
 else if(notice)notice.textContent=e.name==='Error'?e.message:'Connection unavailable. Refresh before retrying.'
 }finally{busy=false;el.removeAttribute('aria-busy')}
}
el.addEventListener('submit',e=>{e.preventDefault();call(user?e.submitter?.value||modules[idx][1]:'login',Object.fromEntries(new FormData(e.target)))})
el.addEventListener('change',e=>{if(e.target.id==='module'&&!busy)navigate(routes[+e.target.value])})
el.addEventListener('click',e=>{
 const act=e.target.dataset.do
 if(!act||busy)return
 if(act==='close'){opened=false;el.remove();badge.focus();return}
 if(act==='export'){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({case:'BS5 synthetic review',events:user.events},null,2)],{type:'application/json'}))
 a.download='BS5-private-review.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);return
 }
 if(act==='next'||act==='prev')navigate(routes[idx+(act==='next'?1:-1)])
 else call(act)
})
const original=window.nxRoute
window.nxRoute=route=>{original(route);idx=routes.indexOf(route);if(opened)show()}
badge.onclick=()=>{if(busy)return;document.querySelector('#nx #leave')?.click();clear();opened=true;idx=routes.indexOf(currentRouteKey);show();call('read')}
document.getElementById('nxStart').addEventListener('click',()=>{opened=false;el.remove()})
window.addEventListener('pagehide',clear)
})()
