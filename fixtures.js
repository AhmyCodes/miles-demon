// Synthetic one-way USD snapshot. Prices repeat weekly, independent of real schedules.
const routes = {'FEN-MST':['VALE',210,125], 'MST-FEN':['HILL',180,120], 'GLN-BAY':['LAKE',235,165]}
const programs = {
  Aurora:{ratio:1,bonus:25,block:1000},
  Kite:{ratio:0.8,bonus:0,block:500}
}
function offers({from,to,date}) {
  const route=routes[from+'-'+to]
  if(!route) return []
  const [via,base,time]=route
  const weekday=new Date(date).getUTCDay()
  const fare=weekday===2 ? 85 : base+(weekday===6?40:0)
  const common={date,time,age:12,fee:0,tax:24,fare:0,bags:[0]}
  return [
    {...common,id:'Cash',fare,bags:[42]},
    {...common,id:'Aurora',program:programs.Aurora,miles:12100,fee:6},
    {...common,id:'Kite',program:programs.Kite,miles:4000,via,wait:190,time:time+270,fare:39,tax:27,fee:4,bags:[25,20]},
    {...common,id:'Aurora saver',program:programs.Aurora,miles:5000,age:155},
    {...common,id:'Kite flex',program:programs.Kite,miles:6000,tax:null}
  ]
}
