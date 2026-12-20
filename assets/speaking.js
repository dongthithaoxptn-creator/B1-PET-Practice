/* B1 Preliminary Speaking practice: the examiner's questions are read aloud, the student records each answer,
   then listens back and checks their own speaking. Recordings stay on the device (nothing is uploaded),
   unless the teacher has set a sheet link and the student presses "Send to my teacher".
   speaking.html?t=6 (all 4 parts) or &p=1 ... &p=4 (one part) */
(function(){
'use strict';
var DATA=window.PET_SPEAKING||{};
var q={};location.search.replace(/^\?/,'').split('&').forEach(function(kv){var p=kv.split('=');if(p[0])q[decodeURIComponent(p[0])]=decodeURIComponent(p[1]||'')});
var T=+q.t,P=/^[1-4]$/.test(q.p||'')?[+q.p]:[1,2,3,4],D=(window.PET_PRACTICE&&PET_PRACTICE().indexOf(T)>=0)?DATA[T]:null;
var app=document.getElementById('app');
function $(s){return app.querySelector(s)}
function escH(t){return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function gl(k){try{return (localStorage.getItem('b1pet_'+k)||'').replace(/\s+/g,' ').trim()}catch(e){return ''}}
function gs(k,v){try{localStorage.setItem('b1pet_'+k,v)}catch(e){}}
if(!D){app.innerHTML='<main><div class="intro"><h1>Speaking practice not found</h1><p><a href="index.html#practice">&larr; Back to all tests</a></p></div></main>';return}
var KEY=P.length>1?'speak':'sp'+P[0],CFG=window.PET_CONFIG||{},SEND=!!CFG.sheetUrl;
if(!gl('name')||!gl('class')){location.replace('index.html?next='+encodeURIComponent('speaking.html?t='+T+(P.length===1?'&p='+P[0]:'')));return}
function lc(t){return t.charAt(0).toLowerCase()+t.slice(1)}
function img(n){return 'img/test'+T+'/'+n+'.jpg'}

/* ---------- the questions, in exam order ---------- */
var steps=[];
if(P.indexOf(1)>=0){
  D.p1.phase1.forEach(function(x,i){steps.push({part:1,sec:'About you',say:(i===0?'Good morning. ':'')+x,text:x,lim:20})});
  D.p1.phase2.forEach(function(x){var ext=/^(please )?tell (me|us)/i.test(x);
    steps.push({part:1,sec:'More about you',say:x,text:x,lim:ext?45:30,tip:ext?'Give a longer answer: say 2 or 3 things, with reasons or examples.':'Answer, then add a reason or an example.'})});
}
if(P.indexOf(2)>=0){
  var a=D.p2.a,b=D.p2.b;
  steps.push({part:2,sec:'Photograph 1',img:img('sp2a'),big:1,pre:'Now, I’d like you to talk on your own about something. I’m going to give you a photograph and I’d like you to talk about it.',
    say:'Now, I’d like you to talk on your own about something. I’m going to give you a photograph and I’d like you to talk about it. Here is your photograph. It shows '+a.topic+'. Please tell us what you can see in the photograph.',
    text:'Here is your photograph. It shows '+a.topic+'. Please tell us what you can see in the photograph.',lim:60,
    tip:'Talk for about 1 minute. Say who and what you can see, where they are, what they are doing, and what they are wearing. If you don’t know a word, explain it in other words.'});
  steps.push({part:2,sec:'Photograph 2',img:img('sp2b'),big:1,say:'Now, here is another photograph. It shows '+b.topic+'. Please tell us what you can see in the photograph.',
    text:'Here is another photograph. It shows '+b.topic+'. Please tell us what you can see in the photograph.',lim:60,
    tip:'Talk for about 1 minute. Use: In the picture I can see… / On the left… / In the background… / It looks like… / Maybe they are…'});
}
if(P.indexOf(3)>=0){
  var p3=D.p3;
  steps.push({part:3,sec:'Talk about the ideas',img:img('sp3'),big:1,pre:p3.situation,
    say:'Now, in this part of the test you’re going to talk about something together for about two minutes. I’m going to describe a situation to you. '+p3.situation+' Here are some ideas to talk about. '+p3.task+' All right? Now, talk together.',
    text:p3.task,lim:150,
    tip:'In the exam you talk with a partner. Here, talk about every picture: say something good or bad about each idea, then decide which is best and why. Use: What do you think about…? / I think… would be good because… / I’m not sure about… / Shall we choose…?'});
}
if(P.indexOf(4)>=0){
  D.p4.forEach(function(x,i){steps.push({part:4,sec:'Discussion',say:(i===0?'Now, let’s talk some more. ':'')+x,text:x,lim:40,tip:'Give your opinion and a reason. Add an example from your life.'})});
}
var N=steps.length,cur=-1,recs=new Array(N);

var CHECK={1:['I answered every question in English.','I gave full answers, not just one word.','I added a reason or an example (because…, for example…).','I spoke clearly and not too fast.'],
           2:['I talked for about 1 minute for each photo.','I said who and what I could see, and where.','I said what the people were doing (They are …ing).','When I didn’t know a word, I explained it in other words.','I gave my ideas (Maybe… / It looks like…).'],
           3:['I talked about all the ideas in the pictures.','I said something good or bad about each idea, with reasons.','I used phrases for opinions (I think… / In my opinion…).','I asked questions like “What do you think?”','I chose the best idea and said why.'],
           4:['I gave my opinion in every answer.','I gave reasons and examples from my life.','I gave longer answers (2–3 sentences).','I spoke clearly and kept going.']};
var PHRASES={2:'<div class="phrases"><b>Useful words:</b> In the picture I can see … &middot; On the left / right … &middot; In the middle … &middot; In the background … &middot; He’s wearing … &middot; They’re …ing &middot; It looks like … &middot; Maybe they’re … &middot; I think it’s …</div>',
  3:'<div class="phrases"><b>Useful words:</b> What do you think about …? &middot; I think … would be good because … &middot; That’s a good idea, but … &middot; I’m not sure about … &middot; I agree / I don’t agree &middot; Which is best? &middot; Let’s choose … because …</div>'};

/* ---------- page ---------- */
var label=P.length>1?'Speaking':'Speaking Part '+P[0];
var TN=(window.PET_NAME||function(t){return 'Test '+t})(T);
document.title='B1 Preliminary – '+TN+' – '+label;
app.innerHTML='<div id="bar"><div class="bar-in"><div class="brand"><a class="home-link" href="index.html#practice">&larr; All tests</a><b>B1 Preliminary &middot; '+TN+' &middot; '+label+'</b><small>Student: '+escH(gl('name'))+' ('+escH(gl('class'))+')</small></div></div><div id="prog"><i></i></div></div>'
 +'<main id="sp"></main>';
var main=$('#sp'),bar=$('#prog i');
if(window.PET_ZOOM)PET_ZOOM(main);

/* ---------- voice ---------- */
var synth=window.speechSynthesis,voice=null;
function pickVoice(){if(!synth)return;var v=synth.getVoices().filter(function(x){return /^en[-_]/i.test(x.lang)});
  voice=v.filter(function(x){return /en[-_]GB/i.test(x.lang)&&/google|daniel|kate|serena|libby|sonia|ryan|female|male/i.test(x.name)})[0]||v.filter(function(x){return /en[-_]GB/i.test(x.lang)})[0]||v[0]||null}
if(synth){pickVoice();synth.onvoiceschanged=pickVoice}
function speak(t,done){if(!synth){done&&done();return}synth.cancel();var u=new SpeechSynthesisUtterance(t);if(voice){u.voice=voice;u.lang=voice.lang}else u.lang='en-GB';u.rate=.9;
  u.onend=u.onerror=function(){done&&done()};synth.speak(u)}
function hush(){if(synth)synth.cancel()}

/* ---------- microphone ---------- */
var stream=null,mime='',canRec=!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder);
['audio/webm;codecs=opus','audio/mp4','audio/webm','audio/ogg'].some(function(m){if(canRec&&MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(m)){mime=m;return true}});
function getMic(cb){if(!canRec)return cb(false);if(stream)return cb(true);
  navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}}).then(function(s){stream=s;cb(true)},function(){cb(false)})}
function ext(){return /mp4/.test(mime)?'m4a':/ogg/.test(mime)?'ogg':'webm'}

/* ---------- intro ---------- */
var hideText=false;
var PART_INFO={1:'<li><b>Part 1</b> (2–3 min): the examiner asks you questions about yourself: your home, school, free time and family.</li>',
  2:'<li><b>Part 2</b> (2 min): you talk on your own about two photographs, for about 1 minute each.</li>',
  3:'<li><b>Part 3</b> (2–3 min): you hear a situation and see some ideas in pictures. Talk about the ideas and choose the best one.</li>',
  4:'<li><b>Part 4</b> (3 min): the examiner asks you more questions about the topic of Part 3. Give your opinion and reasons.</li>'};
function intro(){
  main.innerHTML='<div class="intro"><h1>B1 Preliminary &ndash; '+TN+' <span class="mode">'+label+'</span></h1>'
   +'<p>The examiner’s questions are read aloud. Press <b>Record</b> and answer, then listen to yourself at the end.</p>'
   +'<ul>'+P.map(function(p){return PART_INFO[p]}).join('')+'<li>Find a quiet place. Headphones help you hear the questions.</li>'
   +(SEND?'<li>At the end, listen to yourself, then press <b>Send to my teacher</b>. Your teacher will hear your recordings.</li>':'<li>Your recordings stay on this device and are <b>not</b> sent to anyone. They disappear when you close the page, so you can download them at the end.</li>')+'</ul>'
   +'<label class="spopt"><input type="checkbox" id="hide"> Harder: hide the question text (listen only)</label>'
   +'<div class="micmsg" id="micmsg"></div>'
   +'<div class="finish"><button id="go">&#127908; Allow microphone &amp; start</button></div>'
   +'<p class="center"><a href="#" id="noMic">Practise without recording</a></p></div>';
  $('#go').onclick=function(){var b=this;b.disabled=true;b.textContent='Waiting for the microphone…';hideText=$('#hide').checked;
    getMic(function(ok){if(ok){speak(' ');show(0)}else{b.disabled=false;b.innerHTML='&#127908; Try again';
      $('#micmsg').innerHTML='&#9888; The microphone is not available. '+(location.protocol==='file:'?'Recording only works on the website (https), not on a file opened from your computer. ':'Please allow the microphone when your browser asks (check the &#128274; icon next to the address). ')+'Or practise without recording: answer aloud and use the timer.'}})};
  $('#noMic').onclick=function(e){e.preventDefault();hideText=$('#hide').checked;canRec=false;speak(' ');show(0)};
}

/* ---------- one question ---------- */
var mr=null,chunks=[],tick=null,left=0;
function fmt(s){return Math.floor(s/60)+':'+(s%60<10?'0':'')+s%60}
function show(i){
  stopRec(true);hush();cur=i;bar.style.width=(i/N*100)+'%';
  if(i>=N)return review();
  var s=steps[i],prev=i>0?steps[i-1]:null,newPart=!prev||prev.part!==s.part;
  var h='<section class="part'+(s.part%2===0?' listen':'')+'"><div class="ph"><h2>Speaking &middot; Part '+s.part+'</h2><p>'+escH(s.sec)+' &middot; Question '+(i+1)+' of '+N+'</p></div><div class="spbody">';
  if(newPart&&i>0)h+='<div class="spnote">&#9989; Part '+prev.part+' finished. Now Part '+s.part+'.</div>';
  if(s.img)h+='<div class="spimg'+(s.big?'':' sm')+'"><img class="pic" src="'+s.img+'" alt="Pictures for Speaking Part '+s.part+'"></div>';
  h+='<div class="exam"><div class="who">&#129489;&#8205;&#127979; Examiner</div><div class="say" id="say">'+(s.pre?'<span class="pre">'+escH(s.pre)+'</span> ':'')+'<b>'+escH(s.text)+'</b></div>'
   +'<div class="exbtns"><button id="again">&#128266; Hear again</button>'+(hideText?'<button id="showT">&#128065; Show text</button>':'')+'</div></div>';
  if(s.tip)h+='<p class="sptip">&#128073; '+s.tip+'</p>';
  if(s.big&&PHRASES[s.part])h+=PHRASES[s.part];
  h+='<div class="recbox"><button class="rec" id="rec">'+(canRec?'&#9679; Record my answer':'&#9654; Start the timer')+'</button><div class="rtime" id="rtime">Up to '+fmt(s.lim)+'</div><div id="play"></div></div>'
   +'<div class="spnav">'+(i>0?'<button class="ghost" id="prevQ">&larr; Back</button>':'<span></span>')+'<button id="next">'+(i===N-1?'Finish &rarr;':'Next question &rarr;')+'</button></div></div></section>';
  main.innerHTML=h;window.scrollTo({top:0,behavior:'instant'});
  if(hideText)$('#say').classList.add('hid');
  $('#again').onclick=function(){speak(s.say)};
  if($('#showT'))$('#showT').onclick=function(){$('#say').classList.remove('hid');this.remove()};
  $('#rec').onclick=function(){mr||tick?stopRec():startRec()};
  $('#next').onclick=function(){show(i+1)};
  if($('#prevQ'))$('#prevQ').onclick=function(){show(i-1)};
  if(recs[i])showPlay(i);
  speak(s.say);
}
function startRec(){
  hush();var s=steps[cur],b=$('#rec');left=s.lim;
  if(canRec&&stream){chunks=[];try{mr=new MediaRecorder(stream,mime?{mimeType:mime}:{})}catch(e){mr=new MediaRecorder(stream)}
    var at=cur,rec=mr,ch=chunks;rec.ondataavailable=function(e){if(e.data&&e.data.size)ch.push(e.data)};
    rec.onstop=function(){if(mr===rec)mr=null;if(!ch.length)return;var blob=new Blob(ch,{type:rec.mimeType||mime||'audio/webm'});if(recs[at])URL.revokeObjectURL(recs[at].url);recs[at]={url:URL.createObjectURL(blob),blob:blob};if(cur===at)showPlay(at);else if(cur>=N)review()};
    mr.start();}
  b.classList.add('on');b.innerHTML='&#9632; Stop';$('#play').innerHTML='';
  var rt=$('#rtime');rt.textContent=(canRec?'● Recording … ':'Speak now … ')+fmt(left);
  tick=setInterval(function(){left--;rt.textContent=(canRec?'● Recording … ':'Speak now … ')+fmt(left);if(left<=0)stopRec()},1000);
}
function stopRec(silent){
  if(tick){clearInterval(tick);tick=null}
  if(mr&&mr.state!=='inactive'){mr.stop();if(silent)mr=null}
  if(silent)return;
  var b=$('#rec');if(b){b.classList.remove('on');b.innerHTML=canRec?'&#8635; Record again':'&#9654; Start the timer again'}
  var rt=$('#rtime');if(rt)rt.textContent=canRec?'Saved. Listen to your answer:':'Time used: '+fmt(steps[cur].lim-left);
}
function showPlay(i){var p=$('#play');if(!p)return;p.innerHTML='<audio controls src="'+recs[i].url+'"></audio>';var b=$('#rec');if(b&&!mr)b.innerHTML='&#8635; Record again';var rt=$('#rtime');if(rt&&!mr)rt.textContent='Your answer:'}

/* ---------- review ---------- */
function review(){
  bar.style.width='100%';
  var h='<div class="intro"><h1>&#127881; Well done!</h1><p>Listen to your answers. Then tick what you did well. Is there anything you would say differently next time?</p></div>';
  P.forEach(function(p){
    h+='<section class="part'+(p%2===0?' listen':'')+'"><div class="ph"><h2>Speaking Part '+p+' &ndash; your answers</h2></div><div class="spbody">';
    steps.forEach(function(s,i){if(s.part!==p)return;
      h+='<div class="rv">'+(s.img?'<img class="rvimg pic" src="'+s.img+'" alt="">':'')+'<div class="rq"><span class="n">'+(i+1)+'</span> '+escH(s.text)+'</div>'
       +(recs[i]?'<div class="ra"><audio controls preload="none" src="'+recs[i].url+'"></audio><a download="Test'+T+'-Speaking-Q'+(i+1)+'.'+ext()+'" href="'+recs[i].url+'">&#11015; Download</a></div>':'<div class="ra none">'+(canRec?'not recorded':'answered aloud')+'</div>')+'</div>'});
    h+='<h3 class="ckh">Check your speaking</h3><div class="ck">'+CHECK[p].map(function(c){return '<label><input type="checkbox"> '+escH(c)+'</label>'}).join('')+'</div></div></section>';
  });
  var nRec=recs.filter(Boolean).length;
  if(SEND&&nRec)h+='<div class="sendbox"><p>When you have ticked your self-check, send your recordings to your teacher.</p><button id="bSend">&#128228; Send to my teacher</button><div class="send" id="sendMsg" style="display:none"></div></div>';
  h+='<div class="finish rbtns"><button id="redo">&#8635; Practise again</button> <a class="btnlink" href="index.html#practice">&larr; Back to all tests</a></div>';
  main.innerHTML=h;window.scrollTo({top:0,behavior:'instant'});
  gs('st_t'+T+'_'+KEY,'done:practised');
  $('#redo').onclick=function(){if(SEND&&nRec&&!sent&&!confirm('You have not sent your recordings to your teacher. Start again anyway?'))return;recs.forEach(function(r){if(r)URL.revokeObjectURL(r.url)});recs=new Array(N);sent=false;show(0)};
  if($('#bSend'))$('#bSend').onclick=send;
  if(sent)sendMsg('ok','&#10003; Your recordings have been sent to your teacher.');
}
/* ---------- send recordings to the teacher's Google Drive ---------- */
var sent=false,sending=false;
function sendMsg(cls,html){var m=$('#sendMsg');if(!m)return;m.style.display='';m.className='send '+cls;m.innerHTML=html;var b=$('#bSend');if(b)b.style.display=cls==='ok'?'none':''}
function b64(blob){return new Promise(function(ok,no){var r=new FileReader();r.onload=function(){ok(String(r.result).split(',')[1]||'')};r.onerror=no;r.readAsDataURL(blob)})}
function send(){
  if(sending||sent)return;sending=true;var b=$('#bSend');b.disabled=true;
  sendMsg('wait','&#9203; Sending your recordings&hellip; please wait and keep this page open.');
  var ticks=[];P.forEach(function(p,k){var box=main.querySelectorAll('.ck')[k],done=[];
    if(box)box.querySelectorAll('input').forEach(function(c,j){if(c.checked)done.push(CHECK[p][j])});
    ticks.push('Part '+p+' ('+done.length+'/'+CHECK[p].length+'): '+(done.length?done.join(' | '):'nothing ticked'))});
  var list=[];recs.forEach(function(r,i){if(r&&r.blob)list.push({i:i,blob:r.blob})});
  Promise.all(list.map(function(x){return b64(x.blob)})).then(function(data){
    var payload={type:'speaking',timestamp:new Date().toISOString(),name:gl('name'),className:gl('class'),test:TN,section:label,
      total:N,selfCheck:ticks.join('\n'),
      recordings:list.map(function(x,k){return {q:x.i+1,part:steps[x.i].part,text:steps[x.i].text,mime:x.blob.type||mime,data:data[k]}})};
    return fetch(CFG.sheetUrl,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload)});
  }).then(function(res){return res.json()}).then(function(r){
    sending=false;b.disabled=false;
    if(r&&r.ok){sent=true;sendMsg('ok','&#10003; Your recordings have been sent to your teacher.')}
    else throw new Error(r&&r.error||'not saved');
  }).catch(function(){sending=false;b.disabled=false;b.innerHTML='&#8635; Try again';
    sendMsg('err','&#9888; Sending did not work. Check your internet and press <b>Try again</b>. If it still does not work, download your recordings and send them to your teacher.')});
}
window.addEventListener('beforeunload',function(e){if(recs.some(Boolean)&&(cur<N||(SEND&&!sent))){e.preventDefault();e.returnValue=''}});
intro();
})();
