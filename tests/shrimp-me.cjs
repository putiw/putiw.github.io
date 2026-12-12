// Free time, Grandma, your own tank, staff goodbyes and the endings.
const fs=require('fs'),vm=require('vm'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'../shrimp/index.html'),'utf8');
function engine(){const c=vm.createContext({console,Math});vm.runInContext(html.split('// ==SIM-START==')[1].split('// ==SIM-END==')[0],c);return c;}
let count=0;function check(name,code){vm.runInContext(code,engine());console.log('PASS',name);count++;}
if(!html.includes('id="tb-me"')||!html.includes('id="p-me"')||html.includes('data-act="help"'))throw Error('Top bar: person button and You panel');
if(html.indexOf('id="btn-settings"')<html.indexOf('id="apop"'))throw Error('Settings should live inside the ? popup');
console.log('PASS the person button and the You panel sit in the top bar, settings inside ?');count++;
check('your day opens once the first tank feeds and changes itself, and the hours do things',`
var g=newGame();g.day=10;personalDay(g);if(g.me.on)throw Error('Too early');g.tanks[0].feeder=1;g.tanks[0].autoWC=1;personalDay(g);if(g.me.on)throw Error('Waits for the first kit');g.kits.sold=1;personalDay(g);if(!g.me.on||!milestoneConditions(g).me_intro)throw Error('Should open');
var h=dayHours(g);if(h.sleep!==8||h.work!==8||h.tanks!==3||h.nothing!==5||'grandma' in h)throw Error('Default day '+JSON.stringify(h));
if(!setWork(g,10)||setWork(g,15)||dayHours(g).work!==10)throw Error('Work is set in hours');
setPick(g,'videos');setPick(g,'papers');if(dayPicks(g).join()!=='videos,papers'||dayHours(g).tanks)throw Error('Two picks, a third drops the oldest '+dayPicks(g));setPick(g,'papers');setPick(g,'papers');
g.fin=[{shrimp:400}];var m0=g.money;for(var d=0;d<30;d++){g.day++;personalDay(g);}
if(g.money<=m0||g.me.n<3||!(g.me.hrs.videos>=80)||!(g.me.hrs.papers>=80))throw Error('Overtime pays and the picks last until changed '+g.money+' '+JSON.stringify(g.me.hrs));
if(setPick(g,'dinners'))throw Error('Dinners need a farm');g.emp.farms.rack=1;if(!setPick(g,'dinners'))throw Error('Dinners with a farm');setPick(g,'dinners');setWork(g,8);
var o=newGame();o.me.day=[];for(var k=0;k<24;k++)o.me.day.push(k<7||k===23?'sleep':k===8?'tanks':k>=9&&k<17?'work':k===17?'grandma':k===18?'club':'nothing');dayMigrate(o.me);if(o.me.wh!==8||o.me.p2.join()!=='tanks,club')throw Error('Old painted days keep work and the two biggest picks '+o.me.p2);
g.me.moved=1;if(actOk(g,'club')||!laneOpen(g,'y')||!meCan(g,'home','y')||meCan(g,'exercise','y'))throw Error('Moving away changes what you can do');var c0=g.me.calls;g.me.gt.vis=-99;gtCheck(g);if(!(g.me.calls>c0))throw Error('Checking on Grandma is a call after moving');
var inf0=g.emp.inf;g.emp.infOn=1;mePick(g,'conference','y');for(var d=0;d<400;d++){g.day++;personalDay(g);}if(!(g.me.cnt.conference>=1)||!(g.emp.inf>inf0))throw Error('Yearly runs once a year '+g.me.cnt.conference);
`);
check('long days burn you out, short nights and no exercise make you ill',`
var g=newGame();g.tanks[0].feeder=1;g.tanks[0].autoWC=1;g.kits.sold=Math.max(1,g.kits.sold);personalDay(g);setWork(g,14);for(var d=0;d<80&&!g.me.burns;d++){g.day++;personalDay(g);}
if(!g.me.burns||!milestoneConditions(g).me_burnout)throw Error('Burnout '+g.me.bo);var v=g.me.vids,i0=g.emp.inf;g.emp.infOn=1;gainInf(g,10);if(g.emp.inf-i0!==5)throw Error('Half ✦ while burnt out');
var q=newGame();q.tanks[0].feeder=1;q.tanks[0].autoWC=1;q.kits.sold=Math.max(1,q.kits.sold);personalDay(q);setWork(q,14);setPick(q,'videos');q.money=1e6;var r=Math.random,sd=5;Math.random=function(){sd=(sd*16807)%2147483647;return sd/2147483647;};
for(var d=0;d<400;d++){q.day++;personalDay(q);if(q.me.burnt>q.day&&dayHours(q).work>BURN_H)throw Error('Half days while burnt out');}if(!(q.me.burns>=2)||!(q.me.bLim===BURN_LIM2||q.me.bLast!=null))throw Error('Fourteen-hour days burn out again and again '+q.me.burns);
q.me.burnt=0;q.me.bo=0;q.me.hp=15;setWork(q,8);for(var d=0;d<2500&&!q.me.ills;d++){q.day++;q.me.hp=Math.min(q.me.hp,15);personalDay(q);}Math.random=r;if(!q.me.ills||sick(q)!==2||q.money>6e5||workMult(q)!==0.5)throw Error('Ill when health stays low '+q.me.hp+' '+q.money);
var w=newGame();w.tanks[0].feeder=1;w.tanks[0].autoWC=1;w.kits.sold=Math.max(1,w.kits.sold);personalDay(w);setPick(w,'exercise');for(var d=0;d<900;d++){w.day++;personalDay(w);}if(w.me.ills||w.me.hp<70)throw Error('A normal day stays well '+w.me.hp);
var z=newGame();z.tanks[0].feeder=1;z.tanks[0].autoWC=1;z.kits.sold=Math.max(1,z.kits.sold);personalDay(z);z.emp.infOn=1;setPick(z,'design');for(var d=0;d<200;d++){z.day++;personalDay(z);}if((z.me.dz||0)<2||!((z.notes&&z.notes.list.some(function(x){return /Tank of the Year/.test(x.t);}))||rip(z).log.some(function(x){return /Tank of the Year/.test(x.tx||'');})))throw Error('Design hours win prizes '+z.me.dz);if(!z.notes.list.some(function(x){return x.k==='day'&&/tank layout/.test(x.t);})||rip(z).log.some(function(x){return /tank layout/.test(x.tx||'');}))throw Error('Personal milestones are notes, not news');var zr=newGame();zr.kits.sold=500;zr.me.hrs={exercise:250};zr.me.on=1;hoursDay(zr);personalDay(zr);gtOf(zr).there=11;gtThere(zr,1);if(rip(zr).log.some(function(x){return /10 km|fish soup/.test(x.tx||'');})||!zr.notes.list.some(function(x){return x.k==='day'&&/10 km/.test(x.t);})||!zr.notes.list.some(function(x){return x.k==='grandma'&&/fish soup/.test(x.t);}))throw Error('Running and Grandma never make the paper');
`);
check('Grandma moments wait for you, pass if nobody looks, and count both ways',`
var g=newGame();g.tanks[0].feeder=1;g.tanks[0].autoWC=1;g.kits.sold=Math.max(1,g.kits.sold);personalDay(g);g.ps.t=1;
for(var d=0;d<60&&!g.me.cur;d++){g.day++;g.ps.t+=4000;personalDay(g);}if(!g.me.cur||g.me.cur.id!=='clinic')throw Error('Clinic moment '+JSON.stringify(g.me.cur));
var c=g.tr.drive||0,cc=g.tr.care||0;if(!momentAnswer(g,true)||g.me.done.clinic!==1||(g.tr.drive||0)>=c||(g.tr.care||0)!==cc||!g.me.hist.length)throw Error('Accept');
g.me.mNext=0;g.me.mT=0;g.me.n=10;g.day+=1;personalDay(g);if(!g.me.cur)throw Error('Next moment');var id=g.me.cur.id;g.ps.t+=200000;g.day+=20;personalDay(g);if(!g.me.cur||g.me.cur.id!==id)throw Error('Waits a game month');g.day+=11;personalDay(g);if(g.me.cur&&g.me.cur.id===id||g.me.done[id]!==3||g.me.missed!==1||!gtOf(g).log.some(function(x){return x.k==='missed'&&x.t===momentById(id).nol;}))throw Error('Missed, and she did it without you');
`);
check('Grandma’s timeline: dates, windows, birthdays, red envelopes, the TV, the boat, the call, the trip',`
if(cnyEve(2027)!==gtDayOf(2027,2,5)||cnyEve(2028)!==gtDayOf(2028,1,25)||gtFmt(gtDayOf(2030,2,2))!=='2 February')throw Error('New Year dates');
var g=newGame();g.tanks[0].feeder=1;g.tanks[0].autoWC=1;g.kits.sold=Math.max(1,g.kits.sold);g.bday='12-01';g.ps.t=1;personalDay(g);var T=gtOf(g);
function run(n,ms){for(var i=0;i<n;i++){g.day++;g.ps.t+=ms;personalDay(g);}}
run(gtDayOf(2027,4,10)-g.day,2500);var gb=T.q.filter(function(x){return x.k==='gbday';})[0];if(!gb||!gb.ring||g.me.call!=='gt'||gb.age!==80)throw Error('First birthday rings');
if(!T.log.some(function(x){return x.k==='missed'&&/New Year/.test(x.t);})||!T.mail.length)throw Error('Missed New Year dinner mails a red envelope '+JSON.stringify(T.log));
if(!T.log.some(function(x){return /your birthday/.test(x.t);}))throw Error('Missed your birthday');var m0=g.money;gtCheck(g);if(g.me.call)throw Error('Checking clears the ring');var a=gtCollect(g,0);if(!(a>=100&&a<=200)||g.money!==m0+a)throw Error('Collect');
var r=gtAnswer(g,gb.key,0);if(!/turned 80/.test(r)||T.there<1)throw Error('Birthday '+r);
run(gtDayOf(2028,4,10)-g.day,2500);var gb2=T.q.filter(function(x){return x.k==='gbday';})[0];if(!gb2||gb2.ring)throw Error('Later birthdays don’t ring');
var t0=T.q.filter(function(x){return x.k==='cny';})[0];if(t0)throw Error('2028 New Year should have closed');
run(40,0);if(!T.q.some(function(x){return x.k==='gbday';}))throw Error('Waits three minutes of play past the day');run(1,200000);if(T.q.some(function(x){return x.k==='gbday';})||!T.log.some(function(x){return /turned 81. You forgot/.test(x.t);}))throw Error('Then it passes');
var tv=T.q.filter(function(x){return x.k==='tv';})[0]||(T.done.tv?null:1);if(!T.done.tv&&!tv)throw Error('TV');if(tv&&tv!==1){run(100,5000);if(!T.q.some(function(x){return x.k==='tv';}))throw Error('The TV waits for you');gtCheck(g);var tt=gtText(gtEv('tv'),g,T.q.filter(function(x){return x.k==='tv';})[0]);if(!/[0-9]+ days ago/.test(tt))throw Error(tt);}
if(!T.called&&!T.q.some(function(x){return x.k==='call';}))throw Error('She calls once after months with no Grandma time');
var b=newGame();b.me.on=1;b.ps.t=1;var B=gtOf(b);B.q.push({key:'boat',k:'boat',due:9,d0:0,r0:0});var mb=b.money;gtAnswer(b,'boat',1);if(b.money!==mb+30000||B.boat!=='sold')throw Error('Sold the boat');
var k=newGame();k.me.on=1;var K=gtOf(k);K.q.push({key:'boat',k:'boat',due:9,d0:0,r0:0});gtAnswer(k,'boat',0);if(K.boat!=='keep')throw Error('Kept');k.day=gtDayOf(2027,3,21);gtDay(k);if(!K.q.some(function(x){return x.k==='sail';}))throw Error('Kept boat means sailing');
K.q.push({key:'gobekli',k:'gobekli',due:9,d0:0,r0:0});gtAnswer(k,'gobekli',0);if(workMult(k)!==0.5)throw Error('Two weeks away, half the orders');k.day+=15;if(workMult(k)===0.5)throw Error('Back');
var e=newGame();e.me.on=1;e.me.letters=3;gtOf(e).there=3;if(gtUntold(e)[0][2]!=='how she met Grandpa'||gpLines(e).join().indexOf('You were there for')>=0||gpLines(e).join().indexOf('Stories she never')>=0)throw Error('Ending '+gpLines(e).join('|'));
`);
check('keeping your own tank makes treats hand-given, happy treats count',`
var g=newGame();var T=g.tanks[0];T.had=1;T.pop=[{age:60,n:30,g:40,b:1}];g.money=5000;g.treatsOwned={spinach:1};T.set.treats={spinach:true};
dayRollover(g);if(!treatOn(T,'spinach'))throw Error('Weekly treat before');T.treats.spinach=0;g.emp.farms.hatch=1;if(!milestoneConditions(g).owntank)throw Error('Card');
storyChoose(g,'owntank',0);if(!ownTank(g)||tankGone(g))throw Error('Kept');dayRollover(g);if(treatOn(T,'spinach'))throw Error('No auto renew once it is yours');
if(!giveTreat(g,0,'spinach')||!giveHappy(g,'pea')||giveHappy(g,'pea')||g.me.happy!==1)throw Error('By hand');
var h=newGame();h.emp.farms.hatch=1;storyChoose(h,'owntank',0);if(tankGone(h)||!ownTank(h)||storyChoices(h,'owntank').length!==1)throw Error('No choice, the tank is always there');h.ps.look+=15;if(ownLevel(h)!==2||/first tank/.test(gpLines(h).join()))throw Error('Tended level, no first-tank ending line (Pass 182)');
`);
check('packers, salespeople, managers and Nona each get a goodbye card',`
var g=newGame();var E=g.emp;E.staff.pack=10;E.staff.lines=1;g.money=1e6;if(!milestoneConditions(g).bye_pack)throw Error('Kiki');
var o=byeOpts(g,'pack');if(o.map(function(x){return x[2];}).join()!=='bonus,loop,retrain,let'||o[0][3]!==10*180*35)throw Error('v2 M8d Kiki: her own ask first, Let them go last '+o.map(function(x){return x[2];}));var m=g.money;if(!storyChoose(g,'bye_pack',0)||E.staff.pack!==0||m-g.money!==63000)throw Error('Bonus');
if(byeReady(g,'pack'))throw Error('Once');
E.proj.aiconsult=1;E.proj.drones=1;E.staff.sales=4;E.regions=['auh','dxb'];g.money=1e7;goAI(g,'sales');if(!byeReady(g,'sales')||E.bye.sales!==4)throw Error('Luca');
var so=byeOpts(g,'sales');if(so.map(function(x){return x[2];}).join()!=='list,bonus,study,let')throw Error('v2 M8d Luca: the list, six months, the PhD, let go '+so.map(function(x){return x[2];}));
if(!storyChoose(g,'bye_sales',0)||!E.lucaList||E.byeDone.sales!=='list')throw Error('v2 M8d Luca takes the list');
E.proj.social=1;if(!byeReady(g,'social'))throw Error("Nona");var lo=byeOpts(g,'social');if(lo.map(function(x){return x[2];}).join()!=='loop5,study,bonus,let')throw Error('v2 M8d Nona '+lo.map(function(x){return x[2];}));storyChoose(g,'bye_social',1);if(!E.later.some(function(x){return /Nona/.test(x.t);}))throw Error('Later news');
if(gpLines(g).join(' ').indexOf('Luca')<0)throw Error('Ending line');
var h=newGame();h.money=0;h.emp.staff.pack=5;h.emp.staff.lines=1;if(storyChoose(h,'bye_pack',0)||!storyChoose(h,'bye_pack',3))throw Error('Letting go always works');
var old=newGame();old.emp.staff.pack=5;old.emp.staff.lines=1;old.emp.proj.layoffpack=1;if(byeReady(old,'pack'))throw Error('Old saves that already decided');
`);
check('how you play and what you choose pick the ending',`
function run(tr,ps,me){var g=newGame();g.tr=tr;if(ps)for(var k in ps)g.ps[k]=ps[k];if(me)for(var k2 in me)g.me[k2]=me[k2];return endingPick(g);}
var e=run({drive:8,means:-6});if(e!=='empire_hard')throw Error('cold, no evil acts: '+e);
var gd=newGame();gd.tr={drive:8,means:-6};gd.emp.evil={bribe:2};if(endingPick(gd)!=='empire_dictator')throw Error('dictator needs the acts '+endingPick(gd));
// Pass 203: means picks the version, not the family. A cold life-first shrimp lover is still garden, a fair company-first one empire.
if(run({drive:-6,means:-4,kin:6}).split('_')[0]!=='garden')throw Error('cold garden '+run({drive:-6,means:-4,kin:6}));
if(run({drive:6,means:4,care:-2}).split('_')[0]!=='empire')throw Error('fair empire');
if(run({drive:8,means:1})!=='empire_good')throw Error('good');
if(run({drive:-6,means:4,kin:6})!=='garden_village')throw Error('village');
if(run({drive:-6,means:4,kin:6},null,{n:20,cnt:{nothing:20,design:20}})!=='garden_hermit')throw Error('hermit');
if(run({know:6,care:4,drive:3})!=='question_prof')throw Error('prof');
if(run({know:6,care:4,drive:-3})!=='question_lucky')throw Error('lucky');
if(run({drive:6,know:-4,care:6})!=='network_life')throw Error('network');
if(run({drive:-8,care:-4})!=='drift_shop')throw Error('shop');
if(run({drive:-8,care:-4},null,{vids:30})!=='drift_famous')throw Error('famous');
var fast=run({drive:-1},null,{hrs:{work:2400,dinners:300,grandma:0,house:0,nothing:200,tanks:0}});var slow=run({drive:-1},null,{hrs:{work:500,dinners:0,grandma:400,house:200,nothing:1600,tanks:200}});if(fast===slow)throw Error('Play style should count '+fast);
var g=newGame();g.me.visits=20;if(visitLevel(g)!=='many')throw Error('visits');g.me.visits=0;g.me.calls=3;if(visitLevel(g)!=='none')throw Error('calls count less');
`);
check('old saves get the new state without losing anything',`
var g=newGame();delete g.me;delete g.tr;delete g.ps;g.day=900;var m=migrate(JSON.parse(JSON.stringify(g)));if(!m.me||!m.tr||!m.ps||m.me.on!==0)throw Error('Migration');
`);
check('out of money offers what fits, loans come due, bankruptcy ends the game',`
var g=newGame();g.day=40;g.money=-300;if(!milestoneConditions(g).broke)throw Error('Card');var o=brokeOpts(g).map(function(x){return x[2];});
if(o.indexOf('gp')<0||o.indexOf('shark')<0||o.indexOf('bank')>=0||o.indexOf('wash')>=0)throw Error('Early options '+o);
storyChoose(g,'broke',0);if(g.money!==500||!g.emp.gpLoan||!g.me.gp.noSea||milestoneConditions(g).broke)throw Error('Grandma');
if(brokeOpts(Object.assign(g,{money:-10})).some(function(x){return x[2]==='gp';}))throw Error('Grandma only once');
g.money=5000;if(!payGrandma(g)||g.me.gp.noSea)throw Error('Pay back');
var h=newGame();h.day=100;h.emp.farms.rack=2;h.emp.farmPaid.rack=[1,1];h.money=-2000;var i=brokeOpts(h).findIndex(function(x){return x[2]==='shark';});storyChoose(h,'broke',i);
if(!h.emp.shark||h.money<=0)throw Error('Shark');h.money=0;h.day=h.emp.shark.due;debtDay(h);if(h.emp.farms.rack!==1||!h.emp.shark)throw Error('Smashed farm');
h.money=-50000;var bi=brokeOpts(h).findIndex(function(x){return x[2]==='bankrupt';});if(bi<0)throw Error('Bankruptcy should show for deep debt');storyChoose(h,'broke',bi);
if(!h.emp.ended||endingPick(h)!=='fall_shark'||!progressionBlocked(h)||!milestoneConditions(h).gameover)throw Error('Ends '+endingPick(h));
var k=newGame();k.day=400;k.kits.sold=500;k.money=-1000;if(!brokeOpts(k).some(function(x){return x[2]==='bank';}))throw Error('Bank with income');
k.emp.bank={left:12000,pay:600,miss:0,next:k.day};k.emp.farms.barn=1;k.emp.farmPaid.barn=[1];k.money=0;for(var m=0;m<3;m++){k.day=k.emp.bank.next;debtDay(k);}if(k.emp.farms.barn!==0)throw Error('Bank takes a farm');
`);
check('dyed shrimp sell for more until someone finds out',`
var g=newGame();var T=g.tanks[0];T.had=1;T.set.sellAge=50;T.pop=[{age:90,n:40,g:40,b:0}];g.stats.sold=40;if(!milestoneConditions(g).dye_offer)throw Error('Offer');
var a=doSell(g,T,true,10).revenue;storyChoose(g,'dye_offer',0);var b=doSell(g,T,true,10).revenue;if(Math.abs(b/a-1.9)>0.01)throw Error('90% more '+a+' '+b);
g.day=30;g.story.choices=g.story.choices||{};g.story.choices.ev_mira=0;var r=Math.random;Math.random=function(){return 0;};dyeDay(g);Math.random=r;if(g.dye.on||!milestoneConditions(g).mira_dye||g.orderNext<100)throw Error('Found out');
`);
check('fight nights pay, cost shrimp, can be raided, and lead to the investor',`
Math.random=function(){return 0.9;};var g=newGame();var T=g.tanks[0];T.had=1;T.pop=[{age:90,n:60,g:40,b:0}];T.feeder=1;T.autoWC=1;g.kits.sold=1;personalDay(g);g.emp.fight=1;setPick(g,'fight');g.fin=[{shrimp:100}];
var m=g.money,n=totalN(T);for(var d=0;d<29;d++){g.day++;personalDay(g);}if(g.money<=m||totalN(T)>=n||!g.emp.fightDead)throw Error('Fight nights');
g.story.choices=g.story.choices||{};g.story.choices.ev_mira=0;if(!milestoneConditions(g).mira_fight)throw Error('Mira');g.emp.kitsOpened=1;if(!milestoneConditions(g).wash_offer)throw Error('Investor after four nights');
`);
check('washing money pays every day, asks favours, and the way back costs almost everything',`
var g=newGame();g.emp.kitsOpened=1;g.money=100000;g.day=500;storyChoose(g,'wash_offer',0);if(!dirtyOn(g))throw Error('On');var m=g.money;washDay(g);if(g.money<=m)throw Error('Cash');
g.day=g.emp.dirty.next;if(!milestoneConditions(g).fav_0)throw Error('Favour');storyChoose(g,'fav_0',0);if(g.emp.staff.pack!==5)throw Error('Cousins');
g.day=g.emp.dirty.next;storyChoose(g,'fav_1',0);g.day=g.emp.dirty.next;if(!favourDue(g,2))throw Error('Routes');
var p=JSON.parse(JSON.stringify(g));storyChoose(g,'fav_2',0);if(!g.emp.network||favourDue(g,0)||favourDue(g,1)||favourDue(g,2)||!milestoneConditions(g).gp_net)throw Error('Network is the point of no return');
g.tr={drive:6,know:-4,care:6};if(endingPick(g)!=='network_dark')throw Error('Dark '+endingPick(g));
var q=Object.assign(engineCopy(p));function engineCopy(x){var y=newGame();for(var k in x)y[k]=x[k];return y;}
q.money=1000000;q.emp.farms.barn=4;storyChoose(q,'fav_2',1);if(q.money>100000||!frozen(q)||farmCap(q)!==20||!q.emp.turned||dirtyOn(q))throw Error('Police '+q.money+' '+farmCap(q));
q.tr={drive:6,know:-4,care:6};if(endingPick(q)!=='network_back')throw Error('Back');q.day+=366;turnedDay(q);q.story.choices=q.story.choices||{};q.story.choices.ev_mira=0;if(!milestoneConditions(q).mira_back)throw Error('Mira comes back');
var r=engineCopy(JSON.parse(JSON.stringify(p)));r.money=1e6;storyChoose(r,'fav_2',2);if(dirtyOn(r)||!r.emp.paidOut||gpLines(r).join().indexOf('route')<0)throw Error('Paid out');
`);
check('the buyout offer ends the game with its own ending',`
var g=newGame();g.humans=1e6;if(!milestoneConditions(g).buyout)throw Error('Offer');storyChoose(g,'buyout',1);if(g.emp.ended||!g.emp.offerOpen)throw Error('No');
var h=newGame();h.humans=1e6;var m=h.money;storyChoose(h,'buyout',0);if(endingPick(h)!=='sold'||h.money-m<2e7)throw Error('Sold');
`);
check('only some players see each tree, and the steps add to the ending',`
var g=newGame();g.humans=6e7;g.day=900;g.tr={drive:10,means:-6};treeDay(g);if(!treeHas(g,'island')||treeHas(g,'shop')||!milestoneConditions(g).tree_island)throw Error('Island for climbers '+JSON.stringify(g.emp.trees));
g.money=5e8;if(!buyTreeStep(g,'isl_buy')||buyTreeStep(g,'isl_pass'))throw Error('Steps in order');g.money=2e9;g.emp.inf=1e5;if(buyTreeStep(g,'isl_nation'))throw Error('Independence needs ✦ 3B (Pass 234)');g.emp.inf=4e9;if(buyTreeStep(g,'isl_nation'))throw Error('Next step waits for the island to be bought (Pass 257)');g.day+=90;buyTreeStep(g,'isl_nation');if(taxRate(g)!==0.045)throw Error('Island tax');
if(gpLines(g).join(' ').indexOf('Shrimp Island')<0)throw Error('Ending line');
var h=newGame();h.humans=6e7;h.day=900;h.tr={drive:-10,care:-4};treeDay(h);if(!treeHas(h,'shop')||treeHas(h,'island'))throw Error('Shop for floaters');
var q=newGame();q.tr={know:8,care:6};q.emp.won=4000;if(typeof spaceOpen!=='undefined'||treesFor(q).indexOf('space')<0)throw Error('The curious path is still marked, the old Space door is gone');
var l=newGame();l.humans=6e7;l.day=900;l.tr={know:8,kin:-8,drive:6};treeDay(l);if(!treeHas(l,'lab'))throw Error('Designer lab for use and tool');
`);
check('Grandma’s place: three paid steps, the last opens the land; the old house chain is gone',`
var g=newGame();g.tanks[0].feeder=1;g.tanks[0].autoWC=1;g.kits.sold=Math.max(1,g.kits.sold);personalDay(g);g.me.on=1;g.money=1e6;if(typeof houseOffer!=='undefined'||typeof HOUSE!=='undefined')throw Error('Old house card');if(!gplaceOffer(g))throw Error('Offer');
if(!buyGplace(g)||landOpen(g))throw Error('Balcony');if(!buyGplace(g)||landOpen(g))throw Error('House');if(buyGplace(g))throw Error('Pass 227: land waits for the card');storyChoose(g,'gp_land',1);if(!buyGplace(g)||!landOpen(g))throw Error('Land');if(buyGplace(g))throw Error('Nothing after the land');
if(Math.round(g.money)!==1e6-294000)throw Error('Paid '+(1e6-g.money));
g.tanks[0].pop=[{age:120,n:10,g:40},{age:20,n:4,g:30}];var o=landOwn(g);if(o.adults!==10||o.young!==4)throw Error('Own '+JSON.stringify(o));landTake(g,3,1);o=landOwn(g);if(o.adults!==7||o.young!==3)throw Error('Take '+JSON.stringify(o));
`);
check('late cards ask once and leave a line',`
var g=newGame();g.humans=2e9;var c=milestoneConditions(g);if(!c.c_cash||c.c_war!==undefined||c.c_water!==undefined||c.c_last!==undefined)throw Error('Thresholds');
var bail=newGame();bail.humans=1e9;var b0=bail.tr.means||0;storyChoose(bail,'c_cash',0);if(Math.abs((bail.tr.drive||0)-.7)>1e-9||(bail.tr.means||0)!==b0)throw Error('Hatchery buy is company first, not unfair (Pass 210)');if(card3Lines(bail).join().indexOf('best hatcheries')<0)throw Error('Line');
var old=newGame();old.day=3000;old.humans=7e9;delete old.progress.v5;migrateProgress(old);detectMilestones(old);if(old.progress.queue.some(function(k){return /^c_/.test(k);}))throw Error('Old saves skip passed cards');
`);
check('the hard part opens at 4 billion, caps growth, and every way out works',`
var g=newGame();g.money=1e12;g.humans=3.9e9;hardDay(g);if(hardOpen(g))throw Error('Too early');g.humans=4e9;hardDay(g);if(!hardOpen(g)||!milestoneConditions(g).hardpart)throw Error('Opens at 4B');
var sum=0;HARD.forEach(function(x){sum+=x.n;});if(Math.abs(hardEasy()-(WORLD-sum))>1||hardEasy()<4.2e9)throw Error('Easy room above 4B');if(Math.abs(hardCap(g)-hardEasy())>1)throw Error('Nothing reached yet');
g.fin=[{kits:1e9}];if(!hardBuy(g,'hot','clay'))throw Error('Buy');if(hardBuy(g,'hot','clay'))throw Error('Once');var d0=g.day;g.day+=240;if(Math.abs(hardReach(g,hardGroup('hot'))-0.5)>1e-9)throw Error('Clay gets 50% (Pass 250)');
if(hardBuy(g,'hot','gene'))throw Error('Heat line needs genes research');
if(hardBuy(g,'war','pay'))throw Error('Peace talks are a proposal (Pass 251)');var PR=propOf(hardOf(g));PR.run.board={day:0,alt:0,r:.01,full:.1,given:0,paid:0,keep:.015,stop:null,grad:0};PR.open.push({id:'talks',day:0,alt:0,grad:0});if(!propFund(g,'talks')||hardBuy(g,'war','fund'))throw Error('One way to end the war');if(!hardBuy(g,'war','convoy'))throw Error('work options stack under it');
var w=newGame();w.money=1e12;w.humans=4e9;hardDay(w);w.fin=[{kits:1e9}];hardBuy(w,'war','fund');if(!hardForced(w)||(w.emp.heart||0)>-4)throw Error('Funding a side is dark');
var n=newGame();n.money=1e12;n.humans=4e9;hardDay(n);n.fin=[{kits:1e9}];gpAwayDay(n);var h0=n.emp.heart||0;hardBuy(n,'never','deliver');n.day+=31;hardDay(n);gpAwayDay(n);if(!n.me||!gpAway(n)||n.me.gpSilent)throw Error('Grandma unreachable, no year of silence (Pass 279)');if(!rip(n).log.some(function(x){return /need a tank/.test(x.tx);}))throw Error('The goal bar line');if(Math.abs(hardTarget(n)-(WORLD-1e4))>1)throw Error('The dead come off the target');
var m=newGame();m.money=1e12;m.humans=4e9;hardDay(m);m.fin=[{kits:1e9}];m.kitPrice=500;var hm=m.humans;hardBuy(m,'no','ministers');for(var i=0;i<121;i++){m.day++;hardDay(m);}if(m.humans-hm<hardGroup('no').n*0.98)throw Error('Government programs deliver straight to homes '+(m.humans-hm));if(opMult(m)<1)throw Error('A dictator does not need public mood');
var t=newGame();t.humans=4e9;hardDay(t);hardSetGoal(t,'want');var tw=hardTarget(t);if(Math.abs(tw-(WORLD-hardGroup('no').n-1e4))>1)throw Error('Want excludes said no and never met '+tw);
var e=newGame();e.humans=4.1e9;hardDay(e);if(!hardSetGoal(e,'none')||!e.emp.won)throw Error('Stop counting ends it');if(hardWinTitle(e)!=='Stop counting')throw Error('Title');if(HARD_GOALS.some(function(x){return /p90|p75|enough/.test(x.id);}))throw Error('removed goals (Pass 190)');var m=newGame();m.emp.hard={goal:'p90',open:1,picks:{}};migrate(m);if(m.emp.hard.goal!=='want')throw Error('running 90% save moves to want');m.emp.hard.goal='enough';migrate(m);if(m.emp.hard.goal!=='none')throw Error('good enough moves to stop counting');
var sh=newGame();sh.humans=4.1e9;sh.kits.sold=1.6e9;hardDay(sh);hardSetGoal(sh,'sheet');if(!sh.emp.won||sh.kits.sold<WORLD/2.5-1)throw Error('Spreadsheet');
var st=newGame();st.humans=5e9;hardDay(st);if(streamReady(st))throw Error('Stream is hidden');st.emp.tree={rw_stream:1,rw_reserve:1};st.emp.proj.mangrove=1;st.emp.proj.wasteclean=1;st.emp.proj.streams=1;st.emp.c3={c_rivers:0};if(streamReady(st))throw Error('Stream needs 100 planted trees (Pass 208)');st.emp.pl={b:0,t:[]};for(var pi=0;pi<100;pi++)st.emp.pl.t.push([pi%48,pi%20,0,1,0]);st.tr={kin:-2};st.trAbs={kin:2};if(streamReady(st))throw Error('No stream goal without loves living things (Pass 218)');st.tr={kin:2,drive:-2};st.trAbs={kin:2,drive:2};if(!streamReady(st)||!milestoneConditions(st).stream)throw Error('Stream shows up');
storyChoose(st,'stream',0);if(!st.emp.won||endingPick(st)!=='stream_world')throw Error('Stream ending is the Garden version');st.tr={kin:.5,drive:3};st.trAbs={kin:.5,drive:3};if(endingPick(st)==='stream_world')throw Error('Another family keeps its ending with a stream paragraph (Pass 218)');
var f=newGame();f.humans=5e9;hardDay(f);f.emp.tree={rw_stream:1,rw_reserve:1};f.emp.proj.mangrove=1;f.emp.proj.wasteclean=1;f.emp.proj.streams=1;f.emp.c3={c_rivers:0};f.money=1e12;f.fin=[{kits:1e9}];hardBuy(f,'no','ministers');if(streamReady(f))throw Error('Forcing closes the stream');
var k=newGame();k.humans=4e9;hardDay(k);k.money=1e12;k.fin=[{kits:1e9}];['hot','water','poor','fled','far','care','blind'].forEach(function(id){hardGroup(id).ops.forEach(function(o){if(o.f&&!o.req)hardBuy(k,id,o.id);});});var KR=propOf(hardOf(k));Object.keys(BUILD_USD).forEach(function(b){var o=PROPS.filter(function(x){return x.g===b&&x.r>0;})[0];KR.run[o.id]={day:0,alt:0,r:1,full:1,given:0,paid:0,keep:0,stop:null,grad:0};});KR.open.push({id:'talks',day:0,alt:0,grad:0});propFund(k,'talks');/* Pass 251: the funded proposals finished everywhere, the talks ended the war */k.day+=800;hardSetGoal(k,'want');k.humans=hardTarget(k);hardDay(k);if(!k.emp.won)throw Error('Want can be won without forcing');
`);
check('shrimpcoin: one coin per mangrove tree, a market you can buy and sell in',`
var g=newGame();g.humans=1e8;if(!milestoneConditions(g).coin_offer)throw Error('Offer at 100M');g.money=1e10;g.fin=[{kits:2e7}];storyChoose(g,'coin_offer',0);if(!coinOn(g)||!coinOf(g).honest)throw Error('Honest launch');
var n=coinPlant(g,4e6);if(n!==1e6||coinOf(g).coins!==0)throw Error('Honest coins wait a year');for(var d=0;d<366;d++){g.day++;coinDay(g);}if(coinOf(g).cohorts.length||coinOf(g).treasury<6e5||coinOf(g).treasury>6e5+coinOf(g).otrees*COIN_FEE+1)throw Error('Six in ten trees live '+coinOf(g).treasury);
var m0=g.money;var got=coinSell(g,1e5);if(!(got>0)||Math.abs(g.money-m0-got)>1)throw Error('Selling earns');var p=coinOf(g).price;if(!(p>0.5&&p<300))throw Error('Price stays sane '+p);if(coinBuy(g,1e6)<1)throw Error('Buying');
var s=newGame();s.humans=1e8;s.money=1e10;s.fin=[{kits:2e7}];storyChoose(s,'coin_offer',1);coinPlant(s,4e6);if(coinOf(s).coins!==1e6||coinOf(s).unbacked<3.9e5)throw Error('Seedling count mints now and leaves coins with no tree');
var o=newGame();o.humans=2e8;o.money=1e11;o.fin=[{kits:2e7}];coinLaunch(o,1);coinOf(o).x=0.7;coinOf(o).price=COIN_FAIR*Math.exp(0.7);o.day++;coinDay(o);if(!(coinOf(o).otrees>0))throw Error('A high price brings other planters');var q=newGame();q.humans=2e8;coinLaunch(q,1);coinOf(q).x=-1;coinOf(q).price=COIN_FAIR*Math.exp(-1);q.day++;coinDay(q);if(coinOf(q).otrees>0)throw Error('Below break-even nobody plants');
var r=Math.random;Math.random=function(){return 0.0001;};s.day++;coinDay(s);Math.random=r;if(!coinOf(s).caught||coinOf(s).price>COIN_FAIR)throw Error('Bare mud on the satellite photos');
`);
check('Grandma saved the money you sent and gives it back three times over when you are broke',`
var g=newGame();g.tanks[0].feeder=1;g.tanks[0].autoWC=1;g.kits.sold=Math.max(1,g.kits.sold);personalDay(g);g.me.sent=2000;g.money=-500;var o=brokeOpts(g);var i=o.findIndex(function(x){return x[2]==='save';});if(i<0)throw Error('The envelope is offered');var m0=g.money;brokePick(g,i);if(Math.abs(g.money-m0-6000)>1||!g.emp.gpSaved)throw Error('Three times what you sent');if(brokeOpts(g).some(function(x){return x[2]==='save';}))throw Error('Only once');if(gpLines(g).join().indexOf('every dirham')<0)throw Error('Ending line');
var n=newGame();n.money=-500;if(brokeOpts(n).some(function(x){return x[2]==='save';}))throw Error('Nothing sent, nothing saved');
`);
check('one kit is one home of 1 to 4 people',`
var g=newGame();var t=0,rr=Math.random,sd=11;Math.random=function(){sd=(sd*16807)%2147483647;return sd/2147483647;};for(var i=0;i<400;i++){var p=hhPeople(1);if(p<1||p>4)throw Error('1 to 4');t+=p;}Math.random=rr;if(t/400<2.2||t/400>2.8)throw Error('Average about 2.5 '+t/400);if(hhPeople(1000)!==2500)throw Error('Big batches use the average');
g.humans=0;addOwners(g,10);if(g.humans!==25)throw Error('Ten kits, 25 people');g.kits.sold=0;if(hhDiv(g)!==1)throw Error('Early buyers are hobbyists');g.kits.sold=5000;if(hhDiv(g)!==2.5)throw Error('Later, homes');
`);
check('the world moves on in headlines, food and big builds keep paying after Earth',`
var g=newGame();g.emp.kitsOpened=1;g.humans=6e8;headlineDay(g);var R=rip(g);if(R.log.length!==5)throw Error('Gary, mayor, divorce and two about the founder '+R.log.length);headlineDay(g);if(rip(g).log.length!==5)throw Error('Once each');
var f0=foodIncome(g);g.emp.proj.foodfactory=1;if(Math.abs(foodIncome(g)/f0-2)>1e-9)throw Error('Factory');g.emp.proj.foodopen=1;if(foodIncome(g)>=f0*4)throw Error('Recipe means less food sold');
g.humans=8.2e9;g.emp.won=5000;g.emp.c3={c_water:0};var m=g.money;dayRollover(g);if(g.money-m<2e7)throw Error('After Earth it still earns '+(g.money-m));
if(sideIncome(g)<3e6||!rip(g).log.some(function(x){return /desalination/.test(x.tx);}))throw Error('Water sales');
`);
check('story cards wait their turn, one to two and a half minutes of play apart',`
var g=newGame();g.ps.t=1000;g.stats.sold=40;g.emp.kitsOpened=0;var p=ensureProgress(g);p.queue=[];p.seen.intro=true;g.tanks[0].cycledAt=null;
p.seen.cycle=p.seen.hatch=p.seen.sale=p.seen.ev_paper=true;
detectMilestones(g);var first=p.queue.slice();if(first.indexOf('ev_mira')<0||first.indexOf('dye_offer')>=0||p.wait.indexOf('dye_offer')<0)throw Error('Second card waits '+JSON.stringify(first)+JSON.stringify(p.wait));
p.queue=[];g.ps.t+=50000;detectMilestones(g);if(p.queue.length)throw Error('Too soon, under a minute');g.ps.t+=101000;detectMilestones(g);if(p.queue.length)throw Error('Year one waits a month between story cards too');g.day+=31;detectMilestones(g);if(p.queue[0]!=='dye_offer')throw Error('Within two and a half minutes and a month');
p.queue=[];g.money=-500;g.day=50;detectMilestones(g);if(p.queue[0]!=='broke')throw Error('Money trouble never waits');
`);
check('Shrimp Times stories come one at a time, and a choice\'s story comes next',`
var g=newGame();g.kits.sold=100;g.ps.t=5000;var R=rip(g),p=ensureProgress(g);p.queue=[];newsLine(g,'one');newsLine(g,'two');newsLine(g,'three');if(R.log.length)throw Error('Queued, not printed');
g.ps.t+=1000;newsTick(g);if(R.log.length!==1||R.log[0].tx!=='one')throw Error('First goes out');newsTick(g);if(R.log.length!==1)throw Error('Then waits');
g.emp.kitsOpened=1;g.money=1e6;g.day=500;storyChoose(g,'wash_offer',0);g.emp.dirty.noticed=0;g.emp.dirty.day=0;g.day=100;washDay(g);g._dec=1;newsLine(g,'because of you');g._dec=0;
if(R.pend[0].tx!=='because of you')throw Error('Your story jumps the line');g.ps.t+=25000;newsTick(g);if(R.log[R.log.length-1].tx!=='because of you')throw Error('Soon after the choice');
g.ps.t+=121000;newsTick(g);if(R.log.length!==3)throw Error('Then the rest, spaced');
var b=newGame();b.kits.sold=100;newsLine(b,'bots');if(rip(b).log.length!==1)throw Error('No play clock, straight to print');
`);
check('academia or industry, letters to Grandma, and choices that make the news',`
var g=newGame();g.kits.sold=ACADEMY_AT;g.academy.level=1;g.money=1e7;grOf(g).ctr={auto:1,water:1};rlHire(g,'auto','pd');if(forkOpts('science').some(function(p){return p.req(g);}))throw Error('Not right after the first postdoc');rlHire(g,'water','pd');g.academy.papers=4;if(!forkOpts('science').every(function(p){return p.req(g);}))throw Error('Science question once postdocs have a track record');
var m=g.emp.mat;buyProj(g,'sciind');if(g.emp.mat!==m*0.95||treesFor(g).indexOf('lab')<0||forkOpts('science').some(function(p){return p.id==='sciacad'&&g.emp.proj[p.id];}))throw Error('Industry');
var h=newGame();h.kits.sold=ACADEMY_AT;h.academy.level=1;h.money=1e7;grOf(h).ctr={auto:1,water:1};rlHire(h,'auto','pd');rlHire(h,'water','pd');h.academy.papers=4;buyProj(h,'sciacad');if(!h.emp.acad||!((h.tr.care||0)>0))throw Error('Academia: letting them go to the universities is strangers far away (Pass 210)');
var q=newGame();q.tanks[0].feeder=1;q.tanks[0].autoWC=1;q.kits.sold=Math.max(1,q.kits.sold);personalDay(q);for(var d=0;d<6;d++){gtThere(q,1);}if(q.me.letters<3||!q.me.hist.some(function(x){return /fishing boat/.test(x);}))throw Error('His story in letters');
var w=newGame();w.humans=4e9;hardDay(w);w.money=1e12;w.fin=[{kits:1e9}];hardBuy(w,'fled','camps');if(!rip(w).log.some(function(x){return /camp school/.test(x.tx);}))throw Error('A hard-part choice makes the news');
var o=newGame();o.emp.farms.hatch=1;storyChoose(o,'owntank',0);
`);
check('Mira shows up at more moments, and each one follows something you did',`
var g=newGame();g.day=1200;var c=milestoneConditions(g);if(c.mira_teen||c.mira_house||c.mira_net||c.mira_grown||c.mira_bye)throw Error('Not before you met her');
g.story.choices={ev_mira:1};c=milestoneConditions(g);if(!c.mira_teen||c.mira_house||c.mira_net||c.mira_grown||c.mira_bye)throw Error('Only the age one at first');
if(MILESTONES.mira_teen.more(g).indexOf('Sunday')<0)throw Error('Her answer shows');g.story.choices.ev_mira=0;if(MILESTONES.mira_teen.more(g).indexOf('jar')<0)throw Error('The jar');
g.me={on:1,house:{complete:5},cnt:{},gp:{}};g.emp.network=1;g.humans=2e8;g.story.choices.bye_pack=0;c=milestoneConditions(g);if(c.mira_grown)throw Error('Mira is not eighteen yet');['mira_house','mira_net','mira_bye'].forEach(function(k){if(!c[k]||!MILESTONES[k].body)throw Error(k);});g.day=3700;c=milestoneConditions(g);
if(!c.mira_grown||c.mira_house||c.mira_net||c.mira_bye)throw Error('At eighteen only the grown-up card (Pass 190)');
var n=Object.keys(MILESTONES).filter(function(k){return /^mira_/.test(k);}).length;if(n<10)throw Error('Mira moments '+n);
`);
check('paths without Space get a last chapter before the ending',`
var g=newGame();g.tr={drive:10,means:-2};g.emp.won=2000;g.humans=WORLD;g.emp.trees={island:1};g.emp.tree={isl_buy:1,isl_nation:1};g.progress.seen={};g.progress.queue=['win'];
if(lastChapter(g)!=='island')throw Error('Island chapter '+lastChapter(g));detectMilestones(g);
if(g.progress.queue[0]!=='lastchap'||g.progress.queue.indexOf('win')<1)throw Error('Order '+g.progress.queue);var t=MILESTONES.lastchap.more(g);
if(t.indexOf('Shrimp Island')<0||t.indexOf('calls itself a country')<0||t.indexOf('jetty')<0)throw Error('Text '+t);
var q=newGame();q.emp.won=2000;q.emp.trees={space:1};q.tr={know:6,care:2};if(lastChapter(q)!=='lab')throw Error('Curious players get the lab as their last chapter: '+lastChapter(q));
var r=newGame();r.tr={drive:-10,care:-2};r.emp.won=2000;r.emp.trees={shop:1};r.progress.seen={};r.progress.queue=['win'];detectMilestones(r);if(r.progress.queue[0]!=='lastchap'||MILESTONES.lastchap.more(r).indexOf('cat')<0)throw Error('Shop chapter');
var o=newGame();o.tr={drive:-10};o.emp.won=1;o.progress={seen:{},queue:[],wait:[]};o.emp.trees={shop:1};detectMilestones(o);
`);
check('the player name shows up where it should and nowhere unsafe',`
var g=newGame();g.name='  Puti<b>  ';if(nm(g)!=='Putib')throw Error('Clean '+nm(g));
if(N(g,'Hi{,name}.')!=='Hi, Putib.'||N(newGame(),'Hi{,name}.')!=='Hi.'||N(newGame(),'{name|the founder} left')!=='the founder left')throw Error('Tokens');
if(grandmaLetter(g,'gift').indexOf('little things, Putib,')<0)throw Error('Letter has the name');if(grandmaLetter(newGame(),'gift').indexOf('little things,”')<0)throw Error('No name, no gap');
g.humans=3e7;g.emp.kitsOpened=1;headlineDay(g);if(!rip(g).log.some(function(x){return /Putib/.test(x.tx||'');}))throw Error('News names you');
`);
if(!html.includes("(nm(G)?'Dear '+nm(G)+',<br><br>':'')")||!html.includes('id="player-name"')||!html.includes("G.name=nm({name:pni.value})"))throw Error('Ending letter and name box');
count++;
check('play-test fixes: broke text early, bulk order by hand, moss per kit, SOP opens standard tanks, the farm takes the tanks',`
var g=newGame();g.money=-50;g.day=100;var o=brokeOpts(g).map(function(x){return x[0]+' '+x[1];}).join('|');if(/farm/.test(o))throw Error('No farm talk before a farm '+o);
g.korder={n:20,price:300,who:'A school',due:200,offerEnd:110,taken:true,filled:0,i:0};g.kits.stock=8;if(putKitOrder(g)!==8||g.korder.filled!==8||g.kits.stock!==0)throw Error('Put from stock');
if(wbItem('moss').m!==0||wbItem('planted').m!==0)throw Error('Kit designs cost per kit, not up front');
var h=newGame();h.emp.kitsOpened=1;h.kits.sold=10;h.tanks.push(newTank(1),newTank(2));if(!stdUnlocked(h))throw Error('Kits and 3 tanks open standard tanks');h.money=1e6;var m0=h.money;buyStdTank(h);if(!h.recipe||!pd(h,'sop')||m0-h.money!==stdCost()+SOP_COST)throw Error('First standard tank writes the recipe');var m1=h.money;buyStdTank(h);if(m1-h.money!==stdCost())throw Error('Recipe paid once');h.tanks.pop();var T=h.tanks[3];if(!T.moss||!T.plants||!T.feeder||!T.autoWC)throw Error('Fully equipped');
T.pop=[{age:90,n:40,g:50}];var raw=h.emp.rawShrimp||0;h.emp.farms.hatch=1;storyChoose(h,'owntank',0);if(h.tanks.length!==1||!((h.emp.rawShrimp||0)>raw+30))throw Error('Farm takes the other tanks '+h.tanks.length);
var q=newGame();q.emp.frozen=40;q.emp.frozenWhy='audit';q.day=10;if(frozenText(q).indexOf('audit')<0||frozenText(q).indexOf('30 days')<0)throw Error('Frozen says why '+frozenText(q));
`);
check('fixed story prices grow with the company',`
var g=newGame();g.money=1e8;if(aiCost(g)!==2e7||rivalCost(g)!==1e6)throw Error('Scaled '+aiCost(g));if(storyChoices(g,'ev_ai')[0][0].indexOf('20M')<0&&storyChoices(g,'ev_ai')[0][0].indexOf('20,000,000')<0)throw Error('Label shows it '+storyChoices(g,'ev_ai')[0][0]);
storyChoose(g,'ev_ai',0);if(g.money!==8e7||g.emp.aiCut!==0.02)throw Error('Paid share');var h=newGame();h.money=1000;if(aiCost(h)!==50000||storyChoose(h,'ev_ai',0))throw Error('Small company still pays the base price');
`);
check('research lines: many people in many fields at once, finds are luck',`
var g=newGame();g.kits.sold=ACADEMY_AT;g.money=1e8;grOf(g).ctr={energy:1,water:1,auto:1};['energy','water','auto'].forEach(function(id){rlHire(g,id,'phd');rlHire(g,id,'pi');});if(rlines(g).water.pi!==1||rlines(g).energy.phd!==1)throw Error('Hired in parallel');
var y=rlYearAll(g);if(Math.abs(y-3*(30000+2000000/3)*USD)>1)throw Error('Yearly cost '+y);var m0=g.money;rlDay(g);if(Math.abs(m0-g.money-y/365)>1)throw Error('Paid daily');
var f0=distributionCost(g);g.emp.farms.hatch=2;var u0=farmOverhead(g);var r=Math.random,sd=11;Math.random=function(){sd=(sd*16807)%2147483647;return sd/2147483647;};for(var d=0;d<4*365;d++)rlDay(g);Math.random=r;
if(!(rlFound(g,'water')>=1&&rlFound(g,'energy')>=1))throw Error('Something found in four years '+rlFound(g,'water'));if(!(distributionCost(g)<f0)||!(farmOverhead(g)<u0))throw Error('Finds help');
var h=newGame();h.kits.sold=ACADEMY_AT;h.money=10;grOf(h).ctr.genes=1;if(rlHire(h,'genes','pi'))throw Error('Needs cash');for(var i=0;i<20;i++){h.money=1e9;rlHire(h,'genes','phd');}if(rlines(h).genes.phd!==12)throw Error('Cap per field');
`);
check('the game keeps a history for the ending charts',`
var g=newGame();g.money=1000;for(var d=0;d<60;d++){g.day++;dayRollover(g);}var C=g.chart;if(!C||C.s.length<6||!(Object.keys(C.sp).length>=0))throw Error('History '+(C&&C.s.length));
g.kits.sold=1;g.day++;dayRollover(g);if(g.chart.ev.kit==null)throw Error('First kit marked');for(var i=0;i<2000;i++){g.day+=7;chartDay(g,{});}if(g.chart.s.length>330)throw Error('History stays small '+g.chart.s.length);
`);
check('work is set in hours, two things outside it, sleep and rest take what is left',`
var g=newGame();g.tanks[0].feeder=1;g.tanks[0].autoWC=1;g.kits.sold=Math.max(1,g.kits.sold);personalDay(g);if(addHour(g,'exercise',1)||setPick(g,'nothing'))throw Error('Only work has hours, rest is not picked');
while(addHour(g,'work',1));var h=dayHours(g);if(h.work!==14||h.sleep!==7||h.nothing!==0)throw Error('Long days eat sleep '+JSON.stringify(h));setPick(g,'exercise');h=dayHours(g);if(h.sleep!==4||h.exercise!==3)throw Error('Two picks '+JSON.stringify(h));
if(!addHour(g,'work',-1)||dayHours(g).sleep!==5)throw Error('Minus');var n=0;g.me.day.forEach(function(x){n++;});if(n!==24)throw Error('24 hours');
`);
check('postdocs cost USD 50k, extra pay is not faster, papers come out steadily',`
var g=newGame();g.money=1e9;g.kits.sold=5000;g.academy.level=1;grOf(g).ctr.genes=1;var o=null;academyOpen=function(){return true;};if(!rlHire(g,'genes','pd')||!rlHire(g,'genes','phd'))throw Error('Hire');if(Math.round(rlYear(g,'genes')/USD)!==80000)throw Error('Cost '+rlYear(g,'genes')/USD);
var o1=rlOdds(g,'genes');setPdPay(g,2);if(Math.round(rlYear(g,'genes')/USD)!==105000)throw Error('Extra pay '+rlYear(g,'genes')/USD);if(rlOdds(g,'genes')!==o1)throw Error('Odds must not change');
var r=Math.random;Math.random=function(){return 0.99;};for(var d=0;d<365*5;d++)rlDay(g);Math.random=r;var p=g.academy.rl.genes.papers;if(p<7||p>9)throw Error('Papers in 5 years '+p);
`);
check('12 Dec item 10: one hand feeding covers 3 days until the first auto feeder, then a day',`
var g=newGame(),T=g.tanks[0];T.cycledAt=0;T.had=1;T.pop=[{n:10,age:60,sex:'m'}];T.chem.nutr=0.85;T.chem.food=0;g.money=500;var run=function(n){for(var i=0;i<n;i++){while(g.progress.queue.length)acknowledgeMilestone(g);stepGame(g);}};
var h=JSON.parse(JSON.stringify(g)),hT=h.tanks[0];var c1=feedCost(T,T.set.ration/100),r1=feed(g,T,T.set.ration/100);if(handLeft(g,T)!==3||handDays(g)!==3)throw Error('Hand feeding covers 3 days '+handLeft(g,T));if(Math.abs(r1.cost-3*c1)>1e-9||!(r1.mg>0))throw Error('the tap pays for 3 days '+r1.cost+' '+c1);var m1=g.money;run(4);if(g.day<1)throw Error('Days pass '+g.day);if(handLeft(g,T)!==2||!(T.chem.food>0))throw Error('day 2 is fed '+handLeft(g,T)+' '+T.chem.food);var r2=feed(g,T,T.set.ration/100);if(r2.mg!==0||handLeft(g,T)!==3||Math.abs(r2.cost-feedCost(T,T.set.ration/100))>1e-9)throw Error('a tap on a fed day adds a day, no food '+JSON.stringify(r2));run(8);if(handLeft(g,T)!==1||!(T.chem.nutr>0.75))throw Error('Still fed on the last day '+T.chem.nutr+' '+handLeft(g,T));run(4);if(handLeft(g,T)!==0)throw Error('Three days only');T.chem.food=0;run(4);if(T.chem.food>0.01)throw Error('no food after the cover ends');var q=newGame(),Q=q.tanks[0];Q.cycledAt=0;Q.had=1;Q.pop=[{n:10,age:60,sex:'m'}];q.tanks.push(JSON.parse(JSON.stringify(Q)));q.tanks[1].feeder=1;var rq=feed(q,Q,Q.set.ration/100);if(handLeft(q,Q)!==1||Math.abs(rq.cost-feedCost(Q,Q.set.ration/100))>1e-9)throw Error('with a feeder anywhere a feeding covers a day');var k=newGame(),K=k.tanks[0];K.cycledAt=0;K.had=1;K.pop=[{n:10,age:60,sex:'m'}];K.chem.food=0;k.money=0.001;feed(k,K,K.set.ration/100);K.chem.food=0;var m0=k.money,f0=(k.today&&k.today.food)||0;dayRollover(k);var fr=k.fin[k.fin.length-1]||{};if((fr.food||0)<f0-1e-9)throw Error('No top-up without cash');
`);
check('mall stores: word of mouth is slower until one in five malls has your store, batches grow with scale, rent is daily',`
var g=newGame();g.emp.kitsOpened=1;g.kits.sold=500;g.money=1e8;g.humans=1e5;g.emp.beta=0.012;
if(mallsEmpty(g)!==5)throw Error('Abu Dhabi needs 5 stores '+mallsEmpty(g));if(Math.abs(trust(g)-0.85)>1e-9)throw Error('Home trust 85%');
g.emp.regions.push('dxb');if(mallsEmpty(g)!==18)throw Error('A new region adds to the count '+mallsEmpty(g));var t0=trust(g),d0=kitDemand(g);
if(buyStores(g,'dxb',10))throw Error('Ten at once needs ten stores first');if(!buyStores(g,'dxb',1))throw Error('One store');if(storeN(g,'dxb')!==1||mallsEmpty(g)!==17)throw Error('Count');
if(!(trust(g)>t0)||!(kitDemand(g)>d0))throw Error('A store lifts word of mouth');for(var i=0;i<4;i++)buyStores(g,'auh',1);for(var i=0;i<5;i++)buyStores(g,'dxb',1);if(storeBatchMax(g)!==10||!buyStores(g,'dxb',10)||storeN(g,'dxb')!==13)throw Error('Ten stores open batches of ten, capped at the goal '+storeN(g,'dxb'));
var c=storeDayCost(g);if(Math.abs(c-(13*800*1.1+4*800))>1)throw Error('Rent '+c);if(Math.abs(regTrust(g,'dxb')-1)>1e-9)throw Error('Covered region has full trust');
g.emp.frozen=g.day+5;if(buyStores(g,'auh',1))throw Error('Frozen accounts block stores');
if(shopOk(g,SHOPS[3])||shopOk(g,SHOPS[4]))throw Error('Mall flagship and megastore are retired');
`);
check('Grandma asks you to look at land once she has the house (Pass 227)',`
var g=newGame();g.tanks[0].feeder=1;g.tanks[0].autoWC=1;g.kits.sold=Math.max(1,g.kits.sold);personalDay(g);g.me.on=1;g.me.sent=5e5;g.money=1e6;g.me.gplace={balcony:1,house:1};if(!milestoneConditions(g).gp_land)throw Error('Offer after the house');
storyChoose(g,'gp_land',0);if(!frozen(g)||frozenText(g).indexOf('land')<0)throw Error('A month away');var d0=g.day;while(g.day<d0+31){g.day++;landDay(g);}if(landOpen(g)||!buyGplace(g)||!landOpen(g))throw Error('She finds land, you buy it');
g.money=-100;if(brokeOpts(g).some(function(x){return x[2]==='save';}))throw Error('No envelope after the land');if(gpLines(g).join().indexOf('fig tree')<0)throw Error('Ending line');
var h=newGame();h.tanks[0].feeder=1;h.tanks[0].autoWC=1;h.kits.sold=Math.max(1,h.kits.sold);personalDay(h);h.me.on=1;h.me.sent=5e5;h.money=2e6;h.me.gplace={balcony:1,house:1};storyChoose(h,'gp_land',1);if(frozen(h))throw Error('No means no trip');h.day=h.me.tour;if(!milestoneConditions(h).gp_scam)throw Error('The scam call');h.emp.infOn=1;var i0=h.emp.inf,m0=h.money;storyChoose(h,'gp_scam',0);if(h.emp.inf!==i0||Math.abs(m0-h.money-5e5)>1)throw Error('Paid back, no gala');if(gpLines(h).join().indexOf('paid back')<0)throw Error('Scam line');
`);
check('galas raise money for a cause you pick, and it shows up in the ending',`
var g=newGame();g.kits.sold=MKT_AT;g.money=1e7;g.emp.infOn=1;if(!buyProj(g,'gala','kids'))throw Error('Gala');if(!(g.emp.galaFor.kids>0))throw Error('Cause recorded');var i0=g.emp.inf;buyProj(g,'gala','own');if(!(g.emp.galaFor.own<g.emp.galaFor.kids))throw Error('Own foundation keeps most');if(gpLines(g).join().indexOf('children')<0)throw Error('Ending line '+gpLines(g).join('|'));
`);
check('growing pains slow orders and breeding until you pick a fix and it is in place',`
var g=newGame();g.emp.kitsOpened=1;g.kits.sold=3000;g.humans=9000;g.money=1e6;g.emp.farms.barn=3;g.emp.proj.farmlic=1;
if(!milestoneConditions(g).pain_heat)throw Error('Heat pain at 8k');var f0=farmCap(g);if(painMult(g)!==PAIN_K)throw Error('Open problem slows orders');var g2=JSON.parse(JSON.stringify(g));g2.humans=1.6e6;if(painMult(g2)!==PAIN_K)throw Error('Open problems do not stack');
if(!storyChoose(g,'pain_heat',0))throw Error('Pick');if(painMult(g)!==PAIN_FIX)throw Error('A little slow while it is set up');g.day+=91;if(painMult(g)!==1)throw Error('Back to normal once in place');if(milestoneConditions(g).pain_heat)throw Error('Only once');
var h=newGame();h.emp.kitsOpened=1;h.humans=9000;h.money=1e6;storyChoose(h,'pain_heat',2);if(painMult(h)!==1)throw Error('Refund option has no wait');if(gpLines(h).join().indexOf('refund')<0)throw Error('Ending line');
var o=newGame();delete o.emp.pains;o.humans=5e6;migrate(o);if(Object.keys(PAINS).some(function(k){return milestoneConditions(o)[k];}))throw Error('Old saves skip pains they already passed');
`);
check('play style: how you buy changes the ending',`
var g=newGame();g.money=1e7;g.emp.won=100;g.fin=[{kits:1000}];for(var i=0;i<6;i++){g.money=1e5;addTank(g);}var v=styleVals(g);if(!(v.steady<0))throw Error('Second tank before the first is kitted, with most of the cash: all in '+v.steady);
var h=newGame();h.fin=[{kits:1000,shrimp:100}];var T=h.tanks[0];T.volTier=VOLS.length-1;T.filter=2;T.heater=2;T.feeder=1;T.autoWC=1;for(var i=0;i<4;i++){h.money=1e8;addTank(h);h.tanks.forEach(function(t){t.volTier=VOLS.length-1;t.filter=2;t.heater=2;t.feeder=1;t.autoWC=1;});}if(!(styleVals(h).steady>0))throw Error('Kitted out first, small share of cash: steady '+styleVals(h).steady);
h.sty.safe=40;h.sty.bold=0;h.sty.same=h.sty.sw=0;var gs=endingScores(h).garden;var t=styleTop(h);if(!t||t.k!=='steady'||t.name!=='slow and steady')throw Error('Top style '+JSON.stringify(t));h.sty.safe=0;h.sty.bold=40;if(!(endingScores(h).garden<gs))throw Error('Style moves the ending');
`);
check('review fixes: gala and land respect freezes, refunds end, shell processors can be caught, the decent fix is affordable, stores close',`
var g=newGame();g.money=1e7;g.emp.infOn=1;g.emp.frozen=g.day+10;if(buyProj(g,'gala','kids'))throw Error('No gala while frozen');
var h=newGame();h.tanks[0].feeder=1;h.tanks[0].autoWC=1;h.kits.sold=Math.max(1,h.kits.sold);personalDay(h);h.me.on=1;h.me.sent=5e5;h.emp.frozen=200;h.emp.frozenWhy='police';storyChoose(h,'gp_land',0);if(h.emp.frozen!==200||h.emp.frozenWhy!=='police')throw Error('Land trip never shortens a police freeze');
var k=newGame();k.emp.kitsOpened=1;k.humans=9000;k.money=1e5;k.fin=[{kits:7000}];storyChoose(k,'pain_heat',2);var d0=painDaily(k);if(!(d0>500))throw Error('Refunds cost money '+d0);k.day+=121;if(painDaily(k)!==0)throw Error('Refunds end with the summer');
var m=newGame();m.emp.kitsOpened=1;m.humans=1.6e6;m.money=1e7;storyChoose(m,'pain_payout',2);if(!m.emp.shell)throw Error('Shell flag');var r=Math.random;Math.random=function(){return 0;};painDay(m);Math.random=r;if(!frozen(m)||m.emp.frozenWhy!=='shell')throw Error('Shell processors get caught');
var q=newGame();q.emp.kitsOpened=1;q.humans=9000;q.money=60000;q.fin=[];for(var i=0;i<7;i++)q.fin.push({kits:9000});if(painCost(q,PAINS.pain_heat.ch[0][2],0)>20000+1)throw Error('Decent fix capped at a third of cash '+painCost(q,PAINS.pain_heat.ch[0][2],0));
var w=newGame();w.emp.kitsOpened=1;w.kits.sold=60;w.money=1e6;if(storesOn(w))throw Error('Stores wait for a boutique or Dubai');w.emp.shops.bout=1;if(!storesOn(w)||!buyStores(w,'auh',1))throw Error('Stores open');if(!closeStores(w,'auh',1)||storeN(w,'auh')!==0)throw Error('Close a store');
if(HEAT_COST[2]!==350)throw Error('Thermostat chiller costs 350 (Puti 7 Nov)');
`);
check('one research system: people in the fields run lab projects, a chiller keeps water changes cool',`
var g=newGame();g.kits.sold=ACADEMY_AT;g.money=1e8;g.day=400;grantDay(g);if(rlHire(g,'auto','pd')||!grPick(g,0,150)||g.academy.level!==1)throw Error('The first grant starts the lab (Pass 206)');if(!startStudy(g,'automation'))throw Error('Start a project');for(var i=0;i<80;i++)academyDay(g);if(!rd(g,'automation'))throw Error('Project finishes without a grant');if(g.academy.funded!==0)throw Error('No grant days used');
var h=newGame(),T=h.tanks[0];T.heater=2;T.chem.temp=24;T.set.heat=24;h.day=285;waterChange(h,T,50);if(Math.abs(T.chem.temp-24)>0.01)throw Error('Chiller-matched water '+T.chem.temp);
`);
check('farms and shops climb one kind at a time',`
var g=newGame();g.money=1e9;g.emp.proj.farmlic=1;g.emp.kitsOpened=1;g.kits.sold=500;if(!buyFarm(g,'rack')||!buyFarm(g,'barn'))throw Error('Rack then barn');if(buyFarm(g,'rack'))throw Error('No more racks once you build barns');if(!buyFarm(g,'barn')||!buyFarm(g,'shed'))throw Error('Barns until the next kind');if(buyFarm(g,'barn'))throw Error('Barns close after the first warehouse');
var h=newGame();h.money=1e8;h.emp.kitsOpened=1;h.kits.sold=2000;if(!buyShop(h,'stall')||!buyShop(h,'pet'))throw Error('Stall then pet corner');if(buyShop(h,'stall'))throw Error('Stalls close');buyShop(h,'bout');if(!storesOn(h)||!buyStores(h,'auh',1))throw Error('Boutique opens mall stores');if(buyShop(h,'bout'))throw Error('Small shops close once mall stores run');
`);
check('the first mall store closes the small shops at 35% back, one log line, managers go, old saves too (Pass 295)',`
var h=newGame();h.money=1e8;h.emp.kitsOpened=1;h.kits.sold=2000;buyShop(h,'stall');buyShop(h,'stall');buyShop(h,'pet');buyShop(h,'bout');h.emp.staff.mgr=2;
var back=0;[['stall',2],['pet',1],['bout',1]].forEach(function(x){var s=SHOPS.filter(function(y){return y.id===x[0];})[0];for(var k=x[1]-1;k>=0;k--)back+=Math.round(scaledCost(s.cost,k,1.15)*0.35);});
var m0=h.money,c0=storeBatchCost(h,'auh',1),l0=h.log.length;if(!buyStores(h,'auh',1))throw Error('store');
if(shopCount(h)!==0||h.emp.leases.length||h.emp.lic)throw Error('small shops still open '+shopCount(h));if(Math.abs(h.money-(m0-c0+back))>1)throw Error('35% back '+(h.money-m0+c0)+' vs '+back);
var t=h.log.slice(l0).map(function(x){return x.t;}).filter(function(x){return /first mall store/.test(x);});if(t.length!==1||!/2 weekend market stalls, 1 pet shop corner and 1 shrimp boutique closed, AED [0-9,]+ back\. Gema and the other shop manager went with them\./.test(t[0]))throw Error('one line: '+t.join(' | '));
if(h.emp.staff.mgr!==0||annualRent(h)!==0)throw Error('managers and rent');if(buyShop(h,'stall')||SHOPS.some(function(s){return shopBuyable(h,s);}))throw Error('no small shops after the malls');
closeStores(h,'auh',1);if(SHOPS.some(function(s){return shopBuyable(h,s);}))throw Error('closing every store does not bring the stalls back');
var o=newGame();o.money=1e8;o.emp.kitsOpened=1;o.kits.sold=2000;buyShop(o,'stall');buyShop(o,'bout');o.emp.stores={auh:3};var om=o.money;migrate(o);if(shopCount(o)!==0||!(o.money>om)||!o.emp.shopsGone)throw Error('old save closes once');var ol=o.log.length;migrate(o);if(o.log.length!==ol)throw Error('only once');
var n=newGame();n.money=1e8;n.emp.kitsOpened=1;n.kits.sold=2000;buyShop(n,'stall');migrate(n);if(shopCount(n)!==1)throw Error('no stores, shops stay');
`);
check('hours count: work moves orders, hour milestones happen, no business lesson call (Pass 286)',`
var g=newGame();g.tanks[0].feeder=1;g.tanks[0].autoWC=1;g.kits.sold=Math.max(1,g.kits.sold);personalDay(g);g.me.on=1;var w8=workMult(g);for(var i=0;i<2;i++)addHour(g,'work',1);if(Math.abs(workMult(g)-w8-0.1)>1e-9)throw Error('Two more hours early on: +10% '+workMult(g));
g.me.hp=80;g.me.bo=0;g.me.hrs={videos:99};g.me.hstep={};var b0=g.emp.beta;g.me.p2=['videos'];lifeDay(g);if(!(g.emp.beta>b0)||g.me.hstep.videos!==1)throw Error('100 video hours do something');
var k=newGame();k.tanks[0].feeder=1;k.tanks[0].autoWC=1;k.kits.sold=Math.max(1,k.kits.sold);personalDay(k);k.me.on=1;k.emp.kitsOpened=1;k.kits.sold=30;k.kitPrice=280;k.fin=[];for(var i=0;i<7;i++)k.fin.push({kits:900});personalWeek(k);if(k.me.call==='lesson')throw Error('Pass 286: no business lesson call');
var o=newGame();o.me={on:1,hrs:{videos:500,club:600}};migrate(o);if(o.me.hstep.videos!==2||o.me.hstep.club!==2)throw Error('Old saves skip milestones already passed');
`);
check('quiet spells: a long stretch with nothing happening brings an event',`
var g=newGame(),T=g.tanks[0];T.cycledAt=0;T.had=1;T.pop=[{n:20,age:80,sex:'m'}];g.stats.born=5;g.progress.queue=[];g.progress.wait=[];markEvent(g);
g.day+=10;quietDay(g);if(g.stats.quiet)throw Error('Not after ten days');g.day+=40;quietDay(g);if(g.stats.quiet!==1)throw Error('Something happens after a quiet month');
if(quietFor(g).days!==0)throw Error('Clock resets');g.hot={until:g.day+5,add:3};if(Math.abs(roomT(g,clock(g))-ambient(clock(g))-3)>1e-9)throw Error('Hot spell warms the room');
var g=newGame(),T=g.tanks[0];T.cycledAt=0;T.had=1;T.pop=[{n:499,age:80}];g.day=95;if(milestoneConditions(g).party1)throw Error('No party before 500 shrimp');T.pop=[{n:500,age:80}];if(!milestoneConditions(g).party1)throw Error('Party at 500 shrimp');var ge=newGame(),Te=ge.tanks[0];Te.cycledAt=0;Te.had=1;Te.pop=[{n:600,age:80}];ge.day=95;ge.emp.regions.push('eu');if(!milestoneConditions(ge).party1)throw Error('Pass 259: the first party still comes when Europe opened first');if(STORY_DROP.indexOf('party1')>=0||STORY_DROP.indexOf('party2')>=0||STORY_PROMPT.indexOf('party1')<0||STORY_PROMPT.indexOf('party2')<0)throw Error('parties are never dropped');
g.money=500;var m0=g.money;storyChoose(g,'party1',0);if(g.emp.party[1]!=='go'||g.money!==m0||hungover(g)||demandLeft(g)>0&&false)throw Error('Going costs nothing today');g.day+=1;if(!hungover(g)||demandLeft(g)!==0)throw Error('The next day you are hungover, no sales');g.day+=1;if(hungover(g))throw Error('Just the one day');
g.progress.seen.party1=true;(g.progress.at||(g.progress.at={})).party1=g.day;if(milestoneConditions(g).party2)throw Error('Second party waits for Europe');g.emp.regions.push('eu');g.me.on=1;if(milestoneConditions(g).party2)throw Error('Second party waits 180 days after the first');g.day+=180;if(!milestoneConditions(g).party2)throw Error('Second party after Europe');storyChoose(g,'party2',1);if(g.emp.party[2]!=='busy')throw Error('Busy is remembered');
var g=newGame(),T=g.tanks[0];T.cycledAt=0;T.had=1;T.pop=[{n:100,age:80,sex:'m'}];T.set.remGH=T.chem.gh;T.set.remKH=T.chem.kh;T.chem.temp=roomT(g,clock(g));g.day=50;
waterChange(g,T,50);g.day++;waterChange(g,T,50);g.day++;waterChange(g,T,50);if(totalN(T)<95)throw Error('150% in a week is fine');g.day++;waterChange(g,T,50);if(totalN(T)>60)throw Error('200% in a week: half die in a mass molt');
var h=newGame(),U=h.tanks[0];U.cycledAt=0;U.had=1;U.pop=[{n:100,age:80,sex:'m'}];U.autoWC=1;U.set.autoWCDays=2;U.set.autoWCPct=50;h.day=100;for(var i=0;i<14;i++){h.day++;if(U.autoWC&&h.day%U.set.autoWCDays===0){if(wcWeek(h,U)+U.set.autoWCPct<=WC_AUTO_MAX)waterChange(h,U,U.set.autoWCPct,true);}}if(U.moltCrash)throw Error('The auto changer never causes a molt crash');
var g=newGame();g.tanks[0].cycledAt=0;g.money=5000;if(!addTank(g))throw Error('Second tank bought');var T2=g.tanks[1];if(T2.cycledAt==null||!T2.seeded)throw Error('A new tank is seeded from Tank 1, no cycling');if(!safeToStock(g,T2))throw Error('Seeded tank is safe for shrimp');
var h=newGame();h.stats.sold=10;h.money=100;h.day=200;if(!sharkLend(h,500)||h.money!==600)throw Error('He lends the gap');if(sharkLend(h,100))throw Error('One loan at a time');
h.day=230;debtDay(h);if(h.emp.shark.owe!==600)throw Error('20% after a month');h.day=260;debtDay(h);if(h.emp.shark.owe!==720)throw Error('Compounds');
h.tanks[0].feeder=1;h.tanks[0].autoWC=1;h.kits.sold=Math.max(1,h.kits.sold);h.day=290;debtDay(h);if(h.tanks[0].autoWC&&h.tanks[0].feeder)throw Error('After three months he takes gear');if(!h.emp.sharkUsed)throw Error('Collected loans count');
var k=newGame();k.stats.sold=10;k.money=0;sharkLend(k,300);k.money=1000;if(!sharkPay(k)||k.emp.shark)throw Error('Pay back any time');
var bf=newGame(),BT=bf.tanks[0];BT.cycledAt=0;BT.had=1;BT.pop=[{n:20,age:90,sex:'m'}];BT.chem.food=0;bf.progress.queue=[];for(var i=0;i<160;i++){bf.progress.queue=[];stepGame(bf);}if(totalN(BT)<14)throw Error('They live on biofilm '+totalN(BT));if(BT.chem.nutr>0.2||BT.chem.nutr<0.09)throw Error('Nutrition sinks to about 10% '+BT.chem.nutr);if(BT.chem.fed<0.45)throw Error('Biofilm keeps them half full');
`);
check('ending lines say only what happened (Pass 182)',`
var g=newGame();g.me.on=1;gtLog(g,'Grandma turned 81. You forgot. She didn’t mention it.','missed','gbday');gtLog(g,'Grandma gave you AED 100 for your birthday.','there','pbday');var L=gtOf(g).log;if(L[L.length-2].e!=='gbday'||L[L.length-1].e!=='pbday')throw Error('Log keeps the event kind');
g.emp.hard={goal:'none',open:1,picks:{}};if(hardWinBody(g)!=='')throw Error('Goal line only in the world list');
['want','home'].forEach(function(k){g.emp.hard.goal=k;if(/Time is paused/.test(hardWinBody(g)))throw Error('No time is paused');});
var f=newGame();f.emp.ended={kind:'fall_fast',day:900};f.sty={safe:20,bold:0,k:{tank:[9,0]}};var st=styleTop(f);if(st&&st.k==='steady'&&st.pos)throw Error('Never bet the company on a bankruptcy');
var c=newGame();c.emp.coin={on:1,trees:2e6,otrees:5e6,honest:1};if(coinLines(c).join().indexOf('mangrove')>=0)throw Error('Mangrove counts only in the Earth paragraph');
`);
if(!/function endText\(G,id,X\)/.test(html)||/endingVerdict|Time is paused\. This|forty families|until she was eighty|studies the sea now|long runs of the same kind|messy and it worked|keep you up at night|did it decently|every home has a tank, faster/.test(html))throw Error('Ending lines from the 31 Oct review');
if(html.indexOf("data-act=\"review\">Look back</button><button class=\"btn\" data-act=\"reset\">")<0||/Every human owns a shrimp tank/.test(html))throw Error('Empire win card: short line and Look back, no second copy of the ending');
console.log('PASS ending text review (static)');count++;
check('Pass 184: first-tank ending spans are company days, from the farm, with or without the land',html.slice(html.indexOf('function endSpan('),html.indexOf('// Mangrove counts live'))+`
function own(){var g=newGame();acknowledgeMilestone(g);var T=g.tanks[0];T.had=1;T.cycledAt=0;T.pop=[{n:30,age:120,g:60}];g.me=g.me||newMe();g.me.on=1;return g;}
var g=own(),T=g.tanks[0];g.day=900;ownTankNow(g);if(g.stats.ownFrom!==900)throw Error('ownFrom is the farm day: '+g.stats.ownFrom);
T.glass=T.glass||[];for(var i=0;i<20;i++)T.glass[i]=0.9;g.stats.careN=60;
while(g.day<6600){g.day++;if(g.day===1900)g.me.gplace={balcony:1,house:1,land:1};endStatsTank(g);}
var L=endTankLines(g).join(' ');if(!/of the 15 years and (7|8) months since the farm/.test(L))throw Error('span since the farm: '+L);
var h=own();h.day=50;ownTankNow(h);h.stats.careN=3;var d0=h.day;for(var k=0;k<4*400;k++){h.progress.queue=[];h.emp.ended=null;stepGame(h);}
if(h.stats.ownD<395||!endTankLines(h).length)throw Error('no land still counts and gets lines: '+h.stats.ownD+' '+endTankLines(h));
var o=own();o.me.keep='self';o.stats.ownD=200;o.stats.ownFrom=1900;delete o.stats.ownCo;migrate(o);if(!o.stats.ownPart||endTankLines(o).length)throw Error('old saves: unsure spans give no lines');
`);
check('Grandma at 40x: windows shut by 90 days, never more than 2 open, the TV waits, a check lists what you missed',`
var g=newGame();g.tanks[0].feeder=1;g.tanks[0].autoWC=1;g.kits.sold=1;g.ps.t=1;personalDay(g);var T=gtOf(g),mx=0,old=0;
for(var i=0;i<5*365;i++){g.day++;g.ps.t+=60;personalDay(g);mx=Math.max(mx,T.q.filter(function(x){return !x.stay;}).length);T.q.forEach(function(x){if(!x.stay&&g.day-x.d0>GT_CAP+1)old++;});if(i===300)T.q.push({key:'tv',k:'tv',due:g.day+30,d0:Math.floor(g.day),r0:g.ps.t,stay:1});}
if(mx>GT_MAX)throw Error('open at once: '+mx);if(old)throw Error('items past 90 days: '+old);
if(!T.q.some(function(x){return x.k==='tv';}))throw Error('The TV waits however long');
var miss=T.log.filter(function(x){return x.k==='missed';}).length;if(miss<12)throw Error('things happened without you: '+miss);
gtCheck(g);if(GT_AWAY.length!==miss)throw Error('away list '+GT_AWAY.length+' of '+miss);gtCheck(g);if(GT_AWAY.length)throw Error('second check lists nothing new');
for(var j=1;j<T.log.length;j++)if(T.log[j].d!=null&&T.log[j-1].d!=null&&T.log[j].d<T.log[j-1].d)throw Error('Her years out of date order');
var h=newGame();h.me.on=1;h.ps.t=1;var H=gtOf(h);H.q.push({key:'tv',k:'tv',due:60,d0:5,r0:1,stay:1},{key:'a',k:'wechat',due:40,d0:10,r0:1},{key:'b',k:'club',due:50,d0:20,r0:1},{key:'c',k:'dance',due:60,d0:30,r0:1});h.day=30;gtDay(h);
if(H.q.length!==3||H.q.some(function(x){return x.key==='a';})||!H.q.some(function(x){return x.key==='tv';}))throw Error('the oldest is pushed, never the TV: '+H.q.map(function(x){return x.key;}));
var o=newGame();o.me.on=1;o.ps.t=1;var O=gtOf(o);O.q.push({key:'gb2027',k:'gbday',due:200,d0:170,r0:1,age:80});o.day=1500;gtDay(o);var L=O.log.filter(function(x){return /turned 80/.test(x.t);})[0];if(!L||L.d!==260)throw Error('old save: missed with the day it would have shut '+JSON.stringify(L));
var s=newGame();s.me.on=1;s.ps.t=1;var S=gtOf(s);S.q.push({key:'c',k:'club',due:30,d0:0,r0:1});for(var d=1;d<=29;d++){s.day=d;s.ps.t+=2400;gtDay(s);}if(!S.q.length)throw Error('at 1x a window lasts at least a month');
`);
check('Pass 253: a save full of paper hours gives one fact at most on load, and none when the clock was reset',`
var g=newGame();g.me.on=1;g.me.hrs=g.me.hrs||{};g.me.hrs.papers=5000;delete g.me.fx;g.ps.t=1;var n0=(g.me.dlog||[]).length;
for(var d=0;d<30;d++){g.day++;factDay(g);}var n=(g.me.dlog||[]).length-n0;if(n>1)throw Error('facts on load: '+n);
var h=newGame();h.me.on=1;h.me.hrs=h.me.hrs||{};h.me.hrs.papers=15207;h.me.fx={seen:[1],next:15000,at:21496000,n:51,got:[1]};h.ps.t=1;
for(var d=0;d<30;d++){h.day++;h.ps.t+=50;factDay(h);}if((h.me.dlog||[]).length)throw Error('a reset clock skipped the gap');
h.ps.t+=FACT_GAP+1;h.me.hrs.papers=99999;factDay(h);if((h.me.dlog||[]).length!==1)throw Error('the next fact comes after 3 minutes');
`);
check('Pass 257: a fresh gp_land goes in front of five waiting stories, a Milo card behind five stories shows within one gap, nothing dropped',`
var g=newGame();g.tanks[0].feeder=1;g.tanks[0].autoWC=1;g.kits.sold=Math.max(1,g.kits.sold);personalDay(g);g.me.on=1;g.me.sent=5e5;g.money=1e6;g.me.gplace={balcony:1,house:1};var p=ensureProgress(g);p.wait=['c_cash','c_power','c_rivers','c_many','c_blackout'];['c_cash','c_power','c_rivers','c_many','c_blackout'].forEach(function(k){p.seen[k]=true;});detectMilestones(g);
var at=p.wait.indexOf('gp_land'),inq=p.queue.indexOf('gp_land')>=0;if(!(at===0||inq))throw Error('gp_land first: '+p.wait.join(','));
if((p.dropped||[]).length)throw Error('dropped: '+p.dropped);
var q=newGame();q.ps.t=100000;var P=ensureProgress(q);var five=['c_cash','c_power','c_rivers','c_many','c_blackout'];P.wait=five.concat(['nour2']);five.concat(['nour2']).forEach(function(k){P.seen[k]=true;});P.soon=['ch_test'];P.lastAck=q.ps.t;P.gap=20000;var t0=q.ps.t,got=null,order=[];
for(var i=0;i<400&&!got;i++){q.ps.t+=250;detectMilestones(q);if(P.queue.length){var k=P.queue.shift();order.push(k);introStamp(q);if(k==='nour2')got=q.ps.t-t0;}}
if(got==null||got>35000+250)throw Error('nour2 waited '+got+' ms, order '+order.join(','));order=order.filter(function(k){return CARD_NOW.indexOf(k)<0;});if(order[0]!=='nour2')throw Error('nour2 not first: '+order.join(','));if((P.dropped||[]).length)throw Error('dropped '+P.dropped);
`);
check('Pass 256: late Tank 1 sickness moves by real time, a catch-up never crosses a stage, no crash without stage 4 held a minute',`
var g=newGame();g.me.keep='self';g.ps=g.ps||{};g.ps.t=0;g.emp.healed=1;var T=g.tanks[0];T.had=1;T.vol=20;T.pop=[{age:100,n:4000,g:2}];T.chem.gh=7;startIll(g,T,'bact');T.ill.frac=0.3;T.ill.st=2;
g.catchUp=1;for(var i=0;i<10;i++){g.day++;illDay(g,T,0);}g.catchUp=0;if(!T.ill||illStage(T)!==2)throw Error('catch-up stays at stage 2: '+illStage(T));
for(i=0;i<10;i++){g.day++;illDay(g,T,0);}if(!T.ill||illStage(T)>2)throw Error('no real time, no new stage');
/* Pass 261: Tank 1 is on its own clock from the first farm, 2.4 s a tank day, so 50 days are two minutes */for(i=0;i<50;i++){g.day++;illDay(g,T,0);}if(!T.ill||illStage(T)!==3)throw Error('two minutes, one stage: '+illStage(T));
/* Pass 261: Tank 1 is on its own clock from the first farm, 2.4 s a tank day, so 50 days are two minutes */for(i=0;i<50;i++){g.day++;illDay(g,T,0);}if(!T.ill||illStage(T)!==4)throw Error('stage 4 after two more: '+(T.ill&&illStage(T)));if(T.crashed)throw Error('no crash before a minute at stage 4');
for(i=0;i<40&&T.ill;i++){g.day++;illDay(g,T,0);}if(!T.crashed&&T.ill)throw Error('stage 4 held a minute can crash');
`);
check('Pass 267 (item 21): the Company tab set waits for the chapter card to be closed, old saves past the card count as introduced',`
var g=newGame();g.money=1e12;g.humans=4e9;hardDay(g);if(!hardOpen(g))throw Error('open');detectMilestones(g);var p=g.progress;if(p.queue.indexOf('hardpart')<0&&p.wait.indexOf('hardpart')<0&&p.soon.indexOf('hardpart')<0)throw Error('card not queued');
if(hardIntroDone(g))throw Error('introduced before the card');p.queue=['hardpart'];p.wait=[];p.soon=[];var k=acknowledgeMilestone(g);if(k!=='hardpart'||!hardIntroDone(g)||!g.emp.hard.intro)throw Error('introduced after the card');
var h=newGame();h.money=1e12;h.humans=4e9;hardDay(h);h.progress.seen.hardpart=true;if(!hardIntroDone(h)||!h.emp.hard.intro)throw Error('old save past the card');
`);
check('Pass 267 (item 25): the ear tank intro card comes once the tank is ready, from the grant or the hard-part option after its ramp, a moment card with one Try option',`
var g=newGame();g.money=1e12;g.humans=4e9;hardDay(g);if(milestoneConditions(g).ear_ready)throw Error('too early');var H=hardOf(g);H.picks.blind={ear:{start:Math.floor(g.day)}};if(milestoneConditions(g).ear_ready)throw Error('before the ramp');g.day+=365;if(!milestoneConditions(g).ear_ready)throw Error('after the ramp');
var h=newGame();h.academy={gr:{ear:1}};h.day=1+365*GR_YEARS;/* Pass 294: when the 3-year grant ends */if(!milestoneConditions(h).ear_ready)throw Error('from the grant');if(STORY_PROMPT.indexOf('ear_ready')<0)throw Error('a moment card');var ch=storyChoices(g,'ear_ready');if(!ch||ch.length!==1||ch[0][0]!=='Try')throw Error('one Try option');if(!storyChoose(g,'ear_ready',0))throw Error('Try picks');
`);
console.log(count+' free time, Grandma and ending checks passed');
