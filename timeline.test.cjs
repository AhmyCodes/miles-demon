const test=require('node:test')
const assert=require('node:assert/strict')
const source=['fixtures','engine','planner','trips','timeline'].map(file=>require('fs').readFileSync(file+'.js','utf8')).join('\n')
const {buildTimeline,reviseTimeline,newJourney,loadTrips,localStamp,legacyKey,storageKey}=
  require('node:vm').runInNewContext(source+'\n;({buildTimeline,reviseTimeline,newJourney,loadTrips,localStamp,legacyKey,storageKey})')
function pair(){
  const trip=newJourney('Pair')
  reviseTimeline(trip,'two people')
  return trip
}
const leg=(r,id)=>r.legs.find(l=>l.id===id)
test('one pooled two-person ledger with a shared rental and two nights',()=>{
  const r=buildTimeline(pair())
  assert.equal(r.total,60+90+66+8+36+540+96)
  assert.equal(r.points,20000)
  assert.equal(r.issues.length,0)
  assert.equal(leg(r,'stay').price,540)
  assert.equal(new Set(r.legs.map(l=>l.id)).size,r.legs.length)
})
test('overnight flight preserves elapsed minutes across two zones',()=>{
  const f=leg(buildTimeline(pair()),'air')
  assert.equal(localStamp(f.start,f.startZone),'2032-10-08 22:00 UTC-4')
  assert.equal(localStamp(f.end,f.endZone),'2032-10-09 02:05 UTC-2')
  assert.equal(f.end-f.start,125)
})
test('unpriced dinner keeps subtotal and prevents a definitive total',()=>{
  const trip=pair()
  reviseTimeline(trip,'add dinner')
  reviseTimeline(trip,'add dinner')
  const r=buildTimeline(trip)
  assert.equal(r.total,null)
  assert.equal(r.subtotal,896)
  assert.equal(r.unknown.join(','),'dinner')
  reviseTimeline(trip,'remove dinner')
  assert.equal(buildTimeline(trip).total,896)
})
test('stop swap preserves unaffected legs and ledger lines',()=>{
  const trip=pair(),before=buildTimeline(trip)
  reviseTimeline(trip,'switch to gallery')
  const after=buildTimeline(trip)
  assert.equal(after.total-before.total,16)
  for(const id of ['air','pickup','stay','food','return','day-2'])
    assert.deepEqual(leg(before,id),leg(after,id))
  assert.equal(leg(before,'meal').price,leg(after,'meal').price)
})
test('flight change invalidates pickup, then a later pickup repairs it',()=>{
  const trip=pair()
  reviseTimeline(trip,'no bag')
  const result=buildTimeline(trip)
  assert.match(result.issues.join(),/arrival to pickup/)
  assert.equal(result.legs.filter(l=>l.id==='air').length,1)
  reviseTimeline(trip,'pickup at 8am')
  assert.doesNotMatch(buildTimeline(trip).issues.join(),/arrival to pickup/)
  reviseTimeline(trip,'pickup at 10am')
  assert.match(buildTimeline(trip).issues.join(),/cannot reach/)
})
test('late check-in, dinner and checkout are flagged',()=>{
  const trip=pair()
  for(const text of ['leave at 5pm','add dinner','check out at 12pm']) reviseTimeline(trip,text)
  const issues=buildTimeline(trip).issues.join()
  for(const re of [/misses/,/before dinner/,/Check out by/]) assert.match(issues,re)
})
test('shared points cannot be spent twice',()=>{
  const trip=pair()
  reviseTimeline(trip,'9000 points')
  assert.equal(buildTimeline(trip).points,0)
  trip.air.fields.budget=10
  assert.equal(buildTimeline(trip).total,null)
})
test('planning-only request cannot mutate timeline fields',()=>{
  const trip=pair(),before=JSON.stringify(trip)
  assert.throws(()=>reviseTimeline(trip,'book dinner'))
  assert.equal(JSON.stringify(trip),before)
})
function legacy(){
  const t=pair()
  delete t.timeline
  t.road.history.push(['two people','ok'])
  const data=new Map([[legacyKey,JSON.stringify({version:3,active:1,trips:[{...t,name:'A'},t]})]])
  return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}
}
test('migration preserves active trip, original chats and overrides on reload',()=>{
  const store=legacy(),m=loadTrips(store)
  assert.equal(m.active,1)
  assert.equal(m.trips[1].road.history[0][0],'two people')
  assert.equal(buildTimeline(m.trips[1]).total,896)
  assert.deepEqual(loadTrips(store),m)
  assert.equal(store.getItem(legacyKey),null)
})
test('storage failure preserves the legacy data',()=>{
  const store=legacy(),before=store.getItem(legacyKey)
  store.setItem=()=>{throw Error('quota')}
  assert.throws(()=>loadTrips(store),/quota/)
  assert.equal(store.getItem(legacyKey),before)
  assert.equal(store.getItem(storageKey),null)
})
test('infeasible flight keeps the provisional road ledger',()=>{
  const trip=pair()
  trip.air.fields.budget=0
  const r=buildTimeline(trip)
  assert.equal(r.subtotal,836)
  assert.equal(r.total,null)
  assert.equal(r.points,null)
  assert.equal(leg(r,'stay').price,540)
  assert.match(r.issues.join(),/No eligible/)
})
test('invalid saved overrides never replace a legacy snapshot',()=>{
  const store=legacy()
  const data=JSON.parse(store.getItem(legacyKey))
  data.trips[0].road.fields.nights=100000
  const broken=JSON.stringify(data)
  store.setItem(legacyKey,broken)
  assert.throws(()=>loadTrips(store),/Incompatible/)
  assert.equal(store.getItem(legacyKey),broken)
  assert.equal(store.getItem(storageKey),null)
})
test('combined route, party and stay edits update the same journey',()=>{
  const trip=newJourney('Mixed')
  reviseTimeline(trip,'Fly GLN to BAY, two people and three nights')
  const result=buildTimeline(trip)
  assert.equal(result.people,2)
  assert.match(leg(result,'air').name,/GLN → BAY/)
  assert.equal(leg(result,'stay').price,780)
})
