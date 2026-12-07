// Shared, rule-based difficulty vocabulary and presentation. Not an earned medal.
export const DIFFICULTY_TIERS=Object.freeze(['Gentle','Moderate','Tricky','Hard','Expert']);
export function difficultyTier(score){
 const rating=score<=2?1:score<=4?2:score<=6?3:score<=11?4:5;
 return {rating,label:DIFFICULTY_TIERS[rating-1]};
}
export function difficultyMarkup(d,{compact=false}={}){
 if(!d||!Number.isInteger(d.rating)||d.rating<1||d.rating>5)return '';
 const label=DIFFICULTY_TIERS[d.rating-1],description='Estimated difficulty: '+label+' ('+d.rating+'/5)';
 return '<span class="difficulty-badge'+(compact?' difficulty-compact':'')+'" data-difficulty="'+d.rating+'" role="img" aria-label="'+description+'" title="'+description+'"><span class="difficulty-meter" aria-hidden="true">'+Array.from({length:5},(_,i)=>'<i'+(i<d.rating?' class="filled"':'')+'></i>').join('')+'</span><span class="difficulty-label" aria-hidden="true">'+(compact?d.rating+'/5':label+' · '+d.rating+'/5')+'</span></span>';
}
export function difficultyBadge(d,options){
 const template=document.createElement('template');template.innerHTML=difficultyMarkup(d,options);
 return template.content.firstElementChild;
}
