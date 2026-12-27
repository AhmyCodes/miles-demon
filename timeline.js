// Absolute instants in minutes. Synthetic airport offsets are fixed year-round.
const offsets={FEN:-4,MST:-2,GLN:-5,BAY:-3}
function localStamp(instant,offset){
  const iso=new Date((instant+offset*60)*60000).toISOString()
  return iso.slice(0,16).replace('T',' ')+' UTC'+(offset>=0?'+':'')+offset
}

function buildTimeline(trip,tools=travelTools){
  const road={...initial('road'),...trip.road.fields}
  const air={...initial('air'),...trip.air.fields}
  const options={pickup:7,checkout:10,dinner:false,...trip.timeline.fields}
  const n=road.people
  // The calculator is for one passenger. The timeline shares one bank balance.
  const flight=plan({...air,balance:Math.floor(air.balance/n)},tools.flights).eligible[0]
  const route=roadPlan(road,tools)
  const {rental,desk,access,dinner}=tools.connection()
  const origin=offsets[air.from],zone=offsets[air.to]
  const midnight=Date.parse(flight?.date??air.start)/60000
  const base=midnight+1440-zone*60
  const pickup=base+options.pickup*60
  const issues=[...route.warnings],legs=[]
  function add(id,name,start,end,price,owner='Shared',startZone=zone){
    legs.push({id,name,start,end,startZone,endZone:zone,owner,price})
  }
  if(flight){
    const depart=midnight+(22-origin)*60,arrival=depart+flight.time
    add('air',air.from+' → '+air.to+' · '+flight.id+(flight.via?' via '+flight.via:''),depart,arrival,flight.cash*n,n+' fares',origin)
    if(flight.via) issues.push('Separate tickets. Recheck the connection and bags.')
    if(arrival+desk>pickup) issues.push('Allow '+desk+' minutes from arrival to pickup.')
  }else{
    issues.push('No eligible group flight. Ground dates use the first requested departure day provisionally.')
  }
  add('pickup','Car pickup + drive to Fernwick',pickup,pickup+access,rental)
  if(pickup+access>base+road.hour*60) issues.push('The car cannot reach Fernwick before departure.')
  if(access+route.drive.out>road.maxDrive && route.drive.out<=road.maxDrive)
    issues.push('Airport drive pushes day one over the driving limit.')

  const cost=route.ledger
  const stay=tools.stay()
  const checkout=base+road.nights*1440+options.checkout*60
  for(const item of route.items){
    const start=base+(item.day-1)*1440+item.time
    switch(item.id){
      case 'drive':
        add('drive','Fernwick → valley · fuel and tolls for loop',start,start+90,cost.drive)
        break
      case 'stop':
        add('stop',item.name,start,start+item.minutes,cost.parking+cost.tickets)
        break
      case 'meal':
        add('to-meal','Drive to meal stop',start-30,start,0,'Fuel included')
        add('meal',item.name,start,start+item.minutes,cost.meal,n+' meals')
        add('to-stay','Drive to cabin',start+item.minutes,start+item.minutes+60,0,'Fuel included')
        break
      case 'stay':
        add('stay',stay.name+' · '+road.nights+' nights',start,checkout,cost.stay)
        add('food','Grocery provision',start,start,cost.food)
        if(options.dinner){
          const time=base+18*60
          add('dinner','Optional lodge dinner',time,time+60,dinner,n+' meals')
          if(start+30>time) issues.push('Allow 30 minutes after check-in before dinner.')
        }
        break
      case 'day':
        add('day-'+item.day,item.name,start,start+120,0,'Included')
        break
      case 'return':
        if(options.checkout>stay.checkOut) issues.push('Check out by '+stay.checkOut+':00.')
        add('return','Check out + return to Fernwick',checkout,checkout+route.drive.back,0,'Fuel counted above')
        break
    }
  }
  if(road.maxDrive<route.drive.back) issues.push('Return drive exceeds the daily limit.')
  legs.sort((a,b)=>a.start-b.start)
  const unknown=legs.filter(l=>l.price==null).map(l=>l.id)
  if(!flight) unknown.push('flight')
  const subtotal=legs.filter(l=>l.price!=null).reduce((sum,l)=>sum+l.price,0)
  if(subtotal>route.limit) issues.push('Known costs exceed the group budget by $'+(subtotal-route.limit)+'.')
  return {legs,issues,unknown,subtotal,total:unknown.length?null:subtotal,
    points:flight?flight.points*n:null,people:n,limit:route.limit}
}

function reviseTimeline(trip,text,planner=offlinePlanner){
  const s=text.toLowerCase()
  const time=s.match(/\b(pick ?up|check ?out) (?:at |to )?(\d{1,2})(?:\s*(am|pm))?$/)
  if(time){
    const h=Number(time[2])
    if(h>23 || (time[3] && (h<1||h>12))) throw Error('Use a whole hour such as 8am.')
    trip.timeline.fields[time[1].replace(' ','')]=time[3]?h%12+(time[3]==='pm'?12:0):h
    return
  }
  if(/^(add|remove|skip) (?:the )?dinner$/.test(s)){
    trip.timeline.fields.dinner=s.startsWith('add')
    return
  }
  const mode=intent(s,/\d+ *(kg|pts|cents)|\d{4}-\d{2}-\d{2}/.test(s)?'air':'road')
  if(mode==='approval') throw Error('Planning only. No transaction was made.')
  const patch=planner.parse(mode,s.replace(/(?:switch to|replace the stop with) (?:the )?gallery/,'indoor'),null)
  if(!Object.keys(patch).length) throw Error('Try “pickup at 8am”, “two people” or “add dinner”.')
  const party=mode==='air' && /\b(people|travelers|nights?)\b/.test(s)
    ? planner.parse('road',s,null) : {}
  Object.assign(trip[mode].fields,patch)
  for(const field of ['people','nights']) if(field in party) trip.road.fields[field]=party[field]
}
