// Read-only, replaceable snapshot providers. All times in local minutes.
const travelTools = Object.freeze({
  flights: offers,
  connection: () => ({rental:90,desk:45,access:60,dinner:null}),
  drive: () => ({out:180, back:165, fuel:54, tolls:12}),
  stops: () => [
    {name:'Pine Bluff overlook',open:480,close:1020,minutes:45,parking:8,ticket:0,inside:false},
    {name:'Forest history gallery',open:600,close:960,minutes:60,parking:0,ticket:12,inside:true}
  ],
  stay: () => ({name:'Birch Hollow cabin',night:240,cleaning:60,checkIn:900,close:1200,checkOut:11}),
  meal: () => ({name:'Cedar kitchen',open:660,close:900,price:18,minutes:60})
})
const clock=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
function roadPlan(b,tools=travelTools){
  const drive=tools.drive(),stay=tools.stay(),meal=tools.meal()
  const items=[],warnings=[]
  const add=(id,day,time,name,note,minutes)=>items.push({id,day,time,name,note,minutes})
  let t=b.hour*60
  add('drive',1,t,'Leave Fernwick','One car · 90 min to the valley')
  t+=90
  const stop=tools.stops().find(s=>s.inside===b.indoor)
  const visit=!b.skip && Math.max(t,stop.open)+stop.minutes<=stop.close
  if(visit){
    t=Math.max(t,stop.open)
    add('stop',1,t,stop.name,stop.minutes+' min · closes '+clock(stop.close)+' · '+(stop.parking?'$8 parking':'free parking'),stop.minutes)
    t+=stop.minutes
  }else if(!b.skip) warnings.push('Stop omitted because the visit would run past closing.')
  t+=30
  const dine=Math.max(t,meal.open)+meal.minutes<=meal.close
  if(dine){
    t=Math.max(t,meal.open)
    add('meal',1,t,meal.name,'60 min · '+(b.halal?'halal requested':'standard menu')+' · closes 15:00 · free parking',meal.minutes)
    t+=meal.minutes
  }else{
    warnings.push('Kitchen closed for this timing. Bring a meal.')
    add('meal',1,t,'Packed meal break','30 min · free rest area',30)
    t+=30
  }
  t=Math.max(stay.checkIn,t+60)
  if(t>stay.close) warnings.push('Arrival misses 20:00 check-in. Leave earlier to make this trip feasible.')
  add('stay',1,t,stay.name,t>stay.close?'Check-in unavailable':'Parking included · check-in 15:00–20:00')
  for(let d=2;d<=b.nights;d++) add('day',d,600,'Cabin day','Indoor games and a shared dinner')
  add('return',b.nights+1,600,'Check out','Drive 2h 45m back to Fernwick')
  add('end',b.nights+1,600+drive.back,'Fernwick','End of loop')
  // Stable cost keys keep the timeline independent of display labels.
  const ledger={
    stay:stay.night*b.nights+stay.cleaning,
    drive:drive.fuel+drive.tolls,
    parking:visit?stop.parking:0,
    tickets:visit?stop.ticket*b.people:0,
    meal:(dine?meal.price:8)*b.people,
    food:24*b.people*b.nights
  }
  const costs={
    ['Cabin × '+b.nights+' + cleaning']:ledger.stay,
    'Fuel + tolls':ledger.drive,
    'Parking':ledger.parking,
    'Entry tickets':ledger.tickets,
    [dine?'Lunch':'Packed meals']:ledger.meal,
    'Other groceries':ledger.food
  }
  const total=Object.values(costs).reduce((x,y)=>x+y,0)
  const limit=b.cap*(b.each?b.people:1)
  if(b.maxDrive<drive.out) warnings.push('The outbound drive exceeds your daily driving limit.')
  if(b.halal) warnings.push('Halal status unverified. Confirm ingredients and preparation or pack food.')
  return {items,costs,ledger,total,limit,warnings,drive,blocked:t>stay.close||b.maxDrive<drive.out||total>limit}
}

function initial(mode){
  return mode==='road'?
    {people:4,nights:2,hour:9,cap:1000,each:false,indoor:false,skip:false,halal:false,maxDrive:240}:
    {from:'FEN',to:'MST',start:'2032-10-08',end:'2032-10-08',kg:20,budget:600,balance:30000,value:1.5,hours:9,buffer:180,split:true,food:'Unspecified'}
}
function parseTurn(mode,input,asked){
  let s=input.toLowerCase().replace(/(\d),(?=\d{3})/g,'$1')
  s=s.replace(/\b(one|two|three|four|five|six)\b/g,w=>1+['one','two','three','four','five','six'].indexOf(w))
  s=s.replace(/(\d+)k\b/g,(_,n)=>String(Number(n)*1000))
     .replace(/(?:make (?:it|that)|actually|there are|we're) (\d+)(?= now| instead|$)/g,'$1 people')
     .replace(/(?:extend|stay) (?:it )?to (\d+) nights?/g,'$1 nights')
     .replace(/(?:avoid|without|no) (?:the )?(?:outdoors?|rain|scenic stops?)/g,'indoor')
     .replace(/(?:avoid|without|no) (?:the )?(?:indoors?|gallery)/g,'scenic')
     .replace(/(?:a head|per traveler|per guest)/g,'each')
     .replace(/(?:under|up to|limit of) (\d+)/g,'budget $1')
     .replace(/(?:no checked bags?|carry[- ]on only)/g,'no bag')
     .replace(/(?:avoid|without) (?:self[- ]transfers?|connections)/g,'nonstop')
  if(/^\d+$/.test(s)&&asked) s=asked==='cap'?'$'+s:s+' '+({balance:'points',value:'cents'}[asked]||asked)
  const patch={}
  function number(key,re,min,max,factor=1){
    const m=s.match(re)
    if(!m) return
    const n=Number(m[1])*factor
    if(n<min||n>max||(!Number.isInteger(n)&&key!=='value')) throw Error('Check '+key+' ('+min+'–'+max+').')
    patch[key]=n
  }
  if(mode==='road'){
    number('people',/(?:group of |party of |we are |for (?=\d+\b(?! *nights?)))(\d+)\b/,1,6)
    number('people',/(\d+) *(?:people|of us|travelers|friends|adults|guests)/,1,6)
    number('nights',/(\d+) *nights?/,1,7)
    number('maxDrive',/(\d+(?:\.\d+)?) *h(?:ours?|rs?)?\b/,1,1440,60)
    const time=s.match(/(?:leave|depart|start|leaving)(?: at)? (\d+)(?::00)? *(am|pm)?\b/)
    if(time){
      let h=+time[1]
      if(time[2]) h=h%12+(time[2]==='pm'?12:0)
      if(h<6||h>17) throw Error('Choose a departure on the hour from 6am to 5pm.')
      patch.hour=h
    }
    if(/rain|indoor|weather.independent/.test(s)) Object.assign(patch,{indoor:true,skip:false})
    else if(/scenic|outdoor|overlook/.test(s)) Object.assign(patch,{indoor:false,skip:false})
    if(/skip (the )?stop|no stops/.test(s)) patch.skip=true
    if(/halal/.test(s)) patch.halal=!/no halal|halal optional/.test(s)
    number('cap',/(?:\$|budget (?:of )?)(\d+)/,1,100000)
    if(/each|per person|apiece/.test(s)) patch.each=true
    else if(/total|shared|group budget/.test(s)) patch.each=false
  }else{
    const route=s.replace(/fenwick/g,'fen').replace(/mistport/g,'mst').replace(/glenvale/g,'gln').replace(/bayport/g,'bay').match(/\b([a-z]{3}) *(?:to|→|-) *([a-z]{3})\b/)
    if(route && !['fen-mst','mst-fen','gln-bay'].includes(route[1]+'-'+route[2]))
      throw Error('Choose FEN to MST, MST to FEN or GLN to BAY for this demo.')
    if(route) Object.assign(patch,{from:route[1].toUpperCase(),to:route[2].toUpperCase()})
    number('balance',/(\d+) *(?:points|pts|miles)/,0,10000000)
    number('kg',/(\d+) *kg/,0,23)
    number('value',/(\d+(?:\.\d+)?) *(?:¢|cents)/,0,100)
    number('budget',/\$(\d+)/,0,100000)
    number('hours',/(\d+) *hours?/,1,48)
    number('buffer',/(\d+) *min/,0,1440)
    if(/no bag|carry.only/.test(s)) patch.kg=0
    if(/nonstop|direct only|no self/.test(s)) patch.split=false
    else if(/allow self|positioning/.test(s)) patch.split=true
    const dates=s.match(/\d{4}-\d\d-\d\d/g)
    if(dates){
      const [start,end=start]=dates
      if(dates.some(d=>!Number.isFinite(Date.parse(d))||new Date(d).toISOString().slice(0,10)!==d)||end<start||Date.parse(end)-Date.parse(start)>518400000) throw Error('Use an ordered 1–7 day window in YYYY-MM-DD.')
      Object.assign(patch,{start,end})
    }
  }
  return patch
}
const offlinePlanner={parse:parseTurn,compute:(mode,b,tools)=>mode==='road'?roadPlan(b,tools):plan(b,tools.flights)}
