const $=id=>document.getElementById(id);
function element(tag,text,className){const e=document.createElement(tag);if(text)e.textContent=text;if(className)e.className=className;return e}
function buildShelf(){const shelf=$('shelf');for(const s of window.MBN_STORIES){const card=element('article',null,'story-card'+(s.status==='ready'?'':' planned'));if(s.poster){const img=element('img');img.src='continuum/'+s.poster;img.alt= 'Artwork for '+s.title;img.loading='lazy';card.append(img)}else{card.append(element('div','Coming next','placeholder'))}
const copy=element('div',null,'copy');copy.append(element('div','Episode '+s.number+' · '+s.theme,'eyebrow'),element('h3',s.title),element('p',s.summary));
if(s.status==='ready'){const link=element('a','Watch episode · '+s.runtime,'button');link.href='continuum/episode.html?id='+encodeURIComponent(s.id);copy.append(link)}else{copy.append(element('span','In development','pill'))}card.append(copy);shelf.append(card)}}
let opening=false;
function showLibrary(){ $('threshold').hidden=true;$('library').hidden=false;window.scrollTo(0,0);$('libraryTitle').focus({preventScroll:true})}
function enter(instant=false){if(opening)return;opening=true;$('door').classList.add('entering');if(instant||matchMedia('(prefers-reduced-motion: reduce)').matches)showLibrary();else setTimeout(showLibrary,1850)}
$('door').addEventListener('click',()=>enter());$('closeDoor').addEventListener('click',()=>{opening=false;$('door').classList.remove('entering');$('threshold').hidden=false;$('library').hidden=true;window.scrollTo(0,0);$('door').focus()});buildShelf();if(new URLSearchParams(location.search).get('enter')==='1')enter(true);
