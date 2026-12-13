// Shared status icon vocabulary; labels remain available for inspection and accessibility.
const ICONS={
 mirearmor:{color:'#b3d492',path:'M12 3 20 6v7c0 4-5 7-8 8-3-1-8-4-8-8V6Z M7 11q2-2 5 0t5 0M7 15q2-2 5 0t5 0'},
 elevationarmor:{color:'#e3bc75',path:'M12 3 20 6v7c0 4-5 7-8 8-3-1-8-4-8-8V6Z M7 14h10M9 11h6M11 8h2'},
 oatharmor:{color:'#f1d18a',path:'M12 3 20 6v7c0 4-5 7-8 8-3-1-8-4-8-8V6Z M12 8v9M8 12h8'},
 priority:{color:'#ffad9b',path:'M12 3v18M3 12h18M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10'},
 guarded:{color:'#a8d5ef',path:'M12 3 20 6v7c0 4-5 7-8 8-3-1-8-4-8-8V6Z M8 12l3 3 5-6'},
 braced:{color:'#a8d5ef',path:'M12 3 20 6v7c0 4-5 7-8 8-3-1-8-4-8-8V6Z M8 10h8M8 14h8'},
 slow:{color:'#f6d78b',path:'M5 4h14M5 20h14M7 4v4l5 4-5 4v4M17 4v4l-5 4 5 4v4'},
 lowered:{color:'#d7b1ff',path:'M4 7h16M7 11l5 5 5-5M12 3v13M4 20h16'},
 marked:{color:'#ffdf9c',path:'M12 3v4M12 17v4M3 12h4M17 12h4M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10'},
 displaced:{color:'#a9e9b8',path:'M3 7h13m-4-4 4 4-4 4M21 17H8m4-4-4 4 4 4'}
};
export function statusIcon(status){const key=status.kind==='guard'?(status.label==='Braced'?'braced':'guarded'):status.kind==='synergy'?(status.label.startsWith('Lowered')?'lowered':status.label.startsWith('Marked')?'marked':'displaced'):status.kind;return {...(ICONS[key]??ICONS.marked),key,label:status.label};}
export function healthDisplay(hp,max){const ratio=Math.max(0,Math.min(1,hp/Math.max(1,max)));return {ratio,state:ratio===0?'empty':ratio<=.33?'critical':ratio<=.66?'wounded':'healthy',color:ratio===0?'#81918b':ratio<=.33?'#ff927e':ratio<=.66?'#f6d78b':'#83cfb0'};}
export function statusNode(status){const info=statusIcon(status),span=document.createElement('span');span.className='hex-status-icon';span.dataset.status=info.key;span.title=info.label;span.setAttribute('role','img');span.setAttribute('aria-label',info.label);span.style.color=info.color;const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',info.path);path.setAttribute('fill','none');path.setAttribute('stroke','currentColor');path.setAttribute('stroke-width','2');path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');svg.append(path);span.append(svg);return span;}
