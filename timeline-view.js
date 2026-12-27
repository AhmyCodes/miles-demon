function timelineView(model){
  const warnings=model.issues.map(issue=>'<aside>'+escapeText(issue)+'</aside>').join('')
  const partial=model.total===null
  return `<div class="hero"><strong>FLY + DRIVE &nbsp; / &nbsp; ${model.people} TRAVELERS</strong>
    <h1>Trip timeline</h1>
    <div class="metrics"><div>${partial?'Known subtotal':'Group total'}<b>${money(model.subtotal)}</b></div>
    <div>Bank points<b>${model.points===null?'Unknown':num(model.points)}</b></div><div>Cash limit<b>${money(model.limit)}</b></div></div>
    ${partial?'Total unknown · unpriced items — '+model.unknown.join(', '):'All listed costs priced'} · Unverified demo estimates</div>
    ${warnings}
    <p>Local times · fixed UTC offsets · synthetic schedule · one-way flight and cabin loop</p>
    <div class="agenda">${model.legs.map(l=>`<div data-leg="${l.id}">
      <div><b>${escapeText(l.name)}</b><small>${localStamp(l.start,l.startZone)}${l.end===l.start?'':' → '+localStamp(l.end,l.endZone)}</small></div>
      <div><b>${l.price==null?'Unknown':money(l.price)}</b><small>${l.owner}</small></div></div>`).join('')}</div>`
}
