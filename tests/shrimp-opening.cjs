// 11 Dec: the opening and the away pause, in the browser on a new game at 390.
//  - the cycle strip (five things to tap, each with its reason), no Dose while the card says Wait, the first dose starts time at 4x
//  - one spotlight on 2x after the Babies card for a player still at 1x
//  - a new game sells from 45 days old
//  - nothing moves while the page is hidden or closed (Puti: "when player are not ingame let's pause the game")
// Fails on 29fc30a (no strip, Dose shown during Wait, 30 days pass while away).   node tests/shrimp-opening.cjs
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.dirname(process.env.SHRIMP_GAME_PATH||path.join(__dirname,'../shrimp/index.html')),PAGE=path.basename(process.env.SHRIMP_GAME_PATH||'index.html');
const TYPES={'.html':'text/html','.js':'text/javascript','.png':'image/png','.mp3':'audio/mpeg'};
function serve(){return new Promise(r=>{const s=http.createServer((q,a)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){a.writeHead(404);a.end();return;}a.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(a);});s.listen(0,()=>r(s));});}
let fails=0,n=0;function ok(c,m,d){n++;if(c)console.log('PASS '+m);else{fails++;console.log('FAIL '+m+(d!==undefined?': '+JSON.stringify(d):''));}}
(async()=>{const srv=await serve(),url='http://127.0.0.1:'+srv.address().port+'/'+PAGE;const b=await chromium.launch();const p=await b.newPage({viewport:{width:+(process.env.OPEN_W||390),height:844}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));p.setDefaultTimeout(4000);
 await p.addInitScript(()=>{try{if(!sessionStorage.getItem('o'))localStorage.clear();sessionStorage.setItem('o','1');localStorage.setItem('shrimp-music','0');}catch(e){}});
 await p.goto(url);await p.waitForFunction(()=>window.G&&typeof render==='function');
 const quiet=()=>p.evaluate(()=>{if(typeof SPOT!=='undefined'&&SPOT){SPOT.ready=1;spotClose();}});
 await p.click('#milestone-card [data-act="milestone-next"]');await p.waitForTimeout(300);
 ok(await p.evaluate(()=>G.tanks[0].set.sellAge===45),'a new game sells from 45 days old');
 ok(await p.evaluate(()=>$('sc-cyc').hidden),'no cycle strip before the bottle');
 const until=async sel=>{for(let i=0;i<40;i++){await quiet();const c=await p.$('#milestone-card [data-act="milestone-next"]:not([disabled])');if(c&&await c.isVisible())await c.click().catch(()=>{});if(await p.evaluate(q=>{var e=document.querySelector(q);return !!e&&e.checkVisibility();},sel))return;await p.waitForTimeout(400);}};
 const tapTill=async(sel,done)=>{for(let i=0;i<12;i++){await until(sel);await p.waitForTimeout(650);await quiet();await p.click(sel).catch(()=>{});await p.waitForTimeout(300);if(await p.evaluate(done))return true;}return false;};
 ok(await tapTill('#btn-kit',()=>!!G.ob.kit),'the test kit can be bought');ok(await tapTill('#btn-bottle',()=>!!G.ob.bottle),'the bottle can be bought');await p.waitForTimeout(400);await quiet();await p.waitForTimeout(300);
 let s=await p.evaluate(()=>{var r=$('sc-cyc'),c=r.getBoundingClientRect(),k=$('startcard').getBoundingClientRect();return {vis:r.checkVisibility(),n:r.querySelectorAll('button.cy-c').length,labels:[...r.querySelectorAll('button.cy-c>span')].map(x=>x.textContent).join(),inside:c.left>=k.left&&c.right<=k.right,why:$('sc-why').hidden,bars:$('sc-bars').checkVisibility(),tiles:['scp-nh','scp-no2','scp-no3'].filter(i=>$(i).checkVisibility()).length,dose:$('btn-ammonia').checkVisibility(),over:document.documentElement.scrollWidth>innerWidth};});
 ok(s.vis&&s.n===5&&s.labels==='Ammonia,Bacteria,Nitrite,Bacteria,Nitrate'&&s.inside&&s.why&&!s.over,'with the bottle: five things in a row, inside the card, no reason line until a tap',s);
 ok(!s.bars&&s.tiles===0&&s.dose,'the strip replaces the two bars and the three readings, Dose is there for the first dose',s);
 for(const k of ['nh','a','no2','b','no3']){await p.click('#sc-cyc [data-k="'+k+'"]');await p.waitForTimeout(150);}
 s=await p.evaluate(()=>({why:$('sc-why').checkVisibility(),t:$('sc-why').textContent,pressed:[...document.querySelectorAll('#sc-cyc [aria-pressed="true"]')].map(x=>x.dataset.k).join()}));
 ok(s.why&&/water change/.test(s.t)&&s.pressed==='no3','a tap shows that step’s reason, one at a time',s);
 await p.click('#sc-cyc [data-k="no3"]');await p.waitForTimeout(150);ok(await p.evaluate(()=>$('sc-why').hidden),'a second tap puts the reason away');
 const sp0=await p.evaluate(()=>speed);await p.click('#btn-ammonia');for(let i=0;i<12;i++){await p.waitForTimeout(300);if(await p.evaluate(()=>!$('spot').hidden&&SPOT&&SPOT.ready))break;}
 s=await p.evaluate(()=>({spot:!$('spot').hidden?$('spot-text').textContent:'',prev:SPOT&&SPOT.prev}));await quiet();await p.waitForTimeout(400);
 const sp1=await p.evaluate(()=>speed);
 ok(sp0<4&&sp1===4&&/time runs at 4×/.test(s.spot),'the first dose starts time at 4x and the spotlight says so (was '+sp0+'x)',{sp0,sp1,s});
 s=await p.evaluate(()=>({nh:ppm(G.tanks[0]).nh,dose:$('btn-ammonia').checkVisibility(),txt:$('sc-text').textContent,drop:(()=>{var c=document.querySelector('#sc-cyc [data-k="nh"] canvas').getContext('2d').getImageData(0,0,16,16).data,n=0;for(var i=0;i<c.length;i+=4)if(c[i]===0xc9&&c[i+1]===0xa2&&c[i+2]===0x27)n++;return n;})(),v:$('cyv-nh').textContent}));
 ok(s.nh>=0.25&&!s.dose&&/^Wait/.test(s.txt),'ammonia in the water: the card says Wait and there is no Dose button',s);
 ok(s.drop>0&&/ppm/.test(s.v),'the ammonia drop has ammonia in it and its reading under it',s);
 // play on: Dose comes back when ammonia is near zero, the eaters fill
 let back=null;for(let i=0;i<60&&back===null;i++){await p.waitForTimeout(500);await quiet();if(await p.evaluate(()=>$('btn-ammonia').checkVisibility()&&ppm(G.tanks[0]).nh<0.25))back=await p.evaluate(()=>({day:Math.floor(G.day),a:$('cyv-a').textContent,arrow:$('cya-1').classList.contains('on')}));}
 if(!back)console.log('  state',await p.evaluate(()=>JSON.stringify({day:G.day,speed:speed,q:G.progress.queue,spot:!!SPOT,spotq:SPOTQ.length,hold:CARD_HOLD,nh:ppm(G.tanks[0]).nh,blocked:progressionBlocked(G)})));
 { // 11 Dec (Puti: bacteria, sausage shapes with dots for eyes, moving): they are drawn, they have eyes, they move while time runs and hold still when paused
  const snap=()=>p.evaluate(()=>{var c=document.querySelector('#sc-cyc [data-k="a"] canvas'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,body=0,eyes=0,h=0;for(var i=0;i<d.length;i+=4){if(d[i]===0x6f&&d[i+1]===0xae&&d[i+2]===0x7c)body++;if(d[i]===0x1c&&d[i+1]===0x1c&&d[i+2]===0x18&&d[i+3]===255)eyes++;h=(h*31+d[i]+d[i+3]*7+i)%1000003;}return {w:c.width,body:body,eyes:eyes,h:h,speed:speed};});
  await quiet();await p.evaluate(()=>setSpeed(4));await p.waitForTimeout(400);let a1=await snap();for(let i=0;i<8&&a1.eyes%2;i++){await p.waitForTimeout(120);a1=await snap();}/* an odd count is two overlapping or one mid-blink */await p.waitForTimeout(600);const a2=await snap();
  await p.evaluate(()=>setSpeed(0));await p.waitForTimeout(500);const b1=await snap();await p.waitForTimeout(600);const b2=await snap();await p.evaluate(()=>setSpeed(4));
  ok(a1.w===16&&a1.body>=8&&a1.eyes>=2&&a1.eyes%2===0,'the ammonia bacteria are drawn with two dots for eyes each',a1);
  ok(a1.h!==a2.h&&b1.h===b2.h,'they move while time runs and hold still when paused',{run:[a1.h,a2.h],paused:[b1.h,b2.h]});}
 ok(back&&parseInt(back.a)>0,'Dose is back once ammonia is near zero, the ammonia eaters have grown',back);
 // ---- away: hidden for an hour at 4x, then closed for an hour ----
 s=await p.evaluate(()=>{var d0=G.day;Object.defineProperty(document,'hidden',{get:function(){return true;},configurable:true});document.dispatchEvent(new Event('visibilitychange'));HIDDEN_AT=Date.now()-3600e3;delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));return {d0:d0,d1:G.day,speed:speed};});
 ok(s.d1===s.d0&&s.speed===4,'an hour hidden at 4x: the same day when you come back, still at 4x',s);
 await p.evaluate(()=>{G.savedAt=Date.now()-3600e3;G.savedSpeed=4;G.savedLand=0;G._d=G.day;localStorage.setItem(saveKey,JSON.stringify(G));window.save=function(){};});
 await p.reload();await p.waitForFunction(()=>window.G&&typeof render==='function');await p.waitForTimeout(300);
 s=await p.evaluate(()=>({d:G.day,was:G._d,toast:$('toast').textContent,log:(G.log||[]).some(l=>/While you were away/.test(l.t||l))}));
 ok(Math.abs(s.d-s.was)<1.01&&!/While you were away/.test(s.toast)&&!s.log,'an hour closed at 4x: the game opens on the day it was closed',s);
 // Tank 1's own clock waits too
 s=await p.evaluate(()=>{var g=migrate(newGame());g.me=g.me||{};var keep=tankClock;window.tankClock=function(){return true;};g.tday=10;g.tstep=40;g.tAt=Date.now()-3600e3;try{ownClock(g,Date.now());}catch(e){return {err:String(e)};}finally{window.tankClock=keep;}return {tday:g.tday};});
 ok(s.tday===10,'Tank 1 on its own clock: an hour away adds no tank days',s);
 // ---- 2x after the babies, once, only at 1x ----
 await p.evaluate(()=>{var k=document.getElementById('after-ok');if(k&&k.checkVisibility())k.click();});await p.waitForTimeout(300);/* the Where you were sheet from the reload */
 await p.waitForTimeout(700);s=await p.evaluate(()=>{var k=document.getElementById('after-ok');if(k&&k.checkVisibility())k.click();document.getElementById('after').hidden=true;window.save=function(){};G=migrate(newGame());G.ob.kit=G.ob.bottle=G.ob.sp4c=1;G.progress.queue=[];G.progress.seen.hatch=true;G.stats.born=5;G.tanks[0].had=1;G.tanks[0].pop=[{n:10,age:80,sex:'f',b:1}];G.progress.lastAck=null;setSpeed(1);SPOT=null;SPOTQ.length=0;render();speed2Cue();return {max:maxSpeed(G),q:SPOTQ.length,c:!!G.ob.sp2c,speed:speed,busy:busyUI(),after:afterOpen(),intro:introOK(),queue:G.progress.queue,born:G.stats.born};});
 await p.waitForTimeout(500);const t2=await p.evaluate(()=>!$('spot').hidden?$('spot-text').textContent:'');await quiet();
 ok(s.max===2&&s.c&&/2× is safe/.test(t2),'babies seen, still at 1x: one spotlight on 2x',{s,t2});
 s=await p.evaluate(()=>{SPOTQ.length=0;speed2Cue();var a=SPOTQ.length;delete G.ob.sp2c;setSpeed(2);speed2Cue();return {again:a,at2:SPOTQ.length,c:!!G.ob.sp2c};});
 ok(s.again===0&&s.at2===0&&s.c,'never twice, and never for a player already at 2x',s);
 // ---- 12 Dec: no spotlight on top of an open ? (the slow player's 2x cue came up under the Water care ? and a tap on the ? did nothing) ----
 s=await p.evaluate(()=>{SPOT=null;SPOTQ.length=0;$('spot').hidden=true;G.progress.lastAck=null;setSpeed(1);render();var q=Array.from(document.querySelectorAll('#p-tank .card .qhelp')).filter(function(x){return x.checkVisibility();})[0];if(q)q.click();var open=!$('helpsheet').hidden;spotlight(document.querySelector('#speed [data-speed="1"]'),'a line');return {q:!!q,open:open};});
 await p.waitForTimeout(1500);const spA=await p.evaluate(()=>({spot:!$('spot').hidden,help:!$('helpsheet').hidden}));
 await p.evaluate(()=>{$('hs-x').click();});await p.waitForTimeout(1800);const spB=await p.evaluate(()=>({spot:!$('spot').hidden,help:!$('helpsheet').hidden,text:$('spot-text').textContent}));await quiet();
 ok(s.open&&spA.help&&!spA.spot&&!spB.help&&spB.spot&&spB.text==='a line','a spotlight waits while a ? is open, and comes once it is closed',{s,spA,spB});
 // ---- 12 Dec: a card closes an open ? (the Equipment ? sat on top of the Babies card and covered its button) ----
 s=await p.evaluate(()=>{SPOT=null;SPOTQ.length=0;$('spot').hidden=true;var q=Array.from(document.querySelectorAll('#p-tank .card .qhelp')).filter(function(x){return x.checkVisibility();})[0];if(q)q.click();var open=!$('helpsheet').hidden;G.progress.seen.hatch=false;G.progress.queue=['hatch'];renderMilestone.last=null;render();return {open:open,card:!$('milestone-card').hidden,help:!$('helpsheet').hidden};});
 await p.waitForTimeout(300);const cb=await p.evaluate(()=>{var b=document.querySelector('#milestone-card [data-act="milestone-next"]'),r=b.getBoundingClientRect(),t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);var o={help:!$('helpsheet').hidden,top:!!t&&(t===b||b.contains(t))};b.click();return o;});
 ok(s.open&&s.card&&!cb.help&&cb.top,'a card closes an open ?, its button is on top',{s,cb});await p.waitForTimeout(400);await quiet();
 // ---- 12 Dec: the Babies card names the sell age the game uses (it said 60 after new games went to 45) ----
 s=await p.evaluate(()=>{var g=migrate(newGame()),a=MILESTONES.hatch.bodyFn(g);g.tanks[0].set.sellAge=60;return {a:a,b:MILESTONES.hatch.bodyFn(g),age:migrate(newGame()).tanks[0].set.sellAge};});
 ok(s.age===45&&/sold at 45 days old/.test(s.a)&&!/\{age\}|60 days/.test(s.a)&&/sold at 60 days old/.test(s.b),'the Babies card says the sell age the tank has',s);
 // ---- 12 Dec: Settings no longer says 30 game days pass while away (nothing moves since 11 Dec) ----
 s=await p.evaluate(()=>document.getElementById('settings').textContent);
 ok(!/days pass while away/.test(s)&&/Nothing moves while the game is closed/.test(s),'Settings says nothing moves while the game is closed');
 // ---- 12 Dec: the treats line is in Feeding's ?, where treats are bought, not in Equipment's ----
 s=await p.evaluate(()=>({eq:String(HELP.equipcard),fd:String(HELP.feedcard)}));
 ok(!/Spinach|bee pollen/i.test(s.eq)&&/Spinach fills them up/.test(s.fd),'the Equipment ? no longer explains treats, the Feeding ? does');
 // ---- 12 Dec fixes (claude/shrimp-opening-fixes-12dec.md) ----
 // a new game with a cycled tank, on Trade, nothing bought yet
 const stockable=()=>p.evaluate(()=>{window.save=function(){};SPOT=null;SPOTQ.length=0;$('spot').hidden=true;$('helpsheet').hidden=true;G=migrate(newGame());G.ob.kit=G.ob.bottle=G.ob.sp4c=1;G.progress.queue=[];G.progress.seen.cycled=true;G.tanks[0].cycledAt=1;window.safeToStock=function(){return true;};G.progress.lastAck=null;$('milestone-card').hidden=true;setSpeed(0);render();selectTab('market');render();return {tab:activeTab,rows:document.querySelectorAll('#shopshrimp [data-act="buy"]').length};});
 // 2. the ring is on the Buy shrimp card, no row has it
 s=await stockable();await p.waitForTimeout(300);
 s=await p.evaluate(()=>{render();var c=document.querySelector('.coll[data-k="buy"]');var a={g:(guideTarget()||{}).key,card:!!c&&c.classList.contains('guide-card'),rows:document.querySelectorAll('#shopshrimp .guide-btn').length};G.tanks[0].had=1;G.stats.wiped=1;render();var g2=guideTarget()||{};a.g2=g2.key;a.rows2=document.querySelectorAll('#shopshrimp .guide-btn').length;a.card2=c.classList.contains('guide-card');return a;});
 ok(s.g==='buy'&&s.card&&s.rows===0,'before the first shrimp the ring is on the Buy shrimp card, not on the AED 15 row',s);
 ok(/^rebuy/.test(s.g2)&&s.card2&&s.rows2===0,'after a wipe the same: the card, no row',s);
 // 1. the first purchase stays on Trade, the Tank tab glows once at 10 shrimp
 s=await stockable();await p.waitForTimeout(800);await quiet();await p.click('#shopshrimp [data-act="buy"]');await p.waitForTimeout(300);await quiet();
 let s1=await p.evaluate(()=>({tab:activeTab,n:Math.round(totalN(G.tanks[0])),see:$('tab-tank').classList.contains('see'),flag:!!G.ob.tankSee,speed:speed,toast:$('toast').textContent}));
 ok(s.tab==='market'&&s.rows>=2&&s1.tab==='market'&&s1.n===5&&!s1.see&&!s1.flag,'the first purchase stays on Trade, 5 shrimp is no glow on the Tank tab',{s,s1});
 ok(await p.evaluate(()=>{render();return !!G.ob.up&&!$('tab-up').hidden;}),'Gear opens with the first shrimp');
 ok(/Time is running at 1×/.test(s1.toast)&&s1.speed===1,'the first purchase still starts time at 1x and says so, from Trade',s1);
 await p.waitForTimeout(800);await quiet();await p.click('#shopshrimp [data-act="buy"]');await p.waitForTimeout(300);await quiet();
 s1=await p.evaluate(()=>({tab:activeTab,n:Math.round(totalN(G.tanks[0])),see:$('tab-tank').classList.contains('see'),flag:!!G.ob.tankSee}));
 await p.click('#tab-tank');await p.waitForTimeout(200);await quiet();
 let s2=await p.evaluate(()=>{var a={tab:activeTab,see:$('tab-tank').classList.contains('see')};selectTab('market');render();a.back=$('tab-tank').classList.contains('see');var g=migrate(newGame());g.tanks[0].had=1;a.old=!!migrate(g).ob.tankSee;a.fresh=!!migrate(newGame()).ob.tankSee;return a;});
 ok(s1.tab==='market'&&s1.n===10&&s1.see&&s1.flag&&s2.tab==='tank'&&!s2.see&&!s2.back,'at 10 shrimp the Tank tab glows, opening Tank ends it and it does not come back',{s1,s2});
 ok(s2.old&&!s2.fresh,'a save that already had shrimp never gets the Tank tab glow',s2);
 // 3. the first Feed tap with Gear open shows the Auto feeder, once
 const drain=async()=>{for(let i=0,q=0;i<40&&q<3;i++){await p.waitForTimeout(300);const st=await p.evaluate(()=>({on:!$('spot').hidden,ready:!!(SPOT&&SPOT.ready),w:!!SPOT||SPOTQ.length>0}));if(st.on&&st.ready){await quiet();q=0;}else if(!st.w)q++;else q=0;}};
 const feedTap=()=>p.evaluate(()=>{$('tb-feed').click();});
 const waitSpot=async re=>{for(let i=0;i<40;i++){await p.waitForTimeout(300);const st=await p.evaluate(()=>({on:!$('spot').hidden&&!!(SPOT&&SPOT.ready),t:$('spot-text').textContent,el:SPOT&&SPOT.el&&SPOT.el.id,cue:G.ob.feedCue}));if(st.on){if(re.test(st.t))return st;await quiet();}}return {t:'',cue:await p.evaluate(()=>G.ob.feedCue)};};
 await stockable();s=await p.evaluate(()=>{var T=G.tanks[0];buyPack(G,T,0);G.ob.market=1;G.ob.tankSee=1;G.ob.feeds=3;G.stats.born=1;G.progress.seen.hatch=true;G.ob.sp2c=1;G.progress.lastAck=null;selectTab('tank');setSpeed(1);render();render();SPOT=null;SPOTQ.length=0;return {up:!!G.ob.up,gear:!$('tab-up').hidden,dis:$('tb-feed').disabled,cue:G.ob.feedCue||0};});
 await quiet();await p.evaluate(()=>{SPOT=null;SPOTQ.length=0;$('spot').hidden=true;G.opt.visitedUp=true;});await drain();await feedTap();
 s1=await waitSpot(/auto feeder/);s1.spot=s1.t;await quiet();await drain();
 s2=await p.evaluate(()=>{render();return {dot:$('tab-up').classList.contains('guide')};});
 await p.evaluate(()=>$('tab-up').click());await drain();
 let s3=await p.evaluate(()=>{render();var r=document.querySelector('#upgrades .item.guide-row');return {row:r?r.querySelector('h3').textContent:'',n:document.querySelectorAll('.guide-row').length,btn:!!document.querySelector('#upgrades .guide-btn'),card:!$('equipcard').classList.contains('shut')};});
 await p.evaluate(()=>$('tab-tank').click());await drain();await p.evaluate(()=>{G.tanks[0].handUntil=0;render();});await feedTap();const f10=await p.evaluate(()=>{render();return {note:$('f-foodnote').textContent,title:$('tb-feed').title,left:handLeft(G,G.tanks[0]),msg:$('feed-msg').textContent,glow:$('tb-feed').classList.contains('first-feed')};});await p.waitForTimeout(900);
 let s4=await p.evaluate(()=>{render();var a={cue:G.ob.feedCue,spot:!$('spot').hidden,dot:$('tab-up').classList.contains('guide')};selectTab('up');render();a.row=document.querySelectorAll('.guide-row').length;var g=migrate(newGame());g.tanks[0].feeder=1;a.old=migrate(g).ob.feedCue;selectTab('tank');return a;});
 ok(s.up&&s.gear&&!s.dis&&!s.cue&&/auto feeder feeds them every day/.test(s1.spot)&&s1.el==='tab-up'&&s1.cue===1,'the first Feed tap with Gear open: one spotlight on the Gear tab about the auto feeder',{s,s1});
 ok(s2.dot&&/Auto feeder/.test(s3.row)&&s3.n===1&&!s3.btn&&s3.card,'then the Gear tab has its dot and the Auto feeder row is ringed, the row and not the button',{s2,s3});
 ok(s4.cue===2&&!s4.spot&&!s4.dot&&s4.row===0&&s4.old===2,'once: after Gear has been looked at a Feed tap shows nothing more, and a save with a feeder never gets it',s4);
 ok(f10.left===3&&/Fed for 3 days/.test(f10.note)&&/covers 3 days/.test(f10.title)&&/covers 3 days|food for 3 days/i.test(f10.msg)&&!f10.glow,'12 Dec item 10: before the auto feeder a Feed tap covers 3 days, the note, the button title and the line under it say so, no glow',f10);
 // 4. the sickness sign after the first taught check is a note that stays until tapped
 await p.evaluate(()=>{G.tanks[0].feeder=1;selectTab('tank');});await drain();
 s=await p.evaluate(()=>{var T=G.tanks[0];T.pop=[{n:12,age:80,sex:'f',b:1}];T.ill=null;T.cleanDay=-99;var ev=QUIET.filter(function(q){return q.id==='sick';})[0];var keep=Math.random;
  G.progress.seen.health=true;G.opt.hcDone=0;G.emp.healed=0;G.sign=null;G.flash=null;ev.go(G);var a={before:!!G.sign,ill:!!T.ill};T.ill=null;G.opt.hcDone=1;ev.go(G);a.after=G.sign&&G.sign.t;a.ill2=!!T.ill;
  G.flash=null;$('toast').textContent='';NOTE_LAST=0;render();return a;});
 await p.waitForTimeout(600);
 s1=await p.evaluate(()=>({dbg:[G.progress.queue.join(),!$('milestone-card').hidden,!!TVLOCK,!!HC,!!(SPOT&&SPOT.on),afterOpen(),busyUI(),!$('newsflash').hidden,SIGN_ON,$('noteflash').dataset.k],on:!$('noteflash').hidden&&$('noteflash').classList.contains('on'),head:$('nt-head').textContent,mast:$('nt-mast').textContent,toast:$('toast').textContent,alert:tips(G.tanks[0]).filter(function(t){return t.bad||t.lvl==='bad';}).length}));
 await p.waitForTimeout(9500);s2=await p.evaluate(()=>({on:!$('noteflash').hidden&&$('noteflash').classList.contains('on'),sign:!!G.sign}));
 await p.evaluate(()=>{$('noteflash').click();});await p.waitForTimeout(700);s3=await p.evaluate(()=>{render();return {on:!$('noteflash').hidden,sign:!!G.sign,ill:!!G.tanks[0].ill,tab:activeTab};});
 ok(!s.before&&s.ill&&/look off/.test(s.after||'')&&s.ill2,'before the first taught check the sign is as it was, after it the sim hands the page a note',s);
 ok(s1.on&&/look off\. Tap the tank and check them/.test(s1.head)&&s1.mast==='Tank 1'&&!/look off/.test(s1.toast)&&s1.alert===0,'it shows as one note, no toast, no alert',{s,s1});
 ok(s2.on&&s2.sign&&!s3.on&&!s3.sign&&s3.ill&&s3.tab==='tank','it is still there 9.5 s later and goes with a tap, nothing else happens',{s2,s3});
 // 5. time stops while a ? is open, the speed comes back when it closes; Tank 1's own clock holds too
 await drain();s=await p.evaluate(()=>{G.sign=null;setSpeed(2);render();var d0=G.day,q=Array.from(document.querySelectorAll('#p-tank .card .qhelp')).filter(function(x){return x.checkVisibility();})[0];q.click();return {d0:d0,open:!$('helpsheet').hidden,speed:speed,hold:HS_HOLD,own:ownHold()};});
 await p.waitForTimeout(1500);s1=await p.evaluate(()=>({d:G.day,pill:!!document.querySelector('.pause-pill:not([hidden])')&&document.querySelector('.pause-pill').checkVisibility()}));
 await p.evaluate(()=>{$('hs-x').click();});await p.waitForTimeout(2500);s2=await p.evaluate(()=>({speed:speed,hold:HS_HOLD,d:G.day,own:ownHold(),blk:progressionBlocked(G),hid:document.hidden}));
 ok(s.open&&s.speed===0&&s.hold===2&&s1.d===s.d0&&!s1.pill,'a ? stops time, no day passes while it is open and no pause pill shows',{s,s1});
 ok(s2.speed===2&&s2.hold===null&&s2.d>s.d0&&s.own&&!s2.own,'closing it puts the speed back, and Tank 1’s own clock held with it',{s,s2});
 s=await p.evaluate(()=>{setSpeed(0);render();var q=Array.from(document.querySelectorAll('#p-tank .card .qhelp')).filter(function(x){return x.checkVisibility();})[0];q.click();var a={hold:HS_HOLD};$('hs-x').click();a.speed=speed;setSpeed(1);return a;});
 ok(s.hold===null&&s.speed===0,'a ? opened while paused leaves the game paused',s);
 // 6. before kits the Homes notes: the first on the first or second new home, then one every 2 to 4 new homes, the gap and the order of the 8 lines from G.hseed, 20 s of play apart, each line once
 s=await p.evaluate(()=>{var nn=function(){return (G.notes?G.notes.list:[]).filter(function(x){return x.k==='word';}).map(function(x){return x.t;});};var keepSeed=G.hseed;G.ps=G.ps||{};
  var game=function(seed,gap){G.hseed=seed;G.notes={list:[],seen:0};G.ps.t=100000;G.stats.sold=20;G.stats.loose=0;delete G.opt.hwN;delete G.opt.hwI;delete G.opt.hwAt;delete G.opt.hwNext;homesWord();var at=[],n0=nn().length;for(var h=1;h<=60;h++){G.stats.loose=h*10;G.ps.t+=gap;homesWord();if(nn().length>n0+at.length)at.push(h);}return {at:at,lines:nn().slice(n0)};};
  var a={first:{},gaps:{},orders:{},bad:[],n:HOMES_WORD.length};
  for(var sd=1;sd<=40;sd++){var r=game(sd*7919,21000),gs=r.at.slice(1).map(function(x,i){return x-r.at[i];});a.first[r.at[0]]=1;gs.forEach(function(x){a.gaps[x]=1;});a.orders[r.lines.join('|')]=1;
   var uniq=Object.keys(r.lines.reduce(function(m,x){m[x]=1;return m;},{})).length;if(r.at.length!==a.n||uniq!==a.n||r.lines.some(function(x){return HOMES_WORD.indexOf(x)<0;}))a.bad.push([sd,r.at,uniq]);}
  var r1=game(12345,21000),r2=game(12345,21000);a.same=r1.lines.join('|')===r2.lines.join('|')&&r1.at.join()===r2.at.join();a.num=HOMES_WORD.filter(function(x){return /\b(200|kit|kits)\b/i.test(x);}).length;a.first=Object.keys(a.first).join();a.gaps=Object.keys(a.gaps).join();a.orders=Object.keys(a.orders).length;
  /* 20 s apart: homes come fast, the note that is due waits */var q=game(999,100);a.fast=q.at.length;G.hseed=999;G.notes={list:[],seen:0};G.ps.t=100000;G.stats.loose=0;delete G.opt.hwN;delete G.opt.hwI;delete G.opt.hwAt;delete G.opt.hwNext;homesWord();G.stats.loose=20;homesWord();a.one=nn().length;G.stats.loose=80;G.ps.t+=19000;homesWord();a.s19=nn().length;G.ps.t+=1500;homesWord();a.s20=nn().length;
  /* a save from before the gap (hwN and hwI set, no hwNext) goes on with the next line, not all at once */G.notes={list:[],seen:0};G.opt.hwN=5;G.opt.hwI=3;delete G.opt.hwNext;G.opt.hwAt=0;G.stats.loose=50;G.ps.t+=50000;homesWord();a.old0=nn().length;G.stats.loose=100;homesWord();a.old1=nn().length;a.oldI=G.opt.hwI;
  var keep=kitsOpen;window.kitsOpen=function(){return true;};G.notes={list:[],seen:0};delete G.opt.hwI;G.stats.loose=300;G.ps.t+=50000;homesWord();G.stats.loose=400;G.ps.t+=50000;homesWord();a.kits=nn().length;window.kitsOpen=keep;G.notes={list:[],seen:0};G.stats.loose=0;G.opt.hwN=0;delete G.opt.hwNext;delete G.opt.hwI;G.hseed=keepSeed;return a;});
 ok(s.first==='1,2'&&s.gaps==='2,3,4'&&!s.bad.length,'12 Dec: the first Homes note is on the first or second new home, then one every 2 to 4 new homes, all '+s.n+' lines once (40 seeds)',s);
 ok(s.orders>=30&&s.same,'the order of the lines and the gaps come from G.hseed: different from game to game, the same on a reload',s);
 ok(s.one===1&&s.s19===1&&s.s20===2&&s.fast<s.n,'a note that is due still waits 20 s of play after the last one',s);
 ok(s.old0===0&&s.old1===1&&s.oldI===4&&s.n>=6&&s.n<=8&&s.num===0&&s.kits===0,'a save from before goes on with its next line, no line names kits or a number to reach, and none once kits are open',s);
 // 7. the first packing tap says what the money is, until the first kit is packed; the table keeps one size
 const kitsState=sold=>p.evaluate(sold=>{G=migrate(newGame());G.ob.kit=G.ob.bottle=G.ob.sp4c=G.ob.market=G.ob.up=G.ob.sell=G.ob.tankSee=1;G.ob.feedCue=2;var T=G.tanks[0];T.cycledAt=1;T.had=1;T.feeder=1;T.autoWC=1;T.pop=[{n:10,age:120,sex:'f',b:1},{n:60,age:60,sex:'f'}];G.stats.sold=250;G.stats.born=80;G.emp.kitsOpened=1;G.emp.kitsDay=1;G.money=2000;G.kits.sold=sold||0;Object.keys(MILESTONES).forEach(function(k){if(MILESTONES[k].intro)G.progress.seen[k]=true;});['sale','kits','health','jar','ev_mira'].forEach(function(k){G.progress.seen[k]=true;});G.progress.queue=[];G.opt.hcDone=1;$('milestone-card').hidden=true;SPOT=null;SPOTQ.length=0;$('spot').hidden=true;$('helpsheet').hidden=true;HS_HOLD=null;setSpeed(0);render();selectTab('emp');render();},sold);
 await kitsState(0);await drain();
 s=await p.evaluate(()=>{var t=document.querySelector('.ptable'),w=t.querySelector('.pwhat');return {line:w?w.textContent:'',mat:aed(kitMaterials(G)),price:aed(G.kitPrice),btn:$('btn-handstep').textContent,h:Math.round(t.getBoundingClientRect().height),over:t.scrollWidth>t.clientWidth+1||(w&&w.scrollWidth>w.clientWidth+1)};});
 const hs=[s.h];for(let i=0;i<4;i++){await p.evaluate(()=>{handStep(G);render();});await p.waitForTimeout(120);hs.push(await p.evaluate(()=>Math.round(document.querySelector('.ptable').getBoundingClientRect().height)));}
 s1=await p.evaluate(()=>{var a={mid:!!document.querySelector('.ptable .pwhat')};handStep(G);render();a.packed=G.emp.handPacked||0;a.after=!!document.querySelector('.ptable .pwhat');return a;});
 ok(s.line==='One kit of materials is '+s.mat+'. A kit sells for '+s.price+'.'&&/AED/.test(s.mat)&&s.btn.indexOf(s.mat)>=0&&!s.over,'before the first kit one line under the packing table says what the money on the button is',s);
 ok(hs.every(h=>h===hs[0])&&s1.mid&&s1.packed===1&&!s1.after,'the table keeps one size through the five steps, and the line goes once a kit is packed',{hs,s1});
 // 8. Quality checks waits for the tenth kit sold
 await kitsState(9);
 s=await p.evaluate(()=>{G.kits.sold=9;render();var a={at9:$('qccard').checkVisibility(),due9:!!document.querySelector('.guide-btn[data-act="qc-round"]')||/^qc/.test((guideTarget()||{}).key||''),sick9:sickKitRate(G)};G.kits.sold=10;render();a.at10=$('qccard').checkVisibility();a.btn=!!document.querySelector('#qccard [data-act="qc-round"]');a.due10=qcDue(G);G.kits.sold=4;G.qc.rounds=1;render();a.old=$('qccard').checkVisibility();return a;});
 ok(!s.at9&&!s.due9&&s.at10&&s.btn&&s.due10&&s.old,'no Quality checks card, QC round button or guide step before the tenth kit sold; a save that did a round keeps the card',s);
 // 9. the lines from the report's words list
 await kitsState(0);s=await p.evaluate(()=>{var T=G.tanks[0];var a={kits0:String(typeof HELP['c-staff']==='function'?HELP['c-staff']():HELP['c-staff'])};G.emp.tools={bag:1};a.kits1=HELP['c-staff']();G.emp.tools={};
  a.buy=HELP.buycard;a.cycle=MILESTONES.cycle.body;a.kit=MILESTONES.kit.body;a.tab=SPOT_TAB.up+'|'+SPOT_TAB.promote;a.html=document.documentElement.innerHTML.indexOf('This disappears once both reach')<0;
  selectTab('market');render();var sc=$('sellcard');a.sales=helpText(sc).replace(/<[^>]+>/g,' ');a.det=!!document.querySelector('#sellcard details.sdet #h-sellAge');
  selectTab('tank');render();a.age=$('agetitle')?$('agetitle').textContent:'';return a;});
 ok(s.kits0==='A kit takes 8 spare shrimp, never the breeders.'&&/Packers, tools and machines/.test(s.kits1),'the Kits ? names no packers or machines before the first tool',s);
 ok(!/90-day/.test(s.buy)&&!/wait forever|die off/.test(s.cycle)&&s.kit==='Happy owners tell their friends.'&&s.tab==='Gear, things to buy for the tank.|Ads bring more buyers.'&&s.html,'the Buy shrimp ?, the cycle card, the first kit card, the two tab spotlights and the Water test ? carry the new lines',s);
 ok(/Young shrimp sell for less than adults/.test(s.sales)&&!/Prime is|¼ price|held back/.test(s.sales)&&s.det,'the Sales ? is its first two sentences, the numbers are behind Sales details',s);
 ok(/^Ages in Tank 1, each bar is 10 days$/.test(s.age)||s.age==='','the age chart says each bar is 10 days',s);
 s=await p.evaluate(()=>{var g=migrate(newGame()),T=g.tanks[0];T.had=1;T.pop=[{n:5,age:90,sex:'f',b:1},{n:6,age:0,sex:'f'}];var keep=G;G=g;var a={sh:sellWhyNot(g,1),long:sellWhyNot(g)};T.pop[1].age=-80;a.far=sellWhyNot(g,1);G=keep;return a;});
 ok(s.sh==='Sell · 45 d to grow'&&s.long==='Sell · ready in 45 d'&&/^Sell · in 1\d\d d$/.test(s.far),'the short Sell label says what the days are for',s);
 // 13. two more neighbor cards before kits: the card, its answers, what happened after
 for(const [k,n,lab,after] of [['nb_desk',3,'Sell him 3',/visitor book/],['nb_bowl',2,'Tell her to get a filter first',/plastic plant/]]){
  await kitsState(0);await p.evaluate(k=>{G.emp.kitsOpened=0;G.emp.kitsDay=null;G.stats.sold=110;G.progress.seen[k]=false;G.progress.lastAck=null;G.progress.queue=[k];$('after').hidden=true;selectTab('tank');render();render();},k);for(let i=0;i<20;i++){await p.waitForTimeout(350);if(await p.evaluate(()=>{if(SPOT){SPOT.ready=1;spotClose();SPOT=null;}SPOTQ.length=0;render();return $('milestone-card').checkVisibility()&&document.querySelectorAll('#milestone-card [data-act="story-choice"]').length>0;}))break;}await p.waitForTimeout(600);
  s=await p.evaluate(()=>{var c=$('milestone-card'),bs=[...c.querySelectorAll('[data-act="story-choice"]')];return {vis:c.checkVisibility(),title:c.querySelector('h2').textContent,body:c.textContent,btns:bs.map(b=>b.textContent.trim()),cut:bs.some(b=>b.scrollWidth>b.clientWidth+1),wide:c.getBoundingClientRect().right>innerWidth,dis:bs.some(b=>b.disabled),homes:homesShown(G),money:G.money,why:[!!TVLOCK,!!HC,!!SB,!!QCR,!!TS,busyUI(),afterOpen(),!!(SPOT&&SPOT.on),G.progress.queue.join()].join()};});
  await p.evaluate(lab=>{var b=[...document.querySelectorAll('#milestone-card [data-act="story-choice"]')].find(x=>x.textContent.trim().indexOf(lab)===0);if(b)b.click();},lab);await p.waitForTimeout(500);
  s1=await p.evaluate(k=>({after:!$('after').hidden?$('after-b').textContent:'',pick:G.story.choices&&G.story.choices[k],homes:homesShown(G),money:G.money}),k);await p.evaluate(()=>{if(!$('after').hidden)$('after-ok').click();});await p.waitForTimeout(200);
  ok(s.vis&&s.btns.length===n&&s.btns.some(x=>x.indexOf(lab)===0)&&!s.cut&&!s.wide&&!s.dis&&/AED 3 each/.test(s.body)&&after.test(s1.after)&&s1.pick!=null&&(k==='nb_desk'?s1.homes===s.homes+1&&Math.round(s1.money-s.money)===9:s1.homes===s.homes&&s1.money===s.money),'12 Dec item 13: '+s.title+' comes as a card before kits with '+n+' answers that fit, and the answer shows what happened',{s,s1});}
 ok(!errs.length,'no page errors',errs);
 await b.close();srv.close();console.log(fails?fails+' of '+n+' opening checks FAILED':'all '+n+' opening checks passed');process.exit(fails?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
