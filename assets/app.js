/* B1 Preliminary for Schools practice tests - test page engine.
   test.html?t=6&s=full   (s = full | read | write | listen | r1..r6 | w1 | w2 | l1..l4) */
(function(){
"use strict";
var CFG=window.PET_CONFIG||{};
var TESTS=window.PET_PRACTICE?PET_PRACTICE():[];
var PART_NAMES={r1:'Reading 1',r2:'Reading 2',r3:'Reading 3',r4:'Reading 4',r5:'Reading 5',r6:'Reading 6',w1:'Writing 1',w2:'Writing 2',l1:'Listening 1',l2:'Listening 2',l3:'Listening 3',l4:'Listening 4'};
var RD=['r1','r2','r3','r4','r5','r6'],WR=['w1','w2'],LS=['l1','l2','l3','l4'];
var MODES={
  full:{label:'Full test',parts:RD.concat(WR,LS),min:120,chips:['Reading: Parts 1&ndash;6 (Q1&ndash;32)','Writing: Parts 1&ndash;2','Listening: Parts 1&ndash;4 (Q1&ndash;25)']},
  read:{label:'Reading',parts:RD,min:45,chips:['Reading: Parts 1&ndash;6 (Q1&ndash;32)']},
  write:{label:'Writing',parts:WR,min:45,chips:['Writing: Part 1 (email) and Part 2 (article or story)']},
  listen:{label:'Listening',parts:LS,min:30,chips:['Listening: Parts 1&ndash;4 (Q1&ndash;25)']}
};
Object.keys(PART_NAMES).forEach(function(p){MODES[p]={label:PART_NAMES[p].replace(/ (\d)$/,' Part $1'),parts:[p],min:7,chips:[]}});

function $(s,r){return (r||document).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function escH(t){return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
var qs={};location.search.replace(/^\?/,'').split('&').forEach(function(kv){var p=kv.split('=');if(p[0])qs[decodeURIComponent(p[0])]=decodeURIComponent(p[1]||'')});
var T=parseInt(qs.t,10),S=MODES[qs.s]?qs.s:'full';
if(TESTS.indexOf(T)<0){location.replace('index.html#practice');return}
var MODE=MODES[S];

var sc=document.createElement('script');sc.src='tests/test'+T+'.js?v='+(CFG.v||1);
sc.onload=function(){if(window.PET_TEST)init(window.PET_TEST);else fail()};sc.onerror=fail;document.head.appendChild(sc);
function fail(){$('#app').innerHTML='<div class="loading">Sorry, this test could not be loaded. <a href="index.html#practice">Back to all tests</a></div>'}

function init(TEST){
if(!((localStorage.getItem('b1pet_name')||'').trim()&&(localStorage.getItem('b1pet_class')||'').trim())){location.replace('index.html?next='+encodeURIComponent('t='+T+'&s='+S));return}
var TOTAL=MODE.min*60*1000,KEY='b1pet_t'+T+'_'+S+'_';
var ANSWERS=TEST.answers,SAMPLES=TEST.samples||{};
var TN=(window.PET_NAME||function(t){return 'Test '+t})(T);
var TITLE='B1 Preliminary – '+TN+(S==='full'?'':' – '+MODE.label);
function store(k,v){try{if(v===null)localStorage.removeItem(KEY+k);else localStorage.setItem(KEY+k,v)}catch(e){}}
function load(k){try{return localStorage.getItem(KEY+k)}catch(e){return null}}
function gstore(k,v){try{localStorage.setItem('b1pet_'+k,v)}catch(e){}}
function gload(k){try{return localStorage.getItem('b1pet_'+k)}catch(e){return null}}

/* ---------- build the page ---------- */
var hasL=MODE.parts.some(function(p){return p[0]==='l'}),hasW=MODE.parts.some(function(p){return p[0]==='w'});
var nav=MODE.parts.map(function(p){return '<a'+(p[0]==='l'?' class="l"':p[0]==='w'?' class="w"':'')+' href="#'+p+'">'+PART_NAMES[p]+'</a>'}).join('');
var h='<div id="bar"><div class="bar-in"><div class="brand"><a class="home-link" href="index.html#practice">&larr; All tests</a><b>B1 Preliminary &middot; '+TN+(S==='full'?'':' &middot; '+escH(MODE.label))+'</b><small id="who"></small></div>'
 +'<div id="clock" role="timer" aria-live="off">'+(MODE.min<10?'0':'')+MODE.min+':00</div>'
 +'<div class="btns"><button id="bReset">&#8635; Start again</button></div></div>'
 +'<div id="prog"><i></i></div><nav>'+nav+'<a href="#finish">Finish</a></nav>'
 +'<div id="banner">&#9200; Time\'s up! Please stop writing and press &ldquo;Finish&rdquo;.</div></div><main>'
 +'<div class="intro"><h1>B1 Preliminary &ndash; '+TN+(S==='full'?'':' <span class="mode">'+escH(MODE.label)+'</span>')+'</h1>'
 +'<p>You have <b>'+MODE.min+' minutes</b>. When you press <b>I&rsquo;m ready</b>, the questions appear and the countdown starts. You cannot pause it, just like in the real exam.</p>'
 +'<div class="student" id="nameBox">&#128100; <span>Student: <b id="stName"></b> &middot; Class: <b id="stClass"></b></span><a href="index.html?change=1">Not you? Change</a></div>'
 +'<div class="chips">'+MODE.chips.map(function(c){return '<span class="chip">'+c+'</span>'}).join('')+'<span class="chip">&#9200; '+MODE.min+' minutes</span></div><ul>'
 +'<li>Choose an answer by tapping it. You can change your answer at any time.</li>'
 +(hasW?'<li>In the Writing, write about <b>100 words</b> for each answer. In Part 2, choose the article <b>or</b> the story.</li>':'')
 +(hasL?'<li>In the Listening parts, press play on the audio. Use headphones if you can.</li>':'')
 +'<li>When you finish, press <b>Finish &amp; check my answers</b>.'+(CFG.sheetUrl?' Your result is sent to your teacher automatically.':' Take a screenshot of your result and send it to your teacher.')+'</li>'
 +'<li>Your answers are saved on this device, so you can refresh the page without losing them.</li></ul>'
 +'<div class="ready" id="ready"><button id="bReady">&#10004; I&rsquo;m ready &ndash; start the '+MODE.min+'-minute timer</button><p>Make sure you have time to finish.'+(hasL?' Have your headphones ready.':'')+'</p></div></div>'
 +MODE.parts.map(function(p){return TEST.parts[p]}).join('\n')
 +'<div class="finish" id="finish"><button id="bFinish">&#10003; Finish &amp; check my answers</button></div><div id="result"></div></main>';
$('#app').innerHTML=h;
document.title=TITLE;
if(window.PET_ZOOM)PET_ZOOM($('main'));

/* ---------- name & class (entered on the home page) ---------- */
var clock=$('#clock'),prog=$('#prog'),bar=$('#prog i'),banner=$('#banner'),who=$('#who');
function getName(){return (gload('name')||'').replace(/\s+/g,' ').trim()}
function getClass(){return (gload('class')||'').replace(/\s+/g,' ').trim()}
$('#stName').textContent=getName();$('#stClass').textContent=getClass();
who.textContent='Student: '+getName()+(getClass()?' ('+getClass()+')':'');

/* ---------- timer: starts when the student presses "I'm ready" and cannot be paused ---------- */
var bReady=$('#bReady'),bReset=$('#bReset'),mainEl=$('main');
var remaining=TOTAL,endAt=0,running=false,tick=null,started=false,resetArm=0;
var savedEnd=+load('endAt'),saved=load('remaining');
if(savedEnd){started=true;remaining=Math.max(0,savedEnd-Date.now())}
else if(saved!==null&&!isNaN(+saved)){remaining=Math.min(TOTAL,Math.max(0,+saved));started=remaining<TOTAL}
function fmt(ms){var s=Math.ceil(ms/1000),m=Math.floor(s/60);s=s%60;return (m<10?'0':'')+m+':'+(s<10?'0':'')+s}
function paint(){
  clock.textContent=fmt(remaining);
  bar.style.width=Math.max(0,remaining/TOTAL*100)+'%';
  var cls=remaining<=0?'done':remaining<=Math.min(5*60000,TOTAL*.1)?'danger':remaining<=Math.min(10*60000,TOTAL*.2)?'warn':'';
  clock.className=cls;prog.className=(cls==='done'?'danger':cls);
  banner.style.display=remaining<=0?'block':'none';
  document.title=(started?'['+fmt(remaining)+'] ':'')+TITLE;
  mainEl.classList.toggle('waiting',!started);document.body.classList.toggle('waiting',!started);
  $('#ready').style.display=started?'none':'';
}
function loop(){remaining=Math.max(0,endAt-Date.now());paint();store('remaining',String(remaining));if(remaining<=0)stop()}
function stop(){running=false;clearInterval(tick);store('endAt',null);store('remaining',String(remaining))}
function run(){running=true;clearInterval(tick);tick=setInterval(loop,250);loop()}
function start(){
  if(!load('attempt'))store('attempt',String(Date.now()));
  gstore('st_t'+T+'_'+S,'progress');
  started=true;endAt=Date.now()+remaining;store('endAt',String(endAt));run();window.scrollTo(0,0);
}
function reset(){
  if(Date.now()-resetArm>3000){resetArm=Date.now();bReset.textContent='Sure? Click again';setTimeout(function(){bReset.innerHTML='&#8635; Start again'},3000);return}
  resetArm=0;clearInterval(tick);running=false;started=false;remaining=TOTAL;
  ids.concat(['W2T']).forEach(function(id){store('a_'+id,null);setVal(id,'')});$$('textarea').forEach(updWC);wpick();
  players.forEach(function(p){p.reset()});
  ['remaining','endAt','attempt','sent'].forEach(function(k){store(k,null)});
  try{localStorage.removeItem('b1pet_st_t'+T+'_'+S)}catch(e){}
  var r=$('#result');r.style.display='none';r.innerHTML='';
  bReset.innerHTML='&#8635; Start again';paint();window.scrollTo(0,0);
}
bReady.addEventListener('click',start);bReset.addEventListener('click',reset);
if(savedEnd&&remaining>0){endAt=savedEnd;run()}else if(savedEnd){stop()}
paint();

/* ---------- answers ---------- */
var ids=[];
$$('#app main [name]').forEach(function(e){if(ids.indexOf(e.name)<0&&/^(R|L|W)\d+$/.test(e.name))ids.push(e.name)});
function getVal(id){
  var els=$$('[name="'+id+'"]');if(!els.length)return '';
  if(els[0].type==='radio'){var c=els.filter(function(e){return e.checked})[0];return c?c.value:''}
  if(els[0].tagName==='TEXTAREA')return els[0].value.trim();
  return els[0].value.replace(/\s+/g,' ').trim();
}
function setVal(id,v){$$('[name="'+id+'"]').forEach(function(e){if(e.type==='radio')e.checked=(e.value===v);else e.value=v})}
function isWriting(id){return id[0]==='W'}
function isRight(id){return PET_CHECK.match(getVal(id),ANSWERS[id])}
function countWords(t){t=t.trim();return t?t.split(/\s+/).length:0}
function updWC(ta){var w=countWords(ta.value),box=ta.parentNode.querySelector('.wc');box.querySelector('.cnt').textContent=w;box.className='wc'+(w>=+ta.dataset.min?' ok':'')}
function wpick(){var p=$('#wpick');if(!p)return;var v=getVal('W2T');p.innerHTML=v?'You chose <b>'+(v==='article'?'Question 2 &ndash; the article':'Question 3 &ndash; the story')+'</b>. Write it here:':'Choose Question 2 or Question 3 first, then write here.';
  $$('.wopt').forEach(function(l){var i=$('input',l);l.classList.toggle('on',i.checked)})}
ids.concat(['W2T']).forEach(function(id){var v=load('a_'+id);if(v!==null)setVal(id,v)});
$$('textarea').forEach(updWC);wpick();
function onChange(e){var t=e.target;if(!t.name)return;if(t.name==='W2T'){store('a_W2T',getVal('W2T'));wpick();return}
  if(ids.indexOf(t.name)<0)return;store('a_'+t.name,getVal(t.name));if(t.tagName==='TEXTAREA')updWC(t)}
document.addEventListener('input',onChange);document.addEventListener('change',onChange);

/* ---------- listening players: ONE press of play per audio ---------- */
var MAX_PLAYS=CFG.maxPlays||1;
function mmss(t){t=Math.max(0,Math.floor(t||0));return Math.floor(t/60)+':'+('0'+(t%60)).slice(-2)}
var players=$$('.ap').map(function(box){
  var n=box.getAttribute('data-n'),au=$('audio',box),btn=$('.apb',box),pbar=$('.apbar i',box),cur=$('.apc',box),left=$('.apl',box);
  var k='plays_'+n,used=+load(k)||0,playing=false,mid=false;
  function ui(){
    var rem=Math.max(0,MAX_PLAYS-used);
    if(rem<=0&&!mid){box.classList.add('used');btn.disabled=true;left.textContent='You have listened to this audio'}
    else left.innerHTML='Plays left: <b>'+rem+'</b>'+(mid?' (listening now)':'');
    btn.innerHTML=btn.disabled?'&#10003;':(playing?'&#10074;&#10074;':'&#9654;');
  }
  function tickUI(){var d=au.duration||0;pbar.style.width=d?(au.currentTime/d*100)+'%':'0';cur.textContent=mmss(au.currentTime)+' / '+(d?mmss(d):'--:--')}
  btn.addEventListener('click',function(){
    if(playing){au.pause();return}
    if(!mid){if(used>=MAX_PLAYS)return;used++;store(k,String(used));mid=true;au.currentTime=0}
    $$('.ap').forEach(function(o){if(o!==box){var a=$('audio',o);if(a&&!a.paused)a.pause()}});
    var pr=au.play();if(pr&&pr.catch)pr.catch(function(){});
  });
  au.addEventListener('play',function(){playing=true;ui()});
  au.addEventListener('pause',function(){playing=false;ui()});
  au.addEventListener('timeupdate',tickUI);au.addEventListener('loadedmetadata',tickUI);
  au.addEventListener('ended',function(){playing=false;mid=false;tickUI();ui()});
  var lastT=0;
  au.addEventListener('timeupdate',function(){if(!au.seeking)lastT=au.currentTime});
  au.addEventListener('seeking',function(){if(mid&&Math.abs(au.currentTime-lastT)>1.5)au.currentTime=lastT});
  ui();tickUI();
  return {reset:function(){used=0;mid=false;playing=false;au.pause();au.currentTime=0;store(k,null);btn.disabled=false;box.classList.remove('used');ui();tickUI()}};
});

/* ---------- finish ---------- */
function label(id){return id.replace(/^R/,'Reading ').replace(/^L/,'Listening ')}
function table(title,list){
  var h='<h3>'+title+'</h3><table><tr><th>Q</th><th>Your answer</th><th>Key</th></tr>';
  list.forEach(function(id){
    var n=id.replace(/^\D+/,''),v=getVal(id),k=ANSWERS[id];
    h+='<tr class="'+(isRight(id)?'good':'bad')+'"><td>'+n+'</td><td>'+(v?escH(v):'<span class="un">not answered</span>')+'</td><td>'+escH(k.split('|')[0])+'</td></tr>';
  });
  return h+'</table>';
}
function wType(){var v=getVal('W2T');return v==='article'?'article (Question 2)':v==='story'?'story (Question 3)':'(not chosen)'}
function finish(){
  if(running){remaining=Math.max(0,endAt-Date.now());stop();paint()}
  var rIds=ids.filter(function(id){return /^R/.test(id)}),lIds=ids.filter(function(id){return /^L/.test(id)});
  var wIds=ids.filter(isWriting);
  var rS=rIds.filter(isRight).length,lS=lIds.filter(isRight).length,score=rS+lS,max=rIds.length+lIds.length;
  var nm=getName()||'(no name)',cl=getClass();
  var now=new Date(),when=now.toLocaleString('en-GB',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
  var used=fmt(TOTAL-remaining);
  var h='<h2>Your result</h2><div class="rhead"><div><span>Name</span><br><b>'+escH(nm)+(cl?' ('+escH(cl)+')':'')+'</b></div>'
   +(max?'<div><span>Score</span><br><b>'+score+' / '+max+'</b></div>':'')
   +(rIds.length&&lIds.length?'<div><span>Reading</span><br><b>'+rS+' / '+rIds.length+'</b></div><div><span>Listening</span><br><b>'+lS+' / '+lIds.length+'</b></div>':'')
   +'<div><span>Time used</span><br><b>'+used+'</b></div><div><span>Date</span><br><b>'+when+'</b></div></div>'
   +'<div id="sendBox"></div>'
   +'<div class="rbtns"><button id="bCopy">Copy my answers</button><button id="bPrint">Print / Save as PDF</button></div>';
  var cols=[];
  if(rIds.length)cols.push(table('Reading '+rIds[0].slice(1)+'&ndash;'+rIds[rIds.length-1].slice(1),rIds));
  if(lIds.length)cols.push(table('Listening '+lIds[0].slice(1)+'&ndash;'+lIds[lIds.length-1].slice(1),lIds));
  if(cols.length)h+='<div class="rcols">'+cols.map(function(c){return '<div>'+c+'</div>'}).join('')+'</div>';
  if(wIds.length){
    h+='<h3>Writing</h3>';
    wIds.forEach(function(id){var v=getVal(id);h+='<p><b>'+(id==='W1'?'Part 1 &ndash; email':'Part 2 &ndash; '+wType())+'</b> ('+countWords(v)+' words):<br>'+(v?escH(v).replace(/\n/g,'<br>'):'<span class="un">not answered</span>')+'</p>'});
    h+='<h3>Sample answers (for comparison)</h3>';
    var t2=getVal('W2T');
    if(wIds.indexOf('W1')>=0&&SAMPLES.W1)h+='<p><b>Part 1 &ndash; email</b><br>'+escH(SAMPLES.W1).replace(/\n/g,'<br>')+'</p>';
    if(wIds.indexOf('W2')>=0){
      if(SAMPLES.W2a&&t2!=='story')h+='<p><b>Part 2 &ndash; article (Question 2)</b><br>'+escH(SAMPLES.W2a).replace(/\n/g,'<br>')+'</p>';
      if(SAMPLES.W2b&&t2!=='article')h+='<p><b>Part 2 &ndash; story (Question 3)</b><br>'+escH(SAMPLES.W2b).replace(/\n/g,'<br>')+'</p>';
    }
    h+='<p class="hint">Writing is not scored automatically. Compare your work with the sample or show it to your teacher.</p>';
  }
  var r=$('#result');r.innerHTML=h;r.style.display='block';r.scrollIntoView({behavior:'smooth'});
  gstore('st_t'+T+'_'+S,'done:'+(max?score+'/'+max:'written'));
  $('#bPrint').onclick=function(){window.print()};
  $('#bCopy').onclick=function(){
    var t='B1 Preliminary '+TN+' ('+MODE.label+') - '+nm+(cl?' ('+cl+')':'')+' - '+when+'\nScore: '+score+'/'+max+'\n';
    ids.forEach(function(id){t+=(id==='W1'?'Writing Part 1':id==='W2'?'Writing Part 2 - '+wType():label(id))+': '+getVal(id)+'\n'});
    var b=this;function ok(){b.textContent='Copied!'}
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,function(){fallback(t);ok()});else{fallback(t);ok()}
  };
  /* ---- send to Google Sheet ---- */
  var data={
    timestamp:now.toISOString(),name:nm,className:cl,test:TN,section:MODE.label,
    score:score,max:max,percent:max?Math.round(score/max*100):'',
    readingScore:rIds.length?rS+'/'+rIds.length:'',listeningScore:lIds.length?lS+'/'+lIds.length:'',
    timeUsed:used,timeLimit:MODE.min+':00',
    wrong:rIds.concat(lIds).filter(function(id){return !isRight(id)}).map(label).join(', '),
    w1:getVal('W1'),w1words:wIds.indexOf('W1')>=0?countWords(getVal('W1')):'',
    w2type:wIds.indexOf('W2')>=0?wType():'',w2:getVal('W2'),w2words:wIds.indexOf('W2')>=0?countWords(getVal('W2')):'',
    answers:{}
  };
  rIds.concat(lIds).forEach(function(id){var v=getVal(id);data.answers[id]=(v||'-')+(isRight(id)?' ✓':' ✗')});
  var box=$('#sendBox');
  if(!CFG.sheetUrl){box.innerHTML='<div class="shot">&#128248; Please take a screenshot of this result (your name, score and answers) and send it to your teacher.</div>';return}
  var attempt=load('attempt')||'x';
  function send(){
    box.innerHTML='<div class="send wait">&#8987; Sending your result to your teacher&hellip;</div>';
    fetch(CFG.sheetUrl,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(data)})
      .then(function(res){return res.json()}).then(function(j){if(!j||!j.ok)throw new Error('not saved');
        store('sent',attempt);box.innerHTML='<div class="send ok">&#10003; Your result has been sent to your teacher.</div>'})
      .catch(function(){box.innerHTML='<div class="send err">&#9888; Could not send your result (check your internet). <button id="bResend">Try again</button></div>';$('#bResend').onclick=send});
  }
  if(load('sent')===attempt){box.innerHTML='<div class="send ok">&#10003; Your result was already sent to your teacher. <button id="bResend">Send again</button></div>';$('#bResend').onclick=send}
  else send();
}
function fallback(t){var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy')}catch(e){}document.body.removeChild(a)}
$('#bFinish').addEventListener('click',finish);
}
})();
