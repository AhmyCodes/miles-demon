// Each saved journey owns independent, bounded conversations and overrides.
function newJourney(name){
  const thread=()=>({history:[],fields:{}})
  return {name,mode:'road',road:thread(),air:thread(),timeline:thread()}
}
function newCollection(){
  return {version:4,active:0,trips:[newJourney('Sample weekend')]}
}
function addJourney(collection,name){
  name=name.trim()
  if(!name||name.length>48||collection.trips.some(t=>t.name.toLowerCase()===name.toLowerCase()))
    throw Error('Use a unique trip name with 1–48 characters.')
  collection.active=collection.trips.push(newJourney(name))-1
}
function removeJourney(collection){
  collection.trips.splice(collection.active,1)
  if(!collection.trips.length) collection.trips.push(newJourney('Sample weekend'))
  collection.active=0
}
function intent(text,mode){
  if(/\b(book|purchase|reserve|send|transfer)\b/i.test(text)) return 'approval'
  if(/\b(flights?|fly|fen|mst|gln|bay|fenwick|mistport|glenvale|bayport|points|miles|bags?|kg|carry.on|nonstop)\b/i.test(text)) return 'air'
  if(/\b(road trip|cabin|fernwick|driving|nights?|rainy|scenic)\b/i.test(text)) return 'road'
  return mode
}

const storageKey='md-demo.trips.v4'
const legacyKey='md-demo.trips.v3'

function validThread(thread){
  return thread?.fields && typeof thread.fields==='object' && !Array.isArray(thread.fields)
    && Array.isArray(thread.history) && thread.history.every(pair=>
      Array.isArray(pair) && pair.length===2 && pair.every(value=>typeof value==='string'))
}

function loadTrips(store){
  const current=store.getItem(storageKey)
  const raw=current??store.getItem(legacyKey)
  if(raw===null) return newCollection()
  const saved=JSON.parse(raw)
  const modes=current===null?['road','air']:['road','air','timeline']
  if(saved?.version!==(current===null?3:4) || !Array.isArray(saved.trips)
    || !Number.isInteger(saved.active) || !saved.trips[saved.active]
    || !saved.trips.every(t=>typeof t?.name==='string' && modes.includes(t.mode)
      && modes.every(mode=>validThread(t[mode])) && validOverrides(t)))
    throw Error('Incompatible trip data')
  if(current!==null) return saved
  const migrated={...saved,version:4,trips:saved.trips.map(t=>({...t,timeline:{history:[],fields:{}}}))}
  const encoded=JSON.stringify(migrated)
  store.setItem(storageKey,encoded)
  if(store.getItem(storageKey)!==encoded) throw Error('Migration failed')
  store.removeItem(legacyKey)
  return migrated
}

// Validate persisted overrides before rendering or retiring a v3 collection.
function validOverrides(trip){
  const ranges={
    road:{people:[1,6],nights:[1,7],hour:[6,17],cap:[1,100000],maxDrive:[1,1440]},
    air:{balance:[0,10000000],kg:[0,23],budget:[0,100000],hours:[1,48],buffer:[0,1440],value:[0,100]},
    timeline:{pickup:[0,23],checkout:[0,23]}
  }
  const flags={road:['each','skip','indoor','halal'],air:['split'],timeline:['dinner']}
  for(const mode of ['road','air','timeline']){
    if(mode==='timeline' && !trip.timeline) continue
    for(const [key,v] of Object.entries(trip[mode].fields)){
      if(Object.hasOwn(ranges[mode],key)){
        const [min,max]=ranges[mode][key]
        if(!Number.isFinite(v)||v<min||v>max||(key!=='value'&&!Number.isInteger(v))) return false
      }else if(flags[mode].includes(key)){
        if(typeof v!=='boolean') return false
      }else if(mode!=='air'||!['from','to','start','end','food'].includes(key)) return false
    }
  }
  const {from,to,start,end,food}={...initial('air'),...trip.air.fields}
  const validDate=d=>typeof d==='string' && /^\d{4}-\d{2}-\d{2}$/.test(d)
    && Number.isFinite(Date.parse(d)) && new Date(d).toISOString().slice(0,10)===d
  return ['FEN','MST','GLN'].includes(from) && ['FEN','MST','BAY'].includes(to)
    && ['Unspecified','Halal required','No pork'].includes(food)
    && validDate(start) && validDate(end) && end>=start && Date.parse(end)-Date.parse(start)<=6*86400000
}
