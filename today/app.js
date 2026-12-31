'use strict';
const $=id=>document.getElementById(id);
const choices=[...document.querySelectorAll('[data-guess]')];
const art=document.querySelector('.illusion-art');
choices.forEach(b=>b.addEventListener('click',()=>{
  choices.forEach(x=>{x.classList.toggle('selected',x===b);x.disabled=true;x.setAttribute('aria-pressed',String(x===b))});
  art.classList.add('revealed'); $('illusion-result').hidden=false;
  $('illusion-result').textContent=(b.dataset.guess==='same'?'Exactly! ':'Surprise! ')+'The orange circles are identical in size. Their surroundings can change how large they appear. What else might look different if you changed the context?';
  $('illusion-reset').hidden=false;
}));
$('illusion-reset').addEventListener('click',()=>{choices.forEach(x=>{x.disabled=false;x.classList.remove('selected');x.setAttribute('aria-pressed','false')});art.classList.remove('revealed');$('illusion-result').hidden=true;$('illusion-reset').hidden=true;choices[0].focus()});
const attention=['Find something near you that you haven’t truly noticed today.','Look for one detail you didn’t notice at first: color, texture, shape or light.','What changed — the object, or the way you looked at it?'];
let attentionIndex=0;
$('attention-next').addEventListener('click',()=>{attentionIndex=(attentionIndex+1)%attention.length;$('attention-step').textContent=(attentionIndex+1)+' of 3';$('attention-prompt').textContent=attention[attentionIndex];$('attention-next').innerHTML=attentionIndex===2?'Start again <span>↻</span>':'Next <span>→</span>'});
const questions=['If you met yourself ten years ago, what would surprise that person most?','If nobody knew your name, what would still make you, you?','What would you notice today if it were the first day you had ever seen the world?','Imagine you could keep just one ordinary moment forever. Which would you choose?','If you could ask tomorrow’s version of you one question, what would it be?'];
let q=0;$('wonder-next').addEventListener('click',()=>{$('wonder-prompt').textContent=questions[q=(q+1)%questions.length]});
const modal=$('modal');
function openModal(label,title,html){$('modal-label').textContent=label;$('modal-title').textContent=title;$('modal-body').innerHTML=html;modal.showModal();$('modal-close').focus()}
$('modal-close').addEventListener('click',()=>modal.close());
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
modal.addEventListener('close',()=>{$('modal-body').querySelectorAll('video').forEach(v=>v.pause());$('modal-body').replaceChildren()});
$('watch').addEventListener('click',()=>openModal('MBN WISDOM · REFLECTION 14926','Awake Inside the Dream','<video controls playsinline preload="metadata" poster="./assets/awakening.png" aria-label="Awake Inside the Dream cinematic reflection"><source src="./assets/reflection-14926.mp4" type="video/mp4"></video><p class="note">A reflection by Liam Helton. Sound optional.</p>'));
const perspectives={
 observer:['Philosophical inquiry','Who is the one observing?','<p>Think of a moment when you noticed your own reaction. You could explore the difference between having a thought and reflecting on it.</p><p><strong>Question:</strong> If a thought can be noticed, is it useful to think of yourself as more than that thought?</p><p class="note">A philosophical frame for self-discovery, not a scientific claim about the nature of the self.</p>'],
 dream:['Imaginative inquiry','Awake inside the dream','<p>Imagine your daily routines as the landscape of a dream you once designed. Some may still serve you; others may belong to an earlier chapter.</p><p><strong>Question:</strong> Which part of your life would you choose again today?</p><p class="note">Metaphor and reflection, not a claim that waking life is literally a dream.</p>'],
 consciousness:['Open question','The mystery of consciousness','<p>We can study aspects of conscious experience while also asking broader philosophical questions about what experience means.</p><p><strong>Question:</strong> What would count as convincing evidence for your own view — and what might change your mind?</p><p class="note">This is an open inquiry, not a claim about survival after death or proof of any spiritual belief.</p>']
};
document.querySelectorAll('[data-beyond]').forEach(b=>b.addEventListener('click',()=>openModal(...perspectives[b.dataset.beyond])));
$('library-detail').addEventListener('click',()=>openModal('Research Library','Explore at your own pace','<p>Each approved entry will let you choose your depth:</p><ul><li><strong>Quick discovery:</strong> a plain-language explanation.</li><li><strong>Go deeper:</strong> what the research can and cannot tell us.</li><li><strong>Original source:</strong> a link and evidence type, when verified.</li></ul><p class="note">The research library is coming soon. New entries will appear after editorial review; until then, enjoy the Curiosity Lab and Beyond the Known.</p>'));
