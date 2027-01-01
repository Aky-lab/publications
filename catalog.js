'use strict';
const $=id=>document.getElementById(id);
const colors={'Graceful trees':'#2257bc','Collatz':'#8c4ead','Dynamics & PDEs':'#00766b','Analysis & probability':'#aa5311','Quantum & information':'#6649bd','Number theory':'#ab3557','Others':'#52667b'};
const params=new URLSearchParams(location.search);
let topic=Object.hasOwn(colors,params.get('topic'))?params.get('topic'):'All papers';
let sort=['latest','oldest'].includes(params.get('sort'))?params.get('sort'):'rank';
$('query').value=params.get('q')||'';
let papers=[];
const make=(tag,txt,cls)=>{
 const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n;
};
const link=(txt,url,cls)=>{const a=make('a',txt,cls);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a};
const repo=p=>'https://github.com/Aky-lab/'+p.repo;
const address=(p,kind='abs')=>'https://hexagonmath.org/'+kind+'/'+p.hexagon+'v'+p.version;
const date=p=>new Date(p.date).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const badge=p=>{const e=make('span',p.topic,'topic');e.style.setProperty('--tone',colors[p.topic]);return e};
function save(){
 const sp=new URLSearchParams();
 if(topic!=='All papers')sp.set('topic',topic);
 if(sort!=='rank')sp.set('sort',sort);
 if($('query').value)sp.set('q',$('query').value);
 history.replaceState(null,'',location.pathname+(sp.size?'?'+sp:'')+location.hash);
}
const show=()=>{$('modal').showModal();$('modal').scrollTop=0};
function explain(id){$('contents').replaceChildren($(id).content.cloneNode(true));show()}
$('bio').onclick=()=>explain('about');
$('method').onclick=()=>explain('ranking');
$('modal').onclick=e=>{if(e.target===$('modal'))$('modal').close()};
let maths;
async function typeset(n,text){
 if(!text.includes('$')&&!text.includes('\\('))return;
 maths??=new Promise(resolve=>{const js=make('script');js.src='vendor/katex.min.js';js.onload=resolve;document.head.append(js)});
 await maths;
 const pieces=text.replaceAll('\\(','$').replaceAll('\\)','$').split('$');
 if(pieces.length%2===0)return;
 n.replaceChildren(...pieces.map((v,i)=>{
  if(i%2===0)return document.createTextNode(v);
  const el=make('span');katex.render(v,el,{output:'mathml',throwOnError:false,trust:false});return el;
 }));
}
function detail(p){
 const h=make('h2',p.title);h.id='modalName';
 const info=make('div',[date(p),p.hexagon?'Hexagon '+p.hexagon+' · v'+p.version+' · '+p.pages+' pages':'GitHub manuscript'].join('   /   '),'note');
 const btns=make('div',null,'actions');
 if(p.hexagon){
  btns.append(link('Read PDF ↗',address(p,'pdf')),link('Hexagon ↗',address(p)),link('TeX source ↗',address(p,'src')));
 }else btns.append(link('Manuscript ↗',repo(p)+'/blob/'+(p.release||'main')+'/'+p.file));
 if(p.aixiv)btns.append(link('aiXiv ↗',p.aixiv));
 if(p.repo)btns.append(link('GitHub ↗',repo(p)));
 if(p.verifier)btns.append(link('Verification script ↗',repo(p)+'/blob/'+p.release+'/verify.py'));
 if(p.ancillary)btns.append(link('Verification files ↗',repo(p)+'/tree/'+p.release+'/anc'));
 if(p.release)btns.append(link((p.immutable?'Immutable release':'Release')+' ↗',repo(p)+'/releases/tag/'+p.release));
 const ab=make('p',p.abstract);typeset(ab,p.abstract);
 const notes=[];
 if(p.lean)notes.push('The repository includes Lean material. See its documentation for the precise scope.');
 if(p.checks)notes.push('Computational checks are available in the repository.');
 if(p.hexagon)notes.push('Human checking and understanding reported on Hexagon: '+(p.understanding==='some'?'some parts.':'no parts.'));
 $('contents').replaceChildren(badge(p),h,info,btns,make('h3',p.hexagon?'Abstract':'Overview'),ab,make('p',notes.join(' '),'note'));show();
}
function row(p){
 const box=make('article'),title=make('h3'),open=make('button',p.title);
 open.onclick=()=>detail(p);open.setAttribute('aria-haspopup','dialog');title.append(open);
 const facts=make('div',null,'facts');facts.append(badge(p),make('span',p.hexagon?'Hexagon · '+p.pages+' pp.':'GitHub manuscript'));
 if(p.lean)facts.append(make('span','Lean files'));
 const meta=make('div');meta.append(title,facts);
 const tm=make('time',date(p));tm.dateTime=p.date;
 const type=p.hexagon?'PDF':p.file.split('.').pop().toUpperCase();
 const pdf=link(type+' ↗',p.hexagon?address(p,'pdf'):repo(p)+'/blob/'+(p.release||'main')+'/'+p.file,'pdf');
 pdf.setAttribute('aria-label',type+' — '+p.title);
 const rank=make('span',String(p.rank).padStart(2,'0'),'num');rank.title='Overall significance rank';
 const arrow=make('span','→','arr');arrow.setAttribute('aria-hidden','true');
 box.append(rank,meta,tm,pdf,arrow);return box;
}
function render(){
 const words=$('query').value.trim().toLowerCase().split(/\s+/);
 const matches=papers.filter(p=>words.every(w=>p.search.includes(w)));
 for(const b of $('topics').children){
  b.setAttribute('aria-pressed',b.dataset.topic===topic);
  b.lastChild.textContent=matches.filter(p=>b.dataset.topic==='All papers'||p.topic===b.dataset.topic).length;
 }
 const current=matches.filter(p=>topic==='All papers'||p.topic===topic);
 if(sort!=='rank')current.sort((a,b)=>(sort==='latest'?-1:1)*(Date.parse(a.date)-Date.parse(b.date))||a.rank-b.rank);
 $('date').setAttribute('aria-pressed',sort!=='rank');$('rank').setAttribute('aria-pressed',sort==='rank');
 $('direction').textContent=sort==='oldest'?'↑':'↓';
 $('date').title=sort==='latest'?'Switch to oldest first':'Switch to newest first';
 $('results').textContent=current.length+(current.length===1?' paper':' papers')+' · '+({latest:'Newest first',oldest:'Oldest first',rank:'Ranked by significance'})[sort];
 $('list').replaceChildren(...current.map(row));
 if(!current.length){
  const area=make('div',null,'empty'),reset=make('button','Clear filters');
  reset.onclick=()=>{topic='All papers';$('query').value='';render()};
  area.append('No matching papers. ',reset);$('list').append(area);
 }
 save();
}
async function load(){
 const r=await fetch('./papers.json');if(!r.ok)throw Error('missing catalogue');
 papers=(await r.json()).map((p,i)=>({...p,rank:i+1,search:[p.title,p.abstract,p.topic,p.hexagon||'GitHub manuscript',p.lean?'Lean':'',p.aixiv||''].join(' ').toLowerCase()}));
 const stats=[papers.length+' papers',Object.keys(colors).length+' topics',papers.filter(p=>p.hexagon).length+' on Hexagon'];
 $('stats').replaceChildren();stats.forEach((s,i)=>{if(i)$('stats').append(make('span','·','sep'));const [num,...label]=s.split(' ');$('stats').append(make('b',num),' '+label.join(' '))});
 for(const name of ['All papers',...Object.keys(colors)]){
  const b=make('button',name);b.dataset.topic=name;b.append(make('small'));b.onclick=()=>{topic=name;render()};$('topics').append(b);
 }
 $('rank').onclick=()=>{sort='rank';render()};
 $('date').onclick=()=>{sort=sort==='latest'?'oldest':'latest';render()};
 $('query').oninput=render;
 document.addEventListener('keydown',e=>{if(e.key==='/'&&!$('modal').open&&document.activeElement!==$('query')&&!e.ctrlKey&&!e.metaKey){e.preventDefault();$('query').focus()}});
 render();
}
load().catch(()=>$('list').replaceChildren(link('Open the catalogue on GitHub ↗','https://github.com/Aky-lab/publications#catalogue')));

