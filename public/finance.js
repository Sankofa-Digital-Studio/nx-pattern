window.renderFinance=host=>{
 const inputs=[['Discovery price',39500],['Discovery cash cost',23460],['90-day pilot price',175000],['Pilot cash cost',96485],['Monthly fee per client',15000],['Monthly cost per client',4000],['Monthly fixed overhead',18000],['Development base',285000],['Of base, proposed CAPEX',0]]
 const checks=[['Problem verified',10],['Working demonstration',10],['Named sponsor',15],['Signed pilot agreement',15],['Independent research partner',10],['Financial model verified',10],['Privacy and security reviewed',10],['Measured outcomes',10],['Paid customer or co-funding',10]]
 host.innerHTML='<p>Illustrative rand amounts before VAT. Test a service contract first. The final three monthly assumptions require customer and supplier quotes.</p><div class="grid gap-3 sm:grid-cols-3">'+inputs.map(([label,v])=>'<label>'+label+' (R)<input type="number" min="0" max="999999999" step="0.01" value="'+v+'"></label>').join('')+'</div><aside aria-live="polite"></aside><h3>Investment readiness</h3><p>Check documented evidence only. This score is not a funding probability.</p>'+checks.map(([label,w])=>'<label><input type="checkbox"> '+label+' · '+w+'</label>').join('')+'<output></output><details><summary>90 + 90 days and supplier requirements</summary><p>Days 1–30 · Confirm an owner, records authority and spreadsheet baseline. Days 31–90 · Review 10–25 commitments, seek 25% time savings and 85% unassisted task completion. Continue only with permission, measured benefit and commercial interest.</p><p>Days 91–180 · Quote the service, compare Tshwane, seek a paid engagement and at least 35% direct margin. Pause if existing tools cost less for equivalent results.</p><p>Check CIPC, tax standing, CSD, bank verification, applicable B-BBEE and bid forms, information officer, data terms, insurance and support obligations. Confirm tender-specific credentials before paying for certification.</p></details>'
 function calculate(){
 const values=[...host.querySelectorAll('[type=number]')]
 const [d,c,p,k,m,v,f,b,a]=values.map(el=>el.valueAsNumber)
 const rand=n=>'R'+n.toLocaleString('en-ZA',{maximumFractionDigits:2})
 const margin=(x,y)=>rand(x-y)+' · '+(x?((x-y)*100/x).toFixed(1)+'% margin':'margin undefined')
 host.querySelector('aside').textContent=values.some(el=>!el.value||!el.validity.valid)||a>b?'Enter valid non-negative figures. CAPEX cannot exceed the development base.':[
 'Discovery contribution · '+margin(d,c),'Pilot contribution · '+margin(p,k),'Monthly break-even · '+(m>v?Math.ceil(f/(m-v))+' clients':'fee must exceed variable cost'),
 'Separate development envelope · '+rand(b*1.15)+' including 15% reserve','CAPEX for review · '+rand(a)+' | OPEX · '+rand(b-a)+' | Reserve · '+rand(b*.15),
 'Exclude overlaps before combining. Municipal time, VAT and additional overheads are outside direct margins. Confirm capitalisation with the accountant.'].join('\n')
 const score=[...host.querySelectorAll('[type=checkbox]')].reduce((s,el,i)=>s+(el.checked?checks[i][1]:0),0)
 host.querySelector('output').textContent=score+'/100 · '+(score>=70?'Review funding applications':'Collect outstanding evidence')
 }
 host.addEventListener('input',calculate);calculate()
}
