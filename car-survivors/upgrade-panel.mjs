import {upgradeCard,upgradeInfoButton} from './hud.mjs';
import {upgrades} from './upgrades.mjs';

function el(tag,cls,text){const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node}

// Banish is a deliberate selection mode, not a separate action for every card.
// Gameplay actions remain owned by the caller and retain existing token rules.
export function renderUpgradePanel(panel,s,onAction){
 panel.replaceChildren();panel.onkeydown=null;panel.hidden=!s.pending.length;
 if(!s.pending.length)return;
 const heading=el('h2','','Level '+s.level+' · Choose an upgrade');heading.id='upgrade-panel-heading';
 const grid=el('div','upgrade-choices');grid.dataset.count=String(s.pending.length);
 const actions=el('div','upgrade-actions');let banishMode=false;
 const cards=[];
 for(const id of s.pending){
  const u=upgrades.find(v=>v.id===id);if(!u)continue;
  const rank=(s.ranks[id]||0)+1,card=upgradeCard(u,rank,s);
  const group=el('div','upgrade-option');group.append(card,upgradeInfoButton(u,rank,s));grid.append(group);
  card.onclick=()=>onAction(banishMode?'banish':'choose',id);
  cards.push({id,u,card});
 }
 const token=(key,label)=>{const button=el('button','token-action',label+' ('+(s.tokens[key]||0)+')');button.type='button';button.disabled=!s.tokens[key];actions.append(button);return button};
 const reroll=token('reroll','Reroll'),skip=token('skip','Skip'),banish=token('banish','Banish');
 banish.disabled||=!cards.some(c=>c.id!=='repair');
 banish.setAttribute('aria-pressed','false');
 const setBanish=active=>{
  banishMode=active;grid.classList.toggle('banish-mode',active);
  heading.textContent=active?'Choose an item to banish':'Level '+s.level+' · Choose an upgrade';
  banish.setAttribute('aria-pressed',String(active));banish.textContent=active?'Cancel banish':'Banish ('+(s.tokens.banish||0)+')';
  for(const {id,u,card} of cards){card.disabled=active&&id==='repair';if(active)card.setAttribute('aria-label','Banish '+u.name);else card.removeAttribute('aria-label')}
 };
 reroll.onclick=()=>onAction('reroll');skip.onclick=()=>onAction('skip');banish.onclick=()=>setBanish(!banishMode);
 panel.onkeydown=e=>{if(e.key==='Escape'&&banishMode){e.preventDefault();e.stopPropagation();setBanish(false);banish.focus();return}const num=Number(e.key);if(num>=1&&num<=cards.length){const c=cards[num-1];if(c&&!c.card.disabled){e.preventDefault();e.stopPropagation();c.card.click();return}}if((e.key==='r'||e.key==='R')&&!reroll.disabled){e.preventDefault();e.stopPropagation();reroll.click()}};
 panel.append(heading,grid,actions);
 panel.removeAttribute('aria-label');panel.setAttribute('aria-labelledby',heading.id);
 cards[0]?.card?.focus({preventScroll:true});
}
