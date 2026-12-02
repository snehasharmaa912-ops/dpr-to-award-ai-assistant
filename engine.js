const TL={plains:"plains",hills:"hill terrain",high:"high-altitude terrain",remote:"remote hill terrain"};
function ctx(i){const b=+i.budget,pct=PARAMS.terrain[i.terrain],base=b/(1+pct/100),f=n=>(+n).toFixed(2);
 return{dept:i.dept,title:i.title,type:i.type,months:+i.months,budget:f(b),it:i.type==="IT / Software",terrainLabel:TL[i.terrain],
 loading:pct,loadAmt:f(b-base),base:f(base),emdPct:PARAMS.emdPct,emd:f(b*PARAMS.emdPct/100),perfPct:PARAMS.perfPct,perf:f(b*PARAMS.perfPct/100),
 ld:PARAMS.ldPerWeek,ldCap:PARAMS.ldCap,dlp:PARAMS.dlp,minSimilar:PARAMS.minSimilar,validity:PARAMS.bidValidity,hill:i.terrain!=="plains"}}
const fill=(t,c)=>t.replace(/\{\{(\w+)\}\}/g,(_,k)=>c[k]);
function draft(i){const c=ctx(i),o={};
 RULES.forEach(r=>{if(r.d&&!r.d.includes(i.dept)||r.it&&!c.it||r.hill&&!c.hill||r.plain&&c.hill)return;
  (o[r.sec]=o[r.sec]||[]).push({id:r.id,text:fill(r.t,c),src:r.src})});return o}
// Evaluation criteria as structured scoring fields
function criteria(i){const c=ctx(i);
 const L=[
 {id:"M1",name:"Valid GST registration",kind:"mandatory",clause:"E1"},
 {id:"M2",name:"Earnest money / bid security furnished",kind:"mandatory",clause:"C3"},
 {id:"M3",name:"Bid validity of at least "+c.validity+" days",kind:"mandatory",clause:"G5"},
 {id:"M4",name:"At least "+c.minSimilar+" similar completed projects",kind:"mandatory",clause:"E2"},
 {id:"T1",name:"Relevant experience",kind:"scored",max:20,rule:"20 x min(1, projects / 6)",clause:"E2"},
 {id:"T2",name:"Technical approach and quality plan",kind:"scored",max:20,rule:"20 x min(1, topics covered / 6)",clause:"EV3"},
 {id:"T3",name:"Team strength",kind:"scored",max:10,rule:"10 x min(1, staff / 8)",clause:"EV3"},
 {id:"T4",name:"Delivery timeline",kind:"scored",max:10,rule:"Full marks within "+c.months+" months, reduced pro rata beyond",clause:"S0"}];
 if(c.hill)L.push({id:"T5",name:"Local presence in Uttarakhand",kind:"scored",max:10,rule:"10 if a local office or site base is stated",clause:"E3"});
 if(c.it)L.push({id:"T6",name:"Security certification (ISO 27001 / STQC / CERT-In)",kind:"scored",max:10,rule:"10 if stated",clause:"CY4"});
 L.push({id:"P1",name:"Price",kind:"price",max:30,rule:"30 x lowest qualified price / bid price",clause:"EV1"});
 return L}
const TOPICS=["survey","phas","quality","risk","monsoon","safety","supervis","testing","handover","design"];
function parseBid(raw){
 const S=raw.replace(/Rs\.\s*/gi,"Rs ").split(/(?<=[.!?])\s+|\n+/).map(s=>s.trim()).filter(Boolean);
 const f=(re,fn)=>{for(const s of S){const m=s.match(re);if(m)return{v:fn?fn(m):true,e:s}}return null};
 const hit=S.filter(s=>TOPICS.some(t=>s.toLowerCase().includes(t)));
 const topics=new Set(TOPICS.filter(t=>raw.toLowerCase().includes(t))).size;
 return{
  gst:f(/\bGST/i), emd:f(/earnest money|\bEMD\b|bid security/i),
  valid:f(/valid[^.]*?(\d+)\s*days/i,m=>+m[1]),
  exp:f(/(\d+)\s+(?:similar\s+|comparable\s+)?(?:projects?|works?)/i,m=>+m[1]),
  team:f(/(\d+)\s+(?:engineers?|professionals?|staff|team members?|technicians?)/i,m=>+m[1]),
  months:f(/(?:complete|completion|deliver|delivery|within|timeline|duration)[^.]*?(\d+)\s*(month|week)s?/i,m=>/week/i.test(m[2])?m[1]/4.33:+m[1]),
  local:f(/Dehradun|Haldwani|Haridwar|Uttarakhand|Almora|Pithoragarh|local office/i),
  cert:f(/ISO\s*27001|STQC|CERT-?In/i),
  price:f(/(?:quote|quoted|bid|total|price|cost)[^.]*?(?:₹|rs|inr)\s*([\d,.]+)\s*(lakhs?|crores?|cr)?/i,m=>{const n=parseFloat(m[1].replace(/,/g,"")),u=(m[2]||"").toLowerCase();return u.startsWith("cr")?n*100:u.startsWith("lakh")?n:n/1e5}),
  method:topics?{v:topics,e:hit[0]||""}:null}}
const NF="No matching text found in bid";
function evaluate(inp,bids){
 const C=criteria(inp),c=ctx(inp),techMax=C.filter(x=>x.kind==="scored").reduce((a,x)=>a+x.max,0);
 const out=bids.map(b=>{const p=parseBid(b.text),rows=[],flags=[];
  const add=(id,score,pass,hitObj)=>{const k=C.find(x=>x.id===id);rows.push({id,name:k.name,kind:k.kind,clause:k.clause,max:k.max||0,score,pass,evidence:hitObj?hitObj.e:NF})};
  add("M1",0,!!p.gst,p.gst);add("M2",0,!!p.emd,p.emd);
  add("M3",0,!!p.valid&&p.valid.v>=PARAMS.bidValidity,p.valid);
  add("M4",0,!!p.exp&&p.exp.v>=PARAMS.minSimilar,p.exp);
  const r=(v,d,m)=>Math.round(m*Math.min(1,v/d)*10)/10;
  add("T1",p.exp?r(p.exp.v,6,20):0,null,p.exp);
  add("T2",p.method?r(p.method.v,6,20):0,null,p.method);
  add("T3",p.team?r(p.team.v,8,10):0,null,p.team);
  const tm=p.months?(p.months.v<=c.months?10:Math.max(0,Math.round(10*(1-(p.months.v-c.months)/c.months)*10)/10)):0;
  add("T4",tm,null,p.months);
  if(c.hill)add("T5",p.local?10:0,null,p.local);
  if(c.it)add("T6",p.cert?10:0,null,p.cert);
  rows.filter(x=>x.kind==="mandatory"&&!x.pass).forEach(x=>flags.push("Fails "+x.id+": "+x.name+" (RFP clause "+x.clause+")"));
  const qualified=!flags.length;if(!p.price)flags.push("Price not found in bid");
  const tech=rows.filter(x=>x.kind==="scored").reduce((a,x)=>a+x.score,0);
  return{name:b.name,qualified,flags,rows,price:p.price,tech:Math.round(tech/techMax*70*10)/10}});
 const q=out.filter(o=>o.qualified&&o.price).map(o=>o.price.v),low=q.length?Math.min(...q):0;
 out.forEach(o=>{const ps=o.qualified&&o.price?Math.round(30*low/o.price.v*10)/10:0;
  o.rows.push({id:"P1",name:"Price",kind:"price",clause:"EV1",max:30,score:ps,pass:null,evidence:o.price?o.price.e:NF});
  o.total=o.qualified?Math.round((o.tech+ps)*10)/10:0});
 out.sort((a,b)=>(b.qualified-a.qualified)||(b.total-a.total));
 let k=0;out.forEach(o=>o.rank=o.qualified?++k:null);return out}
