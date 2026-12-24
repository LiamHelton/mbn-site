'use strict';
const $=id=>document.getElementById(id);
const book=$('openBook'),stand=book.closest('.book-stand'),screen=$('screen'),passage=$('passage'),film=$('film');
let opening=false;
const reduced=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function show(el,title){el.hidden=false; if(title)title.focus({preventScroll:true}); el.scrollIntoView({behavior:reduced()?'auto':'smooth',block:'start'})}
function unglow(){opening=false;book.classList.remove('opening');stand.classList.remove('opening')}
function openFilm(){
 if(opening)return;
 passage.hidden=true;film.currentTime=0;
 book.setAttribute('aria-expanded','true');screen.hidden=false;
 // Start on user interaction, keeping the approved silent visual cut untouched.
 film.play().catch(()=>{});
 if(reduced()){show(screen,$('filmTitle'));return}
 opening=true;book.classList.add('opening');stand.classList.add('opening');
 setTimeout(()=>{unglow();if(!screen.hidden&&passage.hidden)show(screen,$('filmTitle'))},800)
}
function reveal(){film.pause();show(passage,$('passageTitle'))}
function close(){film.pause();screen.hidden=true;passage.hidden=true;book.setAttribute('aria-expanded','false');unglow();book.focus({preventScroll:true});book.scrollIntoView({behavior:reduced()?'auto':'smooth',block:'center'})}
book.addEventListener('click',openFilm);$('openFilm').onclick=openFilm;$('showPassage').onclick=reveal;$('readFirst').onclick=reveal;
$('closeFilm').onclick=close;$('watchAgain').onclick=openFilm;film.addEventListener('ended',reveal);
film.addEventListener('error',()=>{$('filmTitle').textContent='The film could not load. You can still read the passage.'});
document.addEventListener('visibilitychange',()=>{if(document.hidden)film.pause()});
