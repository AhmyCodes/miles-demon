const form=document.querySelector('form')
const result=document.querySelector('#result')
const statusLine=document.querySelector('#status')
const key='md-demo.calc.v3'
const money=n=>n==null?'Unknown':'$'+Number(n.toFixed(2)).toLocaleString('en-US',{maximumFractionDigits:2})
const num=n=>n.toLocaleString('en-US')
const duration=m=>Math.floor(m/60)+'h '+m%60+'m'
const yieldText=r=>r.cpp==null?'—':r.cpp.toFixed(2)+'¢'
let workspace={}
function readBrief(){
  const b=Object.fromEntries(new FormData(form))
  for(const field of form.querySelectorAll('[type=number]')) b[field.name]=field.valueAsNumber
  b.split=form.elements.split.checked
  return b
}
function card(r,index){
  const p=r.program
  return `<details class="${index===0?'winner':''}">
  <summary><div><b>${r.id} ${r.via?'via '+r.via:p?'award':'fare'}</b>
  <small>${r.date.slice(5)} · ${duration(r.time)} · ${r.via?'Self-transfer':'Nonstop'}</small></div>
  <div>${money(r.cash)}</div><div>${num(r.points)}</div><div>${yieldText(r)}</div><b>${money(r.cost/100)} ﹀</b></summary>
  <article>Fare ${money(r.fare)} + taxes ${money(r.tax)} + fees ${money(r.fee)} + checked bag ${r.bags.map(money).join(' + ')}.
  ${p?`<br>1 : ${p.ratio} with ${p.bonus}% bonus · ${num(p.block)}-point blocks. Transfer ${num(r.points)} → ${num(r.credited)} miles for a ${num(r.miles)}-mile award.`:''}
  <br>Fixture · ${r.date} · ${r.age} minutes old in demo time.</article></details>`
}
function render(b,{eligible,excluded,baseline}){
  const [w,next]=eligible
  const split=eligible.find(r=>r.via)
  return `<div class="hero"><strong>FLIGHT DECISION &nbsp; / &nbsp; ${b.from} → ${b.to}</strong>
  <h1>${!w?'No eligible option':w.points?'Use '+num(w.points)+' points':'Pay cash'}</h1>
  ${w?`<p>${w.id} · ${w.date} · ${w.via?'Separate tickets via '+w.via:'Nonstop'} · ${duration(w.time)}</p>
  <div class="metrics"><div>Out of pocket<b>${money(w.cash)}</b></div><div>Value per point<b>${yieldText(w)}</b></div><div>Adjusted cost<b>${money(w.cost/100)}</b></div></div>
  ${money(w.cash)} cash + ${money(w.points*b.value/100)} in points. ${next?next.cost===w.cost?'Tied on cost, sorted by duration.':'Beats '+next.id+' on '+next.date+' by '+money((next.cost-w.cost)/100)+'.':'Only eligible choice.'}`:
  eligible.length+excluded.length?'Review the exclusions below.':'Try FEN → MST, MST → FEN or GLN → BAY.'}</div>
  ${split?`<aside>⚠ &nbsp; Via ${split.via} · ${duration(split.wait)} unprotected layover. ${b.kg?'Collect and recheck your bag.':''} A missed flight could require a new ticket.</aside>`:''}
  ${w?`<h2>Compare options <small>Best adjusted cost first</small></h2>
  <div class="scroll"><div class="table"><div class="head"><span>Option · MM-DD</span><span>Cash</span><span>Points</span><span>¢ / pt</span><span>Adjusted</span></div>
  ${eligible.map(card).join('')}</div></div>
  <p>Open a row for the math. ${baseline?'Yield compares cash saved against the cheapest eligible cash fare ('+money(baseline.cash)+' on '+baseline.date+'), per bank point.':'No eligible cash benchmark for yield.'}</p>`:''}
  ${excluded.length?`<details class="excluded"><summary>▸ &nbsp; Excluded offers (${excluded.length}) · Review warnings</summary>
  ${excluded.map(r=>`<article>${r.date} · ${r.id} · ${r.age} min old · ${r.reasons.join(', ')}</article>`).join('')}</details>`:''}
  <h2>Rest of trip</h2><p>${w?money(b.budget-w.cash)+' left under your cash limit. ':''}Airport transport, lodging and activities are unpriced. Food preference (${b.food}) and opening hours remain unverified.</p>`
}
function update(){
  statusLine.textContent=''
  const brief=readBrief()
  const days=(Date.parse(brief.end)-Date.parse(brief.start))/86400000
  if(!form.checkValidity()||days<0||days>6){
    workspace={}
    result.textContent='Check input limits and select an ordered window of 1–7 days. Bag range is 0–23 kg.'
    return
  }
  workspace={brief,decision:plan(brief,offers)}
  result.innerHTML=render(brief,workspace.decision)
}
try{
  const saved=JSON.parse(localStorage.getItem(key))
  if(saved) for(const field of form.elements){
    if(field.name==='split') field.checked=!!saved.split
    else if(field.name) field.value=saved[field.name]
  }
}catch{}
form.oninput=update
form.onsubmit=e=>e.preventDefault()
document.querySelector('#save').onclick=()=>{
  if(!workspace.brief) return form.reportValidity()
  try{localStorage.setItem(key,JSON.stringify(workspace.brief));statusLine.textContent='Saved locally'}
  catch{statusLine.textContent='Storage unavailable'}
}
form.onreset=()=>{
  setTimeout(update)
  try{localStorage.removeItem(key)}catch{alert('Could not clear local storage')}
}
update()
