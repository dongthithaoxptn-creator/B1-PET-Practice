/* Teacher: the whole test for one test code (preview.html?code=N), or one practice test (preview.html?t=N).
   A test code is locked: the page asks the Google Sheet script (with the teacher password saved by teacher.html)
   for the keys of the encrypted tests and for the answers.
   Shows Listening, Reading and Writing exactly as students see them, with the correct answers marked.
   No timer, nothing is saved or sent to the sheet. */
(function(){
'use strict';
var TN=window.PET_NAME||function(t){return 'Test '+t},CFG=window.PET_CONFIG||{};
function $(s,r){return (r||document).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function escH(t){return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
var m=/[?&]code=(\d+)/.exec(location.search),CODE=m?+m[1]:0,EX=null,app=$('#app');
var mt=/[?&]t=(\d+)/.exec(location.search);
function msg(h){app.innerHTML='<main><div class="intro">'+h+'</div></main>'}
function loadTest(n,cb){window.PET_TEST=null;var s=document.createElement('script');s.src='tests/test'+n+'.js?v='+(CFG.v||1);
  s.onload=function(){cb(window.PET_TEST)};s.onerror=function(){cb(null)};document.head.appendChild(s)}
if(!CODE&&mt&&window.PET_PRACTICE&&PET_PRACTICE().indexOf(+mt[1])>=0){
  EX={l:+mt[1],rw:+mt[1],sp:+mt[1],single:true};
  loadTest(EX.l,function(T){if(!T){msg('Sorry, this test could not be loaded. <a href="index.html">Back</a>');return}init(T,T)});
}else if(CODE){
  var pw='';try{pw=localStorage.getItem('b1pet_tpw')||''}catch(e){}
  if(!pw){msg('<h1>Please log in first</h1><p><a href="teacher.html?code='+CODE+'">&larr; Teacher page</a></p>');return}
  PETLOCK.call({type:'teacher',action:'whole',code:CODE,pw:pw}).then(function(r){
    if(!r||!r.ok){msg(r&&r.msg==='code'?'<h1>Test code not found</h1><p><a href="teacher.html">&larr; Teacher page</a></p>':'<h1>Please log in again</h1><p><a href="teacher.html?code='+CODE+'">&larr; Teacher page</a></p>');return}
    EX={l:r.l,rw:r.rw,sp:r.sp,pt:r.pt||0,v:r.v||0};TN=function(t){return r.names[t]||'Test '+t};
    return Promise.all([PETLOCK.open(r.l,r.kl),PETLOCK.open(r.rw,r.krw)]).then(function(t){
      t[0].answers=r.ansL;t[1].answers=r.ansR;t[1].samples=r.samples;init(t[0],t[1])});
  }).catch(function(){msg('Could not connect to the Google Sheet. <a href="teacher.html?code='+CODE+'">Back</a>')});
}else{msg('<h1>Test not found</h1><p><a href="teacher.html">&larr; Teacher page</a></p>');return}

function init(LT,RT){
var RP=['r1','r2','r3','r4','r5','r6'],WP=['w1','w2'],LP=['l1','l2','l3','l4'],ANS={};
Object.keys(LT.answers).forEach(function(k){if(/^L\d/.test(k))ANS[k]=LT.answers[k]});
Object.keys(RT.answers).forEach(function(k){if(/^R/.test(k))ANS[k]=RT.answers[k]});
var SAMPLES=RT.samples||{};
var title=EX.single?TN(EX.l):EX.pt?'Progress Test '+EX.pt+' (version '+String.fromCharCode(64+EX.v)+') · code '+CODE:'Final test · code '+CODE;
document.title=title+' – whole test (teacher)';
app.innerHTML='<main class="pv" id="pv">'
 +'<div class="pv-top"><p><a href="teacher.html'+(EX.single?'':'?code='+CODE)+'">&larr; Teacher page</a></p>'
 +'<h1>'+escH(title)+' &middot; whole test</h1>'
 +(EX.single?'':'<p>Listening: <b>'+escH(TN(EX.l))+'</b> &middot; Reading &amp; Writing: <b>'+escH(TN(EX.rw))+'</b> &middot; Speaking: <b>'+escH(TN(EX.sp))+'</b> (on the teacher page)</p>')
 +'<p>This is what your students see, with the correct answers marked in green. Nothing here is timed or sent to the sheet.</p>'
 +'<label class="tg"><input type="checkbox" id="showAns" checked> Show the answers</label> &nbsp; <a href="#" id="bPrint">&#128424; Print / Save as PDF</a></div>'
 +'<h2 class="pvh l">&#127911; Listening &middot; Parts 1&ndash;4 &middot; '+(CODE?40:30)+' minutes</h2>'
 +LP.map(function(p){return LT.parts[p]}).join('\n')
 +'<h2 class="pvh">&#128214; Reading &middot; Parts 1&ndash;6 &middot; 45 minutes</h2>'
 +RP.map(function(p){return RT.parts[p]}).join('\n')
 +'<h2 class="pvh w">&#9997;&#65039; Writing &middot; Parts 1&ndash;2 &middot; 45 minutes</h2>'
 +WP.map(function(p){return RT.parts[p]}).join('\n')
 +'</main>';
if(window.PET_ZOOM)PET_ZOOM($('#pv'));

/* plain audio players the teacher can replay */
$$('#pv .ap').forEach(function(box){var a=$('audio',box);var n=document.createElement('audio');
  n.controls=true;n.preload='none';n.src=a.getAttribute('src');box.parentNode.replaceChild(n,box)});
$$('#pv .player small').forEach(function(s){s.textContent='The recording repeats itself, so students hear everything twice.'});

/* writing: show the sample answers instead of empty boxes */
function sample(lbl,txt){return txt?'<span class="akey">'+lbl+'</span><div class="sample">'+escH(txt)+'</div>':''}
$$('#pv textarea').forEach(function(ta){var id=ta.name,w=document.createElement('div');w.className='sample-wrap';
  w.innerHTML=id==='W1'?sample('Sample answer',SAMPLES.W1):sample('Sample answer &ndash; Question 2 (article)',SAMPLES.W2a)+sample('Sample answer &ndash; Question 3 (story)',SAMPLES.W2b);
  var box=ta.parentNode;box.parentNode.insertBefore(w,box.nextSibling);box.style.display='none'});
$$('#pv .wc').forEach(function(e){e.style.display='none'});

/* answer fields: read-only */
$$('#pv input, #pv select').forEach(function(e){if(e.id!=='showAns'){e.disabled=true}});
$$('#pv .gapin').forEach(function(e){var k=ANS[e.name];if(!k)return;var alts=k.split('|');
  if(alts.length>1){var s=document.createElement('span');s.className='akey';s.textContent='Also accepted: '+alts.slice(1).join(' / ');
    e.parentNode.insertBefore(s,e.nextSibling)}});

function apply(on){
  $('#pv').classList.toggle('noans',!on);
  Object.keys(ANS).forEach(function(id){var k=ANS[id].split('|')[0];
    $$('[name="'+id+'"]').forEach(function(e){
      if(e.type==='radio'){var ok=on&&e.value===k;e.checked=ok;var lb=e.closest('label');if(lb)lb.classList.toggle('ok-opt',ok)}
      else if(e.tagName==='SELECT'||e.type==='text'){e.value=on?k:'';e.classList.toggle('ok-in',on)}
    })});
}
apply(true);
$('#showAns').onchange=function(){apply(this.checked)};
$('#bPrint').onclick=function(e){e.preventDefault();window.print()};
}
})();
