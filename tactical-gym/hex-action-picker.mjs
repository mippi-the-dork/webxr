// Presentation-only category navigation. Count equipped abilities, not merely affordable ones.
export function actionCategories(groups,data){return groups.flatMap(([id,label])=>{const actions=data.filter(a=>a.group===id);return actions.length?[{id,label,actions,direct:actions.length===1,available:actions.filter(a=>!a.unavailable).length}]:[];});}
export function pickerGroup(categories,requested,selectedAction){return categories.find(c=>!c.direct&&c.actions.some(a=>a.action===selectedAction))?.id??categories.find(c=>!c.direct&&c.id===requested)?.id??null;}
