// v2 moment tests (13-14 Nov, claude/shrimp-v2-plan-13nov.md and claude/shrimp-v2-choices-14nov.md). One block per milestone.
const M=require('../lib/moment.cjs');
const only=process.env.V2_ONLY?process.env.V2_ONLY.split(','):null,on=k=>!only||only.includes(k);
(async()=>{const g=await M.open({w:390});
 const A=n=>M.snap('avg',n);
 // ---- M1: the count, from the first home ----
 if(on('m1')){
  const hl=()=>g.js(()=>{var e=$('homesline');return e&&!e.hidden&&e.checkVisibility()?e.innerText.replace(/\s+/g,' ').trim():null;});
  await g.js(()=>{G=newGame();migrate(G);cache={};render();});
  M.check('M1 fresh game: no count line',await hl()===null,await hl());
  await g.load(A('milestone jar'));M.check('M1 before the jar sale: no count line',await hl()===null,await hl());
  await g.load(A('milestone sale'));M.check('M1 after the jar sale the line reads 2',/^2 of 8,200,000,000 people have a shrimp tank$/.test(await hl()||''),await hl());
  await g.load(A('first kit'));{const t=await hl()||'',n=+(t.split(' ')[0].replace(/,/g,''));M.check('M1 first kit: 3 or more',n>=3,t);}
  const h0=await g.rect('header.top');
  await g.load(A('year 4'));const last=await g.js(()=>homesShown(G));
  M.check('M1 year 4: the bar shows and the line is hidden',!!(await g.rect('#topgoal'))&&await hl()===null);
  M.check('M1 the bar number is the count (never steps down at the handover)',await g.js(()=>$('tg-n').innerText===big(homesShown(G))&&homesShown(G)>=Math.floor(G.humans)),last);
  await g.page.setViewportSize({width:360,height:844});
  await g.load(A('milestone ev_rival'));{const r=await g.js(()=>{var e=$('homesline');return {t:e.innerText,cut:e.scrollWidth>e.clientWidth+1,h:e.getBoundingClientRect().height};});
   M.check('M1 360: the line is one line and not cut',!r.cut&&r.h<20,r);}
  await g.load(A('milestone sale'));{const a=await g.rect('header.top');await g.page.mouse.click(180,500);await g.page.waitForTimeout(250);const b=await g.rect('header.top');M.check('M1 header height stable under a tap',Math.abs(a.h-b.h)<1,{a:a.h,b:b.h});}
  await g.page.setViewportSize({width:390,height:844});
 }
 // ---- M2: The line ----
 if(on('m2')){
  for(const st of ['first farm','100k kits','year 7']){await g.load(A(st));await g.tab('emp');await g.js(()=>{document.querySelectorAll('.card.shut').forEach(c=>c.classList.remove('shut'));cache={};render();});
   const r=await g.js(()=>{var num=s=>{var m=/^\s*([\d.,]+[kMBT]?)/.exec(s||'');return m?m[1]:null;},nb=[...document.querySelectorAll('#ln-nums .ln-b b')].map(b=>b.innerText),units=[...document.querySelectorAll('#ln-nums .ln-b')].map(b=>b.innerText.replace(/\s+/g,' ')),bk=nb[0],k=$('e-kitsum').innerText;{var sm=document.querySelector('#ln-nums .ln-b small');nb[0]=num(sm?sm.innerText:'');}window.__ln={units:units,bk:bk,sh:LN.v.bred},km=/of ([\d.,]+[kMBT]?) orders/.exec(k);
    return {line:nb,farm:num($('e-farmsum').innerText.replace(/^[\d.,kMB]+ farms · /,'')),pack:num($('e-staffsum').innerText.replace(/^[\d.,kMB]+ in stock · /,'')),ord:km?km[1]:null,vis:$('c-line').checkVisibility(),first:[...document.querySelectorAll('#p-emp>.card')].filter(c=>c.checkVisibility()&&c.id!=='c-homes'&&c.id!=='c-map').sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top)[0].id};});
   M.check('M2 '+st+': The line shows, first card on the tab',r.vis&&r.first==='c-line',r);
   M.check('M2 '+st+': Bred shrimp count equals the Farms header',r.line[0]===r.farm,r);
   {const u=await g.js(()=>window.__ln);M.check('10 Dec B7 '+st+': the three stations all read kits/d, Bred is its shrimp over 8 with the shrimp count under it',u.units.length===3&&u.units.every(x=>/ kits\/d/.test(x))&&/shrimp\/d$/.test(u.units[0])&&Math.abs(parseFloat(u.bk.replace(/,/g,''))*(/k$/.test(u.bk)?1e3:/M$/.test(u.bk)?1e6:/B$/.test(u.bk)?1e9:1)-u.sh/8)<=Math.max(0.06,u.sh/8*0.06),u);}
   if(r.pack)M.check('M2 '+st+': Packed equals the Making kits header',r.line[1]===r.pack,r);
   M.check('M2 '+st+': Ordered equals the Kits header',r.line[2]===r.ord,r);}
  await g.load(A('year 7'));await g.tab('emp');await g.js(()=>{$('c-line').classList.remove('shut');speed=0;render();});await g.page.waitForTimeout(300);
  const t0=await g.js(()=>LN.t);await g.page.waitForTimeout(500);const t1=await g.js(()=>LN.t);await g.js(()=>{speed=1;});await g.page.waitForTimeout(600);const t2=await g.js(()=>{speed=0;return LN.t;});
  M.check('M2 dots stand still while paused',t1===t0,{t0,t1});M.check('M2 dots move while the clock runs',t2>t1,{t1,t2});
  {const h0=(await g.rect('#c-line')).h;await g.page.click('#c-line .hd h2');await g.page.waitForTimeout(250);const h1=(await g.rect('#c-line')).h;M.check('M2 the card collapses',h1<h0-60,{h0,h1});await g.page.click('#c-line .hd h2');await g.page.waitForTimeout(250);}
  {const r=await g.js(()=>{var v0=lineView(G);G.emp.rawShrimp=(G.emp.rawShrimp||0)+packCap(G)*KIT_SHRIMP*2;G.emp.packed=0;G.kits.stock=0;G.money=-19000;cache={};render();var v=lineView(G),pk=document.querySelectorAll('#ln-nums .ln-b')[1];return {c0:v0.crates[0],c1:v.crates[0],nc:v.noCash,pk:pk.innerText.replace(/\s+/g,' '),hd:$('e-staffsum').innerText.replace(/\s+/g,' ')};});
   M.check('14 Dec the line: no breeders pile, both piles are days of work',r.c0===0&&r.c1===0,r);
   M.check('14 Dec below the cash floor with shrimp to pack: Packed and Making kits say there is no cash for materials',r.nc&&/No cash for materials/.test(r.pk)&&/Not enough cash for kit materials/.test(r.hd),r);
   const r2=await g.js(()=>{G.money=1e9;cache={};render();var pk=document.querySelectorAll('#ln-nums .ln-b')[1];return {nc:packNoCash(G),pk:pk.innerText,hd:$('e-staffsum').innerText};});
   M.check('14 Dec with cash: no cash line',!r2.nc&&!/cash/i.test(r2.pk+r2.hd),r2);}
  {await g.load(A('year 4'));const q=await g.js(()=>{var E=G.emp;G.kits.stock=0;G.money=-19000;E.loose=0;E.looseEver=0;E.looseStuck=0;var d0=Math.floor(G.day),gq=0,on=null,pos=null,kit=null;while(Math.floor(G.day)<d0+60&&gq++<20000){ensureProgress(G).queue.length=0;stepGame(G,0);var dd=Math.floor(G.day)-d0;if(on==null&&E.loose)on=dd;if(pos==null&&G.money>0)pos=dd;if(kit==null&&dd>1&&(E.soldToday||0)>0)kit=dd;}return {on,pos,kit,money:Math.round(G.money)};});
   M.check('15 Dec year 4 at -AED 19k with no kits: loose selling starts, cash is back above 0 and kits sell again within 60 d',q.on!=null&&q.on<=2&&q.pos!=null&&q.kit!=null,q);console.log('LOOSE y4',JSON.stringify(q));}
  await g.load(A('year 4'));
  {const r=await g.js(()=>{var E=G.emp;E.rawShrimp=(E.rawShrimp||0)+packCap(G)*KIT_SHRIMP*2;G.kits.stock=0;G.money=-19000;E.loose=0;E.looseEver=0;E.looseStuck=0;var d0=Math.floor(G.day),m=[],on=null,sold=0,gq=0;while(Math.floor(G.day)<d0+90&&gq++<20000){ensureProgress(G).queue.length=0;stepGame(G,0);if(on==null&&E.loose)on=Math.floor(G.day)-d0;sold+=0;if(Math.floor(G.day)%15===0&&m.length<7&&(!m.length||m[m.length-1].d!==Math.floor(G.day)-d0))m.push({d:Math.floor(G.day)-d0,money:Math.round(G.money),packed:Math.round(E.packed||0),loose:E.looseToday||0});}
    cache={};render();var row=[...document.querySelectorAll('#c-staff .item')].map(x=>x.innerText.replace(/\s+/g,' ')).find(t=>/Selling shrimp loose/.test(t))||'';return {on,m,money:Math.round(G.money),row,loose:E.loose};});
   M.check('15 Dec stuck below the cash floor: loose selling turns on by itself and shows in Making kits',r.on!=null&&r.on<=2&&/Selling shrimp loose/.test(r.row),r);
   M.info&&M.info('15 Dec loose selling from -19k over 90 d',r);console.log('LOOSE',JSON.stringify(r));
   const r3=await g.js(()=>{var b=document.querySelector('[data-act="loosetog"]');if(!b)return {nob:1};var on0=G.emp.loose;b.click();var on1=G.emp.loose;var d0=Math.floor(G.day),gq=0;while(Math.floor(G.day)<d0+3&&gq++<2000){ensureProgress(G).queue.length=0;stepGame(G,0);}return {on0,on1,after:G.emp.loose,today:G.emp.looseToday};});
   M.check('15 Dec Stop turns loose selling off and it stays off',r3.on0&&!r3.on1&&!r3.after&&!r3.today,r3);}
  {const r=await g.js(()=>{var out=[];[0,0.37,1.9,7.3].forEach(function(t){var cv=document.createElement('canvas');cv.width=119;cv.height=28;var c=cv.getContext('2d');drawLine(c,{bred:9,packed:1,sold:1,crates:[2,1,3]},t);var gy=28-5,d=c.getImageData(0,gy+1,119,1).data,xs=[],x;
      for(x=0;x<119;x++){var on=d[x*4]===0xa9&&d[x*4+1]===0x82&&d[x*4+2]===0x4f,prev=x>0&&d[(x-1)*4]===0xa9&&d[(x-1)*4+1]===0x82;if(on&&!prev)xs.push(x);}
      var below=c.getImageData(0,gy+1,119,4).data,red=0;for(var i=0;i<below.length;i+=4)if(below[i]===0xbf&&below[i+1]===0x3a)red++;
      var gaps=xs.slice(1).map(function(v,i){return v-xs[i];});out.push({xs:xs,gaps:gaps,red:red,first:Math.round(119*0.15)-4+9});});
     var cv2=document.createElement('canvas');cv2.width=119;cv2.height=28;var c2=cv2.getContext('2d');drawLine(c2,{bred:0,packed:0,sold:0,crates:[0,0,0]},1);var e=c2.getImageData(0,24,119,4).data,any=0;for(var j=0;j<e.length;j+=4)if(e[j+3]&&e[j]===0xa9)any++;return {a:out,idle:any};});
   M.check('10 Dec B6 the line: one belt of crates under the floor, evenly spaced (gaps within 2 px of each other), none left of the first station, no red dots',r.a.every(o=>o.xs.length>=4&&o.red===0&&o.xs[0]>=o.first&&Math.max(...o.gaps)-Math.min(...o.gaps.filter(g=>g<28))<=2),r.a);
   M.check('10 Dec B6 nothing moves on the belt while nothing is bred, packed or sold',r.idle===0,r.idle);}
  M.check('M2 canvas height fixed at 84',Math.abs((await g.rect('#ln-cv')).h-84)<1);
  M.check('M2 the kit price slider sits in The line',await g.js(()=>$('kit-pricerow').parentNode.id==='ln-price'&&$('kit-pricerow').checkVisibility()));
  await g.load(A('first kit'));await g.tab('emp');M.check('M2 the fixed first-50 price stays on the Kits card',await g.js(()=>$('kit-pricerow').parentNode.id!=='ln-price'));
  await g.page.setViewportSize({width:360,height:844});
  for(const st of ['first kit','year 7']){await g.load(A(st));await g.tab('emp');await g.js(()=>{$('c-line').classList.remove('shut');render();});
   const o=await g.js(()=>{var c=$('c-line'),cr=c.getBoundingClientRect();return [...c.querySelectorAll('*')].filter(e=>e.checkVisibility()&&(e.getBoundingClientRect().right>cr.right+0.5||e.scrollWidth>e.clientWidth+1&&e.tagName!=='CANVAS')).map(e=>e.id||e.className);});
   M.check('M2 360 '+st+': nothing in The line overflows',!o.length,o);}
  await g.page.setViewportSize({width:390,height:844});
  await g.load(A('year 7'));await g.tab('emp');await g.js(()=>{$('c-line').classList.remove('shut');render();});await g.tapText('#ln-nums .ln-b',/Packed/);await g.page.waitForTimeout(400);
  M.check('M2 tapping Packed goes to Making kits',await g.js(()=>{var r=$('c-staff').getBoundingClientRect();return activeTab==='emp'&&r.top<innerHeight&&r.bottom>0;}));
 }
 // ---- M3: letters ----
 if(on('m3')){
  await g.load(A('first farm'));
  {const ks=Object.keys(M.run('avg').snapshots),i0=ks.indexOf('first farm'),i1=ks.indexOf('milestone million'),all=ks.slice(i0+1,i1+1).filter(k=>/^milestone /.test(k)).map(k=>k.slice(10)),lt=await g.js(a=>a.map(k=>isLetter(k)),all),cs=all.map((k,i)=>({k,letter:lt[i]})),st=cs.filter(c=>!c.letter);M.check('M3 average run, first farm to a million: under 20 cards stop the clock (was 39)',st.length<20&&cs.length-st.length>=10,{stop:st.length,letters:cs.length-st.length,keys:st.map(c=>c.k).join(' ')});}
  const pm=M.moment('avg','card pain_heat');
  if(pm){
   const run=async(answer)=>{await g.load(pm,{card:true});return g.js((ans)=>{var p=G.progress;if(ans){storyChoose(G,'pain_heat',0);acknowledgeMilestone(G);}else mailLater(G);var o=0;
     for(var i=0;i<240;i++){while(p.queue.length){var k=p.queue[0],ch=storyChoices(G,k);if(ch)for(var j=0;j<ch.length;j++)if(storyChoose(G,k,j))break;acknowledgeMilestone(G);}stepGame(G);if(i>=120)o+=Math.max(0,kitDemand(G));}
     return {o:o/120,mail:p.mail.slice(),pm:painMult(G),blocked:progressionBlocked(G)};},answer);};
   const a=await run(false),b=await run(true);
   M.check('M3 a pain left unanswered 60 days: lower orders than answered on day 0',a.o<b.o*0.98,{left:a.o,answered:b.o});
   M.check('M3 the unanswered pain is still in Letters after 60 days, nothing picked for the player',a.mail.includes('pain_heat')&&!b.mail.includes('pain_heat'),{a:a.mail,b:b.mail});
   M.check('M3 a waiting letter does not stop the clock',!a.blocked);
   // old save: the pain card sits in queue, no mail fields
   await g.load(pm,{card:true});
   const mg=await g.js(()=>{var s=JSON.parse(JSON.stringify(G));delete s.progress.mail;delete s.progress.mailq;delete s.progress.mailOpen;delete s.progress.mailAt;s.progress.queue=['pain_heat'];migrate(s);return {q:s.progress.queue,m:s.progress.mail};});
   M.check('M3 old save with a pain card in queue loads with it in Letters',mg.m.includes('pain_heat')&&!mg.q.length,mg);
   // the player's path
   await g.load(pm,{card:true});await g.js(()=>{mailLater(G);cache={};render();});await g.tab('tank');
   M.check('M3 dot on the Kits tab while a letter waits',await g.js(()=>!$('empdot').hidden));
   await g.tab('emp');await g.js(()=>{document.querySelectorAll('.card.shut').forEach(c=>c.classList.remove('shut'));render();});
   const row=await g.text('#c-mail');M.check('M3 Letters card lists the letter with Open',/Dead on arrival/.test(row||'')&&/Open/.test(row||''),row);
   {const o=await g.js(()=>{var ids=[...document.querySelectorAll('#p-emp>.card')].filter(c=>c.checkVisibility()&&c.id!=='c-homes'&&c.id!=='c-map'&&c.id!=='business-guide'/* 26 Dec: the one-line strip can sit above both */).sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top).map(c=>c.id);return ids.slice(0,2);});M.check('M3 Letters sits under The line',o[0]==='c-line'&&o[1]==='c-mail',o);}
   M.check('M3 no card up while the letter waits',await g.rect('#milestone-card')===null);
   await g.tapText('#c-mail button',/^Open$/);await g.page.waitForTimeout(400);
   const sc=(await g.text('#milestone-scope')||'');M.check('M3 open letter: header LETTER, not time paused',/^letter$/i.test(sc),sc);
   const acts=await g.js(()=>[...document.querySelectorAll('#milestone-actions button')].map(b=>b.dataset.act));
   M.check('M3 open letter: answers plus Later, no Got it',acts.includes('mail-later')&&acts.includes('story-choice')&&!acts.includes('milestone-next'),acts);
   M.check('M3 time is paused while the letter is open',await g.js(()=>speed===0&&progressionBlocked(G)));
   await g.page.waitForTimeout(600);await g.tapText('#milestone-actions button',/^Later$/);await g.page.waitForTimeout(400);
   M.check('M3 Later closes it unanswered',await g.rect('#milestone-card')===null&&await g.js(()=>G.progress.mail.includes('pain_heat')&&!G.progress.queue.length&&!G.emp.pains.pain_heat));
   await g.tapText('#c-mail button',/^Open$/);await g.page.waitForTimeout(1100);await g.js(()=>{G.money=Math.max(G.money,1e7);render();});await g.page.waitForTimeout(700);
   await g.page.click('#milestone-actions button[data-act="story-choice"]:not([disabled])');await g.page.waitForTimeout(500);
   M.check('M3 answering takes it out of Letters',await g.js(()=>!G.progress.mail.includes('pain_heat')&&!!G.emp.pains.pain_heat));
   M.check('M3 the What happened card still comes after an answer',await g.js(()=>afterOpen()));
  }else M.skip('M3 pain','no card pain_heat moment');
  {const sm=M.moment('avg','card c_play')||M.moment('avg','card mira_teen');if(sm){await g.load(sm,{card:true});await g.page.waitForTimeout(300);const acts=await g.js(()=>[...document.querySelectorAll('#milestone-actions button')].map(b=>b.dataset.act));
    M.check('M3 a story card has no Later and says time paused',!acts.includes('mail-later')&&/time paused/i.test(await g.text('#milestone-scope')||''),acts);}}
 }
 // ---- M8: the choices ----
 if(on('m8')){
  await g.load(A('year 12'));
  {const r=await g.js(()=>({cut:projAvail(G).filter(p=>p.fk&&FORK_CUT[p.fk]).map(p=>p.id),n:['gene','land','culls','filter','data','labname'].map(fk=>forkOpts(fk).length),q:FORK_Q.filter,heart:['gene','land','culls','filter','labname'].every(fk=>forkOpts(fk).every(p=>!(p.h<0))),
     push:PROJ.filter(p=>p.c==='fork'&&['gene','land','culls','filter','data','labname'].indexOf(p.fk)>=0).filter(p=>{var f=FORK_PUSH[p.id]||{};return !Object.keys(f).some(k=>k!=='means'&&f[k]);}).map(p=>p.id)}));
   M.check('M8a the five doubled forks are never offered',!r.cut.length,r.cut);
   M.check('M8b six forks: 3, 3, 3, 2, 3, 4 answers',r.n.join()==='3,3,3,2,3,4',r.n);
   M.check('M8b the filter question is the new line',r.q==='The kit could be easier or it could last.',r.q);
   M.check('M8b no cold-heart answer on the good-against-good forks',r.heart);
   M.check('M8b every answer on the six rewritten forks moves a trait other than means',!r.push.length,r.push);}
  {const r=await g.js(()=>{var s=JSON.parse(JSON.stringify(G));s.emp.proj.shipwarm=5;migrate(s);return {kept:!!s.emp.proj.shipwarm,mat:matAdj(s)};});M.check('M8a a save that answered a cut fork keeps its effect',r.kept&&r.mat>=4,r);}
  {const r=await g.js(()=>{var s=JSON.parse(JSON.stringify(G));s.money=1e12;delete s.emp.proj.filtercart;delete s.emp.proj.filterlast;delete s.emp.proj.foodpods;delete s.emp.proj.foodopen;if(s.emp.no){delete s.emp.no.filtercart;delete s.emp.no.filterlast;}var ok=buyProj(s,'filtercart');return {ok:ok,pods:!!s.emp.proj.foodpods,food:projAvail(s).some(p=>p.fk==='food')};});M.check('M8b the filter fork takes the food fork with it',r.ok&&r.pods&&!r.food,r);}
  // a fork on screen with three answers, at 360
  {const fm=M.moment('avg','fork land');if(fm){await g.page.setViewportSize({width:360,height:844});await g.load(fm);await g.tab(fm.tab);await g.js(()=>{G.emp.proj.wasteclean=G.emp.proj.wasteclean||1;document.querySelectorAll('.card.shut').forEach(c=>c.classList.remove('shut'));cache={};render();});
    const r=await g.js(()=>{var f=[...document.querySelectorAll('.item.fork')].filter(x=>x.checkVisibility()&&x.querySelector('h3').innerText===FORK_Q.land)[0];if(!f)return null;f.scrollIntoView({block:'center'});var cr=f.closest('.card').getBoundingClientRect();return [...f.querySelectorAll('button.fopt')].map(b=>({id:b.dataset.id,over:b.getBoundingClientRect().right>cr.right+0.5||b.scrollWidth>b.clientWidth+1,t:b.innerText.replace(/\s+/g,' ')}));});
    M.check('M8b the land fork shows its three answers at 360, none cut',!!r&&r.length===3&&r.every(x=>!x.over)&&r.some(x=>/forty tenant families move/.test(x.t))&&r.some(x=>/30% fewer shrimp a day/.test(x.t)),r);await g.page.screenshot({path:'/tmp/shots/fork.png'});await g.page.setViewportSize({width:390,height:844});}else M.skip('M8b fork on screen','no fork land moment');}
  // goodbyes
  {const bm=M.find('card bye_sales',['avg','kind','strong']);if(bm){await g.load(bm,{card:true});await g.page.waitForTimeout(300);const t=await g.text('#milestone-body')||'',ls=await g.js(()=>byeOpts(G,'sales').map(o=>o[0]));
    M.check('M8d Luca asks for his own thing',/take the spreadsheet and open his own shop/.test(t),t.slice(-90));M.check('M8d Luca: the list first, Let them go last',/^Give him the list/.test(ls[0])&&/^Let them go/.test(ls[ls.length-1])&&ls.length===4,ls);}else M.skip('M8d','no card bye_sales moment');}
  {const r=await g.js(()=>['pack','sales','mgr','social'].map(k=>{var o=byeOpts(G,k);return k+':'+o.map(x=>x[2]).join('/')+':'+(PUSH['bye_'+k]||[]).length;}));M.check('M8d four goodbyes, four answers each, a push for each',r.join(' ')==='pack:bonus/loop/retrain/let:4 sales:list/bonus/study/let:4 mgr:shop/loop/mgr/let:4 social:loop5/study/bonus/let:4',r);}
  // invitations
  await g.load(A('year 2'));
  {const r=await g.js(()=>{G.me.on=1;G.me.inv={};var n0=(G.notes&&G.notes.list.length)||0,q0=G.progress.queue.length,ok=inviteOpen(G,'party1');cache={};render();return {ok:ok,note:G.notes.list.length-n0,last:G.notes.list[G.notes.list.length-1].t,q:G.progress.queue.length-q0,ring:$('tb-me').classList.contains('ring')};});
   M.check('M8c an invitation is a note, not a card, and the person button rings',r.ok&&r.note===1&&r.q===0&&r.ring&&/birthday party on Thursday/.test(r.last),r);}
  await g.tab('me');{const row=await g.text('#me-inv')||'';M.check('M8c a row with Go on the You page',/birthday party on Thursday/.test(row)&&/Go/.test(row),row);
   const top=await g.js(()=>{var cs=[...document.querySelectorAll('#p-me>.card')].filter(c=>c.checkVisibility()).sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top);return cs[0]&&cs[0].id;});M.check('M8c, v2b 3: the Grandma card is first on the You page, the row is inside it',top==='me-gp'&&await g.js(()=>$('me-inv').parentNode.id==='me-gp'),top);}
  await g.tapText('#me-inv button',/^Go$/);await g.page.waitForTimeout(400);
  M.check('M8c Go applies the go answer and shows what happened',await g.js(()=>G.emp.party&&G.emp.party[1]==='go'&&!inviteList(G).length&&afterOpen()));
  await g.load(A('year 2'));
  {const r=await g.js(()=>{G.me.on=1;G.me.inv={};inviteOpen(G,'party1');var it=G.me.inv.party1;it.d=Math.floor(G.day)-GT_CAP-1;var n=G.log.length,q=G.progress.queue.length,nn=G.notes.list.length;inviteDay(G);return {p:G.emp.party&&G.emp.party[1],left:inviteList(G).length,log:G.log.filter(x=>/Cake in the old lab/.test(x.t)).length,q:G.progress.queue.length-q,notes:G.notes.list.length-nn};});
   M.check('M8c the window closing is the busy answer, no card and no message',r.p==='busy'&&!r.left&&!r.log&&!r.q&&!r.notes,r);}
  {const r=await g.js(()=>{G.me.on=0;G.me.inv={};return inviteOpen(G,'party2');});M.check('M8c before the You page opens it stays a card',r===false);}
  // the split
  {const vm=M.find('card c_vet',['avg','kind','strong']);if(vm){await g.load(vm,{card:true});await g.page.waitForTimeout(1200);
    const t0=await g.text('#milestone-actions')||'';M.check('M8e c_vet: three rows and Send it',/Friends and family/.test(t0)&&/A vet who learns shrimp/.test(t0)&&/Stays in the company/.test(t0)&&/Keep it all in the company/.test(t0)/* 26 Dec: Send it only once something is sent */&&/100%/.test(t0),t0);
    const m0=await g.js(()=>({m:G.money,a:splitAmt(G,'c_vet')}));
    for(let i=0;i<2;i++){await g.page.click('#milestone-actions button[data-act="split"][data-j="0"][data-d="25"]');await g.page.waitForTimeout(700);}
    const pc=await g.js(()=>[...document.querySelectorAll('#milestone-actions .sp-v')].map(e=>e.innerText));M.check('M8e rows add up to 100 in steps of 25',pc.join()==='50%,0%,50%',pc);
    await g.page.click('#milestone-actions button[data-act="split-send"]');await g.page.waitForTimeout(500);
    const r=await g.js(()=>({m:G.money,sp:G.story.split&&G.story.split.c_vet,up:!$('milestone-card').hidden&&G.progress.queue[0]==='c_vet',mail:G.progress.mail.includes('c_vet')}));
    M.check('M8e Send it pays the share and closes the card',Math.abs((m0.m-r.m)-m0.a*0.5)<=Math.max(2,m0.a*0.01)&&r.sp&&r.sp[0]===0.5&&!r.up&&!r.mail,{m0,r});}else M.skip('M8e','no card c_vet moment');}
  {const bm=M.find('card c_bonus',['avg','kind','strong']);if(bm){await g.load(bm,{card:true});await g.page.waitForTimeout(400);const acts=await g.js(()=>[...document.querySelectorAll('#milestone-actions button')].map(b=>b.dataset.act+(b.dataset.i||'')));
    M.check('M8e c_bonus: the split, Send it, and the pump as its own answer',acts.includes('split-send')&&acts.includes('story-choice2')&&acts.filter(a=>/^story-choice/.test(a)).length===1&&/little bird/.test(await g.text('#milestone-actions')||''),acts);
    await g.page.setViewportSize({width:360,height:844});await g.page.waitForTimeout(300);const o=await g.js(()=>[...document.querySelectorAll('#milestone-actions *')].filter(e=>e.checkVisibility()&&e.getBoundingClientRect().right>$('milestone-card').getBoundingClientRect().right+0.5).length);M.check('M8e the split fits at 360',o===0,o);await g.page.setViewportSize({width:390,height:844});}else M.skip('M8e bonus','no card c_bonus moment');}
  // two things you say
  await g.load(A('year 12'));
  {const r=await g.js(()=>{var s=JSON.parse(JSON.stringify(G));s.story.choices=s.story.choices||{};delete s.story.choices.c_rich;delete s.story.choices.c_was;s.progress.seen.mira_teen=true;s.money=3.6e9;var a=!!milestoneConditions(s).c_rich;s.money=3.7e9;var b=!!milestoneConditions(s).c_rich,m=s.money,q=s.emp.q;var ok=[0,1,2].map(i=>{var t=JSON.parse(JSON.stringify(s));var tr0=JSON.stringify(t.tr);return storyChoose(t,'c_rich',i)&&t.money===m&&t.emp.q===q&&JSON.stringify(t.tr)!==tr0;});
     s.day=DREAM_DAYS+5;s.progress.seen.tenyears=true;['queue','wait','soon'].forEach(k=>{s.progress[k]=(s.progress[k]||[]).filter(x=>x!=='tenyears');});var w=!!milestoneConditions(s).c_was;s.progress.queue=['tenyears'];var w2=!!milestoneConditions(s).c_was;return {a,b,ok,w,w2,l:isLetter('c_rich')||isLetter('c_was'),t:[MILESTONES.c_rich.title,MILESTONES.c_was.title,storyChoices(s,'c_was').map(c=>c[0]).join('/')]};});
   M.check('M8f c_rich comes when cash first passes AED 3.67B, after mira_teen',!r.a&&r.b,r);M.check('M8f its three answers cost nothing, change nothing in the company, and move a trait',r.ok.every(x=>x),r.ok);
   M.check('M8f c_was follows the ten-year card once it has closed',r.w&&!r.w2,r);M.check('M8f both are story cards with the drafted lines',!r.l&&r.t[0]==='Mira asks'&&r.t[1]==='Ten years'&&r.t[2]==='Bigger/I don’t know yet/I miss the first tank',r.t);}
 }
 // ---- M9: for scale ----
 if(on('m9')){
  const openHelp=async(sel)=>{await g.js(()=>{var x=$('hs-x');if(x&&!$('helpsheet').hidden)x.click();});await g.page.waitForTimeout(150);await g.js(s=>{var e=document.querySelector(s);e.scrollIntoView({block:'center'});},sel);await g.page.waitForTimeout(700);await g.page.click(sel);await g.page.waitForTimeout(300);return (await g.text('#helpsheet'))||'';};
  await g.load(A('year 12'));
  {const r=await g.js(()=>({ids:Object.keys(OUT_FACTS),ok:Object.keys(OUT_FACTS).every(k=>{var f=OUT_FACTS[k];return f.id===k&&f.text&&f.src&&f.asof&&/^https:/.test(f.url);}),sim:Array.isArray(FACTS)||typeof FACTS==='object',rate:FACT_AED}));
   M.check('M9 one table, every fact has text, a source, a date and a link',r.ok&&r.ids.join()==='rich,bill,oxfam,shrimp,mangrove'&&r.rate===3.6725,r);}
  // money sheet, live
  await g.js(()=>{G.money=5e8;cache={};render();openFin();});await g.page.waitForTimeout(300);
  M.check('M9 Money sheet: nothing under AED 1B',!(/Outside the game/.test(await g.text('#finsheet')||'')));
  await g.js(()=>{G.money=869e9*3.6725*0.009;cache={};render();});await g.page.waitForTimeout(300);
  {const t=await g.text('#fs-out')||'';M.check('M9 Money sheet over AED 1B: the line, the percent computed from cash, source and date',/Outside the game/i.test(t)&&/The richest person on Earth has USD 869B\. You have 0\.9% of that\./.test(t)&&/Forbes \(Elon Musk\), 1 Nov 2026\./.test(t),t);}
  await g.js(()=>{G.money=869e9*3.6725*0.25;cache={};render();});await g.page.waitForTimeout(300);
  M.check('M9 the percent follows the cash',/You have 25% of that/.test(await g.text('#fs-out')||''),await g.text('#fs-out'));
  await g.js(()=>closeFin());
  // the two one-line notes, once each
  {const r=await g.js(()=>{G.opt.facts={};G.notes={list:[],seen:0};/* the list is capped at 30 */G.money=3.6e9;var n0=G.notes.list.length;factNotes();var a=G.notes.list.length-n0;G.money=3.7e9;factNotes();factNotes();var b=G.notes.list.slice(n0).map(x=>x.k+': '+x.t);G.money=32e9;factNotes();factNotes();var c=G.notes.list.slice(n0).map(x=>x.k+': '+x.t);return {a,b,c};});
   M.check('M9 the billion-dollar note comes once, when cash first passes AED 3.67B',r.a===0&&r.b.length===1&&r.b[0]==='fact: You have a billion dollars. Forbes counted 3,428 people who do. (Forbes billionaires list, March 2026)',r);
   M.check('M9 the 1% note comes once, at AED 31.9B',r.c.length===2&&r.c[1]==='fact: You have 1% of what the richest person on Earth has. (Forbes (Elon Musk), 1 Nov 2026)',r.c);}
  // no fact while a card with answers is open
  {const cm=M.find('card c_play',['avg','kind','strong'])||M.find('card mira_teen');if(cm){await g.load(cm,{card:true});await g.js(()=>{G.opt.facts={};G.money=4e9;render();});await g.page.waitForTimeout(400);
    const r=await g.js(()=>({card:!$('milestone-card').hidden,note:!$('noteflash').hidden&&$('noteflash').dataset.k==='fact',txt:/Outside the game|Forbes|Oxfam|Rethink|FAO/.test($('milestone-card').innerText)}));
    M.check('M9 no fact on or over a card with answers',r.card&&!r.note&&!r.txt,r);}}
  // quit eating shrimp ? and the Mangroves ?
  await g.load(A('year 7'));
  {const t=await openHelp('#earthline');M.check('M9 the quit-eating-shrimp ? has the Rethink Priorities line with its range and date',/Outside the game/i.test(t)&&/About 440 billion farmed shrimp are killed for food each year/.test(t)&&/Rethink Priorities \(ranges 300 to 620 billion; 6\.5 to 66 trillion\), 2023\./.test(t),t.slice(-260));
   M.check('M9 the game count and the real count are in different sentences',!/quit eating shrimp[^.]*440 billion|440 billion[^.]*quit eating/.test(t));}
  await g.load(A('year 10'));if(await g.tab('world')!==false){await g.js(()=>{document.querySelectorAll('.card.shut').forEach(c=>c.classList.remove('shut'));render();});
   if(await g.rect('#coin-card')){const hb=await g.js(()=>{var b=document.querySelector('#coin-card .hd .qhelp, #coin-card .hd [data-help], #coin-card .hd button');return b?(b.id||(b.id='v2-coin-q')):null;});
    if(hb){const t=await openHelp('#'+hb);M.check('M9 the Mangroves ? has the FAO line with source and date',/Shrimp ponds caused 31% of the world’s mangrove loss from 2000 to 2010 and 21% from 2010 to 2020\. 677,000 hectares were lost in those twenty years\. 393,000 grew\./.test(t)&&/FAO, The World’s Mangroves 2000 to 2020, July 2023\./.test(t),t.slice(-300));}else M.skip('M9 mangroves','no ? on the card');}else M.skip('M9 mangroves','coast card not shown at year 10');}
  // hard part
  {const hm=M.find('hard poor',['avg','kind','strong'])||M.find('hard goal',['avg']);if(hm){await g.load(hm);
    const r=await g.js(()=>{var out={};HARD.forEach(function(gr){var P=(hardOf(G).g||{})[gr.id]||{};(gr.ops||gr.o||[]).forEach(function(o){var c=hardCost(G,o);var h=hardOptRow(gr,o,P,false);var m=/data-ht="([^"]*)"/.exec(h);var ht=m?m[1]:'';if(c>0&&!out.cost)out.cost={c:c,ht:ht,pct:factPct(c/FACT_AED,OUT_FACTS.bill.usd)};if(gr.id==='poor'&&!out.poor)out.poor=ht;if(!(c>0)&&gr.id!=='poor'&&!out.free)out.free=ht;});});return out;}).catch(e=>({err:String(e)}));
    if(r.err||!r.cost)M.skip('M9 hard part','could not build rows: '+(r.err||'no priced option'));else{
     M.check('M9 hard part: a priced option has the billionaires line, percent computed from its price',r.cost.ht.indexOf('The world’s billionaires hold USD 20.1 trillion between them. This is '+r.cost.pct+' of it.')>=0&&/Forbes billionaires list, March 2026\./.test(r.cost.ht),r.cost);
     M.check('M9 hard part: the Too poor options carry the Oxfam line, attributed',/Oxfam’s estimate to lift 3\.8 billion people above USD 8\.30 a day: USD 1\.65 trillion a year\./.test(r.poor||'')&&/Oxfam, Nov 2025\./.test(r.poor||''),(r.poor||'').slice(-200));
     if(r.free!=null)M.check('M9 hard part: an option with no price and outside Too poor has no fact',!/Outside the game/.test(r.free),r.free.slice(-120));}}else M.skip('M9 hard part','no hard moment');}
 }
 // ---- M6: the game answers back ----
 if(on('m6')){
  // 1. that worked
  await g.load(A('year 2'));
  {const r=await g.js(()=>{var p=G.progress;G.lev={};G.kits.sold=Math.max(G.kits.sold,60);var step=function(n){for(var i=0;i<n*4;i++){while(p.queue.length){var k=p.queue[0],ch=storyChoices(G,k);if(ch)for(var j=0;j<ch.length;j++)if(storyChoose(G,k,j))break;acknowledgeMilestone(G);}stepGame(G);}};
     step(2);var n0=G.log.length,pr=G.kitPrice;G.kitPrice=pr+60;step(9);var a=G.log.filter(x=>/^Price \d+\. Orders [\d.,kM]+ → [\d.,kM]+ a day\.$/.test(x.t)).map(x=>x.t);G.kitPrice=pr;step(9);var b=G.log.filter(x=>/^Price \d+\. Orders/.test(x.t)).length;return {a:a,b:b,pr:pr+60,done:G.lev.price&&G.lev.price.done};});
   M.check('M6.1 seven days after the first price move: one line, Price N. Orders a → b a day.',r.a.length===1&&r.a[0].indexOf('Price '+r.pr+'. ')===0&&r.done===1,r);M.check('M6.1 once per lever: a later move says nothing in Recent events',r.b===1,r);}
  {const r=await g.js(()=>{G.lev={};var s=JSON.parse(JSON.stringify(G));delete s.lev;migrate(s);return !!s.lev&&typeof leverDay==='function'&&Object.keys(LEVERS).join()==='price,breed,dens,qc';});M.check('M6.1 four levers, migrate default',r);}
  // 2. return address
  await g.load(A('year 12'));
  {const r=await g.js(()=>{var s=JSON.parse(JSON.stringify(G));s.money=1e12;s.emp.later=[];delete s.emp.proj.landwet;delete s.emp.proj.landfarm;delete s.emp.proj.landsmall;if(s.emp.no){delete s.emp.no.landwet;}var ok=buyProj(s,'landwet');var it=s.emp.later.filter(x=>/wetland/.test(x.t))[0];if(!it)return {ok:ok};var R=rip(s),n0=R.log.length+((R.pend||[]).length);s.day=it.d+1;laterDay(s);var all=JSON.stringify(R.log.slice(-3))+JSON.stringify(R.pend||[])+JSON.stringify((s.notes||{list:[]}).list.slice(-2));return {ok:ok,sl:it.sl,sd:it.sd,yr:gtDate(it.sd).getUTCFullYear(),hit:all.indexOf('You drained the wetland since '+gtDate(it.sd).getUTCFullYear()+'. The birds that used to stop')>=0};});
   M.check('M6.2, v2b 6: a later bill carries the choice (a sentence where it has a since phrase) and its year',r.ok&&r.sl==='The wetland, the herons move'&&r.hit,r);}
  {const r=await g.js(()=>{var s=JSON.parse(JSON.stringify(G));s.money=1e12;s.emp.later=[];s.emp.staff.pack=5;s.emp.staff.lines=1;if(s.emp.byeDone)delete s.emp.byeDone.pack;var ok=storyChoose(s,'bye_pack',1),it=(s.emp.later||[]).filter(x=>/Kiki/.test(x.t))[0];return {ok:ok,sl:it&&it.sl};});
   M.check('M6.2 a story answer tags its later line, price stripped from the label',r.ok&&r.sl==='Keep her to watch the machines',r);}
  // 3. the million card
  {const mm=M.find('card million',['avg','kind','strong']);if(mm){await g.load(mm,{card:true});await g.page.waitForTimeout(300);
    const r=await g.js(()=>{var M0=G.me,f=G.stats.ownFrom||0,n=M0&&M0.gt?M0.gt.log.filter(x=>x.k==='missed'&&x.d!=null&&x.d>=f).length:0;return {on:!!(M0&&M0.on),n:n,vis:M0?M0.visits|0:0,body:$('milestone-body').innerText};});
    const want=!r.on?null:r.n>0?'You missed '+r.n+' of her days since the farm. Her years has the dates.':r.vis>0?'You have been to see her '+r.vis+' time'+(r.vis===1?'':'s')+'.':null;
    M.check('M6.3 the million card ends with what her timeline counted, and only that',want?r.body.trim().endsWith(want):!/You missed|been to see her/.test(r.body),{want,tail:r.body.slice(-90),r:{n:r.n,vis:r.vis,on:r.on}});
    const off=await g.js(()=>{G.me.on=0;return MILESTONES.million.more(G);});M.check('M6.3 no line before the You page is open',off==='');}else M.skip('M6.3','no card million moment');}
  // 4. one of sixteen and the readout
  {const wm=M.snap('kind','win')||M.snap('strong','win');if(wm){await g.load(wm,{card:true});await g.js(()=>{G.progress.queue=['win'];renderMilestone.last=null;render();});await g.page.waitForTimeout(500);
    const r=await g.js(()=>{var c=$('milestone-card'),one=c.querySelector('.end-one'),rows=[...c.querySelectorAll('.ro-row')],id=endingPick(G),v=traitVals(G),name=c.querySelector('.end-name');
      return {id:id,one:one?one.innerText:null,after:one&&name&&name.nextElementSibling===one,rows:rows.map(x=>x.dataset.tr+':'+x.querySelector('.ro-a').innerText+'/'+x.querySelector('.ro-b').innerText+':'+x.querySelector('.ro-bar b').style.left),v:v,txt:(c.querySelector('.ro')||{}).innerText||'',n:Object.keys(ENDINGS).length};});
    const fam=String(r.id).split('_')[0],pair={empire:'Company first, your own people.',network:'Company first, strangers far away.',garden:'Life first, loves living things.',drift:'Life first, your own people.',question:'Curious.'}[fam];
    M.check('M6.4 under the ending title: One of N endings (N counted from ENDINGS, 18 today), and the pair that picked the family',r.after&&r.one==='One of '+({16:'sixteen',18:'eighteen'}[r.n]||r.n)+' endings. '+pair,r.one);
    M.check('M6.4 How you played: six rows, a word at each end, no numbers',r.rows.length===6&&r.rows.map(x=>x.split(':')[1]).join(' | ')==='company first/life first | by the book/whatever works | curious/growth first | shrimp are loved/shrimp are stock | strangers far away/your own people | careful/bold'&&!/\d/.test(r.txt),r.rows);
    const ok=r.rows.every(x=>{const [k,,l]=x.split(':'),val=Math.max(-1,Math.min(1,r.v[k]||0)),pos=Math.round(((k==='risk'?1:-1)*val+1)/2*100);return l===pos+'%';});
    M.check('M6.4 each dot sits where traitVals puts it',ok,{rows:r.rows,v:r.v});
    await g.page.setViewportSize({width:360,height:844});await g.page.waitForTimeout(300);const o=await g.js(()=>{var c=$('milestone-card').getBoundingClientRect();return [...document.querySelectorAll('.ro-row span')].filter(e=>e.getBoundingClientRect().right>c.right||e.scrollWidth>e.clientWidth+1).length;});M.check('M6.4 the readout fits at 360',o===0,o);await g.page.setViewportSize({width:390,height:844});}else M.skip('M6.4','no win snapshot');}
  // 5. where you were
  await g.load(A('milestone pain_inbox')||A('year 4'));
  {const r=await g.js(()=>({a:resumeDue(Date.now()-11*60000),b:resumeDue(Date.now()-9*60000),c:resumeDue(0)}));M.check('M6.5 only after more than ten minutes away',r.a&&!r.b&&!r.c,r);}
  {await g.js(()=>{if(!G.progress.mail.length)G.progress.mail=['pain_inbox'];speed=1;resumeShow();});await g.page.waitForTimeout(700);
   const t=await g.text('#after')||'',r=await g.js(()=>({day:Math.floor(G.day).toLocaleString('en-US'),homes:homesShown(G).toLocaleString('en-US'),last:G.log.slice(-2).map(x=>x.t.replace(/ · /g,', ').replace(/\s+/g,' ').trim()),mail:G.progress.mail.map(k=>MILESTONES[k].title),sp:speed}));
   M.check('M6.5 the sheet: the day, the homes count, the last two events, the letters, Carry on',/^Where you were/i.test(t)&&t.indexOf('Day '+r.day)>=0&&t.indexOf(r.homes)>=0&&r.last.every(x=>t.indexOf(x)>=0)&&r.mail.every(x=>t.indexOf(x)>=0)&&/Carry on$/.test(t),{t,r});
   M.check('M6.5 play waits under it',r.sp===0);
   await g.page.click('#after-ok');await g.page.waitForTimeout(300);M.check('M6.5 Carry on closes it and the popup is its old self again',await g.js(()=>$('after').hidden&&$('after-ok').textContent==='Go on'&&$('after').querySelector('.scope-label').textContent==='What happened'));}
 }
 // ---- M4: the homes picture ----
 if(on('m4')){
  const first=(t)=>g.js(t=>{var cs=[...document.querySelectorAll('#p-'+t+'>.card')].filter(c=>c.checkVisibility()).sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top);return cs[0]&&cs[0].id;},t);
  await g.js(()=>{G=newGame();migrate(G);cache={};render();});M.check('M4 fresh game: no Homes card',await g.rect('#c-homes')===null);
  await g.load(A('milestone sale'));await g.tab('market');await g.page.waitForTimeout(200);
  {const r=await g.js(()=>({n:homesShown(G),lit:HOMES.lit,sc:HOMES.scale,cap:$('hm-sum').innerText,nocap:!$('hm-cap')&&!/\d/.test($('c-homes').innerText),h:$('hm-cv').getBoundingClientRect().height}));
   M.check('M4 right after the jar sale: Homes at the top of Trade, 2 lit windows, Your building',await first('market')==='c-homes'&&r.n===2&&r.lit===2&&r.sc===1&&r.cap==='Your building'&&r.nocap&&Math.abs(r.h-120)<1,r);}
  {const r=await g.js(()=>{var cv=document.createElement('canvas');cv.width=110;cv.height=40;var c=cv.getContext('2d'),a=[];for(var n=1;n<=16;n++){drawHomes(c,1,n,G.hseed,0);var d=c.getImageData(0,0,110,40).data,red=0;for(var i=0;i<d.length;i+=4)if(d[i]===0xbf&&d[i+1]===0x3a&&d[i+2]===0x2b)red++;a.push(red/20);}
     var o=homesOrder(16,G.hseed,[13,5]);return {a:a,o0:o[0],o1:o[1]};});
   M.check('M4 scale 1: lit windows equal the count, 1 to 16 (each window 4 by 5 px)',r.a.every((x,i)=>x===i+1),r.a);M.check('M4 your window first, the third floor next',r.o0===13&&r.o1===5,r);}
  for(const st of ['kits unlocked','first kit']){await g.load(A(st));await g.tab('emp');await g.page.waitForTimeout(150);const r=await g.js(()=>({n:homesShown(G),lit:HOMES.lit,sc:HOMES.scale,vis:$('c-homes').checkVisibility(),h:$('hm-cv').getBoundingClientRect().height}));
   M.check('M4 '+st+': Homes first on Kits, lit windows equal the count',r.vis&&await first('emp')==='c-homes'&&r.lit===r.n&&Math.abs(r.h-120)<1,r);}
  await g.load(A('first kit'));await g.tab('emp');
  {const r=await g.js(()=>{var out={};G.stats.loose=0;G.opt.hnote=G.opt.hscale=1;/* 10 Dec A1: loose sales alone can reach the street by the first kit */render();G.humans=40;render();out.s2={n:homesShown(G),lit:HOMES.lit,sc:HOMES.scale,cap:$('hm-sum').innerText,nocap:!$('hm-cap')&&!/\d/.test($('c-homes').innerText),h:$('hm-cv').getBoundingClientRect().height,note:G.notes.list[G.notes.list.length-1].t};
     G.humans=3;render();out.back={sc:HOMES.scale,lit:HOMES.lit,n:homesShown(G)};G.humans=5000;render();out.s3={sc:HOMES.scale,lit:HOMES.lit,cap:$('hm-sum').innerText,nocap:!$('hm-cap')&&!/\d/.test($('c-homes').innerText),h:$('hm-cv').getBoundingClientRect().height};G.humans=10;render();out.back2=HOMES.scale;return out;});
   M.check('M4 scale 2 from 17 homes: Your street, lit windows equal the count, one note',r.s2.sc===2&&r.s2.lit===r.s2.n&&r.s2.cap==='Your street'&&r.s2.nocap&&r.s2.note==='The picture is your street now.',r.s2);
   M.check('M4 the scale never goes back',r.back.sc===2&&r.back.lit===r.back.n&&r.back2===3,r);
   M.check('M4 scale 3 from 201 homes: Abu Dhabi, one lit pixel is 100 homes',r.s3.sc===3&&r.s3.lit===50&&r.s3.cap==='Abu Dhabi'&&r.s3.nocap,r.s3);
   M.check('M4 the canvas height is the same at every scale',Math.abs(r.s2.h-120)<1&&Math.abs(r.s3.h-120)<1);}
  {const r=await g.js(()=>{var out=[];[1,12345,987654321,G.hseed].forEach(function(seed){var f=homesFloors(seed),cv=document.createElement('canvas');cv.width=119;cv.height=40;var c=cv.getContext('2d');HOMES.blinkAt=0;var lit=drawHomes(c,2,200,seed,0),d=c.getImageData(0,0,119,40).data,ink=0,red=0;
      for(var i=0;i<d.length;i+=4){if(d[i]===0x22&&d[i+1]===0x20&&d[i+2]===0x1b)ink++;if(d[i]===0xbf&&d[i+1]===0x3a&&d[i+2]===0x2b)red++;}
      out.push({f:f.join(),sum:f.reduce(function(a,b){return a+b;},0),min:Math.min.apply(null,f),max:Math.max.apply(null,f),kinds:f.filter(function(x,i){return f.indexOf(x)===i;}).length,ink:ink,red:red,lit:lit});});return out;});
   M.check('10 Dec B5 the street: buildings of different heights (3 to 8 floors, 200 windows), every roof one 1 px line (90 ink px, was a block 1 to 4 px thick), 200 red at 200 homes',r.every(x=>x.sum===50&&x.min>=3&&x.max<=8&&x.kinds>=3&&x.ink===90&&x.red===200&&x.lit===200),r);}
  {const r=await g.js(()=>{var o={},h=function(s){G.opt.hscale=s;return helpText($('c-homes')).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();};o.a=h(1);o.b=h(2);o.c=h(3);return o;});
   M.check('10 Dec B3 Homes help at the building: one line, no street, no Abu Dhabi',r.a==='Every red window is a home with a shrimp tank.',r.a);
   M.check('10 Dec B3 Homes help at the street adds only the street line',/^Every red window is a home with a shrimp tank\. This is your street now\.$/.test(r.b)&&!/Abu Dhabi/.test(r.b),r.b);
   M.check('10 Dec B3 Homes help at Abu Dhabi adds only its own line',/^Every red window is a home with a shrimp tank\. This is Abu Dhabi now, one red dot is 100 homes\.$/.test(r.c)&&!/street/.test(r.c),r.c);}
  {const h0=(await g.rect('#c-homes')).h;await g.page.click('#c-homes .hd h2');await g.page.waitForTimeout(250);M.check('M4 the card collapses',(await g.rect('#c-homes')).h<h0-80);await g.page.click('#c-homes .hd h2');await g.page.waitForTimeout(200);}
  await g.load(A('first farm'));await g.tab('emp');{const a=await g.rect('#c-homes');await g.js(()=>{['dxb','uae'].forEach(r=>{if(!regOpen(G,r))G.emp.regions.push(r);});cache={};render();});M.check('M4 once the UAE region is open the Homes card is gone',!!a&&await g.rect('#c-homes')===null&&await g.js(()=>regOpen(G,'uae')));}
  await g.page.setViewportSize({width:360,height:844});await g.load(A('first kit'));await g.tab('emp');{const o=await g.js(()=>{var c=$('c-homes'),cr=c.getBoundingClientRect();return [...c.querySelectorAll('*')].filter(e=>e.checkVisibility()&&e.getBoundingClientRect().right>cr.right+0.5).length;});M.check('M4 nothing in Homes overflows at 360',o===0,o);}
  await g.page.setViewportSize({width:390,height:844});
 }
 // ---- M5: the map ----
 if(on('m5')){
  const S=M.run('avg').snapshots,names=Object.keys(S),withUae=names.filter(k=>/^year \d+$/.test(k)&&S[k].emp.regions.indexOf('uae')>=0);
  const early=withUae[0],late=withUae[Math.min(withUae.length-1,3)];
  for(const st of [early,late,'year 12']){await g.load(A(st));const r=await g.js(()=>{var v=mapView(G),s=0;Object.keys(v.regs).forEach(k=>{s+=v.regs[k].owners;});var mr=mapRegs(v),s2=0;Object.keys(mr).forEach(k=>{s2+=mr[k].owners;});return {s:s,s2:s2,h:Math.floor(G.humans),n:Object.keys(v.regs).length,open:G.emp.regions.length};});
   M.check('M5 '+st+': owners over the regions add up to the world count',Math.abs(r.s-r.h)<=1&&Math.abs(r.s2-r.h)<=1&&r.n===r.open,r);}
  // the script is async: the list until it mounts
  await g.load(A(late));await g.tab('emp');await g.js(()=>{cache={};render();});
  {const r=await g.js(()=>({rm:!!window.RMAP,cap:$('mp-cap').innerText,vis:$('c-map').checkVisibility(),first:[...document.querySelectorAll('#p-emp>.card')].filter(c=>c.checkVisibility()).sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top).slice(0,2).map(c=>c.id),reg:$('c-reg').classList.contains('shut'),homes:$('c-homes').hidden}));
   M.check('M5 before the map script loads the card lists the open regions',!r.rm&&r.vis&&/UAE/.test(r.cap),r);
   M.check('M5 Map is the first card on the company tab, The line second, Homes gone',r.first.join()==='c-map,c-line'&&r.homes,r.first);
   M.check('M5 the Regions rows are folded by default',r.reg);}
  await g.page.addScriptTag({path:require('path').join(__dirname,'..','..','shrimp','region-map.js')});await g.js(()=>{cache={};render();});await g.page.waitForTimeout(700);await g.js(()=>{render();});
  {const r=await g.js(()=>{var t0=RM.tintOf('uae'),h=G.humans;G.humans=h*6;render();var t1=RM.tintOf('uae');G.humans=h;render();return {t0:t0,t1:t1,shown:RM.shown().length,cap:$('mp-cap').innerText,h:$('rmap').getBoundingClientRect().height};});
   M.check('M5 mounted: open regions tinted, redder when a larger share has a tank',r.t0>0&&r.t1>r.t0&&r.shown>0&&r.cap===''&&r.h>100,r);}
  {const r=await g.js(()=>{var out={};(G.fin||[]).slice(-7).forEach(d=>{d._ks=0;});G.kits.stock=0;render();out.badge=[...document.querySelectorAll('#mp-ov .mp-badge')].map(b=>b.innerText);out.crate0=RM.crateOn();G.kits.stock=Math.max(10,kitDemand(G))*8;render();out.badge2=document.querySelectorAll('#mp-ov .mp-badge').length;out.crate1=RM.crateOn();return out;});
   M.check('M5 orders ahead of kits and no stock: a waiting badge',r.badge.length>=1&&r.badge.every(t=>/^[\d.,]+[kMB]? waiting$/.test(t))&&!r.crate0,r);
   M.check('M5 stock over a week of orders: no badge, crates at the farm',r.badge2===0&&r.crate1,r);}
  // tap a region
  {const pt=await g.js(()=>{$('c-map').scrollIntoView({block:'center'});var id=G.emp.regions.map(mapId).filter(x=>x!=='uae').pop()||'uae',q=RM.point(id),r=$('rmap').getBoundingClientRect();var p=q;if(id!=='uae'){for(var dy=0;dy<12&&RM.hit(p[0],p[1])!==id;dy++){p=[q[0]+(dy%2?dy:-dy),q[1]+(dy>5?2:0)];}}return {id:id,hit:RM.hit(p[0],p[1]),x:r.left+p[0]/RMAP.W*r.width,y:r.top+p[1]/RMAP.H*r.height,sy:scrollY};});
   await g.page.waitForTimeout(700);const p2=await g.js(([q])=>{var r=$('rmap').getBoundingClientRect();return {x:r.left+q.px*r.width,y:r.top+q.py*r.height,sy:scrollY};},[{px:0,py:0}]);
   const pos=await g.js(id=>{var q=RM.point(id),p=q;if(id!=='uae'){for(var k=0;k<40&&RM.hit(p[0],p[1])!==id;k++)p=[q[0]+((k%5)-2)*1.5,q[1]+(Math.floor(k/5)-4)*1.5];}var r=$('rmap').getBoundingClientRect();return {x:r.left+p[0]/RMAP.W*r.width,y:r.top+p[1]/RMAP.H*r.height,sy:scrollY,hit:RM.hit(p[0],p[1])};},pt.id);
   await g.page.mouse.click(pos.x,pos.y);await g.page.waitForTimeout(350);
   const r=await g.js(()=>{var i=$('mp-info');return {vis:i.checkVisibility(),t:i.innerText.replace(/\s+/g,' '),top:i.getBoundingClientRect().top,sy:scrollY};});
   M.check('M5 tapping an open region opens its sheet under the tap, the page does not move',pos.hit===pt.id&&r.vis&&/people · [\d.]+% have a tank · [\d.]+% want one · [\d.]+% know you/.test(r.t)&&r.top>=pos.y&&r.top<pos.y+40&&Math.abs(r.sy-pos.sy)<1,{pt,pos,r});
   await g.tapText('#mp-info button',/^Close$/);await g.page.waitForTimeout(250);M.check('M5 Close shuts the sheet',await g.rect('#mp-info')===null);
   const nx=await g.js(()=>{var nr=nextRegion(G);if(!nr)return null;var id=mapId(nr.id),q=RM.point(id),p=q;for(var k=0;k<40&&RM.hit(p[0],p[1])!==id;k++)p=[q[0]+((k%5)-2)*1.5,q[1]+(Math.floor(k/5)-4)*1.5];var r=$('rmap').getBoundingClientRect();return {id:id,name:nr.name,x:r.left+p[0]/RMAP.W*r.width,y:r.top+p[1]/RMAP.H*r.height,hit:RM.hit(p[0],p[1])};});
   if(nx&&nx.hit===nx.id){await g.page.waitForTimeout(650);await g.page.mouse.click(nx.x,nx.y);await g.page.waitForTimeout(350);const t=await g.text('#mp-info')||'',b=await g.js(()=>{var x=document.querySelector('#mp-info button[data-act="region"]');return x?{dis:x.disabled,t:x.innerText}:null;});
    M.check('M5 a closed region shows its people, Not open, and the Open button with its price (grey says why)',t.indexOf(nx.name)===0&&/people\. Not open\./.test(t)&&!!b&&/^Open · /.test(b.t.replace(/\s+/g,' '))&&(!b.dis||/Needs |Crew on the wells/.test(t)),{t,b});await g.tapText('#mp-info button',/^Close$/);await g.page.waitForTimeout(250);}else M.skip('M5 closed region','every region open or its point not found');}
  // a pin for a letter with a place
  {await g.js(()=>{G.progress.queue=[];G.progress.mail=['pain_moss'];G.progress.mailOpen=null;delete G.emp.pains.pain_moss;render();});await g.page.waitForTimeout(700);const pin=await g.rect('#mp-ov .mp-pin');M.check('M5 a letter about a place puts a pin on the map',!!pin,pin);
   if(pin){await g.page.mouse.click(pin.x+pin.w/2,pin.y+pin.h/2);await g.page.waitForTimeout(400);M.check('M5 tapping the pin opens the letter',await g.js(()=>G.progress.queue[0]==='pain_moss'&&G.progress.mailOpen==='pain_moss'&&!$('milestone-card').hidden));await g.js(()=>{mailLater(G);render();});}}
  await g.page.setViewportSize({width:360,height:844});await g.js(()=>{cache={};render();});await g.page.waitForTimeout(300);
  {const o=await g.js(()=>{var c=$('c-map'),cr=c.getBoundingClientRect();return [...c.querySelectorAll('.mp-info *,.mp-cap,.hd *')].filter(e=>e.checkVisibility()&&e.getBoundingClientRect().right>cr.right+0.5).length+(document.documentElement.scrollWidth>innerWidth?1:0);});M.check('M5 nothing in the Map card overflows at 360',o===0,o);}
  await g.page.setViewportSize({width:390,height:844});
 }
 // ---- v2b 1: one word for the count, people ----
 if(on('b1')){
  await g.load(A('first kit'));await g.tab('emp');
  {const r=await g.js(()=>{G.humans=42;cache={};render();return {line:$('homesline').innerText.replace(/\s+/g,' ').trim(),cap:$('hm-sum').innerText,nocap:!$('hm-cap')&&!/\d/.test($('c-homes').innerText),title:$('c-homes').querySelector('.hd h2').innerText,bar:$('topgoal').querySelector('small').innerText,n:homesShown(G)};});
   M.check('v2b 1 the header line says people',r.line===r.n.toLocaleString('en-US')+' of 8,200,000,000 people have a shrimp tank',r.line);
   M.check('10 Dec B4 no count under the Homes picture (the header has it), the card header names the scale',r.cap==='Your street'&&r.nocap&&r.title==='Homes',r);
   M.check('v2b 1 the goal bar says people too',/people have a shrimp tank/.test(r.bar),r.bar);}
  M.check('v2b 1 no line in the header or the Homes card says N homes',await g.js(()=>!/\d homes\b/.test($('homesline').innerText+$('c-homes').innerText)));
 }
 // ---- v2b 2: the endings count comes from one place ----
 if(on('b2')){
  {const fs=require('fs'),path=require('path'),src=fs.readFileSync(process.env.MOMENT_HTML||path.join(__dirname,'..','..','shrimp','index.html'),'utf8');
   const hits=(src.match(/[^\n]{0,40}\b(16|sixteen|17|seventeen)\s+(possible\s+)?endings[^\n]{0,20}/gi)||[]);
   M.check('v2b 2 no text in the game file says 16 or sixteen endings',hits.length===0,hits);
   M.check('v2b 2 the count word is written in one function only',(src.match(/'eighteen'/g)||[]).length===1&&/function endCountWord\(\)/.test(src));}
  await g.load(A('year 2'));
  {const r=await g.js(()=>({n:Object.keys(ENDINGS).length,w:endCountWord(),one:endOneHTML(G,'empire_good')}));
   M.check('v2b 2 the ending line uses the count of ENDINGS (eighteen today)',r.n===18&&r.w==='eighteen'&&r.one.indexOf('One of eighteen endings.')>=0,r);
   const r2=await g.js(()=>{var k='zz_test';ENDINGS[k]={id:k};var w=endCountWord(),o=endOneHTML(G,'empire_good');delete ENDINGS[k];return {w:w,ok:o.indexOf('One of nineteen endings.')>=0};});
   M.check('v2b 2 one more ending in the table and the line says nineteen',r2.w==='nineteen'&&r2.ok,r2);}
 }
 // ---- v2b 3: invitations inside the Grandma card ----
 if(on('b3')){
  await g.load(A('year 2'));
  for(const k of ['party1','c_wedding']){
   const r=await g.js((k)=>{G.me.on=1;G.me.inv={};G.me.inv[k]={d:Math.floor(G.day)};if(G.opt.shut)G.opt.shut.megp=false;$('me-gp').classList.remove('shut');cache={};selectTab('me');render();
     var cs=[...document.querySelectorAll('#p-me>.card')].filter(c=>c.checkVisibility()).sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top),gp=$('me-gp'),kids=[...gp.children].filter(c=>c.checkVisibility());
     return {list:inviteList(G),first:cs[0]&&cs[0].id,k0:kids[0]&&kids[0].className,k1:kids[1]&&kids[1].id,txt:$('me-inv').innerText,cards:cs.map(c=>c.id).filter(i=>i==='me-inv').length};},k);
   M.check('v2b 3 '+k+': the Grandma card is first on the You page',r.first==='me-gp'&&r.cards===0,r);
   M.check('v2b 3 '+k+': the invitation is the first row inside it, with Go',r.k0==='hd'&&r.k1==='me-inv'&&/Go/.test(r.txt)&&r.list.indexOf(k)>=0,r);}
  {const r=await g.js(()=>{$('me-gp').classList.add('shut');var a=$('me-inv').checkVisibility(),b=$('me-gplace').checkVisibility()||$('me-send').checkVisibility();$('me-gp').classList.remove('shut');G.me.inv={};cache={};render();return {inv:a,rest:b,gone:$('me-inv').hidden};});
   M.check('v2b 3 a folded Grandma card still shows an open invitation, nothing else',r.inv&&!r.rest,r);
   M.check('v2b 3 no invitation: no row',r.gone,r);}
  await g.page.setViewportSize({width:360,height:844});
  {const o=await g.js(()=>{G.me.inv={c_wedding:{d:Math.floor(G.day)}};cache={};render();var c=$('me-gp'),cr=c.getBoundingClientRect();return [...$('me-inv').querySelectorAll('*')].filter(e=>e.checkVisibility()&&e.getBoundingClientRect().right>cr.right+0.5).length;});M.check('v2b 3 the row fits at 360',o===0,o);}
  await g.page.setViewportSize({width:390,height:844});
 }
 // ---- v2b 4: letters say who wrote ----
 if(on('b4')){
  await g.load(A('first farm'));await g.tab('emp');
  {const r=await g.js(()=>{var ks=Object.keys(PAINS).concat(LETTERS),key={pain_heat:/courier/,pain_inbox:/messages|answer/,pain_pack:/packers/,pain_moss:/moss supplier/,pain_payout:/payment company/,pain_permit:/ministry/,ev_paper:/local paper/,ev_ai:/delivery startup/,ev_school:/teacher/,ev_marine:/[Mm]arine biologists/,c_survey:/biologist in Taiwan/,c_strain:/farm/,c_feed:/lab/,c_box:/lab/,c_kyoto:/meeting in Kyoto/,c_bare:/lab/,c_glass:/lab/,c_permit:/ministries/,c_cash:/bank/,c_inspect:/inspector/,c_rivers:/river agencies/,c_prison:/shrimp liberation group/,c_green:/engineers/,buyout:/Fishfood Holdings/,coin_offer:/climate fund/};
    var bad=[],wf=0,nf=[];ks.forEach(function(k){var m=MILESTONES[k],f=mailFrom(k);if(!f){nf.push(k);return;}wf++;var b=typeof m.body==='function'?m.body(G):String(m.body);if(!key[k]||!key[k].test(b)||f.length>26)bad.push(k);});return {bad:bad,wf:wf,nf:nf,story:mailFrom('ev_mira')+mailFrom('c_bonus')};});
   M.check('v2b 4 every sender is in its own card text and short',r.bad.length===0&&r.wf>=20,r);
   M.check('v2b 4 cards with no clear sender have none, stories have none',r.nf.length>0&&r.story==='',r.nf);}
  {const r=await g.js(()=>{var p=G.progress;p.mail=[];p.mailq=[];p.mailAt={};p.queue.length=0;G.notes.list=[];G.notes.seen=0;p.queue.push('pain_heat');mailRoute(G);var a=G.notes.list.slice(-1)[0],la=G.log.slice(-1)[0].t;p.queue.push('c_many');mailRoute(G);var b=G.notes.list.slice(-1)[0];cache={};render();
     return {a:a,la:la,b:b,rows:[...document.querySelectorAll('#ml-body .ml-row')].map(e=>e.innerText.replace(/\s+/g,' ').trim())};});
   M.check('v2b 4 the note carries the sender, the log line says it',r.a.k==='letter'&&r.a.f==='the courier'&&/^A letter from the courier: Dead on arrival/.test(r.la),r);
   M.check('v2b 4 a letter with no clear sender: title only',r.b.k==='letter'&&!r.b.f,r.b);
   M.check('v2b 4 the Letters row shows the sender under the title',r.rows.some(t=>/^Dead on arrival From the courier · Today Open$/.test(t))&&r.rows.some(t=>/^Too many shrimp Today Open$/.test(t)),r.rows);}
  {const r=await g.js(()=>{G.notes.seen=0;NOTE_LAST=0;var out=[];for(var i=0;i<2;i++){$('noteflash').hidden=true;$('newsflash').hidden=true;NOTE_LAST=0;if(G.progress)G.progress.lastAck=-1e9;var s0=G.notes.seen;var x=G.notes.list[s0];var e=$('noteflash');e.hidden=false;setT('nt-mast','');e.hidden=true;updateNotes();out.push({seen:G.notes.seen>s0,m:$('nt-mast').innerText});}return out;});
   const shown=r.filter(x=>x.seen);
   M.check('v2b 4 banner: A letter from the courier, then A letter',shown.length===2?(/^A letter from the courier$/i.test(shown[0].m)&&/^A letter$/i.test(shown[1].m)):false,r);}
  await g.page.setViewportSize({width:360,height:844});
  {const o=await g.js(()=>{G.progress.mail=['c_prison','c_survey','coin_offer'];cache={};render();var c=$('c-mail'),cr=c.getBoundingClientRect();return [...c.querySelectorAll('.ml-row *')].filter(e=>e.checkVisibility()&&(e.getBoundingClientRect().right>cr.right+0.5||(e.tagName==='P'&&e.scrollWidth>e.clientWidth+1))).length;});M.check('v2b 4 the longest senders fit the row at 360',o===0,o);}
  await g.page.setViewportSize({width:390,height:844});
 }
 // ---- v2b 5: the price where she looks for it ----
 if(on('b5')){
  const vis=()=>g.js(()=>{var e=$('kit-pricego');return e&&e.checkVisibility()?e.innerText.trim():null;});
  await g.load(A('first kit'));await g.tab('emp');M.check('v2b 5 first 50 kits: the slider is on the Kits card, no price line',await vis()===null&&await g.js(()=>$('kit-pricerow').parentNode.id!=='ln-price'));
  for(const st of ['first farm','year 7']){await g.load(A(st));
   const kt=await g.js(()=>{var t=mkMode(G)?'promote':'emp';selectTab(t);['c-kits','c-line'].forEach(function(i){$(i).classList.remove('shut','queued');});if(G.opt.shut){G.opt.shut.kits=false;G.opt.shut.line=false;}G.kitPrice=450;cache={};render();return {t:t,kits:$('c-kits').closest('.panel').id,line:$('c-line').closest('.panel').id};});
   await g.page.waitForTimeout(200);const t=await vis();
   M.check('v2b 5 '+st+': the Kits card has one line, Price AED 450',t==='Price AED 450'&&await g.js(()=>$('kit-pricego').closest('.card').id==='c-kits'&&$('kit-pricerow').parentNode.id==='ln-price'),{t,kt});
   await g.js(()=>{$('kit-pricego').scrollIntoView({block:'center'});});await g.page.waitForTimeout(700);
   {const b=await g.rect('#kit-pricego');await g.page.mouse.click(b.x+b.w/2,b.y+b.h/2);}await g.page.waitForTimeout(500);
   const r=await g.js(()=>{var top=document.querySelector('.top').getBoundingClientRect().bottom,s=$('s-kitPrice').getBoundingClientRect();return {tab:activeTab,sl:s.top>=top-1&&s.bottom<=innerHeight&&$('s-kitPrice').checkVisibility(),lineTop:Math.round($('c-line').getBoundingClientRect().top-top)};});
   M.check('v2b 5 '+st+' ('+(kt.kits===kt.line?'same tab':'other tab')+'): a tap goes to The line, the slider is on screen',r.tab==='emp'&&r.sl,r);}
  await g.page.setViewportSize({width:360,height:844});await g.load(A('year 7'));
  {const o=await g.js(()=>{selectTab(mkMode(G)?'promote':'emp');$('c-kits').classList.remove('shut');G.kitPrice=600;cache={};render();var e=$('kit-pricego'),c=$('c-kits').getBoundingClientRect(),r=e.getBoundingClientRect();return {ok:r.right<=c.right+0.5&&r.height<26,t:e.innerText};});M.check('v2b 5 one line at 360',o.ok&&o.t==='Price AED 600',o);}
  await g.page.setViewportSize({width:390,height:844});
 }
 // ---- v2b 6: the return address as a sentence ----
 if(on('b6')){
  await g.load(A('year 12'));
  {const r=await g.js(()=>{var s=JSON.parse(JSON.stringify(G));s.money=1e12;s.emp.later=[];var out={};
     var fire=function(it){var R=rip(s);s.day=it.d+1;var n0=JSON.stringify(R.log)+JSON.stringify(R.pend||[]);laterDay(s);return JSON.stringify(R.log.slice(-4))+JSON.stringify(R.pend||[])+JSON.stringify((s.notes||{list:[]}).list.slice(-3));};
     /* a story answer with a since phrase */
     later(s,10,'A shrimp farm’s crew drilled three new wells for the town upriver.',null,'You sent the farm crew to drill');var a=s.emp.later[0];a.sl='Send them';a.sd=Math.floor(s.day);var yr=gtDate(a.sd).getUTCFullYear();s=JSON.parse(JSON.stringify(s));a=s.emp.later[0];out.kept=a.sn;out.a=fire(a).indexOf('You sent the farm crew to drill since '+yr+'. A shrimp farm’s crew drilled three new wells')>=0;
     /* no phrase written: label (year) */
     s.emp.later=[{d:Math.floor(s.day)+5,t:'Some line.',sl:'Some label',sd:Math.floor(s.day)}];var y2=gtDate(s.emp.later[0].sd).getUTCFullYear();out.b=fire(s.emp.later[0]).indexOf('Some label ('+y2+'). Some line.')>=0;
     /* no choice behind it: the old line alone */
     s.emp.later=[{d:Math.floor(s.day)+5,t:'Lonely line.'}];var o=fire(s.emp.later[0]);out.c=o.indexOf('Lonely line.')>=0&&o.indexOf('). Lonely')<0&&o.indexOf('. Lonely line')<0;return out;});
   M.check('v2b 6 a choice with a since phrase prints "<since> since <year>. <old line>", kept over a save',r.a&&r.kept==='You sent the farm crew to drill',r);
   M.check('v2b 6 no phrase written: label (year)',r.b,r);M.check('v2b 6 a line with no choice behind it is unchanged',r.c,r);}
  {const r=await g.js(()=>{var s=JSON.parse(JSON.stringify(G));s.money=1e12;s.emp.later=[];var c=s.story.choices;delete c.ev_marine;var ok=storyChoose(s,'ev_marine',0),it=s.emp.later.filter(x=>/marine survey is out/.test(x.t))[0];return {ok:ok,sn:it&&it.sn,sl:it&&it.sl};});
   M.check('v2b 6 a story answer carries its phrase and its label',r.ok&&r.sn==='You sent the marine survey'&&!!r.sl,r);}
  {const fs=require('fs'),path=require('path'),src=fs.readFileSync(process.env.MOMENT_HTML||path.join(__dirname,'..','..','shrimp','index.html'),'utf8');
   const ph=[];src.replace(/(?:since|sn):'((?:[^'\\]|\\.)*)'/g,(m,p)=>{ph.push(p);return m;});src.replace(/later\([A-Za-z]+,[^;]*?,'(You[^']*|Your[^']*)'\)/g,(m,p)=>{ph.push(p);return m;});
   const bad=ph.filter(p=>p.length>46||/[.!,]$/.test(p)||!/^[A-Z]/.test(p)||/—|–/.test(p));
   M.check('v2b 6 every since phrase is short, starts with a capital, no full stop, no dash ('+ph.length+')',ph.length>=25&&bad.length===0,bad);}
 }
 // ---- v2b 7: that worked, later moves go to the card's ? ----
 if(on('b7')){
  await g.load(A('year 2'));
  {const r=await g.js(()=>{var p=G.progress;G.lev={};G.kits.sold=Math.max(G.kits.sold,60);var step=function(n){for(var i=0;i<n*4;i++){while(p.queue.length){var k=p.queue[0],ch=storyChoices(G,k);if(ch)for(var j=0;j<ch.length;j++)if(storyChoose(G,k,j))break;acknowledgeMilestone(G);}stepGame(G);}};
     var cntL=function(){return G.log.filter(x=>/^Price \d+\. Orders/.test(x.t)).length;},pr=G.kitPrice;step(2);G.log.length=0;G.kitPrice=pr+60;step(9);var first=G.lev.price.last,l1=cntL();G.log.length=0;G.kitPrice=pr+20;step(9);var second=G.lev.price.last,l2=cntL();G.kitPrice=pr-30;step(9);var third=G.lev.price.last,l3=cntL();
     cache={};selectTab('emp');render();var card=leverCard('price'),h=helpText($(card)),hk=card==='c-kits'?'':helpText($('c-kits'));return {pr:pr,first:first,second:second,third:third,l1:l1,l2:l2,l3:l3,card:card,inHelp:h.indexOf(third)>=0,old:h.indexOf(second)>=0||h.indexOf(first)>=0,other:hk.indexOf(third)>=0,n:(h.match(/lev-last/g)||[]).length};});
   M.check('v2b 7 the first move still makes one Recent events line',r.l1===1&&r.first&&r.first.indexOf('Price '+(r.pr+60)+'. ')===0,r);
   M.check('v2b 7 later moves: nothing in Recent events, the same kind of line kept',r.l2===0&&r.l3===0&&/^Price \d+\. Orders [\d.,kM]+ → [\d.,kM]+ a day\.$/.test(r.third)&&r.third.indexOf('Price '+(r.pr-30)+'. ')===0&&r.second.indexOf('Price '+(r.pr+20)+'. ')===0,r);
   M.check('v2b 7 the ? of the card with the slider shows the latest one only',r.inHelp&&!r.old&&r.n===1&&!r.other,r);}
  {await g.js(()=>{var c=$(leverCard('price'));c.classList.remove('shut');cache={};render();c.scrollIntoView({block:'center'});});await g.page.waitForTimeout(700);
   const b=await g.js(()=>{var q=$(leverCard('price')).querySelector('.hd .qhelp');var r=q&&q.getBoundingClientRect();return r?{x:r.left+r.width/2,y:r.top+r.height/2}:null;});
   if(b)await g.page.mouse.click(b.x,b.y);await g.page.waitForTimeout(300);
   const t=await g.js(()=>$('helpsheet').hidden?null:$('hs-b').innerText);M.check('v2b 7 tapping the ? shows the line',!!b&&!!t&&/Price \d+\. Orders/.test(t),t);await g.js(()=>{var x=$('hs-x');if(x)x.click();});}
  {const r=await g.js(()=>{G.lev={breed:{done:1,last:'Breeders 1 a liter. Shrimp 40 → 55.'},dens:{done:1,last:'Shrimp a rack 80%. Bred 1,200 → 1,050 a day.'},qc:{done:1,last:'Quality checks strict. Sick kits 4% → 2%.'}};return {b:helpText($('sellcard')).indexOf('Breeders 1 a liter')>=0,d:helpText($('c-farms')).indexOf('Shrimp a rack 80%')>=0,q:helpText($('qccard')).indexOf('Quality checks strict')>=0,none:helpText($('c-staff')).indexOf('lev-last')<0};});
   M.check('v2b 7 Breeders, Shrimp a rack and QC strictness each in their own card\'s ?',r.b&&r.d&&r.q&&r.none,r);}
  {const r=await g.js(()=>{var s=JSON.parse(JSON.stringify(G));s.lev={price:{done:1}};migrate(s);return !s.lev.price.last;});M.check('v2b 7 an old save with the first line done has no latest line until the next move',r);}
 }
 // ---- v2b 8: map numbers differ by region, the region's shop row in its sheet ----
 if(on('b8')){
  for(const st of ['year 4','year 7','year 12']){await g.load(A(st));
   const r=await g.js(()=>{var before=JSON.stringify(G),v=mapView(G),same=JSON.stringify(G)===before,ks=Object.keys(v.regs),s=0,over=[];ks.forEach(function(k){s+=v.regs[k].owners;if(v.regs[k].owners>v.regs[k].people||v.regs[k].owners<0)over.push(k);});
     var now=Math.floor(G.day),rd=G.emp.regDay||{},age=function(k){return Math.min(MAP_AGE,now-(rd[k]!=null?rd[k]:0)+1);},sh=function(k){return v.regs[k].owners/v.regs[k].people;},bad=[];
     ks.forEach(function(a){ks.forEach(function(b){if(age(a)>age(b)*1.02&&!(sh(a)>sh(b)))bad.push(a+'>'+b);if(age(a)===age(b)&&Math.abs(sh(a)-sh(b))>Math.max(1e-6,2/Math.min(v.regs[a].people,v.regs[b].people)))bad.push(a+'='+b);});});
     return {same:same,s:s,h:Math.floor(G.humans),over:over,bad:bad,n:ks.length,ages:ks.map(age),sh:ks.map(function(k){return +sh(k).toFixed(5);})};});
   M.check('v2b 8 '+st+': owners over the regions add up to floor(G.humans)',r.s===r.h&&r.over.length===0,r);
   M.check('v2b 8 '+st+': a region open longer has a larger share, same age the same share',r.bad.length===0,r);
   M.check('v2b 8 '+st+': mapView changes nothing in the save',r.same);}
  M.check('v2b 8 the Map ? says how a region gets its share (population and how long it has been open)',await g.js(()=>{var h=typeof HELP['c-map']==='function'?HELP['c-map']():HELP['c-map'];return /by its population and how long it has been open\./.test(h)&&!/share by population\./.test(h);}));
  await g.load(A('year 4'));
  {const r=await g.js(()=>{var s=JSON.parse(JSON.stringify(G));s.emp.regions=['auh','dxb','uae','gcc','mena'];s.emp.regDay={dxb:0,uae:0,gcc:0,mena:Math.floor(s.day)-9};s.humans=3e7;var v=mapView(s),t=0;Object.keys(v.regs).forEach(function(k){t+=v.regs[k].owners;});
     return {t:t,o:Object.keys(v.regs).map(function(k){return [k,v.regs[k].owners,v.regs[k].people];}),capped:v.regs.auh.owners<=v.regs.auh.people&&v.regs.gcc.owners<=v.regs.gcc.people,newer:v.regs.mena.owners/v.regs.mena.people<v.regs.gcc.owners/v.regs.gcc.people,one:(function(){var z=JSON.parse(JSON.stringify(s));z.humans=1;var w=mapView(z),q=0;Object.keys(w.regs).forEach(function(k){q+=w.regs[k].owners;});return q;})()};});
   M.check('v2b 8 a young big region and old small ones: no region has more owners than people, the sum holds',r.t===3e7&&r.capped&&r.newer&&r.one===1,r);}
  await g.load(A('year 7'));await g.tab('emp');if(!await g.js(()=>!!window.RMAP))await g.page.addScriptTag({path:require('path').join(__dirname,'..','..','shrimp','region-map.js')});await g.js(()=>{G.ob.eproj=1;G.ob.eshops=1;/* the bot buys stores without the Shops card ever being revealed; a player can't */$('c-map').classList.remove('shut');cache={};render();});await g.page.waitForTimeout(700);await g.js(()=>{render();});
  {const r=await g.js(()=>{var v=mapView(G),mr=mapRegs(v),ids=Object.keys(mr).filter(function(m){return REGIONS.some(function(r){return regOpen(G,r.id)&&mapId(r.id)===m;});}),id=ids[ids.length-1];MAPSEL={id:id,y:40};cache.mapinfo=null;render();var inf=$('mp-info');
     return {on:storesOn(G),id:id,rows:[...inf.querySelectorAll('.mp-shops .srow')].map(e=>e.innerText.replace(/\s+/g,' ').trim()),regs:REGIONS.filter(function(r){return regOpen(G,r.id)&&mapId(r.id)===id;}).map(function(r){return r.name;}),link:[...inf.querySelectorAll('.btns .btn')].map(e=>e.innerText.trim()),btn:(function(){var b=inf.querySelector('.mp-shops [data-act="stores"]');return b?{r:b.dataset.r,dis:b.disabled}:null;})(),
       same:(function(){var a=inf.querySelector('.mp-shops .srow'),d=document.createElement('div'),r0=REGIONS.filter(function(r){return regOpen(G,r.id)&&mapId(r.id)===id;})[0];d.innerHTML=storeRowHTML(G,r0);var src=updateEmpire.toString();return !!a&&a.textContent===d.textContent&&src.indexOf('storeRowHTML(G,r)')>=0;})()};});
   M.check('v2b 8 an open region\'s sheet has its own shop row and still the link to the Shops card',r.on&&r.rows.length===r.regs.length&&r.rows.every((t,i)=>t.indexOf(r.regs[i])===0)&&r.link.indexOf('Shops')>=0&&r.link.indexOf('Close')>=0,r);
   M.check('v2b 8 the row is the Shops card\'s row for that region',r.same,r);
   if(r.btn&&!r.btn.dis){const n0=await g.js((id)=>storeN(G,id),r.btn.r);await g.js(()=>{$('mp-info').scrollIntoView({block:'center'});});await g.page.waitForTimeout(800);const b=await g.rect('#mp-info .mp-shops [data-act="stores"]');await g.page.mouse.click(b.x+b.w/2,b.y+b.h/2);await g.page.waitForTimeout(400);
    const n1=await g.js((id)=>storeN(G,id),r.btn.r);M.check('v2b 8 the Open button in the sheet opens stores in that region',n1>n0,{n0,n1});}
   else{const ok=await g.js(()=>{var s=JSON.parse(JSON.stringify(G));return typeof storeRowHTML==='function';});M.check('v2b 8 the sheet row has no live button here (full or no cash), row still shown',ok&&r.rows.length>0,r);}}
  {const r=await g.js(()=>{var s0=G.kits.sold;G.kits.sold=10;MAPSEL={id:'uae',y:40};var h=mapInfoHTML(G,'uae',mapView(G),mapRegs(mapView(G)));G.kits.sold=s0;return h.indexOf('mp-shops')<0;});M.check('v2b 8 no shop row in the sheet before shops are open',r);}
  await g.page.setViewportSize({width:360,height:844});await g.js(()=>{MAPSEL={id:'uae',y:40};cache={};render();});await g.page.waitForTimeout(300);
  {const o=await g.js(()=>{var c=$('c-map'),cr=c.getBoundingClientRect();return [...c.querySelectorAll('.mp-info *')].filter(e=>e.checkVisibility()&&e.getBoundingClientRect().right>cr.right+0.5).length;});M.check('v2b 8 the sheet with shop rows fits at 360',o===0,o);}
  await g.page.setViewportSize({width:390,height:844});
 }
 // ---- v2b 9: kits sooner was tried and reverted; the gates and prices it touched are as they were ----
 if(on('b9')){
  await g.load(A('milestone sale'));
  {const r=await g.js(()=>{var s=JSON.parse(JSON.stringify(G));s.tanks[0].cycledAt=0;s.stats.sold=500;var o={unlock:KIT_UNLOCK,room:KIT_ROOM,cost:NEW_TANK_COST.join(),gear:tankGear(s)};
     s.money=150+capitalReserve(s);o.noGear=addTank(s);s.money=150+tankGear(s)+capitalReserve(s);o.withGear=addTank(s);s.stats.t2Born=0;s.tanks.forEach(function(t){t.had=1;if(!t.pop.length)t.pop.push({age:40,n:5,g:50});});s.tanks[0].volTier=1;s.tanks[0].vol=40;o.vol=stockedVol(s);o.before=kitsOpen(s);s.stats.t2Born=5;o.after=kitsOpen(s);
     var a=newTank(0),b=newTank(1);a.pop=[{age:100,n:30,g:50}];a.clutches=[{due:99,f:5,g:50}];b.seeded=1;b.clutches=[];moveShrimp(s,a,b,10);o.eggs=b.clutches.length;return o;});
   M.check('26 Dec KIT_UNLOCK 120 (was 200), tank prices unchanged; 10 Dec A2 KIT_ROOM 0',r.unlock===120&&r.room===0&&r.cost==='0,150,150',r);
   M.check('v2b 9 tank 2 still needs the cash for its feeder and water changer (the tried change is reverted)',r.gear===310&&r.noGear===false&&r.withGear===true,r);
   M.check('10 Dec A2 kits no longer wait for tank 2\'s first baby (200 sold opens them)',r.before===true&&r.after===true&&r.vol>=60,r);
   M.check('v2b 9 moved shrimp carry no clutches into a seeded tank (the tried change is reverted)',r.eggs===0,r);}
 }
 // ---- v2b 11: Rethink the goal on the ten-year card ----
 if(on('b11')){
  const ten=async()=>{await g.load(A('year 7'));await g.js(()=>{var p=G.progress;['queue','wait','soon'].forEach(k=>{if(p[k])p[k].length=0;});delete p.seen.tenyears;G.day=DREAM_DAYS-0.25;G.step=3;stepGame(G);TEN_GOAL=0;cache={};render();});await g.page.waitForTimeout(700);};
  await ten();
  {const r=await g.js(()=>({q:G.progress.queue[0],open:hardOpen(G),btns:[...document.querySelectorAll('#milestone-actions button')].map(b=>b.innerText.trim()),body:$('milestone-body').innerText}));
   M.check('v2b 11 the ten-year card (before the hard part) has Got it and Rethink the goal',r.q==='tenyears'&&!r.open&&r.btns.join('|')==='Got it|Rethink the goal'&&/You can keep going/.test(r.body),r);}
  await g.tapText('#milestone-actions button',/^Rethink the goal$/);await g.page.waitForTimeout(1000);
  {const r=await g.js(()=>({t:[...document.querySelectorAll('#milestone-actions .ten-goals .item')].map(e=>e.innerText.replace(/\s+/g,' ').trim()),want:HARD_GOALS.map(x=>x.t),q:G.progress.queue[0],over:[...document.querySelectorAll('#milestone-actions *')].filter(e=>e.checkVisibility()&&e.getBoundingClientRect().right>$('milestone-card').getBoundingClientRect().right+0.5).length}));
   M.check('v2b 11 it shows the hard part\'s four choices, the current one marked',r.t.length===4&&r.t.every((t,i)=>t.indexOf(r.want[i])===0)&&/Current/.test(r.t[0])&&r.q==='tenyears'&&r.over===0,r);}
  await g.tapText('#milestone-actions button',/^Back$/);await g.page.waitForTimeout(1000);
  M.check('v2b 11 Back returns to the card, nothing changed',await g.js(()=>G.progress.queue[0]==='tenyears'&&hardOf(G).goal==='home'&&!!document.querySelector('#milestone-actions [data-act="ten-goal"]')));
  await g.tapText('#milestone-actions button',/^Rethink the goal$/);await g.page.waitForTimeout(1000);
  {const b=await g.js(()=>{var e=document.querySelector('#milestone-actions [data-act="ten-pick"][data-id="want"]'),r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};});await g.page.mouse.click(b.x,b.y);await g.page.waitForTimeout(500);
   const r=await g.js(()=>({goal:hardOf(G).goal,ten:hardOf(G).ten,q:G.progress.queue.indexOf('tenyears'),won:!!G.emp.won,log:G.log.some(x=>/New goal: every home that wants one/.test(x.t)),seen:!!G.progress.seen.tenyears}));
   M.check('v2b 11 Every home that wants one: the goal changes, the card closes, the game goes on',r.goal==='want'&&r.ten===1&&r.q<0&&!r.won&&r.log,r);
   const r2=await g.js(()=>{var s=JSON.parse(JSON.stringify(G));migrate(s);s.humans=HARD_AT+1;hardDay(s);var t=hardTarget(s);migrate(s);return {open:hardOpen(s),goal:s.emp.hard.goal,less:t<WORLD,ask:s.emp.hard.goalOk==null};});
   M.check('v2b 11 the goal holds when the hard part opens later, and the hard part still asks first',r2.open&&r2.goal==='want'&&r2.less&&r2.ask,r2);}
  await ten();await g.tapText('#milestone-actions button',/^Rethink the goal$/);await g.page.waitForTimeout(1000);
  {const tap=async()=>{const b=await g.js(()=>{var e=document.querySelector('#milestone-actions [data-act="ten-pick"][data-id="none"]'),r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,t:e.innerText.trim()};});await g.page.mouse.click(b.x,b.y);await g.page.waitForTimeout(700);return b.t;};
   const t1=await tap(),mid=await g.js(()=>({won:!!G.emp.won,t:document.querySelector('#milestone-actions [data-act="ten-pick"][data-id="none"]').innerText.trim()}));const t2=await tap();
   const r=await g.js(()=>({won:!!G.emp.won,q:G.progress.queue[0],title:$('milestone-title')?$('milestone-title').innerText:'',wt:hardWinTitle(G)}));
   {const e=await g.js(()=>{try{var h=endingHTML(G);return {n:h.length,stop:h.indexOf('You stopped counting')>=0,every:/Every home (on Earth )?has/.test(h)};}catch(x){return {err:String(x)};}});M.check('v2b 11 the ending page builds for a game stopped at ten years and does not say every home has a tank',e.n>500&&!e.every,e);}
   M.check('v2b 11 Stop counting takes two taps, then the game ends (the last chapter, then the ending) under its own title',t1==='Choose'&&!mid.won&&mid.t==='Tap again'&&r.won&&(r.q==='win'||r.q==='lastchap')&&r.wt==='Stop counting',{t1,mid,t2,r});}
  await g.load(A('year 7'));
  {const r=await g.js(()=>{var a=tenGoal(G,'want'),s=JSON.parse(JSON.stringify(G));s.day=DREAM_DAYS+1;s.progress.queue=['c_many'];var b=tenGoal(s,'want');s.progress.queue=['tenyears'];s.day=100;var c=tenGoal(s,'want');return {a:a,b:b,c:c,d:hardSetGoal(G,'want')};});
   M.check('v2b 11 only from the ten-year card: no other way to change the goal before the hard part',r.a===false&&r.b===false&&r.c===false&&r.d===false,r);}
  await g.page.setViewportSize({width:360,height:844});await ten();await g.tapText('#milestone-actions button',/^Rethink the goal$/);await g.page.waitForTimeout(1000);
  {const o=await g.js(()=>{var c=$('milestone-card').getBoundingClientRect();return [...document.querySelectorAll('#milestone-actions *')].filter(e=>e.checkVisibility()&&(e.getBoundingClientRect().right>c.right+0.5||(e.tagName==='BUTTON'&&e.scrollWidth>e.clientWidth+1))).length;});M.check('v2b 11 the four choices fit at 360',o===0,o);}
  await g.js(()=>{TEN_GOAL=0;});await g.page.setViewportSize({width:390,height:844});
 }
 // ---- v2b 10: the You page later is not redone, meReady is as it was ----
 if(on('b10')){
  await g.load(A('year 2'));
  {const r=await g.js(()=>{var h=function(s){var x=5381;for(var i=0;i<s.length;i++)x=((x<<5)+x+s.charCodeAt(i))|0;return x;};var s=JSON.parse(JSON.stringify(G)),t=s.tanks[0];t.feeder=1;t.autoWC=1;s.kits.sold=1;var a=meReady(s);s.kits.sold=0;s.emp.farms={};var b=meReady(s);t.autoWC=0;s.kits.sold=5;var c=meReady(s);return {h:h(meReady.toString()),a:a,b:b||farmBuilt(s),c:c};});
   M.check('v2b 10 meReady is byte for byte the function of b7d4af8',r.h===-1245349920,r.h);
   M.check('v2b 10 the You page opens when Tank 1 feeds and changes water itself and a kit is sold, no staff needed',r.a===true&&r.c===false,r);}
 }
 // ---- v2b 12: left alone ----
 if(on('b12')){
  await g.load(A('year 7'));
  {const r=await g.js(()=>{var h=function(s){var x=5381;for(var i=0;i<s.length;i++)x=((x<<5)+x+s.charCodeAt(i))|0;return x;};var s=JSON.parse(JSON.stringify(G));s.emp.staff.mgr=3;var o=byeOpts(s,'mgr').map(function(x){return x[0];}).join(' | ');
     return {rich:OUT_FACTS.rich.text,src:OUT_FACTS.rich.src,bonus:isLetter('c_bonus'),split:!!SPLITS.c_bonus,inLetters:LETTERS.indexOf('c_bonus'),gema:o,newest:regionName(s),pains:h(JSON.stringify(PAINS,function(k,v){return typeof v==='function'?v.toString():v;})),line:h(drawLine.toString()),homes:h(drawHomes.toString()),ph:/PLACEHOLDER ART/.test(document.documentElement.innerHTML)};});
   M.check('v2b 12 the richest person is not named in the line (the name stays in the source)',!/Musk|Elon/.test(r.rich)&&/Musk/.test(r.src),r.rich);
   M.check('v2b 12 c_bonus is a story card, not a letter',r.bonus===false&&r.inLetters<0&&r.split,r);
   M.check('v2b 12 Gema\'s region is the newest open one',r.gema.indexOf('Make her head of '+r.newest)>=0,r.gema);
   M.check('v2b 12 the pains (the three with a cheap dodge too) are the table of b7d4af8',r.pains===-1814879247,r.pains);
   M.check('v2b 12 the placeholder art functions are as 10 Dec B5 (street) and B6 (belt) left them',r.line===1869504942&&r.homes===745280486&&r.ph,r);}
 }
 // ---- v2b 13: late saves to test with, ?dev=hard and ?dev=mid ----
 if(on('b13')&&!require('fs').existsSync(require('path').join(__dirname,'..','..','shrimp','dev-hard.json')))console.log('SKIP b13: dev-hard.json is off this branch (main), run it on shrimp-v2');
 else if(on('b13')){
  const fs=require('fs'),path=require('path'),http=require('http'),dir=path.join(__dirname,'..','..','shrimp');
  const sw=fs.readFileSync(path.join(dir,'sw.js'),'utf8'),hard=JSON.parse(fs.readFileSync(path.join(dir,'dev-hard.json'),'utf8')),mid=JSON.parse(fs.readFileSync(path.join(dir,'dev-mid.json'),'utf8'));
  M.check('v2b 13 neither dev file is in sw.js',!/dev-hard|dev-mid/.test(sw));
  M.check('v2b 13 dev-hard.json is a v2 save (letters and lever state) from before the hard part, under 300 kB',!!hard.progress&&Array.isArray(hard.progress.mail)&&!!hard.lev&&!hard.emp.hard&&fs.statSync(path.join(dir,'dev-hard.json')).size<300*1024,{day:hard.day,mail:hard.progress&&hard.progress.mail});
  M.check('v2b 13 dev-mid.json is year 7 of the average run under 300 kB',Math.floor(mid.day)===2555&&mid.emp.regions.length>=4&&!mid.emp.hard_open&&fs.statSync(path.join(dir,'dev-mid.json')).size<300*1024,{day:mid.day});
  const types={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.mp3':'audio/mpeg','.ico':'image/x-icon','.webmanifest':'application/manifest+json'};
  const srv=http.createServer((q,s)=>{const u=decodeURIComponent(q.url.split('?')[0]),f=path.join(dir,u==='/'?'index.html':u);if(!f.startsWith(dir)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);s.end();return;}s.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s);});
  await new Promise(r=>srv.listen(0,'127.0.0.1',r));const port=srv.address().port;
  for(const [mode,key] of [['mid','universal-shrimp-dev-mid'],['hard','universal-shrimp-dev']]){
   const cx=await g.page.context().browser().newContext({viewport:{width:390,height:844}}),pg=await cx.newPage(),errs=[];pg.on('pageerror',e=>errs.push(String(e)));
   await pg.addInitScript(()=>{try{localStorage.setItem('universal-shrimp-v2','REAL');}catch(e){}});
   await pg.goto('http://127.0.0.1:'+port+'/index.html?dev='+mode,{waitUntil:'load'});await pg.waitForFunction(()=>typeof G!=='undefined'&&G&&G.day>100,null,{timeout:20000}).catch(()=>{});await pg.waitForTimeout(1500);
   const r=await pg.evaluate(()=>{try{save(true);}catch(e){}return {day:Math.floor(G.day),key:saveKey,real:localStorage.getItem('universal-shrimp-v2'),saved:!!localStorage.getItem(saveKey),q:G.progress.queue[0]||null,hardOpen:!!(G.emp.hard&&G.emp.hard.open),humans:G.humans,map:!$('c-map').hidden||!!document.querySelector('#c-map'),tabs:[...document.querySelectorAll('.tabs [data-tab]')].filter(t=>!t.hidden).length};});
   if(mode==='mid')M.check('v2b 13 ?dev=mid opens at year 7 under its own save key, the real save untouched',r.day>=2555&&r.day<2600&&r.key===key&&r.real==='REAL'&&r.saved&&!r.hardOpen&&errs.length===0,{r,errs});
   else{const h=await pg.evaluate(()=>{var p=G.progress,d0=G.day;for(var i=0;i<240&&!(G.emp.hard&&G.emp.hard.open);i++){while(p.queue.length&&p.queue[0]!=='hardpart'){var k=p.queue[0],ch=storyChoices(G,k);if(ch)for(var j=0;j<ch.length;j++)if(storyChoose(G,k,j))break;acknowledgeMilestone(G);}if(p.queue[0]==='hardpart')break;stepGame(G);}render();return {q:p.queue[0]||null,seen:!!p.seen.hardpart,open:!!(G.emp.hard&&G.emp.hard.open),days:Math.round(G.day-d0),humans:G.humans};});
    M.check('v2b 13 ?dev=hard opens on v2 just before the hard part under its own save key, the hard part opens within 60 days',r.key===key&&r.real==='REAL'&&r.saved&&r.day>5000&&(h.q==='hardpart'||h.seen||h.open)&&h.days<=60&&errs.length===0,{r,h,errs});}
   await cx.close();}
  await new Promise(r=>srv.close(r));
 }
 // ---- v2b 14: spotlights for the new cards. Each fires once, the ring on its card, never two within 15 s ----
 if(on('b14s')){
  const cases=[['c-homes','milestone sale','market','c-homes',null],['c-line','first kit','emp','c-line',null],['c-mail','first farm','emp','c-mail',()=>{G.progress.mail=['pain_heat'];G.progress.mailAt={pain_heat:Math.floor(G.day)};}],['c-map','year 7','emp','c-map',null],['me-inv','year 2','me','me-gp',()=>{G.me.on=1;G.me.inv={party1:{d:Math.floor(G.day)}};}]];
  for(const [id,st,tab,ring,prep] of cases){
   await g.load(A(st),{spots:true});if(prep)await g.js(prep);
   /* a bot save has never been drawn: every card is new to it. Mark all of them seen but ours, open the queue, quiet the notes. */
   await g.js(([id,tab,ring])=>{SPOTQ.length=0;SPOT=null;$('spot').hidden=true;window.__real=window.__real||spotlight;window.__calls=[];spotlight=function(t,text){window.__calls.push({id:t&&t.id,text:text});};selectTab(tab);cache={};var o=G.opt;o.spotSeen=o.spotSeen||{};o.pauseTold=1;o.cullTour=1;o.cullGuided=1;G.progress.queue.length=0;render();
     o.cardQueue=[];document.querySelectorAll('.card.queued').forEach(function(c){c.classList.remove('queued');});$(ring).classList.remove('shut');document.querySelectorAll('main .card[id]').forEach(function(c){o.spotSeen[c.id]=1;});document.querySelectorAll('.tabs [data-tab]').forEach(function(t){o.spotSeen['tab-'+t.dataset.tab]=1;});o.spotSeen.finsheet=1;o.spotSeen['tab-co']=1;o.spotSeen['tab-mk']=1;o.pauseTold=1;o.cullTour=1;o.cullGuided=1;delete o.spotSeen[id];
     if(G.notes)G.notes.seen=G.notes.list.length;$('noteflash').hidden=true;$('newsflash').hidden=true;window.__calls=[];},[id,tab,ring]);
   const r=await g.js(([id,ring])=>{/* the pause-button spotlight does not go through spotlight(): close anything a draw put up before counting */if(SPOT&&SPOT.on){SPOT.ready=1;spotClose();}SPOTQ.length=0;SPOT=null;$('spot').hidden=true;/* the page's own draw (4 a second) may already have picked the card since the setup: the count runs from the setup, not from here */var out={vis:spotShown($(ring))};for(var i=0;i<4;i++){G.progress.lastAck=null;spotWatch();}out.calls=window.__calls.slice();out.seen=!!G.opt.spotSeen[id];window.__calls=[];for(var j=0;j<4;j++){G.progress.lastAck=null;spotWatch();}out.again=window.__calls.filter(function(c){return c.id===ring;}).length;out.want=SPOT_INFO[id];return out;},[id,ring]);
   const mine=r.calls.filter(c=>c.id===ring);
   M.check('v2b 14 spotlight '+id+': fires once on '+ring+' with its line, and not again',r.vis&&mine.length===1&&mine[0].text===r.want&&r.seen&&r.again===0,r);
   /* the real spotlight on that card: the ring sits on the card, the card is in view, the game is paused */
   await g.js(([ring])=>{spotlight=window.__real;SPOTQ.length=0;SPOT=null;speed=1;SPOTQ.push({t:$(ring),text:'x',now:1});spotNext();},[ring]);await g.page.waitForTimeout(2300);
   const p=await g.js(([ring])=>{if(!SPOT||!SPOT.on)return {err:'no ring'};var e=$(ring).getBoundingClientRect(),q=$('spot-ring').getBoundingClientRect(),B=spotBars();return {el:SPOT.el.id,ready:SPOT.ready,dTop:Math.round(q.top-Math.max(e.top-6,B.top+2)),dLeft:Math.round(q.left-(e.left-6)),dW:Math.round(q.width-(e.width+12)),inView:e.top>=B.top-1&&Math.min(e.bottom,B.bot)-e.top>=Math.min(e.height,80),paused:speed===0};},[ring]);
   M.check('v2b 14 spotlight '+id+': the ring is on its card, the card is in view, time is paused',!p.err&&p.el===ring&&p.ready===1&&Math.abs(p.dTop)<=8&&Math.abs(p.dLeft)<=8&&Math.abs(p.dW)<=16&&p.inView&&p.paused,p);
   /* closing it starts the 15 s of play before the next new thing */
   const c=await g.js(([id,ring])=>{SPOT.ready=1;spotClose();SPOTQ.length=0;window.__calls=[];spotlight=function(t,text){window.__calls.push({id:t&&t.id});};var o=G.opt,other=[...document.querySelectorAll('main .card[id]')].filter(function(c){return c.id!==id&&c.id!==ring&&SPOT_INFO[c.id]&&SPOT_QUIET.indexOf(c.id)<0&&spotShown(c)&&!c.closest('.panel[hidden]');})[0];if(!other)return {other:null,ok:introOK()};
     delete o.spotSeen[other.id];var ok0=introOK();spotWatch();var n0=window.__calls.length,since=storyClock(G)-G.progress.lastAck;G.progress.lastAck=storyClock(G)-Math.max(CARD_GAP,G.progress.gap||0)+500;spotWatch();var n1=window.__calls.length;G.progress.lastAck=storyClock(G)-Math.max(CARD_GAP,G.progress.gap||0)-1;spotWatch();return {other:other.id,ok0:ok0,n0:n0,n1:n1,since:since,gap:Math.max(CARD_GAP,G.progress.gap||0),after:window.__calls.map(function(x){return x.id;})};},[id,ring]);
   if(c.other)M.check('v2b 14 spotlight '+id+': the next new thing ('+c.other+') waits out the gap of at least 15 s, then comes',c.ok0===false&&c.n0===0&&c.n1===0&&c.gap>=15000&&c.after.length===1&&c.after[0]===c.other,c);
   else M.check('v2b 14 spotlight '+id+': closing it starts the 15 s gap',c.ok===false,c);
  }
  await g.js(()=>{if(SPOT&&SPOT.on){SPOT.ready=1;spotClose();}SPOTQ.length=0;SPOT=null;$('spot').hidden=true;spotlight=function(){};});
 }
 // ---- v2b 14: the consultant's forecast on shop rows (.impact) is not cut at 360 or 390 ----
 if(on('b14i')){
  for(const w of [360,390]){await g.page.setViewportSize({width:w,height:844});await g.load(A('first farm'));
   const r=await g.js(()=>{G.ob.eproj=1;G.ob.eshops=1;G.emp.consult={until:G.day+500,k:'fix'};selectTab(mkMode(G)||coMode(G)?tabMap('promote'):'promote');document.querySelectorAll('.card.shut').forEach(c=>c.classList.remove('shut'));cache={};render();/* the Shops card revealed just now can come up folded or queued */(G.opt.shut||(G.opt.shut={})).shops=false;document.querySelectorAll('.card.shut,.card.queued').forEach(c=>c.classList.remove('shut','queued'));cache={};render();document.querySelectorAll('.card.shut,.card.queued').forEach(c=>c.classList.remove('shut','queued'));
     return [...document.querySelectorAll('#c-shops .impact')].filter(e=>e.checkVisibility()).map(function(e){var cs=getComputedStyle(e),cr=e.closest('.card').getBoundingClientRect(),q=e.getBoundingClientRect();return {cut:e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1||cs.textOverflow==='ellipsis'&&cs.overflow!=='visible'||cs.webkitLineClamp!=='none',over:q.right>cr.right+0.5,t:e.innerText.length};});});
   M.check('v2b 14 '+w+': the forecast on a shop row shows whole (wraps under the row, nothing cut)',r.length>=1&&r.every(x=>!x.cut&&!x.over&&x.t>60),r);}
  await g.page.setViewportSize({width:390,height:844});
 }
 // ---- 10 Dec E16: slow rings from the UAE while it is the only open region ----
 if(on('e16')){
  const S=M.run('avg').snapshots,st=Object.keys(S).filter(k=>/^year \d+$/.test(k)&&S[k].emp.regions.indexOf('uae')>=0)[0];
  await g.load(A(st));if(!await g.js(()=>!!window.RMAP))await g.page.addScriptTag({path:require('path').join(__dirname,'..','..','shrimp','region-map.js')});await g.js(()=>{G.emp.regions=['auh','dxb','uae'];selectTab(tabMap('emp'));document.querySelectorAll('.card.shut').forEach(c=>c.classList.remove('shut'));cache={};render();});await g.page.waitForTimeout(900);await g.js(()=>{$('rmap').scrollIntoView({block:'center'});});await g.page.waitForTimeout(500);
  const look=()=>g.js(()=>{var h=$('rmap'),cs=[...h.querySelectorAll('.rm-rp')];return {solo:h.classList.contains('rm-solo'),n:cs.length,vis:getComputedStyle(h.querySelector('.rm-rip')).display==='none'?0:cs.length,anim:cs.map(c=>getComputedStyle(c).animationName).join(),r:cs.map(c=>parseFloat(getComputedStyle(c).r)),op:cs.map(c=>+getComputedStyle(c).opacity),stroke:cs[0]&&getComputedStyle(cs[0]).stroke,w:h.getBoundingClientRect().width};});
  const a=await look();await g.page.waitForTimeout(700);const b=await look();
  M.check('10 Dec E16 UAE only: three rings from the UAE, moving, never wider than 22 px of the sprite',a.solo&&a.n===3&&a.vis===3&&a.anim==='rm-rip,rm-rip,rm-rip'&&a.r.every(x=>x>=2&&x<=22.01)&&a.r.some((x,i)=>Math.abs(x-b.r[i])>0.05)&&a.op.every(x=>x<=0.91),{a,b});
  M.check('10 Dec E16 the rings use the hub\'s cream',a.stroke==='rgb(255, 241, 196)',a.stroke);
  await g.page.emulateMedia({reducedMotion:'reduce'});await g.page.waitForTimeout(200);{const c=await look();M.check('10 Dec E16 reduced motion: no rings to see',c.anim==='none,none,none'&&c.op.every(x=>x===0),c);}await g.page.emulateMedia({reducedMotion:'no-preference'});
  // 11 Dec C: with only the UAE open a waiting badge sat on the UAE point and the rings; it now sits above them (fails on d1a63f3)
  {const r=await g.js(()=>{(G.fin||[]).slice(-7).forEach(d=>{d._ks=0;});G.kits.stock=0;cache={};render();var b=document.querySelector('#mp-ov .mp-badge[data-r="uae"]'),h=$('rmap').querySelector('.rm-hub');if(!b||!h)return {badge:!!b,hub:!!h};var br=b.getBoundingClientRect(),hr=h.getBoundingClientRect(),hx=hr.left+hr.width/2,hy=hr.top+hr.height/2;return {badge:true,hub:true,text:b.innerText,covers:br.left<=hx&&br.right>=hx&&br.top<=hy&&br.bottom>=hy,gap:Math.round(hy-br.bottom),dx:Math.round(Math.abs((br.left+br.right)/2-hx)),inMap:br.top>=$('mp-wrap').getBoundingClientRect().top-2};});
   M.check('11 Dec C UAE only and orders waiting: the badge sits above the UAE point, not on it',r.badge&&r.hub&&/waiting/.test(r.text)&&!r.covers&&r.gap>=6&&r.gap<=30&&r.dx<=2&&r.inMap,r);}
  // 11 Dec C2: your mall stores as dots on the map, more as more open, none without stores, and the sim does not change
  {const r=await g.js(()=>{var dots=function(){cache={};render();return [...document.querySelectorAll('#mp-ov .mp-store')].map(function(d){var q=d.getBoundingClientRect(),w=$('mp-wrap').getBoundingClientRect();return {r:d.dataset.r,in:q.left>=w.left-14&&q.right<=w.right+14&&q.top>=w.top&&q.bottom<=w.bottom,w:Math.round(q.width)};});};
    G.emp.regions=['auh','dxb','uae','gcc'];var keep=JSON.stringify(G.emp.stores||{});G.emp.stores={};var d0=dots();G.emp.stores={auh:1};var before=JSON.stringify([G.money,G.humans,G.kits.stock,G.emp.stores]);var d1=dots();G.emp.stores={auh:1,gcc:1};var d2=dots();G.emp.stores={auh:1,gcc:storeGoal('gcc')};var d3=dots();
    var same=JSON.stringify([G.money,G.humans,G.kits.stock,{auh:1}])===before,hit=(function(){var h=$('rmap').querySelector('.rm-hub').getBoundingClientRect();var e=document.elementFromPoint(h.left+h.width/2,h.top+h.height/2);return !(e&&e.classList.contains('mp-store'));})();
    G.emp.stores=JSON.parse(keep);G.emp.regions=['auh','dxb','uae'];cache={};render();return {d0:d0.length,d1:d1,d2:d2.length,g2:d2.filter(function(x){return x.r==='gcc';}).length,g3:d3.filter(function(x){return x.r==='gcc';}).length,cs:RMAP.countries.gcc.length,same:same,hit:hit,in3:d3.every(function(x){return x.in&&x.w===3;})};});
   M.check('11 Dec C2 no stores, no dots; the first store in Abu Dhabi is one dot',r.d0===0&&r.d1.length===1&&r.d1[0].r==='auh'&&r.d1[0].in,r);
   M.check('11 Dec C2 a store in the Gulf adds a dot there, the store goal lights every country point',r.g2===1&&r.g3===r.cs&&r.cs>1&&r.in3,r);
   M.check('11 Dec C2 the dots are a view: the save is the same and a tap on the UAE point still lands on the map',r.same&&r.hit,r);}
  await g.js(()=>{G.emp.regions=['auh','dxb','uae','gcc'];cache={};render();});await g.page.waitForTimeout(400);{const c=await look();M.check('10 Dec E16 the Gulf open: the rings are gone',!c.solo&&c.vis===0,c);}
 }
 // ---- 10 Dec C8: before kits, a tap on the header cash opens the Excel course offer every time (fails on eb407cc: renderFin closed it on its first render) ----
 if(on('c8')){
  await g.js(()=>{G=newGame();migrate(G);G.progress.queue=[];var T=G.tanks[0];T.had=1;T.cycled=1;T.cycledAt=0;T.pop=[{n:20,age:120,g:60}];['kit','market','up','sell','look','excel500'].forEach(function(k){G.ob[k]=1;});G.day=280;G.stats.sold=KIT_UNLOCK-40;/* 26 Dec: under the gate whatever it is */G.stats.born=200;G.stats.earned=400;G.money=520;window.spotlight=function(){};if(SPOT){SPOT.ready=1;spotClose();SPOT=null;}$('spot').hidden=true;$('milestone-card').hidden=true;if(FS){FS=null;$('finsheet').hidden=true;}MAPSEL=null;FRZ={};document.querySelectorAll('[role=dialog]:not(#bg-card):not(#milestone-card)').forEach(function(d){d.hidden=true;});selectTab('tank');scrollTo(0,0);cache={};speed=0;render();});await g.page.waitForTimeout(700);
  const tapCash=async()=>{await g.js(()=>{/* the made-up save would queue the first-babies and first-sale cards: mark them seen */var p=ensureProgress(G),c=milestoneConditions(G);Object.keys(c).forEach(function(k){if(c[k])p.seen[k]=true;});p.queue=[];p.wait=[];p.soon=[];$('milestone-card').hidden=true;$('after').hidden=true;if(G.notes)G.notes.seen=G.notes.list.length;$('noteflash').hidden=true;$('newsflash').hidden=true;/* a note banner drops over the header */cache={};render();for(var i=0;i<6;i++){if(SPOT&&SPOT.on){SPOT.ready=1;spotClose();}SPOTQ.length=0;SPOT=null;$('spot').hidden=true;spotWatch();}if(SPOT&&SPOT.on){SPOT.ready=1;spotClose();}SPOTQ.length=0;SPOT=null;$('spot').hidden=true;});await g.page.waitForTimeout(150);const r=await g.rect('#b-money');const under=await g.js(([x,y])=>{var e=document.elementFromPoint(x,y);return (e&&(e.id||e.className||e.tagName))+' spot:'+!!(SPOT&&SPOT.on)+' FS:'+!!FS+' offer:'+excelOffer(G)+' y:'+scrollY;},[r.x+r.w/2,r.y+r.h/2]);await g.page.mouse.click(r.x+r.w/2,r.y+r.h/2);await g.page.waitForTimeout(900);return g.js(under=>({under:under,sheet:$('finsheet').checkVisibility(),offer:$('excelcard').checkVisibility(),btn:$('btn-excel').checkVisibility()&&$('btn-excel').innerText,kits:kitsOpen(G),excel:!!G.excel}),under);};
  for(let i=1;i<=3;i++){const r=await tapCash();M.check('10 Dec C8 tap '+i+' on the cash before kits: the Excel course offer is up and stays up',r.sheet&&r.offer&&/Excel course · AED 100/.test(r.btn||'')&&!r.kits&&!r.excel,r);
   await g.js(()=>{var b=document.querySelector('[data-act="fs-close"]');if(b&&b.checkVisibility())b.click();});await g.page.waitForTimeout(300);M.check('10 Dec C8 Close closes it ('+i+')',!(await g.js(()=>$('finsheet').checkVisibility())));}
  await tapCash();await g.js(()=>$('btn-excel').click());await g.page.waitForTimeout(600);
  {const r=await g.js(()=>({excel:!!G.excel,sheet:$('finsheet').checkVisibility(),offer:$('excelcard').checkVisibility(),cards:[...document.querySelectorAll('#fs-body>.card')].filter(c=>c.checkVisibility()).length}));
   M.check('10 Dec C8 the course bought: the Money sheet shows its cards',r.excel&&r.sheet&&!r.offer&&r.cards>=1,r);await g.js(()=>{var b=document.querySelector('[data-act="fs-close"]');if(b&&b.checkVisibility())b.click();});await g.page.waitForTimeout(300);
   const r2=await tapCash();M.check('10 Dec C8 after the course a tap on the cash opens the Money sheet',r2.sheet&&!r2.offer,r2);await g.js(()=>{var b=document.querySelector('[data-act="fs-close"]');if(b&&b.checkVisibility())b.click();});}
 }
 await g.close();M.done('v2');})();
