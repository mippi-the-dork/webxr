// Presentation-only category navigation. Keep category positions stable, even when empty.
export function actionCategories(groups,data){return groups.map(([id,label])=>{const actions=data.filter(a=>a.group===id);return {id,label,actions,direct:actions.length===1,available:actions.filter(a=>!a.unavailable).length};});}
export function pickerGroup(categories,requested,selectedAction){return categories.find(c=>c.actions.length>1&&c.actions.some(a=>a.action===selectedAction))?.id??categories.find(c=>c.actions.length>1&&c.id===requested)?.id??null;}
