// One state per tab. The review never sends meeting text to a server.
(()=>{
const slides=[
['How do you check delivery today?', 'Choose one commitment. Ask who finds the plan, checks the report and resolves a disagreement. Record elapsed time, staff effort and missing evidence in the existing spreadsheet.', 'Discovery asks whether a shared evidence record saves effort or makes an unresolved claim easier to see.'],
['25 replacements were planned','Matjhabeng BS5 covered household water meters across all wards from 1 July to 30 September 2025. The reported count remains unknown.', 'Ask Infrastructure for the applicable plan version, progress reports and practical completion certificate. Keep the result open until reviewed.'],
['Can one visit confirm three segments?', 'Fictional DEMO-014 · A report claims all three drainage segments were complete by 30 September. The ledger shows R180,000 for the project. A 2 October visit covers only Segment A.', 'What can the reviewer conclude?'],
['Keep the correction visible','Fictional DEMO-014 · September sign-offs support A and B. The reviewer checks dates and project IDs. Preserve the original claim and revised report together.', 'Segment C stays open. The project lead owes a response on 13 October in this example. Record any civic disagreement alongside the correction.'],
['What would justify paying for this?', 'A municipality or funder could commission a bounded evidence review. Test willingness to pay before pricing a service. If the spreadsheet works as well, hand it over and stop software spending.', 'Discovery estimate · R20,400 cash base + R3,060 reserve + R6,200 municipal time = R29,660 in resources. Confirm rates, VAT and funding before spending.'],
['Decide on one record','Agree who can supply evidence, who checks it independently and when to meet again. A pilot would need a separate decision.', 'Choose discovery, revision or a pause. Capture objections even if the group agrees to continue.']]

const gates=['Sponsor and records contact confirmed','Independent reviewer confirmed','Permission and redaction rules confirmed','Staff time and funding authority confirmed','Spreadsheet comparison agreed']

const names=['Choose your role','Institutional brief','Delivery baseline','Accountability','Check evidence','Funding conditions','Community response','Business case','Pilot economics','Feasibility','Record the decision']
const root=document.createElement('section')
root.id='nx'
root.className='rounded-2xl border border-themeBorder bg-white shadow-sm'
const $=s=>root.querySelector(s)
let role=0,step=0,active=false,slide=0,filter='All',answer='',state={}
const finance=document.createElement('div')

const records=document.createElement('div')
records.innerHTML='<label>Responsible team<input name="team" maxlength="80" placeholder="Infrastructure records office"></label><label>Evidence status<select name="status"><option>Requested · count unknown</option><option>Awaiting independent review</option><option>Disputed · correction requested</option></select></label>'
const observation=document.createElement('div')
observation.innerHTML='<label>Practice observation<select><option>No observation recorded</option><option>Work appears incomplete</option><option>Work observed · completion date unknown</option><option>Request an accessible response</option></select></label><p>Example reference DEMO-014. A reviewer checks the observation before the municipality replies. Nothing is submitted.</p>'
function enter(i){
 active=true
 navigate(routes[i])
}
function draw(i){
 step=i
 const r=roles[role],s=slides[slide]
 document.getElementById('view-'+routes[i]).prepend(root)
 root.innerHTML='<div class="nxbar"><b>NxPattern · Matjhabeng</b><button id="leave">Close guide ×</button></div><div class="nxbody"><small>'+ (i+1)+' / 11 · '+r.name+'</small><progress max="11" value="'+(i+1)+'" aria-label="Journey"></progress><h2 tabindex="-1">'+names[i]+'</h2><div id="nxpanel"></div><div class="nxfoot">'+(i?'<button id="prev">← Back</button>':'')+(i<10?'<button class="nxprimary" id="forward">'+names[i+1]+' →</button>':'<button id="restart">Return to start</button>')+'</div></div>'
 const panel=$('#nxpanel')
 if(i===0)panel.innerHTML='<label>What is your role?<select id="nxrole">'+roles.map((a,j)=>'<option value="'+j+'" '+(role===j?'selected':'')+'>'+a.name+'</option>').join('')+'</select></label><aside>'+r.problem+'</aside><p>'+r.action+'</p>'
 if(i===1)panel.innerHTML='<p>'+r.problem+'</p><aside>'+r.proof+'</aside><h3>Your decision</h3><p>'+r.decision+'</p>'
 if(i===2){panel.innerHTML='<p>BS5 · July–September 2025 · All wards</p><aside><b>25 household meter replacements planned</b><br>Actual count unknown. Request dated sign-offs and a progress report. Dashboard figures below are simulated.</aside><a target="_blank" rel="noopener" href="'+feasibility[0].url+'">Check the plan · page 52 ↗</a>';const source=document.createElement('p')
 source.textContent='Local plan snapshot · no current delivery count'
 panel.append(source,records)
 if(location.protocol==='https:')fetch('/api/target',{cache:'no-store'}).then(response=>response.ok?response.json():null).then(data=>{
  if(data?.id==='BS5'&&data.target===25&&data.status==='target_only')source.textContent='Pilot database · BS5 target matches the plan snapshot. Completion unverified.'
  else if(data?.id)source.textContent='Record changed. Pause and review the source before relying on this snapshot.'
 }).catch(()=>{})}
 if(i===3)panel.innerHTML='<p>Compare public commitments on the same evidence rules for every party. Keep the original claim, correction and reviewer response together.</p><aside>Matjhabeng is the primary case. Use Tshwane as a comparison for coalition oversight, including ActionSA. No individual political profiling.</aside><details><summary>Explore municipal elections and youth participation</summary><p>National municipal vote shares · top five by election</p><p><a href="https://en.wikipedia.org/wiki/2016_South_African_municipal_elections">2016</a> · ANC 53.91%, DA 26.90%, EFF 8.19%, IFP 4.25%, AIC 0.78%</p><p><a href="https://en.wikipedia.org/wiki/2021_South_African_municipal_elections">2021</a> · ANC 45.59%, DA 21.62%, EFF 10.32%, IFP 5.65%, FF Plus 2.34%</p><p><a href="https://www.gov.za/news/speeches/chairperson-mosotho-moepya-official-declaration-2026-local-government-elections">2026</a> · ANC 30.89%, DA 24.60%, MK 9.61%, EFF 6.25%, ActionSA 5.68%</p><p>2016 and 2021 combine ward and PR ballots. Check comparability with the 2026 declaration before estimating shifts. Results alone cannot explain voter choices.</p><p><a href="https://eisa.org/storage/2024/12/2024-journal-of-african-elections-v23n2-voter-turnout-elections-eisa.pdf#page=19">Registered turnout aged 20–29</a> fell from 72% in 2014 to 56% in 2019 and 48% in 2024 national elections. This does not measure all people aged 18–30. Test accessibility and trust through voluntary anonymous research.</p></details>'
 if(i===4)panel.innerHTML='<h3>'+slides[2][0]+'</h3><p>'+slides[2][1]+'</p><button id="reveal">Check the claim</button><aside id="reply" '+(answer?'':'hidden')+'>'+answer+'</aside>'
 if(i===5)panel.innerHTML='<p>Confirm the scope, evidence owner and spending authority before accepting a milestone.</p><aside>Discovery · R23,460 estimated cash + R6,200 municipal time. A pilot requires separate approval. No live escrow, donations or financial transfers.</aside>'
 if(i===6){panel.innerHTML='<p>Use fictional drainage segment C to practise a response. Keep the meter review separate.</p>';panel.append(observation)}
 if(i===7)panel.innerHTML='<small>20-minute presentation · '+(slide+1)+' / 6</small><h3>'+s[0]+'</h3><p>'+s[1]+'</p><aside>'+s[2]+'</aside>'+(slide?'<button id="earlier">Previous slide</button> ':'')+(slide<5?'<button id="later">Next slide</button>':'<p>Take the decision through the financial and feasibility checks.</p>')
 if(i===8){panel.append(finance);if(!finance.childElementCount)window.renderFinance(finance)}
 if(i===9)panel.innerHTML='<p>Review the evidence and agree what would change each assessment.</p><label>Assessment<select id="filter">'+[...new Set(['All',...feasibility.map(f=>f.status)])].map(v=>'<option '+(filter===v?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'+feasibility.filter(f=>filter==='All'||f.status===filter).map(f=>`<article class="matrix"><div><h2>${f.criterion}</h2><strong>${f.status}</strong></div><p>${f.evidence} ${f.url?'<a href="'+f.url+'" target="_blank" rel="noopener">Source ↗</a>':''}</p><p><b>Next check</b><br>${f.next}</p></article>`).join('')+'<aside>Optional pilot · R96,485 additional cash plus R20,800 staff time. Combined cash R119,945 before applicable VAT. The R3.5 million seed ambition is separate and unconfirmed.</aside>'
 if(i===10){
 panel.innerHTML='<p>'+r.name+' · '+r.decision+'</p><form><label>Recommendation<select name="choice"><option>Pause</option><option>Revise</option><option>Proceed to discovery</option></select></label>'+gates.map((g,i)=>'<label><input type="checkbox" name="g'+i+'"> '+g+'</label>').join('')+'<p>Use role titles only. Leave personal details and sensitive records out.</p><label>Responsible team<input name="owner" maxlength="90"></label><label>Review date<input type="date" name="date"></label><label>Next action, conditions or objections<textarea name="action" maxlength="900"></textarea></label></form><aside id="message" role="status"></aside><button id="save">Download meeting note</button>'
 for(const el of $('form').elements)if(el.type==='checkbox')el.checked=!!state[el.name];else if(state[el.name])el.value=state[el.name]
 update()
 }

 if(i===10){
 const recap=document.createElement('aside')
 recap.textContent=[records.querySelector('input').value||'No records team assigned',records.querySelector('select').value,observation.querySelector('select').value].join(' · ')
 panel.prepend(recap)
 }
}
function update(){
 state=Object.fromEntries(new FormData($('form')))
 const gaps=gates.filter((g,i)=>!state['g'+i])
 if(!state.owner.trim())gaps.push('Assign a responsible team')
 if(state.date && state.date<new Date().toLocaleDateString('sv-SE'))gaps.push('Choose today or a future review date');else if(!state.date)gaps.push('Set a review date')
 if(!state.action.trim())gaps.push('Record the next action')
 $('#message').textContent=(gaps.length&&state.choice==='Proceed to discovery'?'Hold for review':state.choice)+' · '+gaps.length+' open items\n'+gaps.join('\n')+'\nThis note grants no spending or publication authority.'
}

root.addEventListener('input',e=>{if(step===10&&e.target.form)update()})
root.addEventListener('change',e=>{
 if(e.target.id==='nxrole'){const choice=+e.target.value;switchPersona(['gov','gov','gov','youth','candidate','gov','business','business'][choice]);role=choice;draw(0);$('#nxrole').focus()}
 if(e.target.id==='filter'){filter=e.target.value;draw(9);$('#filter').focus()}
})
root.addEventListener('click',e=>{
 const b=e.target
 if(b.id==='forward')enter(step+1)
 if(b.id==='prev')enter(step-1)
 if(b.id==='restart')enter(0)
 if(b.id==='leave'){active=false;window.scrollTo({top:0,behavior:'instant'});root.remove();document.querySelector('#nxStart').textContent='Resume guided review →'}
 if(b.id==='later'||b.id==='earlier'){slide+=b.id==='later'?1:-1;draw(7)}
 if(b.id==='reveal'){answer='A single visit after the deadline cannot verify three segments. '+slides[3][1];draw(4)}
 if(b.id==='save'){
 update()
 const note=['# NxPattern · BS5 discovery','Q1 2025/26 target 25 · reported count unverified',roles[role].name,'Requested outcome — '+state.choice,$('#message').textContent,...gates.map((g,i)=>(state['g'+i]?'[x] ':'[ ] ')+g),records.querySelector('input').value,records.querySelector('select').value,observation.querySelector('select').value,state.owner,state.date,state.action].join('\n\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([note],{type:'text/plain'}));a.download='NxPattern-decision.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
})

window.nxRoute=route=>{
 if(!active)return
 draw(routes.indexOf(route))
 requestAnimationFrame(()=>{root.scrollIntoView({behavior:'instant',block:'start'});$('h2').focus({preventScroll:true})})
}
window.nxPersona=key=>{role=({gov:0,youth:3,candidate:4,business:6})[key]??6;if(active)draw(step)}
document.querySelectorAll('a[href="#guided-review"]').forEach((a,i)=>{
 a.href='#landing'
 if(!i){a.id='nxStart';a.textContent='Start guided review →'}
 a.addEventListener('click',e=>{e.preventDefault();if(!active)enter(step);else enter(0)})
})
if('serviceWorker' in navigator&&location.protocol!=='file:') navigator.serviceWorker.register('/sw.js').catch(console.warn)
})()

