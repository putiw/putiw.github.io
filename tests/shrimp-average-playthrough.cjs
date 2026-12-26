// A reproducible average-player scenario, not a claim about real human timings.
// Default kit price; inexpensive starting shrimp; weekly early decisions and monthly business reviews, at most two
// investments per visit; visible project choices; no perfect farm/cost optimizer.
const fs=require('fs'),vm=require('vm'),path=require('path');
const html=fs.readFileSync(process.env.SHRIMP_GAME_PATH||path.join(__dirname,'../shrimp/index.html'),'utf8');
let seed=Number(process.env.REVIEW_SEED||7);const initialSeed=seed,M=Object.create(Math);M.random=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
const c=vm.createContext({Math:M,console});vm.runInContext(html.split('// ==SIM-START==')[1].split('// ==SIM-END==')[0],c);
vm.runInContext(require('./shrimp-bot-cards.cjs')(process.env.BOT_HEART!=='cold'),c);
vm.runInContext(require('./lib/moments.cjs'),c);/* Pass 289: MOMENTS snapshots */vm.runInContext(require('./lib/cardlag.cjs'),c);/* Pass 288: card lag recorder */
vm.runInContext('var document={addEventListener:function(){},querySelector:function(){return null;},getElementById:function(){return null;}};var cache={},lastChips="",lastColSig="",lastChartKey="",lastAlerts="";function toast(){};function big(n){return String(Math.round(n));};function anyHad(){return G.tanks.some(t=>t.had||totalN(t)>=1);}function updateReveal(){'+html.split('function updateReveal(){')[1].split('function applyReveal(){')[0],c);
vm.runInContext(html.slice(html.indexOf('var PROJ_SHOW='),html.indexOf('var seenNew='))+html.slice(html.indexOf('function projectRank('),html.indexOf('var storySure=null;')),c);
vm.runInContext('var MTR='+(process.env.MEDIA_TRACE==='1')+',NOMEDIA='+(process.env.NOMEDIA==='1')+';',c);
vm.runInContext('var NOSTORES='+(process.env.NOSTORES==='1')+';',c);
vm.runInContext(`
var trace=[],G=newGame(),events=[],snapshots={},actions=[],seen={},minCash=G.money,waitingSeconds=0,visits=0;
function note(name){if(seen[name])return;seen[name]=1;events.push({event:name,day:G.day,years:+(G.day/365).toFixed(2),money:Math.round(G.money),owners:Math.round(G.humans)});snapshots[name]=JSON.parse(JSON.stringify(G));}
function act(name,fn){var ok=fn();if(ok){actions.push({day:G.day,name:name});return true;}return false;}
function canSpend(cost){return G.money>=cost+Math.max(200,capitalReserve(G,1)*1.25);}
function extraTanks(buy){if(!G.tanks[0].had)return;var T0=G.tanks[0];
 if(buy&&G.stats.sold>=1&&G.tanks.length<MAX_TANKS&&!(G.tanks.some(function(t){return !t.had;}))&&G.money>NEW_TANK_COST[G.tanks.length]+Math.max(300,capitalReserve(G,1)))addTank(G);
 for(var i=1;i<G.tanks.length;i++){var t=G.tanks[i],P=ppm(t);t.set.sellAge=T0.set.sellAge;t.set.keepL=T0.set.keepL;
  if(!t.had){if(t.cycledAt==null&&P.nh<.2&&P.no2<1){if(G.ob.doses<=0&&G.money>=40){pay(G,40,'supplies');G.ob.doses+=10;}addAmmonia(G,t);}if(t.chem.kh<2||P.no3>20)waterChange(G,t,50);
   if(safeToStock(G,t)&&totalN(T0)>=30)moveShrimp(G,T0,t,totalN(T0)/3);}
  else{if(!t.feeder)feed(G,t,.8);if(P.no3>18||t.chem.kh<2.5||t.chem.gh<5||(!t.autoWC&&G.day%7===0))waterChange(G,t,30);
   if(!t.feeder&&G.stats.born>0&&G.money>90+150+capitalReserve(G,1))buyUpgrade(G,t,'feeder');if(!t.fan&&G.money>60+150+capitalReserve(G,1))buyUpgrade(G,t,'fan');if(t.feeder&&!t.autoWC&&G.money>220+150+capitalReserve(G,1))buyUpgrade(G,t,'autoWC');}}}
function care(){extraTanks(false);var T=G.tanks[0],P=ppm(T);if(kitsOpen(G)&&G.kits.sold>=3&&(qc(G).last==null||G.day-qc(G).last>=40))qcRound(G,{water:0.8,look:0.7,dip:G.day%3?1:0.4});var nq=nextQC(G);if(nq&&G.money>nq.cost*6+capitalReserve(G,1)+500)buyQC(G,nq.id);G.tanks.forEach(function(t,i){if(t.fresh&&G.day%2===0)dipFresh(G,i,{ok:G.day%3>0,loss:0.03});if(t.ill&&t.ill.days>=6)treatIll(G,i,illById(t.ill.type).cure,0.75,{ok:G.day%4>0,loss:0.05});});while(G.progress.queue.length){var key=G.progress.queue[0];note('milestone '+key);acknowledgeMilestone(G);}updateReveal();
 if(!G.ob.kit){pay(G,120,'supplies');G.ob.kit=1;}
 if(!G.ob.bottle){pay(G,40,'supplies');G.ob.bottle=1;G.ob.doses=10;}
 if(!T.had){if(T.cycledAt==null&&P.nh<.1){if(G.ob.doses<=0&&G.money>=40){pay(G,40,'supplies');G.ob.doses+=10;}addAmmonia(G,T);}if(T.chem.kh<2||P.no3>20)waterChange(G,T,50);if(safeToStock(G,T)&&buyPack(G,T,0))note('first shrimp');}
 else if(!earthArchived(G)){if(!T.feeder)feed(G,T,.8);if(P.nh>.1||P.no2>.1||P.no3>25||T.chem.kh<2||T.chem.gh<5||!T.autoWC&&G.day%7===0)waterChange(G,T,30);}
 checkGoals(G);if(G.stats.born)note('first hatch');if(kitsOpen(G))note('kits unlocked');if(G.kits.sold)note('first kit');if(farmCap(G))note('first farm');if(G.kits.sold>=1e5&&G.progress.seen.market&&!['queue','wait','soon'].some(function(q){return (G.progress[q]||[]).indexOf('market')>=0;}))note('100k kits');/* after the Company and Market card */if(G.academy.level)note('first grant');if(G.academy.phds)note('PhDs');if(G.academy.professors)note('professor');if(G.story.anniversary)note('anniversary');if(G.emp.won)note('Earth complete');if(voyageOpen(G))note('Leave Earth opens');if(rip(G).n===RIPPLE.length)note('all newspaper headlines');
}
function visit(){visits++;var T=G.tanks[0],E=G.emp,A=G.academy,budget=2;function spend(name,fn){if(budget<1)return false;if(act(name,fn)){budget--;return true;}return false;}
 if(G.stats.sold>=1&&G.tanks.length<MAX_TANKS&&!G.tanks.some(t=>!t.had)&&G.money>NEW_TANK_COST[G.tanks.length]+250)spend('another tank',()=>addTank(G));
 if(G.order){if(!G.order.taken)takeOrder(G);if(orderStock(G,G.order)>=G.order.n)act('deliver pet shop order',()=>deliverOrder(G));}
 if(T.had&&!earthArchived(G)){var stock=sellableStock(G);if(stock&&!(G.order&&G.order.taken)){G.price=suggestedPrice(G,stock);act('sell surplus shrimp',()=>sellAll(G,false));}}
 if(G.ob.up&&!earthArchived(G))for(var id of ['fan','feeder','autoWC','heater','tank','filter']){var cost=upgradeCost(G,T,id);if(cost==null)continue;if(id==='heater'&&T.chem.temp<28)continue;if(id==='tank'&&totalN(T)<T.vol*2)continue;if(id==='filter'&&T.chem.bacA>=bacTarget(T))continue;if(canSpend(cost))spend('tank '+id,()=>buyUpgrade(G,T,id));}
 if(kitsOpen(G)&&!E.won){
  if(kitStage(G)===0){kitStep(G,'mat');kitStep(G,'catch');if(kitStep(G,'pack'))note('first hand-packed kit');}
  else if(!packCap(G)&&G.kits.stock<3&&G.money>kitMaterials(G)+100)manualPack(G,Math.max(1,Math.min(G.kits.sold<10?1:10,Math.floor(spareKitShrimp(G)/8),Math.floor((G.money-150)/kitMaterials(G)))));
  if(G.kits.sold>=3&&!E.staff.tier&&canSpend(300))spend('packing bench',()=>buyPackTier(G));
  if(G.kits.sold>=5&&!consultHas(G)&&G.money>consultCost(G)*4&&!(G._consulted>=2))spend('consultants',()=>{var ok=buyConsult(G,'visit');if(ok)G._consulted=(G._consulted||0)+1;return ok;});
  var bn=bottleneck(G);
  if(E.staff.tier===1&&G.kits.sold>=20&&canSpend(1800))spend('packing sealer',()=>buyPackTier(G));
  if(G.kits.sold>=10&&E.staff.tier&&bn.k==='packing'&&E.staff.pack<4&&canSpend(5000))spend('hire packer',()=>hire(G,'pack',1));
  for(var li=0;li<PACK_LINES.length;li++)if(lineReady(G,li)&&packCap(G)<Math.min(kitDemand(G),farmCap(G)*1.3+10)*1.1&&canSpend(lineCost(G,li)+PACK_LINES[li].up*30))spend('packing '+PACK_LINES[li].id,()=>buyLine(G,li));
  if(packingMachineCap(G)>kitDemand(G)&&E.staff.pack)hire(G,'pack',-1);
  for(var fi=0;fi<6;fi++)if(pd(G,'farmlic')&&(!farmCap(G)||bottleneck(G).k==='shrimp')){var list=FARMS.filter(f=>farmBuyable(G,f));var next=list.find(f=>!(E.farms[f.id]>0));var existing=list.filter(f=>E.farms[f.id]>0).slice(-1)[0];var pick=next&&canSpend(farmCost(G,next))?next:existing||list[0];if(pick&&canSpend(farmCost(G,pick)))spend('farm '+pick.id,()=>buyFarm(G,pick.id));}
  // New regions first: a player expands before spending ✦ on extras.
  // Pass 206: research starts with a grant a year; centres open every 5 grants. PROFILE=scientist prefers basic science and ecology.
  if(academyOpen(G)){var GG=grOf(G);if(GG.c.length&&!GG.c.some(c=>c.x)&&GG.run.length<GR_MAX&&canSpend(100000)){var gi=GG.c.findIndex(c=>BOTPROF&&BOTPROF.know>0.5?(c.d==='basic'||c.d==='eco'):c.d!=='basic'&&c.d!=='eco');act('grant',()=>grPick(G,gi<0?0:gi,GR_MIN));}
   if(grCanCentre(G)){var order=['auto','health','genes','food','energy','water','basic','eco'];if(BOTPROF&&BOTPROF.know>0.5)order=['basic','eco'].concat(order);var cf=order.find(f=>!GG.ctr[f]);if(cf)grOpenCentre(G,cf);}}
  var region=nextRegion(G);if(G.ob.ereg&&region&&canSpend(regionCost(G,region)))act('region '+region.id,()=>buyRegion(G));
  if(G.ob.eproj){for(var area of ['emp','up','promote','world'])for(var p of (area==='world'?[].concat.apply([],TRACKS.map(t=>trackProj(G,t[0]))):shownProj(G,area,'biz'))){if(p.h<0&&!p.fk&&(BOTPROF?(BOTPROF.means||0)>-0.5:BOTKIND)){projDecline(G,p.id);continue;}// Pass 207: a kind player turns the dark ones down
   if(canSpend(pm(G,p))&&E.inf>=p.i)spend('project '+p.id,()=>buyProj(G,p.id));}
   // Choices: this player takes the kind answer when they can afford it (BOT_HEART=cold flips it).
   for(var fk in FORK_Q){if(forkDone(G,fk))continue;var opts=forkOpts(fk).filter(p=>p.req(G)).sort((a,b)=>(${process.env.BOT_HEART==='cold'}?a.h-b.h:b.h-a.h));if(BOTPROF)opts.sort((a,b)=>profFork(b)-profFork(a));var pk=opts[0];if(pk&&canSpend(pm(G,pk))&&E.inf>=pk.i)spend('choice '+pk.id,()=>buyProj(G,pk.id));}}
   if(!NOMEDIA&&pd(G,'ministry')&&E.op.offer&&!E.op.run){/* Pass 263: one desk, messages (✦), galas and ad pushes (money) */var dk=E.op.offer.filter(function(id){var d=deskItem(id);if(!d||!deskCan(G,id))return false;if(BOTKIND&&((d.m&&d.m.h)||0)<0)return false;if(d.k==='camp')return E.inf>campCost(E.op.n)*4;return canSpend(deskCost(G,id).money);}).map(function(id){var d=deskItem(id);return [id,d.k==='gala'?(E.inf<1000?99:(BOTKIND&&d.gk==='kids'?7:2)):d.m.e];}).sort(function(a,b){return b[1]-a[1];});if(dk[0])deskRun(G,dk[0][0]);}
 if(!NOMEDIA&&pd(G,'studio')&&!(E.movie.left>0)&&E.movie.n<MOVIES.length){var ct=CUTS[E.movie.n]||[];var ci=ct.length>1?(BOTKIND?((ct[1][1].h||0)>=(ct[0][1].h||0)?1:0):(ct[1][1].b>ct[0][1].b?1:0)):0;if(canSpend(movieBudget(E.movie.n)))greenlight(G,ci);}
 if(academyOpen(G)&&G.academy.level){var RL=rlines(G);RLINES.forEach(function(l){if(!grOf(G).ctr[l.id])return;// Pass 206: fewer fields, so a centre gets a full team
  if(RL[l.id].pd<3&&canSpend(posAed(G,RPOS[1])*3))rlHire(G,l.id,'pd');if(RL[l.id].phd<4&&canSpend(posAed(G,RPOS[0])*6))rlHire(G,l.id,'phd');if(RL[l.id].pi<1&&canSpend(posAed(G,RPOS[2])*3))rlHire(G,l.id,'pi');});}
 if(coinOn(G)&&Math.floor(G.day)%90<30){var CC=coinOf(G);if(CC.price>coinBreakEven(G)*1.5&&canSpend(coinPlantCost(G)*30))coinPlant(G,coinPlantCost(G));if(CC.price>COIN_FAIR*1.3&&CC.treasury>0)coinSell(G,CC.treasury*0.25);else if(CC.price<COIN_FAIR*0.7&&canSpend(coinPlantCost(G)*3))coinBuy(G,coinPlantCost(G));}
 if(typeof storesOn==='function'&&storesOn(G)&&!NOSTORES&&Math.floor(G.day)%7===0){var sr=null,sw=0;REGIONS.forEach(function(r){if(!regOpen(G,r.id)||storeN(G,r.id)>=storeGoal(r.id))return;var w=r.pop*(1-regTrust(G,r.id));if(w>sw){sw=w;sr=r.id;}});if(sr){var sb=[1000,100,10,1].filter(function(b){return b<=storeBatchMax(G)&&storeCanBuy(G,sr,b)&&(operatingNet(G)||0)>storeBatchN(G,sr,b)*storeDay(G,sr)*10&&canSpend(storeBatchCost(G,sr,b)*5);});if(sb.length)buyStores(G,sr,sb[0]);}}
 if(G.ob.eshops&&Math.floor(G.day)%30===0){var nsh=SHOPS.filter(function(x){return shopBuyable(G,x);}).sort(function(a,b){return a.cost-b.cost;}).find(function(x){return canSpend(x.cost*100)&&(G.emp.shops[x.id]||0)<3;});if(nsh)buyShop(G,nsh.id);if(shopCount(G)&&!E.staff.mgr&&!E.staff.aiMgr&&canSpend(5000))hire(G,'mgr',1);}
 if(hardOpen(G)&&!E.won){if(BOTKIND&&hardOf(G).goal!=='want')hardSetGoal(G,'want');/* Pass 250: the routes. Kind: Aid 15%, Build 30%, Science 10%, workarounds first to last, stays out of the war. Cold: Policy 20%, Keep the rest, dark options last to first, funds one side. */var AL=hardAllocOf(hardOf(G));if(Math.floor(G.day)-(hardOf(G).day||0)>=1825)hardSetGoal(G,'none');/* after five years in the hard part a player stops counting (Pass 250: the long routes don't finish inside the game) */if(BOTKIND){if(!AL.aid)hardAlloc(G,'aid',.15);if(!AL.sci)hardAlloc(G,'sci',.1);}
  /* Pass 251: proposals. Kind funds every one that isn't cold as it arrives; cold funds the cold ones (the loan, the desal) and the tank laws and turns the rest down. */propOf(hardOf(G)).open.slice().forEach(function(x){var o=propDef(x.id);if(!o)return;var want=BOTKIND?!o.cold:(o.cold||o.id==='law');if(want){if(propCan(G,o,x))propFund(G,x.id);}else propDecline(G,x.id);});
  HARD.forEach(function(g){g.ops.slice().sort(function(a,b){return BOTKIND?0:(b.k==='dark')-(a.k==='dark');}).forEach(function(o){if(o.old||(!o.f&&o.id!=='deliver')||(BOTKIND&&o.k==='dark')||o.dues)return;if(g.id==='war'&&o.ends&&o.id!==(BOTKIND?'out':'fund'))return;if(canSpend(hardCost(G,o)))hardBuy(G,g.id,o.id);});});}
  // One modest advertising attempt; later keep referrals and distribution working.
  if(G.ob.sell&&G.kits.sold<100&&!G.webShop&&canSpend(1500)&&G.kits.sold>=10)spend('online shop',()=>addAd(G,'web'));
  if(G.ob.eshops&&!shopCount(G)&&G.money>100000)spend('market stall',()=>buyShop(G,'stall'));
  if(shopCount(G)&&!E.staff.mgr&&canSpend(5000))spend('hire manager',()=>hire(G,'mgr',1));
  if(G.kits.sold>=30&&!E.staff.sales&&!E.staff.aiSales&&canSpend(10000))spend('hire salesperson',()=>hire(G,'sales',1));
  if(pd(G,'drones')&&!E.staff.aiSales&&canSpend(3000))spend('AI sales',()=>goAI(G,'sales'));
  if(!NOMEDIA&&E.inf<500&&G.money>galaCost(G)*20)spend('community gala',()=>buyProj(G,'gala'));
 }
 if(academyOpen(G)){
  if(!A.level&&G.money>200000+capitalReserve(G,1))spend('first researcher',()=>rlStaff(G)?false:rlHire(G,'auto','pd'));
  if(A.level){A.autoFund=true;A.repeat=true;if(A.level===1&&uniqueStudies(G)&&canSpend(1000000))spend('university lab',()=>academyUpgrade(G,'lab'));
   if(A.phds&&!A.postdocs&&canSpend(500000))spend('postdoc',()=>academyUpgrade(G,'postdoc'));
   if(A.postdocs&&A.level<3&&canSpend(1000000))spend('independent group',()=>academyUpgrade(G,'group'));
   if(A.professors)for(var course of COURSES)if(!A.courses[course.id])spend('course '+course.id,()=>openCourse(G,course.id));
   var research=STUDIES.filter(r=>r.id!=='observe'&&!rd(G,r.id)&&r.req(G)).slice(0,3)[0];if(research&&A.active&&A.active.id==='observe')pauseStudy(G);if(!A.active)startStudy(G,research?research.id:'observe');
  }
 }
}
function mtrace(){if(!MTR||Math.floor(G.day)%180!==0||G.mtl===Math.floor(G.day))return;G.mtl=Math.floor(G.day);var E=G.emp;console.log('MT',Math.floor(G.day),'own',Math.round(G.humans),'mood',Math.round(E.op.m*100),'wom',Math.round(wordOfMouth(G)*100),'ml',Math.round(marketingLevel(G)),'need',Math.round(mktNeed(G)),'med',typeof mediaK==='function'?mediaK(G).toFixed(2):'-','st',storeCount(G),'tr',Math.round(trust(G)*100),'film',E.movie.n,'camp',E.op.n,'gala',E.gala,'inf',Math.round(E.inf),'hard',hardOpen(G)?1:0);}
for(var day=0;day<8760;day++){mtrace();
 care();if(G.day%(kitsOpen(G)?28:7)===0||G.day<35)visit();if(G.emp.won)break;
 waitingSeconds+=2.4/maxSpeed(G);for(var q=0;q<4;q++){while(G.progress.queue.length||mailNext(G)){note('milestone '+G.progress.queue[0]);acknowledgeMilestone(G);}if(G.me&&G.me.on&&!G.me.send&&G.money>2e5)G.me.send=1;if(G.me&&G.me.on&&!G.me.botDay){G.me.botDay=1;setPick(G,'papers');setPick(G,'club');}if(G.me&&G.me.on&&Math.floor(G.day)%20===0){gtCheck(G);gtOf(G).mail.slice().forEach(function(){gtCollect(G,0);});gtOf(G).q.slice().forEach(function(it){gtAnswer(G,it.key,0);});if(G.me.cur)momentAnswer(G,true);}if(G.emp.won)break;if(!stepGame(G))throw Error('Clock blocked at '+G.day);}
 minCash=Math.min(minCash,G.money);/* 26 Dec review: under zero is not the end. The game puts up its broke card (Grandma, the neighbors, a bank, the man at the market) and the bot answers it on the next step like any card. Before this the bot stopped on the first day under zero, before the card came, so any early change that moved a big buy by a day read as 'the bot went broke'. Broke now means the game ended it, or a year under zero. */if(G.money<0){G.botNeg=(G.botNeg||0)+1;if(G.botNeg===1){G.botDips=(G.botDips||0)+1;note('under zero');}}else G.botNeg=0;if(!Number.isFinite(G.money)||(G.emp.ended&&G.emp.ended.kind!=='left')||G.botNeg>365)throw Error('Insolvent at '+G.day+' '+JSON.stringify(G.fin.slice(-3)));if(day%1000===0)console.log('progress',G.day,Math.round(G.money),Math.round(G.humans),farmCap(G),packCap(G));
 if(G.day%15===0){var fr=(G.fin||[]).slice(-7),inc=0;fr.forEach(function(r){for(var k in r)if(typeof r[k]==='number'&&r[k]>0)inc+=r[k];});trace.push([G.day,Math.round(G.money),Math.round(inc/Math.max(1,fr.length)),Math.round(operatingNet(G)||0),Math.round(G.humans),Math.round(G.kits.sold)]);}
 if(G.day%365===0){snapshots['year '+Math.floor(G.day/365)]=JSON.parse(JSON.stringify(G));}
}
care();var result={trace:trace,events:events,snapshots:snapshots,actions:actions,day:G.day,earth:G.emp.won,sci:sciScore(G),ending:endingPick(G),trees:Object.keys(G.emp.trees||{}),minCash:minCash,waitingMinutes:waitingSeconds/60,visits:visits,final:G};
`,c,{timeout:180000});
c.result.cardlag=c.cardlagEnd(c.G);c.result.moments=c.momentsEnd();const out=process.env.REVIEW_OUTPUT||require('os').tmpdir()+'/shrimp-average';fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'run-'+initialSeed+'.json'),JSON.stringify(c.result));console.log(JSON.stringify(c.events,null,2));console.log("RESULT",JSON.stringify({...c.result,snapshots:undefined,moments:undefined,cardlag:undefined,actions:undefined,final:undefined}));if(!c.G.emp.won)throw Error('Average-player scenario did not finish Earth within 24 game years');if(c.minCash<=0)console.log('UNDERZERO '+(c.G.botDips||0)+' time(s), lowest '+Math.round(c.minCash)+', the broke card was answered each time');/* 26 Dec review: was a failure */
