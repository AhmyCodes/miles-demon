const assert=require('node:assert/strict')
const {plan,offers}=require('vm').runInNewContext(['fixtures.js','engine.js'].map(f=>require('fs').readFileSync(f,'utf8')).join('\n')+'\n;({plan,offers})')
const run=options=>plan({from:'FEN',to:'MST',start:'2032-10-08',end:'2032-10-08',kg:20,balance:30000,value:1.5,budget:600,hours:9,split:true,buffer:180,...options},offers)
const {eligible:[award,split,cash],excluded}=run()
assert.equal(award.points,10000)
assert.equal(award.credited,12500)
assert.equal(award.cash,30)
assert.equal(award.cpp,2.46)
assert.equal(award.cost,18000)
assert.equal(split.cash,115)
assert.equal(split.points,5000)
assert.equal(cash.cash,276)
assert.equal(excluded.length,2)
assert.match(excluded[0].reasons[0],/Stale/)
assert.match(excluded[1].reasons[0],/unknown/)
assert.equal(run({kg:0}).eligible[0].id,'Kite')
assert.equal(run({balance:4999}).eligible[0].id,'Cash')
assert.equal(run({buffer:191}).eligible.length,2)
assert.equal(run({split:false}).eligible.length,2)
assert.equal(run({budget:29}).eligible.length,0)
assert.equal(run({end:'2032-10-12'}).eligible[0].id,'Cash')
console.log('Engine checks passed')
const {roadPlan,initial,parseTurn}=require('vm').runInNewContext(['fixtures.js','engine.js','planner.js'].map(f=>require('fs').readFileSync(f,'utf8')).join('\n')+'\n;({roadPlan,initial,parseTurn})')
assert.equal(parseTurn('air','5000','balance').balance,5000)
assert.equal(parseTurn('road','for 5').people,5)
assert.equal(parseTurn('road','for 3 nights').people,undefined)
assert.equal(parseTurn('road','900','cap').cap,900)
for(let people=1;people<=6;people++) for(let hour=6;hour<=17;hour++) for(const indoor of [true,false]){
  const r=roadPlan({...initial('road'),people,hour,indoor})
  const ids=r.items.map(i=>i.day*1440+i.time)
  assert.ok(ids.every((v,i)=>!i||v>ids[i-1]))
  assert.ok(r.items.filter(i=>/gallery|overlook/.test(i.name)).length<=1)
  assert.equal(r.items.filter(i=>/kitchen|meal break/.test(i.name)).length,1)
  const cost=540+66+48*people+(r.items.some(i=>i.name.includes('kitchen'))?18:8)*people+
    (r.items.some(i=>i.name.includes('gallery'))?12*people:r.items.some(i=>i.name.includes('overlook'))?8:0)
  assert.equal(r.total,cost)
}
console.log('Road checks passed')
const {intent,newCollection,addJourney,removeJourney}=require('vm').runInNewContext(require('fs').readFileSync('trips.js','utf8')+'\n;({intent,newCollection,addJourney,removeJourney})')
const cases=[
  ['road','actually five now',{people:5}],
  ['road','stay for three nights',{nights:3}],
  ['road','under 250 a head',{cap:250,each:true}],
  ['road','avoid the gallery',{indoor:false,skip:false}],
  ['road','no scenic stops',{indoor:true,skip:false}],
  ['air','15k points, carry-on only',{balance:15000,kg:0}],
  ['air','avoid connections',{split:false}],
  ['air','Glenvale to Bayport',{from:'GLN',to:'BAY'}]
]
for(const [mode,text,patch] of cases) assert.deepEqual({...parseTurn(mode,text)},patch)
assert.throws(()=>parseTurn('air','ABC to XYZ'))
assert.equal(intent('Book the cabin','air'),'approval')
assert.equal(intent('fly to Mistport','road'),'air')
const collection=newCollection()
addJourney(collection,'Second')
collection.trips[1].road.fields.people=3
assert.equal(collection.trips[0].road.fields.people,undefined)
assert.throws(()=>addJourney(collection,'second'))
removeJourney(collection)
assert.equal(collection.trips.length,1)
console.log('Trip and language checks passed')
