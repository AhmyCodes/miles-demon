function evaluate(o,b) {
  const reasons=[]
  if(o.age>60) reasons.push('Stale snapshot')
  if(o.tax==null) reasons.push('Taxes unknown')
  const bags=o.bags.map(price=>b.kg ? price+(b.kg>20?20:0) : 0)
  const cash=o.tax==null?null:o.fare+o.tax+o.fee+bags.reduce((a,c)=>a+c,0)
  const p=o.program
  const perBlock=p && Math.floor(p.block*p.ratio*(100+p.bonus)/100)
  const blocks=p ? Math.ceil(o.miles/perBlock) : 0
  const points=p ? blocks*p.block : 0
  if(points>b.balance) reasons.push('Short '+(points-b.balance)+' pts')
  if(cash>b.budget) reasons.push('Over cash limit')
  if(o.time>b.hours*60) reasons.push('Too long')
  if(o.via) {
    if(!b.split) reasons.push('Separate tickets disabled')
    else if(o.wait<Math.max(b.buffer,b.kg?180:120)) reasons.push('Connection too short')
  }
  return {...o,bags,cash,points,credited:blocks*perBlock,reasons,
    cost:cash==null?null:cash*100+Math.round(points*b.value)}
}

function plan(b,provider) {
  const rows=[]
  for(let day=Date.parse(b.start);day<=Date.parse(b.end);day+=86400000){
    const date=new Date(day).toISOString().slice(0,10)
    rows.push(...provider({...b,date}).map(o=>evaluate(o,b)))
  }
  const eligible=rows.filter(r=>!r.reasons.length).sort((a,c)=>a.cost-c.cost||a.time-c.time)
  const baseline=eligible.find(r=>!r.points)
  for(const r of eligible) if(baseline && r.points) r.cpp=100*(baseline.cash-r.cash)/r.points
  return {eligible,excluded:rows.filter(r=>r.reasons.length),baseline}
}
