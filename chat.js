const root=document.querySelector('#workspace')
const calculator=document.querySelector('#calculator')
const planner=offlinePlanner
let collection=newCollection(),persistent=true
try{collection=loadTrips(localStorage)}catch{persistent=false}
let state=collection.trips[collection.active]
function switchTrip(){
  state=collection.trips[collection.active]
  repaint()
}
const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const dollars=c=>'$'+(c/100).toFixed(2)
function roadView(b,r){
  const cents=r.total*100,share=Math.floor(cents/b.people),extra=cents%b.people
  return `<div class="hero"><strong>DEMO VALLEY &nbsp; / &nbsp; ROUND TRIP</strong>
  <h1>Fernwick → Birch Hollow</h1>
  <p>${b.people} travelers · ${b.nights} nights · ${duration(r.drive.out+r.drive.back)} driving · ${b.maxDrive} min/day limit</p>
  <div class="metrics"><div>Group total<b>${money(r.total)}</b></div><div>Per person¹<b>${dollars(share)}</b></div><div>${r.total>r.limit?'Over':'Left of'} ${money(r.limit)}<b>${money(Math.abs(r.limit-r.total))}</b></div></div>
  ${r.blocked?'Needs revision':'Provisional plan'} · ${b.each?money(b.cap)+' each':'Shared budget'} · ${b.halal?'Halal requested':'Standard meals'}</div>
  ${r.warnings.length?'<aside>'+r.warnings.join(' ')+'</aside>':''}
  <div class="panels"><div><h2>Itinerary</h2>
  ${r.items.map((i,j)=>`<div class="event">${i.day!==r.items[j-1]?.day?'<strong>DAY '+i.day+'</strong>':''}<div><time>${clock(i.time)}</time><b>${i.name}</b></div><small>${i.note}</small></div>`).join('')}</div>
  <div><h2>Shared costs</h2>${Object.entries(r.costs).map(([k,v])=>`<p class="line">${k}<b>${money(v)}</b></p>`).join('')}
  <p>¹ ${extra?extra+' pay '+dollars(share+1)+', '+(b.people-extra)+' pay '+dollars(share):'Equal split across '+b.people}.</p>
  <small>Fictional places, hours and all-in USD prices. One owned car. No live traffic, forecasts or availability.</small></div></div>`
}
function follow(mode,fields){
  const prompts=mode==='road'?
    [['people','How many people are sharing the cabin, including you?'],['nights','How many nights will you stay?'],['cap','What’s the budget? Try $900 total or $220 each.'],['indoor','Would you prefer a scenic overlook or an indoor stop?']]:
    [['balance','How many transferable points can you spend?'],['kg','How heavy is your checked bag in kg?'],['value','How many cents is each point worth to you?']]
  return prompts.find(([k])=>!(k in fields))||[null,mode==='road'?'Want to try a different departure time or driving limit?':'Want to compare another date window or go nonstop?']
}
function repaint(){
  const mode=state.mode,road=mode==='road',session=state[mode]
  const timeline=mode==='timeline'
  const b=timeline?null:{...initial(mode),...session.fields}
  const r=timeline?buildTimeline(state):planner.compute(mode,b,travelTools)
  if(persistent) try{localStorage.setItem(storageKey,JSON.stringify(collection))}catch{persistent=false}
  const intro=timeline?'I combined this trip’s flight and road settings. The group shares one points balance. Try changing the pickup time or swapping the stop.':road?'I’ve sketched a Fernwick cabin weekend with sample defaults. Tell me about your group, stops and budget.':'I’m comparing FEN–MST, MST–FEN and GLN–BAY. Give me your route, dates and points.'
  const chips=timeline?['Two people','Switch to gallery','Scenic stop','Add dinner','Remove dinner','Pickup at 8am','No bag']:road?['4 people, 2 nights, $900 total','Rainy day','Scenic stop','Leave at 1pm','Skip the stop','Max 2 hours driving']:['FEN to MST, 20 kg, 30000 points','No bag','Nonstop only','2032-10-08 to 2032-10-12','2 cents']
  root.innerHTML=`<div class="library">
  <select aria-label="Saved trips" id="trips">${collection.trips.map((trip,i)=>'<option value="'+i+'" '+(i===collection.active?'selected':'')+'>'+escapeText(trip.name)+'</option>').join('')}</select>
  <button id="add">+ New trip</button><button id="remove">Delete trip</button></div>
  <nav><button data-mode="timeline" aria-pressed="${timeline}">Timeline</button><button data-mode="road" aria-pressed="${road}">Road trip</button><button data-mode="air" aria-pressed="${mode==='air'}">Flights & points</button><button id="clear">Reset trip</button></nav>
  <div class="layout"><div class="talk"><h2>Trip chat</h2><small>Scripted demo · snapshot 2032-10-01 UTC</small>
  <div id="messages" role="log"><div>${intro} ${timeline?'':follow(mode,{})[1]}</div>
  ${session.history.map(([q,a])=>`<div class="mine">${escapeText(q)}</div><div>${escapeText(a)}</div>`).join('')}</div>
  <div class="chips">${chips.map(c=>'<button>'+c+'</button>').join('')}</div>
  <form id="send"><textarea aria-label="Trip message" maxlength="350" required placeholder="Tell me what to change…" rows="2"></textarea><button aria-label="Send">↑</button></form>
  <small>${persistent?'Auto-saved in this browser':'Trips are temporary. Saved data unavailable or incompatible.'} · Use sample details only</small>
  <a href="#current">View current plan ↓</a></div>
  <section id="current">${timeline?timelineView(r):road?roadView(b,r):`<p>Balance ${num(b.balance)} pts · ${b.value}¢ · ${b.kg} kg · ${money(b.budget)} limit · ${b.hours}h max · ${b.split?b.buffer+' min connection':'Nonstop'} · ${b.start} – ${b.end}</p>`+render(b,r)+'<button id="advanced">Open full calculator</button>'}</section></div>`
  root.querySelector('#trips').onchange=e=>{collection.active=Number(e.target.value);switchTrip()}
  root.querySelector('#add').onclick=()=>{
    const name=prompt('Name this local trip')
    if(name===null) return
    try{addJourney(collection,name);switchTrip()}catch(error){alert(error.message)}
  }
  root.querySelector('#remove').onclick=()=>{
    if(confirm('Delete this trip and its chats?')){removeJourney(collection);switchTrip()}
  }
  const messages=root.querySelector('#messages')
  messages.scrollTop=messages.scrollHeight
  root.querySelectorAll('[data-mode]').forEach(el=>el.onclick=()=>{state.mode=el.dataset.mode;repaint()})
  root.querySelector('#clear').onclick=()=>{if(confirm('Remove all chats for this trip and their preferences from this browser?')){collection.trips[collection.active]=newJourney(state.name);switchTrip()}}
  root.querySelectorAll('.chips button').forEach(el=>el.onclick=()=>submit(el.textContent))
  const box=root.querySelector('textarea')
  box.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();submit(box.value)}}
  root.querySelector('form').onsubmit=e=>{e.preventDefault();submit(box.value)}
  if(mode==='air') root.querySelector('#advanced').onclick=()=>{
    for(const [name,value] of Object.entries(b)){
      const field=form.elements[name]
      if(name==='split') field.checked=value
      else field.value=value
    }
    update()
    root.hidden=true
    calculator.hidden=false
    back.hidden=false
    scrollTo(0,0)
  }
}
function submit(input){
  const q=input.trim()
  if(!q) return
  const next=intent(q,state.mode)
  if(next==='approval'){
    state[state.mode].history.push([q,'Planning only. No booking, payment, message or transfer was made.'])
    state[state.mode].history=state[state.mode].history.slice(-30)
    return repaint()
  }
  if(state.mode==='timeline'){
    let reply
    try{
      reviseTimeline(state,q,planner)
      const model=buildTimeline(state)
      const price=model.total===null?'Total unknown.':money(model.total)+' total.'
      reply=[price,...model.issues].join(' ')
    }catch(error){reply=error.message}
    state.timeline.history.push([q,reply])
    state.timeline.history=state.timeline.history.slice(-30)
    repaint()
    root.querySelector('textarea').focus({preventScroll:true})
    return
  }
  state.mode=next
  const mode=state.mode,session=state[mode]
  let reply
  try{
    const patch=planner.parse(mode,q,follow(mode,session.fields)[0])
    if(!Object.keys(patch).length){
      reply=mode==='road'?'I can revise the Fernwick cabin loop. Try “5 people, 3 nights, $250 each”, “halal”, or “leave at 10am”.':'Try “FEN to MST, 20 kg, 15000 points” or dates like 2032-10-08.'
    }else{
      Object.assign(session.fields,patch)
      const b={...initial(mode),...session.fields},r=planner.compute(mode,b,travelTools)
      if(mode==='road'){
        const stop=r.items.find(i=>/gallery|overlook/.test(i.name))
        reply=`${b.people} people, ${b.nights} nights, leaving at ${clock(b.hour*60)}. ${stop?stop.name:'No sightseeing stop'}. ${money(r.total)} total, ${money(Math.abs(r.limit-r.total))} ${r.total>r.limit?'over budget':'left'}.`
        if(r.total>r.limit && !b.skip && stop){
          const simpler=planner.compute(mode,{...b,skip:true},travelTools)
          if(simpler.total<r.total) reply+=' Skip the stop to save '+money(r.total-simpler.total)+' and bring the group total to '+money(simpler.total)+'.'
        }
        if(r.blocked||r.warnings.length>Number(b.halal)) reply+=' '+r.warnings.filter(w=>!w.startsWith('Halal')).join(' ')
      }else{
        const w=r.eligible[0]
        reply=w?`${b.from} → ${b.to} on ${w.date}. ${w.id} wins at ${money(w.cash)} and ${num(w.points)} points, worth ${money(w.cost/100)} combined.`:'No eligible offer. Check route, limits and dates.'
      }
    }
  }catch(e){reply=e.message}
  session.history.push([q,reply+' '+follow(mode,session.fields)[1]])
  session.history=session.history.slice(-30)
  repaint()
  root.querySelector('textarea').focus({preventScroll:true})
}
const back=document.createElement('button')
back.textContent='Apply calculator settings & return to chat'
back.hidden=true
calculator.before(back)
back.onclick=()=>{
  if(!workspace.brief) return form.reportValidity()
  state.mode='air'
  state.air.fields={...workspace.brief}
  back.hidden=calculator.hidden=true
  root.hidden=false
  repaint()
}
repaint()
if(location.hash==='#calculator'){
  root.hidden=true
  calculator.hidden=false
  back.hidden=false
}
