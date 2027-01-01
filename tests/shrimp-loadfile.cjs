// 1 Jan: Load from a file. The land page, once opened, must not write its own land over the file's; the keep entry follows
// the file; the land of the game before is kept in shrimp-land-bak. Also the GH alert is a water alert.
// node tests/shrimp-loadfile.cjs  (serves shrimp/ over http, 390x844, headless Chromium)
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'../shrimp');
const TYPES={'.html':'text/html','.js':'text/javascript','.mp3':'audio/mpeg','.png':'image/png','.json':'application/json'};
function serve(){return new Promise(r=>{const s=http.createServer((q,a)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));
 if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){a.writeHead(404);a.end();return;}a.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(a);});
 s.listen(0,()=>r(s));});}
let fails=0;const ok=(c,m,x)=>{console.log((c?'ok   ':'FAIL ')+m+(c||x===undefined?'':' '+JSON.stringify(x)));if(!c)fails++;};
(async()=>{
 const srv=await serve(),url='http://127.0.0.1:'+srv.address().port+'/index.html';
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await p.goto(url);await p.waitForFunction(()=>typeof G!=='undefined'&&G&&G.tanks);
 const land=async()=>{await p.evaluate(()=>{G.me.gplace=Object.assign({},G.me.gplace,{balcony:1,house:1,land:1});landShow();});
  let fr=null;for(let i=0;i<60&&!fr;i++){await p.waitForTimeout(250);fr=p.frames().find(f=>/home\.html/.test(f.url()));if(fr&&!(await fr.evaluate(()=>typeof S!=='undefined'&&!!S).catch(()=>false)))fr=null;}return fr;};
 const load=async txt=>{const nav=p.waitForNavigation({timeout:15000});await p.evaluate(t=>{saveIn(new File([t],'s.json',{type:'application/json'}));},txt);await nav;await p.waitForFunction(()=>typeof G!=='undefined'&&G&&G.tanks);};
 const ls=k=>p.evaluate(k=>localStorage.getItem(k),k);
 // the GH alert
 const cat=await p.evaluate(()=>{var T=G.tanks[0],c0=JSON.stringify(T);T.pop=[{n:6,age:120}];T.chem.gh=2;var t=tips(T).filter(function(x){return /GH is/.test(x.t);});Object.assign(T,JSON.parse(c0));return t.length?alertCat(t):'no tip';});
 ok(cat==='water','the low GH alert is a water alert, not sickness',cat);
 // 1: the land is open in this session, the file has another land
 let fr=await land();ok(!!fr,'the land page opened');
 await fr.evaluate(()=>{S.zz='A';save(true);});
 const A=await ls('shrimp-land-v1');ok(!!A&&JSON.parse(A).zz==='A','this session\'s land is in storage');
 await p.evaluate(()=>{landHide();localStorage.setItem('shrimp-land-keep','{"pal":null,"made":[]}');});
 const g=await p.evaluate(()=>JSON.parse(JSON.stringify(G))),B=JSON.parse(A);B.zz='B';
 await load(JSON.stringify({shrimp:1,build:'t',at:Date.now(),G:g,land:JSON.stringify(B),keep:null}));
 let L=await ls('shrimp-land-v1');ok(!!L&&JSON.parse(L).zz==='B','after Load from a file the land is the file\'s',L&&JSON.parse(L).zz);
 ok((await ls('shrimp-land-keep'))===null,'a file with no keep entry clears the old one');
 ok((await ls('shrimp-land-gone'))===null,'nothing left under shrimp-land-gone');
 let K=await ls('shrimp-land-bak');ok(!!K&&JSON.parse(K).zz==='A','the land from before the load is kept in shrimp-land-bak');
 ok((await p.evaluate(()=>landOpen(G)))===true,'the loaded game has its land');
 // 2: the land open again, a file with no land
 fr=await land();ok(!!fr,'the land page opened again');await p.evaluate(()=>{landHide();});
 const g2=JSON.parse(JSON.stringify(g));g2.me.gplace={};
 await load(JSON.stringify({shrimp:1,build:'t',at:Date.now(),G:g2,land:null,keep:null}));
 ok((await ls('shrimp-land-v1'))===null,'a file with no land leaves no land in storage');
 // 3: not a save
 await p.evaluate(()=>{saveIn(new File(['{"a":1}'],'x.json'));});await p.waitForTimeout(400);
 ok((await p.evaluate(()=>NOSAVE))===0,'a file that is not a save changes nothing');
 ok(errs.length===0,'no page errors',errs);
 await b.close();srv.close();console.log(fails?fails+' failed':'all passed');process.exit(fails?1:0);
})();
