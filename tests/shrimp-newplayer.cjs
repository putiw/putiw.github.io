// 11 Dec B (Puti: "evaluate it as if you are a new human ... smooth and also exciting even at first"): a new game played in
// the browser from the first tap to the kits card, at the speeds a new player has (4x cycling, 2x with shrimp), logging what a
// person would see and when. Beside tests/shrimp-human.cjs: same player (the strong bot's policy(), once a game day), same taps
// on cards, spotlights and sheets. It is a probe, not a pass/fail suite: it writes a report and pictures.
//   node tests/shrimp-newplayer.cjs      NP_RATE (default 2) page clock against the wall clock, NP_OUT the folder
//   (default os.tmpdir()/shrimp-newplayer), NP_MAX_S wall seconds (default 420), NP_W width (390).
// Out: timeline.md (every card, spotlight, note, unlock, new tab and first-time button with play seconds and the gap since the
// last one), quiet.md (stretches with nothing new and no glowing button; "dead" when no number on screen moved either, and
// moments with nothing to tap), shots/ (a picture at each new thing and every 4 s of play).
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),os=require('os');
const RATE=+(process.env.NP_RATE||2),ROOT=path.join(__dirname,'../shrimp'),W=+(process.env.NP_W||390),MAXS=+(process.env.NP_MAX_S||420),OUT=process.env.NP_OUT||path.join(os.tmpdir(),'shrimp-newplayer');
const TYPES={'.html':'text/html','.js':'text/javascript','.mp3':'audio/mpeg','.wav':'audio/wav','.png':'image/png'};
function serve(){return new Promise(r=>{const s=http.createServer((q,a)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));
 if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){a.writeHead(404);a.end();return;}a.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(a);});s.listen(0,()=>r(s));});}
const botSrc=fs.readFileSync(path.join(__dirname,'shrimp-playthrough.cjs'),'utf8');
const PLAYER=botSrc.slice(botSrc.indexOf('function extraTanks('),botSrc.indexOf('for(var day=0;')).replace(/\$\{process\.env\.BOT_HEART==='kind'\}/g,'false').replace(/\$\{process\.env\.REVIEW_KIT_PRICE[^}]*\}/g,'600').replace(/\$\{process\.env\.REVIEW_ACADEMY[^}]*\}/g,'false').replace(/\$\{[^}]*\}/g,'false');
(async()=>{
 fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(path.join(OUT,'shots'),{recursive:true});
 const srv=await serve(),url='http://127.0.0.1:'+srv.address().port+'/index.html';
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:W,height:844}});const errs=[];
 p.on('pageerror',e=>errs.push(String(e)));p.on('dialog',d=>d.dismiss());p.setDefaultTimeout(2500);
 await p.addInitScript(r=>{try{localStorage.clear();localStorage.setItem('shrimp-music','0');}catch(e){}var raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=function(cb){return raf(function(t){cb(t*r);});};},RATE);
 await p.goto(url);await p.waitForFunction(()=>window.G&&typeof render==='function');
 await p.evaluate(src=>{window.BOTPROF=null;window.BOTKIND=true;window.NOSTORES=false;window.NOMEDIA=false;window.NEWBOT=true;window.MTR=false;window.events=[];window.snapshots={};window.actions=[];window.visits=0;window.note=function(){};window.last={};(0,eval)(src);
  window.H={err:null,stop:false};var _dr=dayRollover;window.dayRollover=function(g){var r=_dr.apply(this,arguments);if(g===G&&!H.stop){try{policy();}catch(e){H.err=String(e);}}return r;};},PLAYER);
 const tl=[],samples=[];let play=0,lastNew=0,shotN=0,seen={ob:{},tabs:{},btn:{},card:{},spot:{},note:{},toast:{}},lastWall=Date.now(),lastShot=-99,prevSig=null;
 const shot=async tag=>{const f=String(++shotN).padStart(3,'0')+'-'+Math.round(play)+'s-'+tag.replace(/[^a-z0-9]+/gi,'_').slice(0,30)+'.jpg';await p.screenshot({path:path.join(OUT,'shots',f),type:'jpeg',quality:45}).catch(()=>{});lastShot=play;return f;};
 const add=async(kind,what,s,pic)=>{const f=pic===false?'':await shot(kind+'-'+what);tl.push({t:Math.round(play),gap:Math.round(play-lastNew),day:s.day,sp:s.speed,kind,what,f});lastNew=play;};
 const t0=Date.now();let done=false,kitsAt=null;
 while((Date.now()-t0)/1000<MAXS&&!done){
  await p.waitForTimeout(1000);const now=Date.now();
  const s=await p.evaluate(()=>{var o={};function vis(e){if(typeof e==='string')e=document.getElementById(e);if(!e||e.hidden)return false;var r=e.getBoundingClientRect();return r.height>0&&r.width>0;}
   function inView(e){var r=e.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight;}
   o.day=Math.floor(G.day);o.speed=speed;o.max=maxSpeed(G);o.tab=activeTab;o.err=H.err;
   o.spot=vis('spot')?document.getElementById('spot-text').textContent.trim():'';o.after=vis('after')?document.getElementById('after-t').textContent.trim():'';
   var mc=document.getElementById('milestone-card');o.card=mc&&!mc.hidden?renderMilestone.last:null;o.cardT=o.card?document.getElementById('milestone-title').textContent:'';
   o.note=vis('noteflash')?document.getElementById('noteflash').innerText.replace(/\s+/g,' ').trim():'';o.news=vis('newsflash')?document.getElementById('newsflash').innerText.replace(/\s+/g,' ').trim():'';
   var t=document.getElementById('toast');o.toast=t&&t.textContent&&getComputedStyle(t).opacity>0.2?t.textContent.trim():'';o.ts=vis('tsheet');
   o.ob=Object.keys(G.ob||{}).filter(function(k){return G.ob[k];});
   o.tabs=Array.from(document.querySelectorAll('nav.tabs [data-tab]')).filter(vis).map(function(x){return x.textContent.replace(/\s+/g,' ').trim();});
   var pn=document.querySelector('section.panel:not([hidden])'),hd=document.querySelector('header.top');
   var bs=Array.from((pn?pn.querySelectorAll('button,input[type=range],summary'):[])).concat(Array.from(hd.querySelectorAll('button'))).filter(vis);
   function lab(x){return (x.innerText||x.getAttribute('aria-label')||x.id||'').replace(/\s+/g,' ').trim().slice(0,40);}
   var skip=function(x){return x.closest('#speed')||x.closest('nav.tabs')||x.classList.contains('qhelp')||/^(tb-mute|tb-q|tb-help|tb-me)$/.test(x.id)||x.tagName==='SUMMARY';};
   o.btns=bs.filter(function(x){return !x.disabled;}).map(lab).filter(Boolean);
   o.act=bs.filter(function(x){return !x.disabled&&!skip(x)&&inView(x);}).map(lab).filter(Boolean);
   o.glow=Array.from(document.querySelectorAll('button,.tabs [data-tab],#tankview,.card')).filter(function(x){if(!vis(x))return false;var a=getComputedStyle(x).animationName;return a&&a!=='none'&&!x.closest('#toast');}).map(function(x){return lab(x)||x.id;}).slice(0,6);
   // numbers on screen: header and the visible panel's text, the date and clock left out
   var txt=(hd.innerText+' | '+(pn?Array.from(pn.querySelectorAll('.card')).filter(function(c){return vis(c)&&inView(c);}).map(function(c){return c.innerText;}).join(' '):'')).replace(/\s+/g,' ');
   o.sig=txt.replace(/\b(day|week|year|yr|wk)\s*\d+/gi,'').replace(/\b\d{1,2} (jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*( \d{4})?/gi,'');
   o.stat=Math.round(allN(G))+' shrimp, sold '+G.stats.sold+', AED '+Math.round(G.money)+', homes '+(typeof homesShown==='function'?homesShown(G):'');o.kitsSeen=!!(G.progress.seen&&G.progress.seen.kits);return o;});
  if(s.err){console.log('player error',s.err);break;}
  // play time: the page clock runs RATE times the wall clock
  play+=(now-lastWall)/1000*RATE;lastWall=now;
  let fresh=false;
  if(s.card&&!seen.card[s.card]){seen.card[s.card]=1;await add('card',s.card+' "'+s.cardT+'"',s);fresh=true;if(s.card==='kits')kitsAt=play;}
  if(s.spot&&!seen.spot[s.spot]){seen.spot[s.spot]=1;await add('spotlight',s.spot,s);fresh=true;}
  if(s.note&&!seen.note[s.note]){seen.note[s.note]=1;await add('note',s.note,s);fresh=true;}
  if(s.news&&!seen.note[s.news]){seen.note[s.news]=1;await add('news',s.news,s);fresh=true;}
  if(s.toast&&!seen.toast[s.toast]){seen.toast[s.toast]=1;await add('toast',s.toast,s,false);}
  for(const k of s.ob)if(!seen.ob[k]){const first=!Object.keys(seen.ob).length&&!tl.length;seen.ob[k]=1;if(samples.length){await add('unlock',k,s,false);fresh=true;}}
  for(const k of s.tabs)if(!seen.tabs[k]){seen.tabs[k]=1;if(samples.length){await add('tab',k,s);fresh=true;}}
  for(const k of s.btns){const kk=k.replace(/[\d.,]+/g,'#');if(!seen.btn[kk]){seen.btn[kk]=1;if(samples.length){await add('button',k,s,false);}}}
  const busy=!!(s.card||s.spot||s.after||s.note||s.news||s.ts);
  const moved=prevSig!==null&&s.sig!==prevSig;prevSig=s.sig;
  samples.push({t:play,day:s.day,sp:s.speed,busy,fresh,glow:s.glow,moved,act:s.act,stat:s.stat,tab:s.tab});
  if(play-lastShot>=4)samples[samples.length-1].f=await shot('t');
  // answer what's on screen like a person
  if(s.spot){await p.waitForTimeout(700);await p.mouse.click(W/2,420);}
  if(s.after){await p.waitForTimeout(600);await p.click('#after-ok').catch(()=>{});}
  if(s.card){await p.waitForTimeout(900);const btn=await p.$('#milestone-card [data-act="story-choice"]:not([disabled])')||await p.$('#milestone-card [data-act="milestone-next"]:not([disabled])');if(btn)await btn.click().catch(()=>btn.evaluate(x=>x.click()));if(s.card==='kits'){await p.waitForTimeout(800);await shot('after-kits');done=true;}}
  if(s.ts){const tb=await p.$('#tsheet [data-act="ts-upg"]:not([disabled])')||await p.$('#tsheet [data-act="ts-close"]:not([disabled])')||await p.$('#tsheet [data-act="ts-later"]');if(tb)await tb.click().catch(()=>{});}
  if(!s.card&&!s.spot&&!s.after&&s.speed<s.max)await p.evaluate(m=>{var bt=document.querySelector('#speed [data-speed="'+m+'"]');if(bt&&!bt.hidden)bt.click();else setSpeed(m);},s.max);
 }
 // stretches
 const quiet=[];let cur=null;
 for(const x of samples){const q=!x.busy&&!x.fresh&&!x.glow.length;if(q){if(!cur)cur={a:x.t,d0:x.day,n:0,still:0,noact:0,stat0:x.stat,xs:[]};cur.b=x.t;cur.d1=x.day;cur.n++;if(!x.moved)cur.still++;if(!x.act.length)cur.noact++;cur.stat1=x.stat;cur.xs.push(x);}else if(cur){quiet.push(cur);cur=null;}}
 if(cur)quiet.push(cur);
 quiet.forEach(q=>{q.len=q.b-q.a;const mid=q.xs.filter(x=>x.f);q.pic=mid.length?mid[Math.floor(mid.length/2)].f:'';q.tab=q.xs[0].tab;q.acts=[...new Set(q.xs.flatMap(x=>x.act))].slice(0,10);delete q.xs;});
 quiet.sort((a,b)=>b.len-a.len);
 const noTap=samples.filter(x=>!x.busy&&!x.act.length);
 const md=['# New player timeline, first tap to the kits card ('+W+' px, play seconds at the fastest speed allowed)','','| play s | gap s | day | speed | what | picture |','|---|---|---|---|---|---|'].concat(tl.map(e=>'| '+e.t+' | '+e.gap+' | '+e.day+' | '+e.sp+'x | '+e.kind+': '+e.what.replace(/\|/g,'/').slice(0,110)+' | '+e.f+' |'));
 fs.writeFileSync(path.join(OUT,'timeline.md'),md.join('\n')+'\n');
 const qm=['# Quiet stretches (no card, spotlight, note, new thing or glowing button), longest first','','| from s | to s | length s | days | tab | samples with no number moving | samples with nothing to tap | state at start → end | what could be tapped | picture |','|---|---|---|---|---|---|---|---|---|---|']
  .concat(quiet.slice(0,12).map(q=>'| '+Math.round(q.a)+' | '+Math.round(q.b)+' | '+Math.round(q.len)+' | '+q.d0+'-'+q.d1+' | '+q.tab+' | '+q.still+' of '+q.n+' | '+q.noact+' of '+q.n+' | '+q.stat0+' → '+q.stat1+' | '+q.acts.join('; ')+' | '+q.pic+' |'));
 qm.push('','Samples with nothing tappable on screen (outside cards): '+noTap.length+' of '+samples.length+(noTap.length?', first at '+Math.round(noTap[0].t)+' s (day '+noTap[0].day+')':''));
 fs.writeFileSync(path.join(OUT,'quiet.md'),qm.join('\n')+'\n');
 fs.writeFileSync(path.join(OUT,'samples.json'),JSON.stringify({tl,samples,quiet}));
 const end=await p.evaluate(()=>({day:Math.floor(G.day),sold:G.stats.sold}));
 console.log('played '+Math.round(play)+' s of play to day '+end.day+' ('+end.sold+' sold)'+(kitsAt?', kits card at '+Math.round(kitsAt)+' s':', no kits card')+'; '+tl.length+' timeline rows, '+quiet.length+' quiet stretches; '+OUT+(errs.length?'; page errors: '+errs.join(' | '):''));
 await b.close();srv.close();process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
