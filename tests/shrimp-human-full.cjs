// 27 Dec (prompt: claude/shrimp-prompt-human-playthrough-27dec.md): a whole game played on the screen by one of three people,
// first tap to an ending. A probe, not a pass/fail suite. Screen only: it reads the page to decide and to log, and it acts
// with taps and finger scrolls at coordinates. It never steps the sim and never calls a game function.
//   HP_PLAYER slow | average | impatient
//     slow       reads every card (4 words a second), a tap every 5 to 10 s, keeps 1x until the game shows a faster button
//                (a spotlight or a glow on it), follows a glow, first answer it can pay on a card, buys the top row it can pay.
//     average    reads the first line, a tap every 2 to 4 s, fastest speed the page offers, the cheapest answer it can pay,
//                walks the tabs every 20 s or so and buys one row it can pay, picked at random.
//     impatient  reads nothing, a tap every 0.8 to 1.6 s, fastest speed, the bottom answer (under the thumb), walks the tabs
//                every 6 s and buys the dearest row it can pay until nothing is left.
//   HP_RATE page clock against the wall clock (default 4). Play seconds are page seconds, the player's waits are in them too.
//   HP_OUT folder, HP_MAX_S play seconds, HP_WALL_MIN wall minutes, HP_SEED, HP_DEBUG=1 prints every tap.
//   HP_LOAD a save written by this script (saves/*.json) to start from, HP_PRICE a kit price to set by taps on the Company
//   tab, HP_DAYS stop after this many game days (for the one-year price branches).
//   28 Dec: HP_T0 play seconds to continue the clock from a save, HP_GOAL=1|stop changes the goal on the Hard part tab,
//   HP_WASH=1 lets the slow and average players wash money. The tables are rewritten every 5 minutes of play.
//   What the player can do is listed in tests/README-shrimp.md, "28 Dec, human playthrough 2".
// Out: taps.log (every tap with the state), timeline.md, beats.md, stretches.md, cards.md (every card, the answer and why),
// words.md, quiet.md, saves/, shots/.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),os=require('os');
const WHO=process.env.HP_PLAYER||'average',RATE=+(process.env.HP_RATE||4),ROOT=process.env.HP_ROOT||path.join(__dirname,'../shrimp'),W=390,HGT=844;
const OUT=process.env.HP_OUT||path.join(os.tmpdir(),'shrimp-human-'+WHO),MAXS=+(process.env.HP_MAX_S||30000),WALLMIN=+(process.env.HP_WALL_MIN||100);
const LOAD=process.env.HP_LOAD||'',PRICE=+(process.env.HP_PRICE||0),DAYS=+(process.env.HP_DAYS||0),DBG=!!process.env.HP_DEBUG;
let seed=+(process.env.HP_SEED||7);const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
const P={slow:{gap:[5,10],read:1,tab:60,buy:'first',perVisit:1},average:{gap:[2,4],read:0.25,tab:20,buy:'rand',perVisit:2},impatient:{gap:[0.8,1.6],read:0,tab:6,buy:'max',perVisit:99}}[WHO];
const TYPES={'.html':'text/html','.js':'text/javascript','.mp3':'audio/mpeg','.wav':'audio/wav','.png':'image/png','.json':'application/json'};
function serve(){return new Promise(r=>{const s=http.createServer((q,a)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));
 if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){a.writeHead(404);a.end();return;}a.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(a);});s.listen(0,()=>r(s));});}
const npSrc=fs.readFileSync(path.join(__dirname,'shrimp-newplayer.cjs'),'utf8');
const LOOK=(0,eval)('('+npSrc.slice(npSrc.indexOf('function LOOK(){'),npSrc.indexOf('(async()=>{'))+')');
function EXTRA(){var o={};function vis(e){if(!e||e.hidden)return false;var r=e.getBoundingClientRect();return r.height>0&&r.width>0;}
 function top(x,cx,cy){if(cy<2||cy>innerHeight-2||cx<2||cx>innerWidth-2)return false;var t=document.elementFromPoint(cx,cy);return !!t&&(t===x||x.contains(t)||t.contains(x)&&t.tagName!=='SECTION'&&t.tagName!=='BODY'&&t.tagName!=='MAIN');}
 var E=G.emp||{};o.owners=Math.floor(G.humans||0);o.won=!!E.won;o.ended=!!E.ended;o.hard=!!(E.hard&&E.hard.open);o.goal=E.hard&&E.hard.goal||'';o.farm=farmBuilt(G);o.ps=G.ps?Math.round(G.ps.t/1000):0;
 o.inf=Math.round(E.influence||E.inf||0);o.farms=0;for(var k in (E.farms||{}))o.farms+=E.farms[k]||0;o.tanks=G.tanks.length;
 var kp=document.getElementById('s-kitPrice');o.kp=kp&&vis(kp)?+kp.value:0;
 if(kp&&vis(kp)){var bs=Array.from(kp.parentElement.querySelectorAll('button')).filter(vis);o.kpB=bs.map(function(b){var r=b.getBoundingClientRect();return {l:b.textContent.trim(),x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2),top:top(b,r.left+r.width/2,r.top+r.height/2)};});
  var ln=document.getElementById('c-line');o.lineTxt=ln?ln.innerText.replace(/\s+/g,' ').trim().slice(0,400):'';}
 o.sheets=Array.from(document.querySelectorAll('.sheet,[role=dialog]')).filter(vis).map(function(x){return x.id;});
 o.bg=!!(typeof BG!=='undefined'&&BG&&BG.on);o.land=!!(typeof LAND!=='undefined'&&LAND&&LAND.on);o.ear=!!(typeof EAR!=='undefined'&&EAR&&EAR.on);
 ['noteflash','newsflash'].forEach(function(id){var e=document.getElementById(id);if(vis(e)){var r=e.getBoundingClientRect();o[id]={x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)};}});
 var pn=document.querySelector('section.panel:not([hidden])');o.buys=[];o.hire=[];
 if(pn)Array.from(pn.querySelectorAll('button')).forEach(function(x){if(!vis(x))return;var l=(x.innerText||'').replace(/\s+/g,' ').trim(),a=x.getAttribute('data-act')||'',r=x.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  var row=x.closest('.item,.row,li,.it')||x.parentElement,rt=(row.innerText||'').replace(/\s+/g,' ').trim().slice(0,70);
  var it={l:l.slice(0,44),act:a,id:x.id||'',off:!!x.disabled,x:Math.round(cx),y:Math.round(cy),top:top(x,cx,cy),row:rt,card:(x.closest('.card')||{}).id||''};
  var priced=/(AED|✦|USD)\s*[\d.,]+/.test(l)&&!/^(ln-go|fin-go|qc-strict|pump-exit)$/.test(a);if(a==='hard-sel'){it.row='group '+l;if(x.classList.contains('on')||x.classList.contains('off'))return;}if(priced||/^(hard-buy|hard-next|hard-sel|prop-fund|proj|wb|tree-step|gr-pick|region|camp|ad|inv-go|gt-ans|gt-mail-all|me-pick|rl-hire)$/.test(a)&&l&&!/^(frozen|running|do nothing)$/i.test(l)&&x.getAttribute('aria-pressed')!=='true'||a==='hard-keep'||a==='gt-check'&&x.classList.contains('need')){it.free=!priced;o.buys.push(it);}else if(a==='hire'&&/\+/.test(l))o.hire.push(it);});
 try{if(typeof HC!=='undefined'&&HC&&typeof HCV!=='undefined'&&HCV&&HCV.ag){var r=HCV.cv.getBoundingClientRect();o.hc={step:HC.step,qc:!!HC.qc,cull:!!HC.cull,sick:HCV.ag.filter(function(a){return a.cell&&a.cell.sick;}).map(function(a){return {x:Math.round(r.left+a.x),y:Math.round(r.top+a.y),p:!!a.cell.picked};}),n:HCV.ag.length};}
  else if(typeof HC!=='undefined'&&HC)o.hc={step:HC.step,qc:!!HC.qc,cull:!!HC.cull,sick:[],n:0};}catch(e){}
 try{if(o.hc&&typeof HC!=='undefined'&&HC){o.hc.result=HC.result||'';o.hc.found=HC.found;var hb=document.getElementById('hcheck');o.hc.txt=hb?hb.innerText.replace(/\s+/g,' ').slice(0,300):'';}}catch(e){}
 o.cg=null;try{var ids=['cg-pellet','cg-ghb','cg-done','cg-drain','cg-fill','cg-cv','salt-go','salt-cv'],g={};ids.forEach(function(id){var e=document.getElementById(id);if(e&&vis(e)){var r=e.getBoundingClientRect();g[id]={x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2),w:Math.round(r.width),h:Math.round(r.height),l:Math.round(r.left),t:Math.round(r.top)};}});
  if(Object.keys(g).length){o.cg=g;o.cg.kind=g['cg-drain']?'wc':g['cg-pellet']?'molt':g['salt-go']?'salt':'';['cg-l','cg-n','cg-gh','cg-p','cg-h'].forEach(function(id){var e=document.getElementById(id);if(e)o.cg[id]=e.textContent;});}
  if(o.hc&&HC.type&&typeof illById==='function'){var il=illById(HC.type);o.hc.cure=il&&il.cure||'';}}catch(e){}
 o.modalBtns=[];o.sheets.concat(['after']).forEach(function(id){var sh=document.getElementById(id);if(!sh||!vis(sh))return;Array.from(sh.querySelectorAll('button')).forEach(function(b){if(!vis(b)||b.disabled)return;var r=b.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;if(!top(b,cx,cy))return;o.modalBtns.push({sheet:id,l:(b.innerText||'').replace(/\s+/g,' ').trim().slice(0,40),act:b.getAttribute('data-act')||'',primary:b.classList.contains('primary'),x:Math.round(cx),y:Math.round(cy)});});});
 o.me=!!document.querySelector('#tb-me')&&vis(document.getElementById('tb-me'));o.inc=(document.querySelector('header.top').innerText.match(/[+−-][\d.,]+[kMBT]?\/d/)||[''])[0];
 try{var Ts=G.tanks[G.sel||0]||G.tanks[0];o.glass=Ts?glassMean(Ts):0;var tc=document.getElementById('tv-clean'),tv=document.getElementById('tankview');if(tc&&vis(tc)&&!tc.disabled&&tc.style.visibility!=='hidden'){var r1=tc.getBoundingClientRect();o.tvClean={x:Math.round(r1.left+r1.width/2),y:Math.round(r1.top+r1.height/2),top:top(tc,r1.left+r1.width/2,r1.top+r1.height/2),l:'Clean glass'};}if(tv&&vis(tv)){var r2=tv.getBoundingClientRect();o.tv={l:r2.left,t:r2.top,w:r2.width,h:r2.height};}
 var mb=document.getElementById('tb-me');o.meRing=!!(mb&&vis(mb)&&(mb.classList.contains('ring')||mb.classList.contains('fresh')));if(mb&&vis(mb)){var r3=mb.getBoundingClientRect();o.meXY={x:Math.round(r3.left+r3.width/2),y:Math.round(r3.top+r3.height/2),l:'You'};}
 o.folds=[];if(pn)Array.from(pn.querySelectorAll('details:not([open])>summary')).forEach(function(sm){if(!vis(sm))return;var l=(sm.innerText||'').replace(/\s+/g,' ').trim().slice(0,40);if(/^(earlier|done|older|finished|discoveries|papers|close stores)/i.test(l))return;var r=sm.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;o.folds.push({l:l,x:Math.round(cx),y:Math.round(cy),top:top(sm,cx,cy)});});
 var gb=document.getElementById('guidebar');o.guide=gb&&vis(gb)?gb.innerText.replace(/\s+/g,' ').trim():'';o.wells=G.tanks.map(function(t){return (t.ill?'ill':'')+(t.wellPs&&G.ps&&t.wellPs>G.ps.t?'well':'');}).join(',');}catch(e){}
 try{var rm=document.getElementById('rmap');if(rm&&vis(rm)){var r4=rm.getBoundingClientRect();if(r4.top>60&&r4.bottom<innerHeight-70)o.rmap={l:r4.left,t:r4.top,w:r4.width,h:r4.height};}}catch(e){}
 try{var ia=document.getElementById('info-alerts'),ap=document.getElementById('apop');o.alertTxt=ia?Array.from(ia.querySelectorAll('.alert.bad')).map(function(e){return e.textContent;}).join(' / ').replace(/\s+/g,' ').slice(0,300):'';o.apop=!!(ap&&!ap.hidden&&vis(ap));o.apopBtns=[];if(o.apop){Array.from(ap.querySelectorAll('button')).forEach(function(b){if(!vis(b)||b.disabled)return;var r=b.getBoundingClientRect();o.apopBtns.push({l:(b.innerText||'').replace(/\s+/g,' ').trim().slice(0,40),id:b.id||'',inAl:!!b.closest('#info-alerts'),x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)});});o.apopTxt=ia.innerText.replace(/\s+/g,' ').slice(0,400);}}catch(e){}
 try{var gb2=document.getElementById('guidebar');if(gb2&&vis(gb2)){var r5=gb2.getBoundingClientRect();o.guideXY={x:Math.round(r5.left+r5.width/2),y:Math.round(r5.top+r5.height/2),top:top(gb2,r5.left+r5.width/2,r5.top+r5.height/2),go:((document.getElementById('gb-go')||{}).textContent||'').trim()};}
  o.sel=G.sel||0;o.rv=typeof RV==='function'&&!!RV();o.chips=[];Array.from(document.querySelectorAll('section.panel:not([hidden]) .tchip[data-sel],section.panel:not([hidden]) tr[data-sel]')).forEach(function(e){if(!vis(e))return;var r=e.getBoundingClientRect(),cx=r.left+Math.min(r.width/2,60),cy=r.top+r.height/2;o.chips.push({i:+e.getAttribute('data-sel'),l:(e.innerText||'').replace(/\s+/g,' ').trim().slice(0,40),x:Math.round(cx),y:Math.round(cy),top:top(e,cx,cy),row:e.tagName==='TR'});});
  o.tn=G.tanks.map(function(t){return Math.round(totalN(t));});o.mk=((document.getElementById('p-emp')||{}).innerText||'').replace(/\s+/g,' ').match(/([\d.,]+[kMBT]?) of ([\d.,]+[kMBT]?) packed today/);if(o.mk)o.mk=[o.mk[1],o.mk[2]];}catch(e){}
 o.sx=Math.round(scrollY);return o;}
const num=l=>{const m=(l||'').match(/(AED|✦|USD)\s*([\d.,]+)\s*([kMBT]?)/);if(!m)return 0;return +m[2].replace(/,/g,'')*({k:1e3,M:1e6,B:1e9,T:1e12}[m[3]]||1);};
const big=t=>{const m=String(t||'').match(/([\d.,]+)([kMBT]?)/);return m?+m[1].replace(/,/g,'')*({k:1e3,M:1e6,B:1e9,T:1e12}[m[2]]||1):0;};
const incNum=t=>{const m=(t||'').match(/([+−-])([\d.,]+)([kMBT]?)\/d/);return m?(m[1]==='+'?1:-1)*+m[2].replace(/,/g,'')*({k:1e3,M:1e6,B:1e9,T:1e12}[m[3]]||1):0;};
const mmss=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const short=n=>n>=1e9?(n/1e9).toFixed(2)+'B':n>=1e6?(n/1e6).toFixed(2)+'M':n>=1e3?(n/1e3).toFixed(1)+'k':String(n);
(async()=>{
 if(!process.env.HP_KEEP)fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(path.join(OUT,'shots'),{recursive:true});fs.mkdirSync(path.join(OUT,'saves'),{recursive:true});
 const srv=await serve(),url='http://127.0.0.1:'+srv.address().port+'/index.html'+(process.env.HP_DEV?'?dev='+process.env.HP_DEV:'');
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:W,height:HGT},hasTouch:true});const errs=[];
 p.on('pageerror',e=>errs.push(String(e)));p.on('dialog',d=>d.dismiss());p.setDefaultTimeout(4000);
 const save0=LOAD?JSON.parse(fs.readFileSync(LOAD,'utf8')):null;
 await p.addInitScript(a=>{var r=a.r;try{if(!sessionStorage.getItem('hp')){localStorage.clear();if(a.s)for(var k in a.s)localStorage.setItem(k,a.s[k]);localStorage.setItem('shrimp-music','0');sessionStorage.setItem('hp','1');}}catch(e){}
  var raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=function(cb){return raf(function(t){cb(t*r);});};
  var pn=performance.now.bind(performance);performance.now=function(){return pn()*r;};
  var st=window.setTimeout,si=window.setInterval;window.setTimeout=function(f,ms){var x=Array.prototype.slice.call(arguments,2);return st.apply(window,[f,(ms||0)/r].concat(x));};window.setInterval=function(f,ms){var x=Array.prototype.slice.call(arguments,2);return si.apply(window,[f,(ms||0)/r].concat(x));};},{r:RATE,s:save0});
 await p.goto(url);await p.waitForFunction(()=>window.G&&typeof render==='function');
 /* the water change game keeps its shrimp in a closure; keep a reference so the player can see which ones are milky, as it does for the health check */
 await p.evaluate(()=>{const o=window.cgTank;if(typeof o==='function')window.cgTank=function(cv){const T=o(cv);window.__CGV=T;return T;};});
 const tl=[],beats={},cards=[],words=[],wordSeen=new Set(),samples=[],tapLog=fs.createWriteStream(path.join(OUT,'taps.log'));
 let play=+(process.env.HP_T0||0),lastMoveWall=0,cardWall=0,lastNew=+(process.env.HP_T0||0),shotN=0,lastWall=Date.now(),lastShot=-99,prev=null,prevSig=null,taps=0;
 const seen={ob:{},tabs:{},btn:{},card:{},spot:{},note:{},toast:{},help:{},shut:{},read:{}};
 const shot=async tag=>{if(shotN>900)return '';const f=String(++shotN).padStart(3,'0')+'-'+mmss(play).replace(':','m')+'-'+tag.replace(/[^a-z0-9]+/gi,'_').slice(0,34)+'.jpg';await p.screenshot({path:path.join(OUT,'shots',f),type:'jpeg',quality:45}).catch(()=>{});lastShot=play;return f;};
 const add=async(kind,what,s,pic)=>{const f=pic===false?'':await shot(kind+'-'+what);tl.push({t:Math.round(play),gap:Math.round(play-lastNew),day:s.day,sp:s.speed,kind,what,f});lastNew=play;};
 const word=(where,t,s)=>{t=(t||'').replace(/\s+/g,' ').trim();if(!t||wordSeen.has(where+'|'+t))return;wordSeen.add(where+'|'+t);words.push({t:Math.round(play),day:s.day,where,text:t});};
 const beat=async(k,s,x)=>{if(beats[k]==null){beats[k]={t:Math.round(play),day:s.day,stat:s.stat+', owners '+short(x.owners)+', game clock '+mmss(x.ps),taps,dec:decisions};await shot('beat-'+k);try{const dump=await p.evaluate(()=>{var o={};for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);o[k]=localStorage.getItem(k);}return o;});fs.writeFileSync(path.join(OUT,'saves',k.replace(/[^a-z0-9]+/gi,'_')+'.json'),JSON.stringify(dump));}catch(e){}}};
 let sideAt={},lastWrite=0,sickTank=-1,chipTry={},lastGuide='',lastGuideAt=-99,emptyTry={},lastMap=-99,lastSeenSpeed=-1,dropAt=-99,drops=0,selfBack=0,sickWhy='',packStreak=0,lastLetter=-99,lastCardId=null,lastGlass=-99,cures=[],lastPackLog=-99,hcOpenAt=0,hcN=0,lastHcStep='',helpAt=0,spotTry={},lastHsScroll=-99,boughtAt={},lastSell=-99,arrived=0,lastAns=null,deadTaps=0,decisions=0,nextTap=0,nextTab=0,tabIdx=0,visitBuys=0,lastTab='',sickCue=-1,lastCheck=0,lastScroll=-99,glowAt={},lastSpeedTap=-99,wantSpeed=WHO==='slow'?1:99,hcTaps=0,stuckAt=0,stuckSig='',lastQ=-999,lastYearSave=-1,want=null,startDay=null,priceDone=!PRICE,meGlow=0,cardScroll=0,tapKinds={};
 const tap=async(c,kind,s,why)=>{let x=c.x,y=c.y;if(c.canvas&&c.w){x=Math.round(c.x+(rnd()-0.5)*c.w*0.8);y=Math.round(c.y+(rnd()-0.5)*c.h*0.8);}
  if(kind==='answer'||kind==='buy'||kind==='dismiss'&&s.card){const d=700-(Date.now()-Math.max(lastMoveWall,cardWall));if(d>0)await p.waitForTimeout(d);}
  await p.mouse.click(x,y).catch(()=>{});if(kind==='tab'||kind==='look')lastMoveWall=Date.now();taps++;tapKinds[kind]=(tapKinds[kind]||0)+1;if(kind==='answer'||kind==='buy'||kind==='price'||kind==='hire')decisions++;
  const line=mmss(play)+' d'+s.day+' '+s.speed+'x '+s.tab+' ['+kind+'] '+(c.l||c.id||'xy '+x+','+y)+(why?' ('+why+')':'')+' | '+s.stat;tapLog.write(line+'\n');if(DBG)console.log(line);};
 const wait=(lo,hi,txt,share)=>{const wds=txt?txt.split(/\s+/).length:0;nextTap=play+lo+rnd()*(hi-lo)+Math.min(45,wds*(share==null?P.read:share)/4);};
 const writeUp=async()=>{
 const last=samples[samples.length-1]||{};
 fs.writeFileSync(path.join(OUT,'timeline.md'),['# Timeline, '+WHO+' ('+W+' px, play time = page clock, '+RATE+'x the wall clock)','','| play | gap s | day | speed | what | picture |','|---|---|---|---|---|---|'].concat(tl.map(e=>'| '+mmss(e.t)+' | '+e.gap+' | '+e.day+' | '+e.sp+'x | '+e.kind+': '+e.what.replace(/\|/g,'/').slice(0,150)+' | '+e.f+' |')).join('\n')+'\n');
 const bk=Object.keys(beats).sort((a,b)=>beats[a].t-beats[b].t);
 fs.writeFileSync(path.join(OUT,'beats.md'),['# Beats, '+WHO,'','| beat | play time | game day | taps so far | decisions so far | state |','|---|---|---|---|---|---|'].concat(bk.map(k=>'| '+k+' | '+mmss(beats[k].t)+' | '+beats[k].day+' | '+beats[k].taps+' | '+beats[k].dec+' | '+beats[k].stat+' |')).join('\n')+'\n');
 // stretches between beats: taps a minute, decisions, new things, the longest gap with nothing new
 const st=['# Stretches, '+WHO,'','| from → to | play time | days | min | taps/min | decisions | new things | longest gap with nothing new (s) | cash at start → end |','|---|---|---|---|---|---|---|---|---|'];
 const pts=[{k:'start',t:0,day:0,taps:0,dec:0}].concat(bk.map(k=>Object.assign({k},beats[k]))).concat([{k:'end of run',t:Math.round(play),day:last.day,taps,dec:decisions}]);
 for(let i=1;i<pts.length;i++){const a=pts[i-1],z=pts[i];if(z.t-a.t<5)continue;const ev=tl.filter(e=>e.t>a.t&&e.t<=z.t&&e.kind!=='toast'&&e.kind!=='year'&&e.kind!=='button');let g=0,pt=a.t;ev.forEach(e=>{g=Math.max(g,e.t-pt);pt=e.t;});g=Math.max(g,z.t-pt);
  const ss=samples.filter(q=>q.t>=a.t&&q.t<=z.t);const min=(z.t-a.t)/60;st.push('| '+a.k+' → '+z.k+' | '+mmss(a.t)+' to '+mmss(z.t)+' | '+a.day+' to '+z.day+' | '+min.toFixed(1)+' | '+((z.taps-a.taps)/min).toFixed(1)+' | '+(z.dec-a.dec)+' | '+ev.length+' | '+g+' | '+(ss.length?'AED '+short(ss[0].cash)+' → '+short(ss[ss.length-1].cash):'')+' |');}
 st.push('','Taps by kind: '+Object.keys(tapKinds).map(k=>k+' '+tapKinds[k]).join(', ')+'. Speed dropped by the game '+drops+' times, came back without a tap '+selfBack+' times. The You button glowed in '+meGlow+' looks. Card taps that did nothing: '+deadTaps+'.');
 fs.writeFileSync(path.join(OUT,'stretches.md'),st.join('\n')+'\n');
 fs.writeFileSync(path.join(OUT,'cards.md'),['# Cards, '+WHO,'','| play | day | card | words | answers shown | picked | why |','|---|---|---|---|---|---|---|'].concat(cards.map(c=>'| '+mmss(c.t)+' | '+c.day+' | '+c.id+' "'+c.title+'" | '+c.words+' | '+c.opts.join(' / ').replace(/\|/g,'/')+' | '+c.pick+' | '+c.why+' |')).join('\n')+'\n');
 fs.writeFileSync(path.join(OUT,'words.md'),'# Every text shown, '+WHO+', in the order first seen (numbers in card text as #)\n\n'+words.map(w=>'- ['+mmss(w.t)+', day '+w.day+'] **'+w.where+'**: '+w.text).join('\n')+'\n');
 // quiet: gaps between new things, longest first
 const ev=tl.filter(e=>e.kind!=='toast'&&e.kind!=='year'&&e.kind!=='button');const gaps=[];for(let i=1;i<ev.length;i++)gaps.push({a:ev[i-1].t,b:ev[i].t,len:ev[i].t-ev[i-1].t,d0:ev[i-1].day,d1:ev[i].day,after:ev[i-1].kind+': '+ev[i-1].what.slice(0,50),before:ev[i].kind+': '+ev[i].what.slice(0,50)});
 gaps.sort((a,b)=>b.len-a.len);
 fs.writeFileSync(path.join(OUT,'quiet.md'),['# Longest gaps with nothing new, '+WHO,'','| from | to | s | days | after | until | taps in the gap | decisions in the gap | picture in the gap |','|---|---|---|---|---|---|---|---|---|'].concat(gaps.slice(0,25).map(g=>{const ss=samples.filter(q=>q.t>=g.a&&q.t<=g.b);const pic=(ss.filter(q=>q.f)[0]||{}).f||'';return '| '+mmss(g.a)+' | '+mmss(g.b)+' | '+g.len+' | '+g.d0+'-'+g.d1+' | '+g.after+' | '+g.before+' | '+(ss.length?ss[ss.length-1].taps-ss[0].taps:0)+' | '+(ss.length?ss[ss.length-1].dec-ss[0].dec:0)+' | '+pic+' |';})).join('\n')+'\n');
 {const by={};cures.forEach(c=>{by[c.res]=(by[c.res]||0)+1;});fs.writeFileSync(path.join(OUT,'cures.md'),['# Health checks and what the game said, '+WHO,'','Checks opened: '+hcN+'. Verdicts: '+Object.keys(by).map(k=>k+' '+by[k]).join(', '),'','| play | day | cure | verdict | the sheet said |','|---|---|---|---|---|'].concat(cures.map(c=>'| '+mmss(c.t)+' | '+c.day+' | '+c.cure+' | '+c.res+' | '+c.txt.replace(/\|/g,'/')+' |')).join('\n')+'\n');}
 fs.writeFileSync(path.join(OUT,'samples.json'),JSON.stringify({who:WHO,tl,beats,cards,samples:samples.filter((q,i)=>i%5===0)}));
 const fin=await p.evaluate(EXTRA).catch(()=>({}));const fs_=await p.evaluate(LOOK).catch(()=>({}));
 const sum=WHO+': '+mmss(play)+' of play ('+Math.round((Date.now()-t0)/60000)+' wall min) to day '+(fs_.day||0)+', '+taps+' taps, '+decisions+' decisions, '+(fs_.stat||'')+', owners '+short(fin.owners||0)+', kit price '+fin.kp+', lineTxt '+(fin.lineTxt||'').slice(0,200)+', won '+fin.won+', ended '+fin.ended+', hard '+fin.hard+(errs.length?'; page errors: '+errs.slice(0,3).join(' | '):'')+'; '+OUT;
 fs.writeFileSync(path.join(OUT,'summary.txt'),sum+'\n');console.log(sum);
 };
 const t0=Date.now(),STEP=Math.max(120,Math.round(800/RATE));let done=false,endSeen=0;
 {const _wh=p.mouse.wheel.bind(p.mouse);p.mouse.wheel=async(a,b)=>{lastMoveWall=Date.now();return _wh(a,b);};}
 while(play<MAXS&&!done&&(Date.now()-t0)<WALLMIN*60000){
  await p.waitForTimeout(STEP);
  let s,x;try{s=await p.evaluate(LOOK);x=await p.evaluate(EXTRA);}catch(e){console.log('look failed',String(e).slice(0,200));await p.waitForTimeout(500);continue;}
  const now=Date.now();play+=(now-lastWall)/1000*RATE;lastWall=now;if(startDay==null)startDay=s.day;
  // ---- what is new ----
  if(s.card&&s.card!==lastCardId){cardWall=Date.now();}lastCardId=s.card;
  if(s.card&&!seen.card[s.card]){seen.card[s.card]=1;await add('card',s.card+' "'+s.cardT+'"',s);word('card '+s.card,s.cardTxt,s);}
  if(s.spot&&!seen.spot[s.spot]){seen.spot[s.spot]=1;await add('spotlight',s.spot,s);word('spotlight',s.spot,s);}
  if(s.note&&!seen.note[s.note]){seen.note[s.note]=1;await add('note',s.note,s,play-lastShot>20);word('note',s.note,s);}
  if(s.news&&!seen.note[s.news]){seen.note[s.news]=1;await add('news',s.news,s,play-lastShot>20);word('news',s.news,s);}
  if(s.toast&&!seen.toast[s.toast.replace(/[\d.,]+/g,'#')]){seen.toast[s.toast.replace(/[\d.,]+/g,'#')]=1;await add('toast',s.toast,s,false);word('toast',s.toast,s);}
  if(s.after)word('what happened',s.after,s);
  if(s.help&&!seen.help[s.help]){seen.help[s.help]=1;word('? on '+s.tab,s.help,s);}
  for(const k of s.ob)if(!seen.ob[k]){seen.ob[k]=1;if(samples.length)await add('unlock',k,s,false);}
  for(const k of s.tabs)if(!seen.tabs[k]){seen.tabs[k]=1;if(samples.length)await add('tab',k,s);}
  for(const k of s.btns){const kk=k.replace(/[\d.,]+/g,'#');if(!seen.btn[kk]){seen.btn[kk]=1;word('button on '+s.tab,k,s);if(samples.length)await add('button',k,s,false);}}
  for(const c of s.cards)word('card text, '+s.tab+' '+c.id,c.txt.replace(/[\d.,]+/g,'#'),s);
  if(process.env.HP_EVENTS)for(const l of s.log){if(!seen.read['ev'+l+Math.floor(play/30)]){seen.read['ev'+l+Math.floor(play/30)]=1;if(/treat|sick|look off|recover|spread|dip|died|crash/i.test(l))tapLog.write(mmss(play)+' d'+s.day+' EVENT '+l+'\n');}}
  word('header',s.hdTxt.replace(/[\d.,]+/g,'#'),s);for(const l of s.log)word('recent events',l.replace(/[\d.,]+/g,'#'),s);
  if(x.lineTxt)word('the line',x.lineTxt.replace(/[\d.,]+/g,'#'),s);
  if(x.alertTxt){const ak=x.alertTxt.replace(/[\d.,]+/g,'#');if(!seen.read['al'+ak+Math.floor(play/120)]){seen.read['al'+ak+Math.floor(play/120)]=1;tapLog.write(mmss(play)+' d'+s.day+' ALERT !! '+x.alertTxt+'\n');word('what needs you',ak,s);}}
  // ---- beats ----
  if(s.ob.includes('doses'))await beat('first dose',s,x);if(s.cycled)await beat('tank cycled',s,x);if(s.n>0)await beat('first shrimp',s,x);if(s.born>0)await beat('first babies',s,x);if(s.sold>0)await beat('first sale',s,x);
  if(s.kOpen)await beat('kits open',s,x);if(s.packed>0)await beat('first kit packed',s,x);if(s.ksold>0)await beat('first kit sold',s,x);if(x.farm)await beat('first farm',s,x);
  if(s.ksold>=1e5)await beat('100k kits sold',s,x);if(x.owners>=1e3)await beat('1,000 owners',s,x);if(x.owners>=1e5)await beat('100k owners',s,x);if(x.owners>=1e6)await beat('a million owners',s,x);if(x.owners>=1e8)await beat('100M owners',s,x);if(x.owners>=1e9)await beat('a billion owners',s,x);
  if(s.day>=3650)await beat('ten years',s,x);if(x.hard)await beat('hard part opens',s,x);if(x.won)await beat('won',s,x);if(x.ended)await beat('ended',s,x);
  if(Math.floor(s.day/365)>lastYearSave){lastYearSave=Math.floor(s.day/365);beats['year '+lastYearSave]=undefined;delete beats['year '+lastYearSave];try{const dump=await p.evaluate(()=>{var o={};for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);o[k]=localStorage.getItem(k);}return o;});fs.writeFileSync(path.join(OUT,'saves','year_'+lastYearSave+'.json'),JSON.stringify(dump));}catch(e){}
   tl.push({t:Math.round(play),gap:0,day:s.day,sp:s.speed,kind:'year',what:'year '+lastYearSave+' starts: '+s.stat+', owners '+short(x.owners)+', '+x.inc+', kit price '+x.kp+', farms '+x.farms+', tanks '+x.tanks+', kits sold '+s.ksold+', packed by hand '+s.packed+', checks '+hcN+', cures '+cures.filter(c=>c.res==='cured').length+'/'+cures.length+', taps '+taps+', decisions '+decisions,f:''});}
  const busy=!!(s.card||s.spot||s.after||s.note||s.news||s.ts||s.help||s.hc);
  const moved=prevSig!==null&&s.sig!==prevSig;prevSig=s.sig;
  samples.push({t:Math.round(play),day:s.day,sp:s.speed,busy,glow:s.glow.length,moved,cash:s.cash,owners:x.owners,tab:s.tab,taps,dec:decisions,nAct:s.act.length});
  if(play-lastShot>=90)samples[samples.length-1].f=await shot('t');
  if(x.me&&s.glow.some(g=>/tb-me|^You$/i.test(g)))meGlow++;
  if(x.modalBtns.some(c=>/^new game/i.test(c.l))||s.taps.some(c=>/^new game$/i.test(c.l))){const f=await shot('ENDING');const txt=await p.evaluate(()=>{var e=Array.from(document.querySelectorAll('.sheet,[role=dialog],#milestone-card,#endcard,.end')).filter(function(x){return !x.hidden&&x.getBoundingClientRect().height>0;});return e.map(function(x){return x.innerText;}).join(' || ').replace(/\s+/g,' ').slice(0,3000);});tapLog.write(mmss(play)+' ENDING '+f+' '+txt+'\n');word('ending',txt,s);await beat('ending screen',s,x);done=true;break;}
  if((x.ended||x.won)&&!s.card&&!s.after){if(!endSeen)endSeen=play;if(play-endSeen>40){await shot('end');done=true;}}
  if(DAYS&&s.day-startDay>=DAYS){await shot('days-done');done=true;}
  if(done)break;
  if(play-lastWrite>300){lastWrite=play;try{await writeUp();}catch(e){console.log('writeUp',String(e).slice(0,200));}}
  // a modal that has not changed for 90 s of play: say so and try the way out a person would
  const sig=[s.card,s.spot,s.after.slice(0,30),s.help.slice(0,30),x.sheets.join(','),s.hc,s.lock,x.bg,x.land,x.ear].join('|');
  if(sig!==stuckSig){stuckSig=sig;stuckAt=play;}
  else if(play-stuckAt>90&&(s.card||s.spot||s.after||s.help||x.sheets.length||s.hc||s.lock||x.bg||x.land||x.ear)){const f=await shot('STUCK');tapLog.write(mmss(play)+' STUCK 90 s on '+sig+' '+f+'\n');console.log('STUCK',mmss(play),sig);stuckAt=play;
   await p.keyboard.press('Escape').catch(()=>{});const cb=x.modalBtns.find(c=>/close|done|ok|later|back|leave|skip/i.test(c.l))||x.modalBtns[0];if(cb)await tap(cb,'unstick',s);else await p.mouse.wheel(0,400).catch(()=>{});continue;}
  if(play<nextTap)continue;
  // ---- hands ----
  if(x.ear||x.bg||x.land){const k=x.ear?'ear':x.bg?'bg':'land';if(sideAt[k]==null||play-sideAt[k]>300){sideAt[k]=play;tapLog.write(mmss(play)+' d'+s.day+' SIDE opened '+k+'\n');await shot('side-'+k);}
   if(play-sideAt[k]<(WHO==='slow'?25:WHO==='average'?12:2)){nextTap=play+2;continue;}
   const bk=await p.evaluate(()=>{const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.top>=0&&r.top<innerHeight;};const b=Array.from(document.querySelectorAll('button,a')).filter(e=>vis(e)&&!e.disabled&&/^\s*(‹|<|←)?\s*(back|leave|close|done|exit)\b/i.test(e.innerText||'')).filter(e=>{const r=e.getBoundingClientRect();const t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return t&&(t===e||e.contains(t));})[0];if(!b)return null;const r=b.getBoundingClientRect();return {x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2),l:(b.innerText||'').trim().slice(0,20)};});
   const fr=k==='ear'?await p.evaluate(()=>{const f=document.getElementById('ear-if');if(!f)return null;const r=f.getBoundingClientRect();return r.width?{x:Math.round(r.left+53),y:Math.round(r.top+30),l:'‹ Back (the ear tank page)'}:null;}):null;
   if(fr)await tap(fr,'dismiss',s,'leaves the ear tank page');else if(bk)await tap(bk,'dismiss',s,'leaves the '+k+' page');else{const gb=x.modalBtns.find(c=>/give up|not now|later|close|back/i.test(c.l));if(gb)await tap(gb,'dismiss',s,'leaves the '+k+' page');else await p.keyboard.press('Escape').catch(()=>{});}wait(1,2);continue;}
  if(x.sheets.includes('bg-card')){const nb=x.modalBtns.find(c=>c.sheet==='bg-card'&&/not this year/i.test(c.l))||x.modalBtns.find(c=>c.sheet==='bg-card');if(nb){if(!seen.read['bgc'+Math.floor(play/30)]){seen.read['bgc'+Math.floor(play/30)]=1;tapLog.write(mmss(play)+' d'+s.day+' BOARD GAME DAY card, on top of: '+(s.after?'What happened':s.card||'nothing')+'\n');await shot('boardgame-card');wait(2,4);continue;}await tap(nb,'answer',s,'board game day, not this time');wait(1,2);continue;}}
  const cardBtns=s.taps.filter(c=>c.inCard&&!c.q&&(c.act==='story-choice'||c.act==='milestone-next'));
  if(s.card){
   if(lastAns&&lastAns.id===s.card&&lastAns.txt===s.cardTxt&&play-lastAns.t>2.5&&!lastAns.said){lastAns.said=1;const f=await shot('DEADTAP');tapLog.write(mmss(play)+' DEADTAP the card is still up '+(play-lastAns.t).toFixed(1)+' s after a tap on "'+lastAns.l+'" '+f+'\n');deadTaps++;}
   if(!seen.read[s.card]){seen.read[s.card]=1;cardScroll=0;wait(WHO==='impatient'?0.5:WHO==='average'?2:5,WHO==='impatient'?1:WHO==='average'?4:10,s.cardTxt);continue;}
   const ch0=cardBtns.filter(c=>c.act==='story-choice'),ch=ch0.filter(c=>!/game ends|bankrupt|start over|give up/i.test(c.l)).length?ch0.filter(c=>!/game ends|bankrupt|start over|give up/i.test(c.l)):ch0;let c=null,why='';const cost=l=>/^(take|borrow|sell|accept)/i.test(l)?0:num(l);
   if(ch.length&&WHO!=='impatient'&&s.card==='broke'){c=(WHO==='average'?ch.find(q=>/neighbors|co-op/i.test(q.l)):null)||ch.find(q=>/grandma/i.test(q.l))||ch.find(q=>/neighbors|co-op/i.test(q.l))||ch[0];why=WHO==='average'?'the loan with no interest, then Grandma, the man at the market last':'Grandma first, then the neighbors';}
   else if(ch.length&&WHO!=='impatient'&&!process.env.HP_WASH&&s.card==='wash_offer'&&ch.find(q=>/will not/i.test(q.l))){c=ch.find(q=>/will not/i.test(q.l));why='says no to washing money (this pass, see the report)';}
   else if(ch.length){if(WHO==='slow'){c=ch[0];why='first it can pay';}else if(WHO==='impatient'){c=ch[ch.length-1];why='bottom button';}else{c=ch.slice().sort((a,b)=>cost(a.l)-cost(b.l))[0];why='cheapest it can pay';}}
   if(ch.length){const all=await p.evaluate(()=>Array.from(document.querySelectorAll('#milestone-card [data-act="story-choice"]')).map(b=>(b.disabled?'(gray) ':'')+b.innerText.replace(/\s+/g,' ').trim()));
    cards.push({t:Math.round(play),day:s.day,id:s.card,title:s.cardT,opts:all,pick:c.l,why,words:s.cardTxt.split(/\s+/).length});}
   else{const ic=s.taps.filter(c=>c.inCard&&!c.q&&!/^[+−-]$/.test(c.l));c=cardBtns[0]||ic[ic.length-1]||s.taps.find(c=>c.inCard&&!c.q);}
   if(c){if(!ch.length)cards.push({t:Math.round(play),day:s.day,id:s.card,title:s.cardT,opts:[],pick:c.l,why:'only button',words:s.cardTxt.split(/\s+/).length});await tap(c,ch.length?'answer':'dismiss',s,why);lastAns={id:s.card,txt:s.cardTxt,t:play,l:c.l};delete seen.read[s.card+'#'];wait(P.gap[0],P.gap[1]);}
   else if(cardScroll<8){cardScroll++;await p.mouse.move(W/2,500);await p.mouse.wheel(0,260).catch(()=>{});nextTap=play+1;}
   else{const any=x.modalBtns[0];if(any)await tap(any,'dismiss',s,'no card button on top');nextTap=play+3;}
   continue;}
  if(s.spot){if(!seen.read['sp'+s.spot]){seen.read['sp'+s.spot]=1;wait(P.gap[0]/2,P.gap[1]/2,s.spot,WHO==='impatient'?0:1);continue;}
   const sg=s.taps.find(c=>c.speed&&c.glow);if(sg&&WHO==='slow'){wantSpeed=Math.max(wantSpeed,+(sg.l.match(/\d+/)||[1])[0]);}
   spotTry[s.spot]=(spotTry[s.spot]||0)+1;const n=spotTry[s.spot];let tgt={x:W/2,y:420,l:'spotlight, middle of the screen'};
   if(s.spotOverHelp||n===2||n===5)tgt={x:s.spotXY.x,y:s.spotXY.y,l:'spotlight, its text box'};
   else if(n===3||n===6){const r=await p.evaluate(()=>{var e=document.querySelector('.spot-target,.spotlit,[data-spot-on]')||document.getElementById('spot-ring')||document.getElementById('spot-hole');if(!e)return null;var b=e.getBoundingClientRect();return {x:Math.round(b.left+b.width/2),y:Math.round(b.top+b.height/2)};});tgt=r?{x:r.x,y:r.y,l:'spotlight, the ringed thing'}:{x:60,y:58,l:'spotlight, the cash at the top'};}
   else if(n===4||n>6)tgt={x:60,y:58,l:'spotlight, the cash at the top'};
   if(n===3){const f=await shot('DEADTAP_spot');tapLog.write(mmss(play)+' DEADTAP the spotlight is still up after 2 taps: "'+s.spot.slice(0,80)+'" tip at '+JSON.stringify(s.spotXY)+' '+f+'\n');deadTaps++;}
   await tap(tgt,'dismiss',s,n>1?'try '+n:'');wait(P.gap[0]/2,P.gap[1]/2);continue;}
  if(s.after){if(!seen.read['af'+s.after]){seen.read['af'+s.after]=1;wait(P.gap[0]/2,P.gap[1]/2,s.after);continue;}const c=s.taps.find(c=>c.id==='after-ok')||{x:W/2,y:420,l:'what happened'};await tap(c,'dismiss',s);wait(P.gap[0]/2,P.gap[1]/2);continue;}
  if(s.help){const hk='h'+s.help.replace(/[\d.,]+/g,'#').slice(0,60);if(!seen.read[hk]){seen.read[hk]=1;helpAt=play;wait(P.gap[0],P.gap[1],s.help);continue;}const pay=s.taps.find(c=>c.sheet==='helpsheet'&&/^pay/i.test(c.l)&&!seen.read['pay'+s.day]);if(pay){seen.read['pay'+s.day]=1;await tap(pay,'buy',s,'the sheet offers it');wait(1,2);continue;}const c=s.taps.find(c=>c.sheet==='helpsheet'&&/close|got it|ok/i.test(c.l))||{x:W/2,y:820,l:'close help'};await tap(c,'dismiss',s,'help was open '+Math.round(play-helpAt)+' s, the game ran on');wait(1,2);continue;}
  if(x.apop){const ak='ap'+(x.apopTxt||'').replace(/[\d.,]+/g,'#').slice(0,80);if(!seen.read['apr'+Math.floor(play/20)]){seen.read['apr'+Math.floor(play/20)]=1;nextTap=play+(WHO==='slow'?6+rnd()*4:2.5+rnd()*2);continue;}
   const fix=x.apopBtns.find(b=>b.inAl&&!seen.read['fx'+b.l+Math.floor(play/30)]);if(fix){seen.read['fx'+fix.l+Math.floor(play/30)]=1;await tap(fix,'buy',s,'the button in What needs you');wait(1,2);continue;}
   const cl=x.apopBtns.find(b=>b.id==='apop-x')||{x:W/2,y:820,l:'close'};await tap(cl,'dismiss',s,'What needs you read');wait(1,2);continue;}
  if(s.ts){const c=s.taps.find(c=>c.act==='ts-upg')||s.taps.find(c=>c.act==='ts-close')||s.taps.find(c=>c.act==='ts-later');if(c){await tap(c,c.act==='ts-upg'?'buy':'dismiss',s);}wait(P.gap[0],P.gap[1]);continue;}
  if(!x.hc&&x.cg)x.hc={step:'game',sick:[],n:0};
  if(x.hc&&x.hc.step!==lastHcStep){if(x.hc.step==='find'){hcN++;tapLog.write(mmss(play)+' d'+s.day+' CHECK '+hcN+': '+x.hc.sick.length+' look off of '+(x.hc.n||'?')+' shown, tanks '+x.wells+'\n');}
   if(x.hc.step==='done'){cures.push({t:Math.round(play),day:s.day,res:x.hc.result||'none',cure:x.hc.cure||'',txt:(x.hc.txt||'').slice(0,220)});const ln=mmss(play)+' d'+s.day+' VERDICT '+(x.hc.result||'none')+' ('+(x.hc.cure||'')+') | '+(x.hc.txt||'').slice(0,220);tapLog.write(ln+'\n');if(DBG)console.log(ln);}lastHcStep=x.hc.step;}
  if(x.hc){/* the health check, played: tap the ones that look off, then the sheet's own buttons */
   const left=x.hc.sick.filter(a=>!a.p),miss=WHO==='slow'?0:WHO==='average'?0.15:0.4;
   if(x.hc.step==='find'&&left.length&&hcTaps<12){hcTaps++;const a=left[0];if(rnd()>=miss)await tap({x:a.x,y:a.y,l:'a shrimp that looks off'},'care',s);wait(P.gap[0]/3,P.gap[1]/3);continue;}
   if(x.cg&&x.cg.kind==='wc'&&x.cg['cg-drain']&&!seen.read['wc'+s.day+Math.floor(play/60)]){seen.read['wc'+s.day+Math.floor(play/60)]=1;/* hold Drain to about half, net, hold Refill to the top */
    const pct=async()=>+((await p.evaluate(()=>(document.getElementById('cg-l')||{}).textContent||'100')).replace(/[^\d]/g,''))||0,goal=WHO==='slow'?52:WHO==='average'?46+Math.floor(rnd()*14):30;
    await p.mouse.move(x.cg['cg-drain'].x,x.cg['cg-drain'].y);await p.mouse.down();for(let i=0;i<200&&(await pct())>goal;i++)await p.waitForTimeout(40);await p.mouse.up();const low=await pct();
    const cv=x.cg['cg-cv'];let cols=WHO==='impatient'?2:0,netted=0;for(let i=0;i<cols*2;i++){await p.mouse.click(cv.l+cv.w*((i%cols)+0.5)/cols,cv.t+cv.h*(i<cols?0.72:0.86));await p.waitForTimeout(600/RATE);}
    if(WHO!=='impatient')for(let i=0;i<16;i++){const a=await p.evaluate(()=>{const V=window.__CGV,e=document.getElementById('cg-cv');if(!V||!e)return null;const r=e.getBoundingClientRect();const q=V.ag.filter(a=>a.sick&&!a.gone)[0];return q?{x:r.left+q.x,y:r.top+q.y}:null;});if(!a)break;if(rnd()>=(WHO==='slow'?0:0.12)){await p.mouse.click(a.x,a.y);netted++;}await p.waitForTimeout(300);}cols=netted/2;
    await p.mouse.move(x.cg['cg-fill'].x,x.cg['cg-fill'].y);await p.mouse.down();for(let i=0;i<300&&(await pct())<(WHO==='slow'?99:100);i++)await p.waitForTimeout(30);if(WHO==='impatient')await p.waitForTimeout(1500/RATE);await p.mouse.up();taps+=cols*2+2;tapKinds.care=(tapKinds.care||0)+cols*2+2;
    tapLog.write(mmss(play)+' d'+s.day+' [care] big water change by hand: held Drain to '+low+'%, '+(cols*2)+' net taps'+(WHO==='impatient'?' across the sand':' on the milky ones')+', held Refill | '+s.stat+'\n');wait(2,4);continue;}
   if(x.cg&&x.cg.kind==='molt'&&!seen.read['molt'+s.day+Math.floor(play/60)]){seen.read['molt'+s.day+Math.floor(play/60)]=1;const gh=parseFloat(x.cg['cg-gh'])||4,np=WHO==='impatient'?1:Math.max(2,Math.ceil(s.n>16?5:Math.min(16,s.n)/3)),sc=WHO==='impatient'?1:Math.max(0,Math.min(3,Math.ceil(6-gh)));
    for(let i=0;i<np;i++){await p.mouse.click(x.cg['cg-pellet'].x,x.cg['cg-pellet'].y);await p.waitForTimeout(900/RATE);}for(let i=0;i<sc;i++){await p.mouse.click(x.cg['cg-ghb'].x,x.cg['cg-ghb'].y);await p.waitForTimeout(900/RATE);}
    for(let i=0;i<(WHO==='impatient'?2:80);i++){const h=await p.evaluate(()=>{const e=document.getElementById('cg-h');return e?e.parentElement.textContent:'';});const m=h.match(/(\d+) of (\d+)/);if(!m||+m[1]>=+m[2])break;await p.waitForTimeout(250);}taps+=np+sc;tapKinds.care=(tapKinds.care||0)+np+sc;tapLog.write(mmss(play)+' d'+s.day+' [care] mineral pellets by hand: '+np+' pellets, '+sc+' GH scoops from GH '+gh+', then waited | '+s.stat+'\n');nextTap=play;continue;}
   if(x.cg&&x.cg.kind==='salt'&&x.cg['salt-go']&&!seen.read['salt'+s.day+Math.floor(play/20)]){seen.read['salt'+s.day+Math.floor(play/20)]=1;const hold=WHO==='slow'?4.5+(rnd()-0.5)*0.8:WHO==='average'?4.6+(rnd()-0.5)*1.2:1+rnd()*8;
    await p.mouse.move(x.cg['salt-go'].x,x.cg['salt-go'].y);await p.mouse.down();/* the dip's own clock is capped per frame, so watch the dip time on the page, not ours */for(let i=0;i<400;i++){const t=await p.evaluate(()=>typeof SB!=='undefined'&&SB?SB.inT:99);if(t>=hold)break;await p.waitForTimeout(25);}await p.mouse.up();taps++;tapKinds.care=(tapKinds.care||0)+1;tapLog.write(mmss(play)+' d'+s.day+' [care] salt dip by hand: held '+hold.toFixed(1)+' s | '+s.stat+'\n');wait(1,2);continue;}
   const mb=x.modalBtns.filter(c=>c.sheet==='hcheck');let c=null;
   if(x.hc.step==='cure'&&x.hc.cure){const right=mb.find(c=>({minerals:/mineral/i,water:/water change/i,salt:/salt/i}[x.hc.cure]||/$^/).test(c.l)),cures=mb.filter(c=>/AED/.test(c.l));c=(WHO==='slow'||WHO==='average'&&rnd()<0.85)?right:cures[Math.floor(rnd()*cures.length)];}
   if(x.hc.step==='done')c=mb.find(c=>/back to/i.test(c.l))||mb.find(c=>/^(done|next|ok)/i.test(c.l));
   c=c||mb.find(c=>c.primary)||mb.find(c=>!/close/i.test(c.l))||mb[0];
   if(c){await tap(c,'care',s,'health check, '+x.hc.step+(x.hc.step==='cure'?', the sign says '+x.hc.cure:''));if(/close|done|back to/i.test(c.l))hcTaps=0;}else await p.mouse.wheel(0,300).catch(()=>{});wait(P.gap[0]/2,P.gap[1]/2);continue;}
  hcTaps=0;lastHcStep='';
  if(s.lock){const d=s.taps.find(c=>c.act==='tv-done'||c.id==='tv-done');if(d)await tap(d,'dismiss',s,'leave the tank view');wait(1,2);continue;}
  if(x.sheets.filter(id=>id!=='hcheck'&&id!=='tsheet'&&id!=='helpsheet').length){const mb=x.modalBtns.filter(c=>c.sheet!=='after');const sb=mb.find(c=>/(AED|✦)\s*[\d.,]+/.test(c.l)&&!/sell|close/i.test(c.l)&&num(c.l)<=s.cash*(WHO==='average'?0.6:1)&&!seen.read['sb'+c.l]);if(sb){seen.read['sb'+c.l]=1;await tap(sb,'buy',s,'in the sheet '+x.sheets.join(','));wait(1,3);continue;}const c=mb.find(c=>/close|done|ok|later|not now|back/i.test(c.l))||mb[0];if(c)await tap(c,'dismiss',s,'sheet '+x.sheets.join(','));else await p.keyboard.press('Escape').catch(()=>{});wait(1,3);continue;}
  // banners that wait for a tap
  if(x.noteflash&&s.note){if(!seen.read['n'+s.note]){seen.read['n'+s.note]=1;wait(1,3,s.note);continue;}await tap({x:x.noteflash.x,y:x.noteflash.y,l:'note: '+s.note.slice(0,40)},'dismiss',s);wait(1,2);continue;}
  if(x.newsflash&&s.news){if(!seen.read['n'+s.news]){seen.read['n'+s.news]=1;wait(1,3,s.news);continue;}await tap({x:x.newsflash.x,y:x.newsflash.y,l:'news: '+s.news.slice(0,40)},'dismiss',s);wait(1,2);continue;}
  // speed
  {const sp=s.taps.filter(c=>c.speed&&/^\d+×/.test(c.l));const gl=sp.find(c=>c.glow);if(gl&&WHO==='slow')wantSpeed=Math.max(wantSpeed,+(gl.l.match(/\d+/)||[1])[0]);
   const best=sp.filter(c=>+(c.l.match(/\d+/)||[0])[0]<=wantSpeed).sort((a,b)=>+(b.l.match(/\d+/)||[0])[0]-+(a.l.match(/\d+/)||[0])[0])[0];
   if(s.speed!==lastSeenSpeed){if(s.speed>0&&lastSeenSpeed>s.speed){dropAt=play;drops++;}else if(s.speed>lastSeenSpeed&&lastSeenSpeed>0&&play-lastSpeedTap>2)selfBack++;lastSeenSpeed=s.speed;}
   if(best&&s.speed!==+(best.l.match(/\d+/)||[0])[0]&&play-lastSpeedTap>(WHO==='slow'?8:3)&&(s.speed===0||play-dropAt>20)){lastSpeedTap=play;await tap(best,'speed',s,s.speed===0?'paused':'was '+s.speed+'x');wait(1,2);continue;}}
  let c=null,kind='chore',why='';
  const gk=c=>c.l.replace(/[\d.,]+/g,'#');
  const home=(x.hard&&s.tabs.some(t=>/hard/i.test(t)))?'hard':(s.kOpen&&s.kitsSeen)?'emp':'tank',due=play>=nextTab&&s.tabs.length>1;
  if(s.tab!==lastTab){lastTab=s.tab;visitBuys=0;want=null;arrived=play;}
  let hs=(s.tab==='emp'&&s.kOpen&&s.kitsSeen&&priceDone&&s.kstock<3)?s.taps.find(c=>c.id==='btn-handstep'):null;
  const walkNow=due&&s.tab===home&&s.tabs.length>1,shopFirst=s.tab!==home&&s.tab!=='me'&&visitBuys<P.perVisit&&play-arrived<P.tab*0.4+4;
  if(!c&&/bad/.test(s.alert)&&x.alertTxt&&WHO!=='impatient'){const ak='at'+x.alertTxt.replace(/[\d.,]+/g,'#').slice(0,22);const ib=s.taps.find(c=>c.id==='tb-info');if(ib&&!seen.read[ak+Math.floor(play/180)]){seen.read[ak+Math.floor(play/180)]=1;c=ib;kind='look';why='red !!';}}
  if(!c&&!walkNow&&!shopFirst){const wg=s.taps.find(q=>q.inHd&&q.glow&&/^(Water|Feed)/.test(q.l)&&play-(glowAt[q.l.replace(/[\d.,]+/g,'#')]||-99)>(WHO==='slow'?10:5));if(wg){c=wg;glowAt[wg.l.replace(/[\d.,]+/g,'#')]=play;kind='chore';why='it glows';packStreak=0;}}
  if(!c&&x.guideXY&&x.guideXY.top&&x.guideXY.go&&x.guide&&(x.guide.replace(/[\d.,]+/g,'#')!==lastGuide||play-lastGuideAt>60)&&!s.taps.some(q=>q.glow&&q.inPanel&&!q.canvas)){lastGuide=x.guide.replace(/[\d.,]+/g,'#');lastGuideAt=play;c={x:x.guideXY.x,y:x.guideXY.y,l:'guide bar: '+x.guide.slice(0,70)};kind='look';why='the guide bar points somewhere';}
  if(!c&&x.meRing&&x.meXY&&s.tab!=='me'&&play-(glowAt.me||-99)>30){c=x.meXY;glowAt.me=play;kind='tab';why='You rings';}
  if(!c&&s.tab==='tank'&&WHO!=='impatient'&&x.glass>=0.3&&x.tvClean&&x.tvClean.top&&play-lastGlass>60){lastGlass=play;await tap(x.tvClean,'care',s,'the glass is green, '+Math.round(x.glass*100)+'%');await p.waitForTimeout(500);
   const r=await p.evaluate(()=>{const b=document.getElementById('tankview').getBoundingClientRect();return {l:b.left,t:b.top,w:b.width,h:b.height,lock:!!window.TVLOCK};});
   if(r.lock){const rows=WHO==='slow'?7:5;await p.mouse.move(r.l+12,r.t+r.h*0.25);await p.mouse.down();for(let i=0;i<rows;i++){const y=r.t+r.h*(0.25+0.72*i/(rows-1));for(let k=0;k<=12;k++){await p.mouse.move(r.l+12+(r.w-24)*((i%2?12-k:k)/12),y);await p.waitForTimeout(18);}}await p.mouse.up();}
   const g1=await p.evaluate(()=>glassMean(G.tanks[G.sel||0]||G.tanks[0]));tapLog.write(mmss(play)+' d'+s.day+' [care] wiped the glass by hand, lock '+r.lock+', '+Math.round(x.glass*100)+'% green to '+Math.round(g1*100)+'% | '+s.stat+'\n');taps+=5;tapKinds.care=(tapKinds.care||0)+5;wait(1,2);continue;}
  if(!c&&hs&&packStreak<5&&!walkNow){c=hs;kind='chore';why='packing';packStreak++;}
  if(!c){const gl=s.taps.filter(c=>c.glow&&!c.me&&c.id!=='btn-handstep'&&(c.inPanel||!walkNow&&!shopFirst)&&!c.canvas&&!c.q&&!c.mute&&!c.speed&&!/start over|new game|reset/i.test(c.l)&&play-(glowAt[gk(c)]||-99)>(c.me?(+process.env.HP_ME_S||7):WHO==='slow'?10:WHO==='average'?7:4)).sort((a,b)=>(glowAt[gk(a)]||-99)-(glowAt[gk(b)]||-99));if(gl.length){c=gl[0];glowAt[gk(c)]=play;packStreak=0;kind=c.act==='sellall'||/^Sell/.test(c.l)?'chore':c.act==='buy'||/AED/.test(c.l)?'buy':c.tabk?'tab':'chore';why='it glows';}}
  if(!c&&!walkNow&&!shopFirst&&play-lastSell>(s.kOpen?12:WHO==='slow'?10:6)&&!x.farm){const sell=s.taps.find(c=>c.act==='sellall'&&c.inHd);if(sell&&!(hs&&s.kstock<1)&&/\d/.test(sell.l)&&!/back in|ready in|to grow|buyers in/i.test(sell.l)){c=sell;why='Sell is live';lastSell=play;}}
  if(/look off|check them|still sick/i.test(s.toast)){sickCue=play;sickWhy='toast: '+s.toast.slice(0,40);const m=s.toast.match(/Tank (\d+)/);if(m)sickTank=+m[1]-1;}else if(/look sick|look off/i.test(x.guide||'')){sickCue=play;sickWhy='guide: '+x.guide.slice(0,40);const m=x.guide.match(/Tank (\d+)/);if(m)sickTank=+m[1]-1;}else if(/look off/i.test(s.note||'')){sickCue=play;sickWhy='note';}else if(/bad/.test(s.alert)&&/look off|look sick|sick shrimp|illness|flatworm|health check|dying fast|check shrimp/i.test(x.alertTxt||'')){sickCue=play;sickWhy='!! says '+(x.alertTxt||'').slice(0,50);const m=(x.alertTxt||'').match(/Tank (\d+)/);if(m)sickTank=+m[1]-1;}
  if(!c&&WHO!=='impatient'&&sickCue>lastCheck&&play-lastCheck>(WHO==='slow'?45:90)&&s.n>0&&s.tabs.length&&!x.farm){if(s.tab!=='tank'){c=s.taps.find(c=>c.tabk==='tank');kind='tab';why='some look off';}else if(sickTank>=0&&sickTank!==x.sel&&x.chips.find(q=>q.i===sickTank)&&(chipTry[sickTank+'_'+Math.floor(play/30)]=(chipTry[sickTank+'_'+Math.floor(play/30)]||0)+1)<4){const ch=x.chips.find(q=>q.i===sickTank);if(ch.top){c={x:ch.x,y:ch.y,l:'open Tank '+(sickTank+1)+(ch.row?' (its row in the table)':' (its chip)')};kind='look';why='the words name that tank';}else{await p.mouse.move(W/2,420);await p.mouse.wheel(0,ch.y-420);nextTap=play+1;continue;}}
   else{c=s.taps.find(c=>/^Check shrimp/.test(c.l));if(c){lastCheck=play;kind='care';why='some look off, '+sickWhy;}else{await p.mouse.move(W/2,400);await p.mouse.wheel(0,-600);nextTap=play+1;continue;}}}
  if(!c&&!x.farm&&s.n>0&&x.tn.length>1&&x.tn.some(n=>n===0)&&s.cash>80&&WHO!=='impatient'){const ei=x.tn.findIndex(n=>n===0),k='e'+ei+'_'+Math.floor(play/240);if((emptyTry[k]||0)<6){
   if(x.sel!==ei){if(s.tab!=='tank'){c=s.taps.find(q=>q.tabk==='tank');kind='tab';why='Tank '+(ei+1)+' is empty';emptyTry[k]=(emptyTry[k]||0)+1;}else{const ch=x.chips.find(q=>q.i===ei);if(ch&&ch.top){c={x:ch.x,y:ch.y,l:'open Tank '+(ei+1)};kind='look';why='it is empty';emptyTry[k]=(emptyTry[k]||0)+1;}else if(ch){emptyTry[k]=(emptyTry[k]||0)+1;await p.mouse.move(W/2,420);await p.mouse.wheel(0,ch.y-420);nextTap=play+1;continue;}}}
   else if(s.tab!=='market'){const bb=s.taps.find(q=>/^Buy shrimp/.test(q.l))||s.taps.find(q=>q.tabk==='market');if(bb){c=bb;kind='tab';why='shrimp for the empty tank';emptyTry[k]=(emptyTry[k]||0)+1;}}
   else{const packs=s.taps.filter(q=>q.act==='buy');if(packs[0]){c=packs[0];kind='buy';why='shrimp for the empty Tank '+(ei+1);emptyTry[k]=(emptyTry[k]||0)+2;}}}}
  if(!c&&s.n===0&&s.cycled&&!x.farm){if(s.tab!=='market'){c=s.taps.find(c=>c.tabk==='market');kind='tab';why='no shrimp';}else{const packs=s.taps.filter(c=>c.act==='buy');c=WHO==='impatient'?packs.slice().sort((a,b)=>num(b.l)-num(a.l))[0]:packs[0];kind='buy';why='no shrimp';}}
  if(!c&&!hs&&!walkNow&&s.tab==='emp'&&s.kOpen&&s.kitsSeen&&priceDone&&play-lastHsScroll>15){const dy=await p.evaluate(()=>{var b=document.getElementById('btn-handstep');if(!b||b.disabled||!b.getBoundingClientRect().height)return 0;return Math.round(b.getBoundingClientRect().top-420);});if(dy&&Math.abs(dy)>60){lastHsScroll=play;await p.mouse.move(W/2,420);await p.mouse.wheel(0,dy).catch(()=>{});nextTap=play+1;continue;}}
  // the kit price, when this run was told one (the one-year branches)
  if(!c&&!priceDone){if(s.tab!=='emp'){c=s.taps.find(c=>c.tabk==='emp');kind='tab';why='to the kit price';}
   else if(!x.kp){await p.mouse.move(W/2,420);await p.mouse.wheel(0,200);nextTap=play+0.5;continue;}
   else if(x.kp===PRICE||seen.read['kp'+x.kp+(x.kp<PRICE?'+':'-')+'x8']){priceDone=true;tapLog.write(mmss(play)+' kit price now '+x.kp+' | '+x.lineTxt+'\n');await shot('price-'+x.kp);}
   else{const bt=(x.kpB||[]).find(b=>x.kp<PRICE?/\+/.test(b.l):/[−-]/.test(b.l));if(bt&&bt.top){const k='kp'+x.kp+(x.kp<PRICE?'+':'-');seen.read[k]=(seen.read[k]||0)+1;if(seen.read[k]>=8)seen.read[k+'x8']=1;await tap({x:bt.x,y:bt.y,l:'kit price '+bt.l+' (now '+x.kp+')'},'price',s);nextTap=play+0.25;continue;}else{await p.mouse.move(W/2,420);await p.mouse.wheel(0,(bt?bt.y:600)-420);nextTap=play+0.5;continue;}}}
  // walk the tabs, open folded cards once, buy
  if(!c){
   const ok=x.buys.filter(q=>!q.off&&!/sell|close|refund|remove/i.test(q.l)&&!/sell|close/.test(q.act)&&!/^(sellall|ear-go|pl-open|happy-give|food|gr-skip)$/.test(q.act)&&!(q.act==='buy'&&s.tab==='market'&&s.n>0&&WHO!=='impatient')&&!(q.act==='buy'&&s.tab==='market'&&s.n>30)&&!(/\/(wk|kit|d|day)\b/.test(q.l)&&seen.read['rc'+q.l.replace(/[\d.,✓ ]+/g,'#')]));
   if(process.env.HP_PACK&&hs&&rnd()<0.75){ok.length=0;}
   const keep=q=>{if(q.free)return true;const pr=num(q.l);if(WHO!=='impatient'&&/\/(wk|kit|d|day)\b/.test(q.l)&&incNum(x.inc)<=0)return false;if(/✦/.test(q.l)&&!/AED/.test(q.l)||/\/(wk|kit|d|day)\b/.test(q.l))return true;return WHO==='slow'?s.cash-pr>=Math.max(30,s.cash*0.2):WHO==='average'?pr<=s.cash*0.6:true;};const ok2=ok.filter(keep).filter(q=>play-(boughtAt[q.row.slice(0,24)]||-99)>(q.act==='hard-sel'?40:q.free||/AED 1 ·/.test(q.l)?120:WHO==='impatient'?0:45));ok.length=0;ok2.forEach(q=>ok.push(q));
   if(WHO!=='impatient'&&visitBuys<P.perVisit){const au=x.buys.find(q=>!q.off&&/^auto (feeder|water changer)/i.test(q.row)&&num(q.l)<=s.cash*0.95&&play-(boughtAt[q.row.slice(0,24)]||-99)>45);if(au){ok.length=0;ok.push(au);want=au.row;}}
   {const lm=(x.lineTxt||'').match(/Ordered\s*([\d.,]+[kMBT]?)\s*kits/i),ord0=lm&&big(lm[1])===0;if(WHO!=='impatient'&&ord0){for(let i=ok.length-1;i>=0;i--)if(/^(farm|line)$/.test(ok[i].act))ok.splice(i,1);}
    if(WHO!=='impatient'&&visitBuys<P.perVisit){const rg=x.buys.find(q=>!q.off&&q.act==='region'&&num(q.l)<=s.cash&&play-(boughtAt[q.row.slice(0,24)]||-99)>45);if(rg){ok.length=0;ok.push(rg);want=rg.row;}}}
   if(ok.length&&visitBuys<(s.tab==='hard'?Math.max(6,P.perVisit):P.perVisit)){let q=want&&ok.find(o=>o.row===want);if(!q){q=P.buy==='first'?ok[0]:P.buy==='max'?ok.slice().sort((a,b)=>num(b.l)-num(a.l))[0]:ok[Math.floor(rnd()*ok.length)];want=q.row;}
    if(q.top){c={x:q.x,y:q.y,l:q.l+' ← '+q.row.slice(0,50)};kind='buy';why=P.buy==='first'?'top row it can pay':P.buy==='max'?'dearest it can pay':'one it can pay';visitBuys++;want=null;boughtAt[q.row.slice(0,24)]=play;if(/\/(wk|kit|d|day)\b/.test(q.l))seen.read['rc'+q.l.replace(/[\d.,✓ ]+/g,'#')]=1;}
    else{await p.mouse.move(W/2,420);await p.mouse.wheel(0,q.y-420).catch(()=>{});nextTap=play+(WHO==='impatient'?0.5:1.5);continue;}}
   if(!c&&x.hire.length&&(WHO==='impatient'||incNum(x.inc)>45&&s.cash>500&&x.mk&&big(x.mk[0])>=0.8*big(x.mk[1]))&&visitBuys<P.perVisit&&!seen.read['hire'+Math.floor(s.day/30)]){const q=x.hire.find(h=>!h.off);if(q&&q.top){seen.read['hire'+Math.floor(s.day/30)]=1;c={x:q.x,y:q.y,l:q.l+' ← '+q.row.slice(0,50)};kind='hire';why='a hire button';}}
   if(!c&&s.tab==='hard'&&process.env.HP_GOAL&&(seen.read.goal||0)<3&&!s.taps.some(c=>c.inPanel&&/^(choose|tap again)/i.test(c.l))){const re=s.taps.find(c=>c.act==='hard-re');if(re&&!seen.read.goalRe){seen.read.goalRe=1;c=re;kind='look';why='Change goal, after '+Math.round((play-(+process.env.HP_T0||0))/60)+' more minutes on Every home';}}
   if(!c&&s.tab==='hard'&&(WHO==='impatient'||process.env.HP_GOAL)&&(seen.read.goal||0)<3){const chs0=s.taps.filter(c=>c.inPanel&&/^(choose|tap again)/i.test(c.l)),ta=chs0.find(c=>/tap again/i.test(c.l)),chs=ta?[ta]:process.env.HP_GOAL==='stop'?chs0.slice(-1):chs0;if(chs.length){seen.read.goal=(seen.read.goal||0)+1;c=WHO==='impatient'?chs[chs.length-1]:chs[0];kind='answer';why=WHO==='impatient'?'the bottom Choose on the hard part tab':'the first Choose on the hard part tab';const rows=await p.evaluate(()=>{var e=document.getElementById('hard-card');return e?e.innerText.replace(/\s+/g,' ').slice(0,500):'';});tapLog.write(mmss(play)+' hard part tab reads: '+rows+'\n');}}
   if(!c&&x.rmap&&play-lastMap>(WHO==='slow'?400:150)){lastMap=play;c={x:Math.round(x.rmap.l+x.rmap.w*(0.15+rnd()*0.7)),y:Math.round(x.rmap.t+x.rmap.h*(0.2+rnd()*0.55)),l:'the map'};kind='look';why='a place on the map';}
   if(!c&&WHO!=='impatient'){const lt=s.taps.find(c=>c.card==='c-mail'&&/^open$/i.test(c.l));if(lt&&play-lastLetter>20){lastLetter=play;c=lt;kind='look';why='a letter is waiting';}}
   if(!c&&hs){c=hs;kind='chore';why='packing table';}
   if(!c){const f=(x.folds||[]).find(f=>f.top&&!seen.shut[s.tab+'f'+f.l.replace(/[\d.,]+/g,'#')]);if(f){seen.shut[s.tab+'f'+f.l.replace(/[\d.,]+/g,'#')]=1;c=f;kind='look';why='a folded row';}}
   if(!c){const sh=s.taps.find(c=>c.shut&&c.inPanel&&!seen.shut[s.tab+c.card+c.l.slice(0,12)]);if(sh){seen.shut[s.tab+sh.card+sh.l.slice(0,12)]=1;c=sh;kind='look';why='a folded card';}}
   if(!c&&s.tabs.length>1){const tb=s.taps.filter(c=>c.tabk),others=tb.filter(c=>c.tabk!==home);
    if(s.tab===home&&due&&others.length){c=others[(tabIdx++)%others.length];kind='tab';why='walking the tabs';nextTab=play+P.tab*(0.7+rnd()*0.6);}
    else if(s.tab!==home&&play-arrived>P.tab*0.4){c=tb.find(c=>c.tabk===home);if(c){kind='tab';why=home==='emp'?'back to Company':'back to the tank';nextTab=play+P.tab*(0.7+rnd()*0.6);}}}
   if(!c&&s.glow.length&&!s.taps.some(c=>c.glow&&!c.canvas)&&play-lastScroll>6){lastScroll=play;const dy=await p.evaluate(()=>{var x=Array.from(document.querySelectorAll('section.panel:not([hidden]) button')).filter(function(b){return b.getBoundingClientRect().height>0&&b.getAnimations().some(function(a){return a.playState==='running'&&a.animationName!=='pulse';});})[0];return x?x.getBoundingClientRect().top-420:0;});if(dy){await p.mouse.move(W/2,420);await p.mouse.wheel(0,dy).catch(()=>{});nextTap=play+1;continue;}}
   if(!c&&WHO!=='slow'&&rnd()<0.25&&play-lastScroll>P.tab/3){lastScroll=play;await p.mouse.move(W/2,420);await p.mouse.wheel(0,(x.sx>600?-1:1)*(300+rnd()*300)).catch(()=>{});nextTap=play+P.gap[0];continue;}
  }
  // stuck with nothing new for three minutes: the slow player opens the ? at the top, once every five minutes
  if(!c&&WHO==='slow'&&play-lastNew>180&&play-lastQ>300){const q=s.taps.find(c=>c.q&&c.inHd)||s.taps.find(c=>c.q);if(q){lastQ=play;c=q;kind='look';why='nothing new for 3 min, opens a ?';}}
  if(c){await tap(c,kind,s,why);if(why==='packing')wait(P.gap[0]/3,P.gap[1]/3);else wait(P.gap[0],P.gap[1]);}else nextTap=play+1;
 }
 await writeUp();
 tapLog.end();await b.close();srv.close();process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
