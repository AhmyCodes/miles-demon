// Each saved journey owns independent, bounded conversations and overrides.
function newJourney(name){
  const thread=()=>({history:[],fields:{}})
  return {name,mode:'road',road:thread(),air:thread()}
}
function newCollection(){
  return {version:3,active:0,trips:[newJourney('Sample weekend')]}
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
  if(/\b(flights?|fly|fen|mst|gln|bay|fenwick|mistport|glenvale|bayport|points|miles|nonstop)\b/i.test(text)) return 'air'
  if(/\b(road trip|cabin|fernwick|driving|nights?|rainy|scenic)\b/i.test(text)) return 'road'
  return mode
}
