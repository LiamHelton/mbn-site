const $=id=>document.getElementById(id);
const s=window.MBN_STORIES.find(x=>x.id===new URLSearchParams(location.search).get('id')&&x.status==='ready');
let chosen=null;
function set(id,t){$(id).textContent=t}
function choose(n){chosen=n;const p=s.paths[n];set('pathName',p.name);set('outcomeTitle',p.title);set('outcomeText',p.text);$('outcomeImg').src=p.image;$('outcomeImg').alt=p.alt;for(const id of ['result','reflection','next'])$(id).hidden=false;$('outcomeTitle').focus({preventScroll:true});$('result').scrollIntoView({block:'start',behavior:'smooth'})}
if(!s){$('notFound').hidden=false}else{
 document.title=s.title+' · MBN Continuum';$('experience').hidden=false;
 set('episodeLabel','Episode '+s.number+' · '+s.runtime);set('title',s.title);set('summary',s.summary);$('film').src=s.video;$('film').poster=s.poster;set('choicePrompt',s.choicePrompt);for(const line of (s.transcript||[])){const p=document.createElement('p');p.textContent=line;$('transcriptText').append(p)}
 set('aLabel',s.paths[0].label);set('aDesc',s.paths[0].description);set('bLabel',s.paths[1].label);set('bDesc',s.paths[1].description);set('quote',s.reflection.text);set('reflectionNum','REFLECTION '+s.reflection.number+(s.reflection.excerpt?' · EXCERPT':'')+' · LIAM HELTON');set('question',s.reflection.question);set('relatedTitle',s.related.title);set('relatedDesc',s.related.description);$('relatedLink').href=s.related.url;
 const next=window.MBN_STORIES.find(x=>x.id===s.next);if(next){set('nextTitle', 'Episode '+next.number+' · '+next.title);set('nextSummary',next.summary);if(next.status==='ready'){$('nextLink').href='episode.html?id='+encodeURIComponent(next.id);set('nextLink','Watch next episode')}else set('nextNote','Next episode in development.')}else{set('nextTitle','More moments await.');set('nextNote','The Continuum will grow with new chapters.');}
 $('a').addEventListener('click',()=>choose(0));$('b').addEventListener('click',()=>choose(1));$('other').addEventListener('click',()=>choose(chosen===0?1:0));
 $('play').addEventListener('click',()=>{$('film').scrollIntoView({block:'center'});$('film').play().catch(()=>{})});$('film').addEventListener('ended',()=>$('choose').scrollIntoView({block:'start',behavior:'smooth'}));
 $('again').addEventListener('click',()=>{chosen=null;['result','reflection','next'].forEach(id=>$(id).hidden=true);$('film').currentTime=0;window.scrollTo({top:0,behavior:'smooth'})});
}
