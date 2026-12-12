// 11 Dec B (Puti: "evaluate it as if you are a new human ... smooth and also exciting even at first"), 12 Dec ("minimize player
// quit risk and keep them engaged at least until the first kit"): a new game played in the browser from the first tap to the
// first kit sold, logging what a person would see and when. A probe, not a pass/fail suite: it writes a report and pictures.
//   node tests/shrimp-newplayer.cjs
//   NP_PLAYER  perfect (default) | careless | slow
//     perfect   the strong bot's policy() once a game day, real taps on cards, spotlights and the packing table, always the
//               fastest speed the game allows.
//     careless  screen only. One tap every 1 to 3 s of play: a card or spotlight gets its first button, then anything that
//               glows, otherwise a random thing that is on top and enabled (buttons, tabs, card headers, -/+, the tank), now
//               and then a scroll. Never a ?, never Settings, never a speed button unless it glows.
//     slow      screen only. Waits 5 to 10 s of play before each tap, longer after text (4 words a second). Keeps time at 1x.
//               Reads a card and takes its first answer, opens each card's ? once, follows a glow, sells when Sell is live,
//               buys the first Gear row it can afford with AED 30 over, taps the packing table when it can,
//               taps Check shrimp after the toast or the note that some look off, or when the red !! is about sickness. A health check it
//               opens is assumed found and cured (the minigame is not played by hand here).
//   NP_GEAR 0: the slow player never buys in Gear (a hand feeder). NP_PACK best: the slow player buys the dearest pack that leaves AED 60 (default: the first row, the one the game rings).
//   NP_END kit (default: the first kit sold) | kits (the kits card), NP_RATE page clock against the wall clock (default 3),
//   NP_OUT folder, NP_MAX_S play seconds (default 900 perfect, 1500 careless, 2700 slow), NP_W width (390), NP_SEED.
// Out: timeline.md (every card, spotlight, note, unlock, new tab and first-time button, play seconds and the gap since the last
// one), beats.md (time to each beat), losses.md (deaths, empty tank, no cash, sickness, crashes), quiet.md (stretches with
// nothing new and no glow; samples where no number moved; samples with nothing to tap), words.md (every text shown, once, with
// where), shots/.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),os=require('os');
const WHO=process.env.NP_PLAYER||'perfect',END=process.env.NP_END||'kit',RATE=+(process.env.NP_RATE||3),ROOT=path.join(__dirname,'../shrimp'),W=+(process.env.NP_W||390);
const MAXS=+(process.env.NP_MAX_S||{perfect:900,careless:1500,slow:2700}[WHO]),OUT=process.env.NP_OUT||path.join(os.tmpdir(),'shrimp-newplayer-'+WHO);
let seed=+(process.env.NP_SEED||7);const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
const TYPES={'.html':'text/html','.js':'text/javascript','.mp3':'audio/mpeg','.wav':'audio/wav','.png':'image/png','.json':'application/json'};
function serve(){return new Promise(r=>{const s=http.createServer((q,a)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));
 if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){a.writeHead(404);a.end();return;}a.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(a);});s.listen(0,()=>r(s));});}
const botSrc=fs.readFileSync(path.join(__dirname,'shrimp-playthrough.cjs'),'utf8');
const PLAYER=botSrc.slice(botSrc.indexOf('function extraTanks('),botSrc.indexOf('for(var day=0;')).replace(/\$\{process\.env\.BOT_HEART==='kind'\}/g,'false').replace(/\$\{process\.env\.REVIEW_KIT_PRICE[^}]*\}/g,'600').replace(/\$\{process\.env\.REVIEW_ACADEMY[^}]*\}/g,'false').replace(/\$\{[^}]*\}/g,'false');
// what is on screen, read in the page
function LOOK(){var o={};function vis(e){if(typeof e==='string')e=document.getElementById(e);if(!e||e.hidden)return false;var r=e.getBoundingClientRect();return r.height>0&&r.width>0;}
 function inView(e){var r=e.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight;}
 function lab(x){return (x.innerText||x.getAttribute('aria-label')||x.id||'').replace(/\s+/g,' ').trim().slice(0,48);}
 function glows(x){/* a running animation; the half-second tap pulse (.btn.pulse) stays on a tapped button as a finished one */return x.getAnimations?x.getAnimations().some(function(a){return a.playState==='running'&&a.animationName!=='pulse';}):false;}
 var T=G.tanks[0];o.day=Math.floor(G.day);o.speed=speed;o.max=maxSpeed(G);o.tab=activeTab;o.err=window.H&&H.err;
 o.spot=vis('spot')?document.getElementById('spot-text').textContent.trim():'';o.after=vis('after')?document.getElementById('after').innerText.replace(/\s+/g,' ').trim():'';
 var mc=document.getElementById('milestone-card');o.card=mc&&!mc.hidden?renderMilestone.last:null;o.cardT=o.card?document.getElementById('milestone-title').textContent:'';o.cardTxt=o.card?mc.innerText.replace(/\s+/g,' ').trim():'';
 if(o.spot){var sr=document.getElementById('spot-tip').getBoundingClientRect();o.spotXY={x:Math.round(sr.left+sr.width/2),y:Math.round(sr.top+sr.height/2)};o.spotOverHelp=vis('helpsheet');}
 o.note=vis('noteflash')?document.getElementById('noteflash').innerText.replace(/\s+/g,' ').trim():'';o.news=vis('newsflash')?document.getElementById('newsflash').innerText.replace(/\s+/g,' ').trim():'';
 var t=document.getElementById('toast');o.toast=t&&t.textContent&&getComputedStyle(t).opacity>0.2?t.textContent.trim():'';o.ts=vis('tsheet');
 o.help=vis('helpsheet')?document.getElementById('helpsheet').innerText.replace(/\s+/g,' ').trim():'';o.hc=!!(window.HC||window.SB||window.QCR);o.lock=!!window.TVLOCK;o.settings=vis('settings');
 var ib=document.getElementById('tb-info');o.alert=ib&&vis(ib)?ib.textContent.trim()+' '+ib.className:'';
 o.ob=Object.keys(G.ob||{}).filter(function(k){return G.ob[k];});
 o.tabs=Array.from(document.querySelectorAll('nav.tabs [data-tab]')).filter(vis).map(function(x){return x.textContent.replace(/\s+/g,' ').trim();});
 var pn=document.querySelector('section.panel:not([hidden])'),hd=document.querySelector('header.top');
 var bs=Array.from((pn?pn.querySelectorAll('button,input[type=range],summary'):[])).concat(Array.from(hd.querySelectorAll('button'))).filter(vis);
 var skip=function(x){return x.closest('#speed')||x.closest('nav.tabs')||x.classList.contains('qhelp')||/^(tb-mute|tb-q|tb-help|tb-me)$/.test(x.id)||x.tagName==='SUMMARY';};
 o.btns=bs.filter(function(x){return !x.disabled;}).map(lab).filter(Boolean);
 o.gray=bs.filter(function(x){return x.disabled&&inView(x);}).map(lab).filter(Boolean);
 o.act=bs.filter(function(x){return !x.disabled&&!skip(x)&&inView(x);}).map(lab).filter(Boolean);
 o.glow=Array.from(document.querySelectorAll('button,.tabs [data-tab],#tankview,.card')).filter(function(x){return vis(x)&&glows(x)&&!x.closest('#toast');}).map(function(x){return lab(x)||x.id;}).slice(0,6);
 var cards=pn?Array.from(pn.querySelectorAll('.card')).filter(function(c){return vis(c)&&inView(c);}):[];
 o.cards=cards.map(function(c){return {id:c.id||c.getAttribute('data-k')||'',shut:c.classList.contains('shut'),txt:c.innerText.replace(/\s+/g,' ').trim().slice(0,600)};});
 o.hdTxt=hd.innerText.replace(/\s+/g,' ').trim();
 var txt=(hd.innerText+' | '+cards.map(function(c){return c.innerText;}).join(' ')).replace(/\s+/g,' ');
 o.sig=txt.replace(/\b(day|week|year|yr|wk)\s*\d+/gi,'').replace(/\b\d{1,2} (jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*( \d{4})?/gi,'');
 o.n=Math.round(allN(G));o.sold=G.stats.sold;o.born=Math.round(G.stats.born||0);o.died=Math.round(G.stats.died||0);o.cash=Math.round(G.money);o.homes=typeof homesShown==='function'?homesShown(G):0;
 o.stat=o.n+' shrimp, sold '+o.sold+', AED '+o.cash+', homes '+o.homes;
 o.ill=G.tanks.reduce(function(m,t){return Math.max(m,t.ill?(t.ill.st||1):0);},0);o.crash=G.lastCrash?1:0;o.wiped=G.stats.wiped||0;o.cycled=!!T.cycled||!!(G.progress.seen&&G.progress.seen.cycle);
 o.kitsSeen=!!(G.progress.seen&&G.progress.seen.kits);o.kOpen=kitsOpen(G);o.packed=G.emp&&G.emp.handPacked||0;o.kstock=G.kits&&G.kits.stock||0;o.ksold=G.kits&&G.kits.sold||0;o.wip=G.emp&&G.emp.kitWip&&G.emp.kitWip.steps?Object.keys(G.emp.kitWip.steps).length:0;
 o.log=(G.log||[]).slice(-12).map(function(l){return typeof l==='string'?l:(l.t||l.text||JSON.stringify(l));});
 // things a finger could tap right now: on top at their middle, enabled
 o.taps=[];var sel='button,summary,nav.tabs [data-tab],.card.coll>.hd,#tankview,#hc-canvas,[data-act]:not(button),.cy-c';
 Array.from(document.querySelectorAll(sel)).forEach(function(x,i){if(!vis(x)||x.disabled)return;var r=x.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;if(cy<2||cy>innerHeight-2||cx<2||cx>innerWidth-2)return;
  var top=document.elementFromPoint(cx,cy);if(!top||!(top===x||x.contains(top)||top.contains(x)&&top.tagName!=='SECTION'&&top.tagName!=='BODY'&&top.tagName!=='MAIN'))return;
  var l=lab(x),canvas=x.id==='tankview'||x.id==='hc-canvas';
  o.taps.push({l:l,id:x.id||'',act:x.getAttribute('data-act')||'',x:Math.round(cx),y:Math.round(cy),w:Math.round(r.width),h:Math.round(r.height),glow:glows(x),canvas:canvas,
   speed:!!x.closest('#speed'),tabk:x.getAttribute('data-tab')||'',q:x.classList.contains('qhelp')||l==='?'||/^(tb-q|tb-help)$/.test(x.id),mute:x.id==='tb-mute',me:x.id==='tb-me',
   shut:x.classList.contains('hd')&&(x.parentElement.classList.contains('shut')||x.parentElement.classList.contains('queued'))||x.tagName==='SUMMARY'&&!!x.parentElement&&x.parentElement.classList.contains('card')&&!x.parentElement.open,primary:x.classList.contains('primary'),inCard:!!x.closest('#milestone-card'),inPanel:!!(pn&&pn.contains(x)),inHd:hd.contains(x),card:(x.closest('.card')||{}).id||'',
   sheet:(x.closest('.sheet,#helpsheet,#after,#tsheet,#hcheck,#settings')||{}).id||''});});
 return o;}
(async()=>{
 fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(path.join(OUT,'shots'),{recursive:true});
 const srv=await serve(),url='http://127.0.0.1:'+srv.address().port+'/index.html';
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:W,height:844},hasTouch:true});const errs=[];
 p.on('pageerror',e=>errs.push(String(e)));p.on('dialog',d=>d.dismiss());p.setDefaultTimeout(2500);
 // one clock for the page: frames, timers and performance.now all run RATE times the wall clock
 await p.addInitScript(r=>{try{localStorage.clear();localStorage.setItem('shrimp-music','0');}catch(e){}
  var raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=function(cb){return raf(function(t){cb(t*r);});};
  var pn=performance.now.bind(performance);performance.now=function(){return pn()*r;};
  var st=window.setTimeout,si=window.setInterval;window.setTimeout=function(f,ms){var a=Array.prototype.slice.call(arguments,2);return st.apply(window,[f,(ms||0)/r].concat(a));};window.setInterval=function(f,ms){var a=Array.prototype.slice.call(arguments,2);return si.apply(window,[f,(ms||0)/r].concat(a));};},RATE);
 await p.goto(url);await p.waitForFunction(()=>window.G&&typeof render==='function');
 if(WHO==='perfect')await p.evaluate(src=>{window.BOTPROF=null;window.BOTKIND=true;window.NOSTORES=false;window.NOMEDIA=false;window.NEWBOT=true;window.MTR=false;window.events=[];window.snapshots={};window.actions=[];window.visits=0;window.note=function(){};window.last={};(0,eval)(src);
  window.H={err:null,stop:false};var _pk=packKits;window.packKits=function(g){if(g===G&&!(G.emp.handPacked>0))return 0;return _pk.apply(this,arguments);};/* the first kit goes through the packing table by hand */
  var _dr=dayRollover;window.dayRollover=function(g){var r=_dr.apply(this,arguments);if(g===G&&!H.stop){try{policy();}catch(e){H.err=String(e);}}return r;};},PLAYER);
 const tl=[],samples=[],beats={},losses=[],words=[],wordSeen=new Set();let play=0,lastNew=0,shotN=0,seen={ob:{},tabs:{},btn:{},card:{},spot:{},note:{},toast:{},help:{},gray:{}},lastWall=Date.now(),lastShot=-99,prevSig=null,prev=null;
 const shot=async tag=>{const f=String(++shotN).padStart(3,'0')+'-'+Math.round(play)+'s-'+tag.replace(/[^a-z0-9]+/gi,'_').slice(0,30)+'.jpg';await p.screenshot({path:path.join(OUT,'shots',f),type:'jpeg',quality:45}).catch(()=>{});lastShot=play;return f;};
 const add=async(kind,what,s,pic)=>{const f=pic===false?'':await shot(kind+'-'+what);tl.push({t:Math.round(play),gap:Math.round(play-lastNew),day:s.day,sp:s.speed,kind,what,f});lastNew=play;};
 const word=(where,t,s)=>{t=(t||'').replace(/\s+/g,' ').trim();if(!t||wordSeen.has(where+'|'+t))return;wordSeen.add(where+'|'+t);words.push({t:Math.round(play),day:s.day,where,text:t});};
 const beat=(k,s)=>{if(beats[k]==null)beats[k]={t:Math.round(play),day:s.day,stat:s.stat};};
 const lose=(k,s,more)=>{losses.push({t:Math.round(play),day:s.day,what:k,more:more||'',stat:s.stat});};
 const tap=async c=>{let x=c.x,y=c.y;if(c.canvas){x=Math.round(c.x+(rnd()-0.5)*c.w*0.8);y=Math.round(c.y+(rnd()-0.5)*c.h*0.8);}await p.mouse.click(x,y).catch(()=>{});};
 const byAct=(s,a)=>s.taps.find(c=>c.act===a);const byId=(s,id)=>s.taps.find(c=>c.id===id);
 const t0=Date.now();let done=false,nextTap=0,taps=0,glowAt={},sickCue=-1,lastCheck=0,lastScroll=-99,gearOpen={},readHelp={},lastSpeedTap=-99,plan=null,stuck=0;
 const STEP=Math.max(250,Math.round(1000/RATE));
 while(play<MAXS&&!done){
  await p.waitForTimeout(STEP);
  const s=await p.evaluate(LOOK);const now=Date.now();
  if(s.err){console.log('player error',s.err);break;}
  play+=(now-lastWall)/1000*RATE;lastWall=now;
  let fresh=false;
  if(s.card&&!seen.card[s.card]){seen.card[s.card]=1;await add('card',s.card+' "'+s.cardT+'"',s);fresh=true;word('card '+s.card,s.cardTxt,s);beat('card '+s.card,s);}
  if(s.card&&s.help&&!seen.card['under help '+s.card]){seen.card['under help '+s.card]=1;lose('card under an open ?',s,s.card);}
  if(s.spotOverHelp&&!seen.spot['over help '+s.spot]){seen.spot['over help '+s.spot]=1;lose('spotlight over an open ?',s,s.spot.slice(0,60));}
  if(s.spot&&!seen.spot[s.spot]){seen.spot[s.spot]=1;await add('spotlight',s.spot,s);fresh=true;word('spotlight',s.spot,s);}
  if(s.note&&!seen.note[s.note]){seen.note[s.note]=1;await add('note',s.note,s);fresh=true;word('note',s.note,s);}
  if(s.news&&!seen.note[s.news]){seen.note[s.news]=1;await add('news',s.news,s);fresh=true;word('news',s.news,s);}
  if(s.toast&&!seen.toast[s.toast]){seen.toast[s.toast]=1;await add('toast',s.toast,s,false);word('toast',s.toast,s);}
  if(s.after)word('what happened',s.after,s);
  if(s.help&&!seen.help[s.help]){seen.help[s.help]=1;word('? on '+s.tab,s.help,s);}
  for(const k of s.ob)if(!seen.ob[k]){seen.ob[k]=1;if(samples.length){await add('unlock',k,s,false);fresh=true;}}
  for(const k of s.tabs)if(!seen.tabs[k]){seen.tabs[k]=1;if(samples.length){await add('tab',k,s);fresh=true;}}
  for(const k of s.btns){const kk=k.replace(/[\d.,]+/g,'#');if(!seen.btn[kk]){seen.btn[kk]=1;word('button on '+s.tab,k,s);if(samples.length){await add('button',k,s,false);}}}
  for(const k of s.gray){const kk=k.replace(/[\d.,]+/g,'#');if(!seen.gray[kk]){seen.gray[kk]=1;word('gray button on '+s.tab,k,s);}}
  for(const c of s.cards)word('card text, '+s.tab+' '+c.id,c.txt.replace(/[\d.,]+/g,'#'),s);
  word('header',s.hdTxt.replace(/[\d.,]+/g,'#'),s);
  for(const l of s.log)word('recent events',l.replace(/[\d.,]+/g,'#'),s);
  // beats
  if(s.ob.includes('doses'))beat('first dose',s);if(s.cycled)beat('cycled',s);if(s.n>0)beat('first shrimp',s);if(s.born>0)beat('first babies',s);if(s.sold>0)beat('first sale',s);
  if(s.tabs.some(t=>/Gear/.test(t)))beat('Gear tab',s);if(s.tabs.some(t=>/Ads/.test(t)))beat('Ads tab',s);if(s.tabs.some(t=>/Kits/.test(t)))beat('Kits tab',s);
  if(s.kOpen)beat('kits open (200 sold)',s);if(s.tab==='emp')beat('looked at Kits tab',s);if(s.wip>0||s.packed>0)beat('first packing step',s);if(s.packed>0)beat('first kit packed',s);if(s.ksold>0)beat('first kit sold',s);
  if(s.homes>1)beat('count: 2nd home',s);
  // losses
  if(prev){if(s.died-prev.died>=3)lose('deaths',s,(s.died-prev.died)+' died since the last look ('+prev.n+' → '+s.n+' shrimp)'+(s.ill?', sick stage '+s.ill:''));
   if(prev.n>0&&s.n===0)lose('tank empty',s,'from '+prev.n);if(prev.cash>=15&&s.cash<15)lose('cash under AED 15',s,'AED '+prev.cash+' → '+s.cash+(s.n===0?', no shrimp':''));
   if(s.ill&&!prev.ill)lose('sick',s,'stage '+s.ill);if(s.ill>prev.ill&&prev.ill)lose('sicker',s,'stage '+s.ill);if(s.crash&&!prev.crash)lose('tank crash',s);if(s.wiped>prev.wiped)lose('wiped',s);}
  prev=s;
  const busy=!!(s.card||s.spot||s.after||s.note||s.news||s.ts||s.help||s.hc);
  const moved=prevSig!==null&&s.sig!==prevSig;prevSig=s.sig;
  samples.push({t:play,day:s.day,sp:s.speed,busy,fresh,glow:s.glow,moved,act:s.act,stat:s.stat,tab:s.tab,died:s.died,n:s.n,cash:s.cash});
  if(play-lastShot>=(WHO==='perfect'?4:10))samples[samples.length-1].f=await shot('t');
  if(END==='kits'&&s.kitsSeen&&!s.card){await shot('after-kits');done=true;}
  if(END==='kit'&&s.ksold>0&&!s.card&&!s.after){await shot('first-kit-sold');done=true;}
  if(done)break;
  // ---- hands ----
  if(WHO==='perfect'){
   if(s.spot){await p.waitForTimeout(700/RATE);await p.mouse.click(W/2,420);}
   else if(s.after){await p.waitForTimeout(600/RATE);await p.click('#after-ok').catch(()=>{});}
   else if(s.card){await p.waitForTimeout(900/RATE);const btn=await p.$('#milestone-card [data-act="story-choice"]:not([disabled])')||await p.$('#milestone-card [data-act="milestone-next"]:not([disabled])');if(btn)await btn.click().catch(()=>btn.evaluate(x=>x.click()));}
   else if(s.ts){const tb=await p.$('#tsheet [data-act="ts-upg"]:not([disabled])')||await p.$('#tsheet [data-act="ts-close"]:not([disabled])')||await p.$('#tsheet [data-act="ts-later"]');if(tb)await tb.click().catch(()=>{});}
   else if(s.kOpen&&!s.packed&&s.kitsSeen){/* the packing table, by hand */
    if(s.tab!=='emp'){const tb=s.taps.find(c=>c.tabk==='emp');if(tb)await tap(tb);}
    else{const hs=byId(s,'btn-handstep');if(hs){await tap(hs);taps++;}else{const el=await p.$('#btn-handstep:not([disabled])');if(el)await el.scrollIntoViewIfNeeded().catch(()=>{});}}}
   if(!s.card&&!s.spot&&!s.after&&s.speed<s.max)await p.evaluate(m=>{var bt=document.querySelector('#speed [data-speed="'+m+'"]');if(bt&&!bt.hidden)bt.click();else setSpeed(m);},s.max);
   continue;}
  if(play<nextTap)continue;
  const wait=(lo,hi,txt)=>{nextTap=play+lo+rnd()*(hi-lo)+(txt?Math.min(40,txt.split(/\s+/).length/4):0);};
  const firstCardBtn=()=>s.taps.find(c=>c.inCard&&(c.act==='story-choice'||c.act==='milestone-next'))||s.taps.find(c=>c.inCard&&!c.q);
  if(WHO==='careless'){
   let c=null;
   if(s.card)c=firstCardBtn()||s.taps.find(c=>c.sheet==='helpsheet'&&/close/i.test(c.l));
   else if(s.spot)c=s.spotOverHelp?s.spotXY:{x:W/2,y:420};
   else if(s.after)c=byId(s,'after-ok')||{x:W/2,y:420};
   else{const ok=s.taps.filter(c=>!c.q&&!c.mute&&!c.me&&(c.sheet!=='settings'||/^close$/i.test(c.l))&&!/start over|new game|reset/i.test(c.l)&&(!c.speed||c.glow));
    const gl=ok.filter(c=>c.glow&&!c.canvas);
    if(gl.length)c=gl[Math.floor(rnd()*gl.length)];
    else if(rnd()<0.15){await p.mouse.wheel(0,(rnd()<0.6?1:-1)*(150+rnd()*350)).catch(()=>{});wait(1,3);continue;}
    else if(ok.length)c=ok[Math.floor(rnd()*ok.length)];}
   if(c){await tap(c);taps++;}
   wait(1,3);continue;}
  // slow
  {let c=null,txt='';
   if(s.card){c=firstCardBtn()||s.taps.find(c=>c.sheet==='helpsheet'&&/close/i.test(c.l));txt=s.cardTxt;if(!seen.card['read '+s.card]){seen.card['read '+s.card]=1;wait(5,10,txt);continue;}}
   else if(s.spot){if(!seen.spot['read '+s.spot]){seen.spot['read '+s.spot]=1;wait(5,10,s.spot);continue;}c=s.spotOverHelp?s.spotXY:{x:W/2,y:420};}
   else if(s.after){if(!seen.note['read '+s.after]){seen.note['read '+s.after]=1;wait(5,10,s.after);continue;}c=byId(s,'after-ok')||{x:W/2,y:420};}
   else if(s.help){if(!seen.help['read '+s.help]){seen.help['read '+s.help]=1;wait(5,10,s.help);continue;}c=s.taps.find(c=>c.sheet==='helpsheet'&&/close|got it|ok/i.test(c.l))||{x:W/2,y:820};}
   else if(s.ts){c=byAct(s,'ts-upg')||byAct(s,'ts-close')||byAct(s,'ts-later');}
   else if(s.hc||s.lock){await p.evaluate(()=>{try{if(window.HC&&!HC.qc&&!HC.cull){var T=G.tanks[HC.i];if(T&&T.ill){var il=illById(T.ill.type||T.ill.id);treatIll(G,HC.i,il&&il.cure||'water',1,il&&il.cure==='salt'?{ok:true,loss:0}:undefined);}HC.result='cured';}closeHealth();if(typeof tvUnlock==='function'&&window.TVLOCK)tvUnlock();render();}catch(e){}});const d=byAct(s,'tv-done')||byAct(s,'hc-close');if(d)await tap(d);wait(5,10);continue;}
   else if(s.speed!==1&&play-lastSpeedTap>4){c=s.taps.find(c=>c.speed&&/^1×/.test(c.l));lastSpeedTap=play;}
   if(/look off|check them|still sick/i.test(s.toast)||/look off/i.test(s.note||'')||/c-sick/.test(s.alert))sickCue=play;/* 12 Dec: the sign is a note that stays since the opening fixes *//* it read the toast, or the red !! is about sickness */
   if(!c&&sickCue>lastCheck&&play-lastCheck>20&&s.n>0){/* at most one check every 20 s, so Water and Feed get their turn */if(s.tab!=='tank')c=s.taps.find(c=>c.tabk==='tank');else{c=s.taps.find(c=>/^Check shrimp/.test(c.l));if(c)lastCheck=play;else{await p.evaluate(()=>window.scrollTo(0,0));wait(1,2);continue;}}}
   const gk=c=>c.l.replace(/[\d.,]+/g,'#');
   if(!c){/* a glow: the one ignored longest; one answered under 8 s ago lets the other rules have a turn */const gl=s.taps.filter(c=>c.glow&&!c.canvas&&!c.q&&!c.speed&&!(process.env.NP_PACK==='best'&&c.act==='buy')&&play-(glowAt[gk(c)]||-99)>8).sort((a,b)=>(glowAt[gk(a)]||-99)-(glowAt[gk(b)]||-99));if(gl.length){c=gl[0];glowAt[gk(c)]=play;}}
   if(!c&&s.glow.length&&!s.taps.some(c=>c.glow&&!c.canvas)&&play-lastScroll>6){/* something glows off screen: scroll to it, like the eye would */lastScroll=play;
    await p.evaluate(()=>{var x=Array.from(document.querySelectorAll('section.panel:not([hidden]) button')).filter(function(b){return b.getBoundingClientRect().height>0&&b.getAnimations().some(function(a){return a.playState==='running'&&a.animationName!=='pulse';});})[0];if(x)x.scrollIntoView({block:'center'});});wait(1,2);continue;}
   if(!c&&s.kOpen&&!s.packed&&s.kitsSeen){if(s.tab!=='emp')c=s.taps.find(c=>c.tabk==='emp');else{c=byId(s,'btn-handstep');if(!c){const el=await p.$('#btn-handstep:not([disabled])');if(el){await el.scrollIntoViewIfNeeded().catch(()=>{});wait(1,2);continue;}}}}
   if(!c){const q=s.taps.find(c=>c.q&&c.inPanel&&c.card&&!readHelp[c.card]);if(q){readHelp[q.card]=1;c=q;}}
   if(!c){const sell=s.taps.find(c=>c.act==='sellall'&&c.inHd);if(sell&&/\d/.test(sell.l)&&!/back in|ready in|to grow|buyers in/i.test(sell.l))c=sell;}
   if(!c&&s.n===0&&s.cycled){if(s.tab!=='market')c=s.taps.find(c=>c.tabk==='market');else{const packs=s.taps.filter(c=>c.act==='buy'&&s.cash>=+((c.l.match(/AED (\d+)/)||[])[1]||1e9)+(process.env.NP_PACK==='best'?60:0));c=process.env.NP_PACK==='best'?packs[packs.length-1]:packs[0];}}
   if(!c&&s.n>0&&process.env.NP_GEAR!=='0'&&s.tabs.some(t=>/Gear/.test(t))){/* the first Gear row it can afford with AED 30 over */
    if(s.tab==='up'){const row=s.taps.find(c=>c.inPanel&&/^AED [\d,]+$/.test(c.l)&&s.cash>=+c.l.replace(/[^\d]/g,'')+30),fold=s.taps.find(c=>c.inPanel&&c.shut&&!gearOpen[c.card]);
     if(row)c=row;else if(fold){gearOpen[fold.card]=1;c=fold;}else{c=s.taps.find(c=>c.tabk==='tank');plan=play;}}
    else if(plan==null||play-plan>45){plan=play;const price=await p.evaluate(()=>{var bs=Array.from(document.querySelectorAll('#p-up button')).map(function(x){return x.textContent.trim();}).filter(function(t){return /^AED [\d,]+$/.test(t);}).map(function(t){return +t.replace(/[^\d]/g,'');});return bs.length?Math.min.apply(null,bs):0;});
     if(s.cash>=price+30)c=s.taps.find(c=>c.tabk==='up');}}
   if(!c&&s.tab!=='tank'&&s.tab!=='emp'&&s.n>0)c=s.taps.find(c=>c.tabk==='tank');
   if(process.env.NP_DEBUG)console.log(Math.round(play),'d'+s.day,s.tab,'tap',c?(c.l||c.id||'xy'):'-','glow',s.glow.join('/'),s.stat);
   if(c){await tap(c);taps++;wait(5,10);}else nextTap=play+2;}
 }
 // stretches
 const quiet=[];let cur=null;
 for(const x of samples){const q=!x.busy&&!x.fresh&&!x.glow.length;if(q){if(!cur)cur={a:x.t,d0:x.day,n:0,still:0,noact:0,stat0:x.stat,xs:[]};cur.b=x.t;cur.d1=x.day;cur.n++;if(!x.moved)cur.still++;if(!x.act.length)cur.noact++;cur.stat1=x.stat;cur.xs.push(x);}else if(cur){quiet.push(cur);cur=null;}}
 if(cur)quiet.push(cur);
 quiet.forEach(q=>{q.len=q.b-q.a;const mid=q.xs.filter(x=>x.f);q.pic=mid.length?mid[Math.floor(mid.length/2)].f:'';q.tab=q.xs[0].tab;q.acts=[...new Set(q.xs.flatMap(x=>x.act))].slice(0,10);delete q.xs;});
 quiet.sort((a,b)=>b.len-a.len);
 const noTap=samples.filter(x=>!x.busy&&!x.act.length);
 const mmss=t=>Math.floor(t/60)+':'+String(Math.round(t%60)).padStart(2,'0');
 const md=['# New player timeline, '+WHO+' player, first tap to '+(END==='kit'?'the first kit sold':'the kits card')+' ('+W+' px, play seconds)','','| play s | gap s | day | speed | what | picture |','|---|---|---|---|---|---|'].concat(tl.map(e=>'| '+e.t+' | '+e.gap+' | '+e.day+' | '+e.sp+'x | '+e.kind+': '+e.what.replace(/\|/g,'/').slice(0,110)+' | '+e.f+' |'));
 fs.writeFileSync(path.join(OUT,'timeline.md'),md.join('\n')+'\n');
 const bm=['# Beats, '+WHO+' player','','| beat | play time | play s | game day | state |','|---|---|---|---|---|'].concat(Object.keys(beats).sort((a,b)=>beats[a].t-beats[b].t).map(k=>'| '+k+' | '+mmss(beats[k].t)+' | '+beats[k].t+' | '+beats[k].day+' | '+beats[k].stat+' |'));
 fs.writeFileSync(path.join(OUT,'beats.md'),bm.join('\n')+'\n');
 const lm=['# Losses, '+WHO+' player','','| play time | day | what | detail | state |','|---|---|---|---|---|'].concat(losses.map(l=>'| '+mmss(l.t)+' | '+l.day+' | '+l.what+' | '+l.more+' | '+l.stat+' |'));
 const last=samples[samples.length-1]||{};lm.push('','End: '+mmss(play)+' of play, '+taps+' taps, '+(last.stat||'')+', died in all '+(last.died||0)+', lowest cash AED '+Math.min.apply(null,samples.map(x=>x.cash))+', lowest shrimp after the first '+Math.min.apply(null,samples.filter(x=>beats['first shrimp']&&x.t>=beats['first shrimp'].t).map(x=>x.n).concat([1e9])));
 fs.writeFileSync(path.join(OUT,'losses.md'),lm.join('\n')+'\n');
 const qm=['# Quiet stretches, '+WHO+' player (no card, spotlight, note, new thing or glowing button), longest first','','| from s | to s | length s | days | tab | samples with no number moving | samples with nothing to tap | state at start → end | what could be tapped | picture |','|---|---|---|---|---|---|---|---|---|---|']
  .concat(quiet.slice(0,12).map(q=>'| '+Math.round(q.a)+' | '+Math.round(q.b)+' | '+Math.round(q.len)+' | '+q.d0+'-'+q.d1+' | '+q.tab+' | '+q.still+' of '+q.n+' | '+q.noact+' of '+q.n+' | '+q.stat0+' → '+q.stat1+' | '+q.acts.join('; ')+' | '+q.pic+' |'));
 qm.push('','Samples with nothing tappable on screen (outside cards): '+noTap.length+' of '+samples.length+(noTap.length?', first at '+Math.round(noTap[0].t)+' s (day '+noTap[0].day+')':''));
 fs.writeFileSync(path.join(OUT,'quiet.md'),qm.join('\n')+'\n');
 fs.writeFileSync(path.join(OUT,'words.md'),'# Every text shown, '+WHO+' player, in the order first seen (numbers in card text as #)\n\n'+words.map(w=>'- ['+mmss(w.t)+', day '+w.day+'] **'+w.where+'**: '+w.text).join('\n')+'\n');
 fs.writeFileSync(path.join(OUT,'samples.json'),JSON.stringify({who:WHO,tl,beats,losses,samples,quiet}));
 console.log(WHO+': '+mmss(play)+' of play to day '+(last.day||0)+', '+taps+' taps, '+(last.stat||'')+(beats['first kit sold']?', first kit sold at '+mmss(beats['first kit sold'].t):beats['first kit packed']?', first kit packed at '+mmss(beats['first kit packed'].t)+', none sold':', no kit')+'; '+losses.length+' losses; '+OUT+(errs.length?'; page errors: '+errs.slice(0,3).join(' | '):''));
 await b.close();srv.close();process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
