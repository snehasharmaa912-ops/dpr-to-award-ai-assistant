const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const SECS={scope:"Scope",eligibility:"Eligibility",cost:"Cost and deposits",evaluation:"Evaluation",payment:"Payment and timeline",sla:"SLA and penalties",security:"Cybersecurity and data",general:"General compliance"};
let inp=null,plain="";
function tab(n){[0,1,2].forEach(i=>{$("#s"+i).classList.toggle("on",i==n);$("#t"+i).classList.toggle("on",i==n)})}
[0,1,2].forEach(i=>$("#t"+i).onclick=()=>tab(i));
$("#gen").onclick=()=>{
 inp={title:$("#title").value.trim()||"Untitled project",dept:$("#dept").value,type:$("#type").value,terrain:$("#terrain").value,budget:+$("#budget").value||1,months:+$("#months").value||1};
 const d=draft(inp);let h="",t="RFP DRAFT: "+inp.title+"\n";
 for(const k in SECS)if(d[k]){h+="<h2>"+SECS[k]+"</h2>";t+="\n"+SECS[k].toUpperCase()+"\n";
  d[k].forEach(c=>{h+='<div class="cl">'+esc(c.text)+"<br><small>"+c.id+" | Source: "+esc(c.src)+"</small></div>";t+="["+c.id+"] "+c.text+" (Source: "+c.src+")\n"})}
 $("#draft").innerHTML=h+'<p class="mute">Source citations are starting points. An officer must verify each against the current rule text before issue.</p>';plain=t;
 let g='<h2>Evaluation criteria (scoring fields)</h2><div class="wrap"><table><tr><th>ID</th><th>Criterion</th><th>Type</th><th>Max</th><th>Scoring rule</th><th>Clause</th></tr>';
 criteria(inp).forEach(c=>g+="<tr><td>"+c.id+"</td><td>"+esc(c.name)+"</td><td>"+c.kind+"</td><td>"+(c.max||"pass/fail")+"</td><td>"+esc(c.rule||"Must be stated in bid")+"</td><td>"+c.clause+"</td></tr>");
 $("#s1").innerHTML=g+"</table></div><p class='mute'>Technical marks are scaled to 70. Price is 30. Mandatory criteria are pass/fail.</p>";
 $("#draft").scrollIntoView({behavior:"smooth"})};
$("#copy").onclick=()=>{if(!plain)return alert("Generate a draft first.");navigator.clipboard.writeText(plain).then(()=>alert("Draft copied."))};
$("#smp").onclick=()=>{$("#bids").value=SAMPLE};
$("#eval").onclick=()=>{
 if(!inp)return alert("Generate the RFP draft first, so bids are scored against its criteria.");
 const bids=$("#bids").value.split(/\n\s*---+\s*\n/).map(x=>x.trim()).filter(Boolean).map((x,i)=>{const L=x.split("\n"),m=L[0].match(/^vendor:\s*(.+)/i);return{name:m?m[1]:"Bidder "+(i+1),text:m?L.slice(1).join("\n"):x}});
 if(!bids.length)return alert("Paste at least one bid.");
 let h="<h2>Ranked scorecard</h2>";
 evaluate(inp,bids).forEach(o=>{
  h+='<div class="bid'+(o.qualified?"":" dq")+'"><b>'+(o.qualified?"Rank "+o.rank:"Rejected")+": "+esc(o.name)+'</b><div class="tot">'+o.total+" / 100</div>"+
  "<div class='mute'>Technical "+o.tech+" / 70"+(o.price?" | Quoted Rs "+o.price.v.toFixed(2)+" lakh":"")+"</div>"+
  o.flags.map(f=>"<div class='bad'>"+esc(f)+"</div>").join("")+
  "<details><summary>Why these scores</summary><div class='wrap'><table><tr><th>Criterion</th><th>Score</th><th>Bid text found</th></tr>"+
  o.rows.map(r=>"<tr><td>"+r.id+" "+esc(r.name)+"<br><small>Clause "+r.clause+"</small></td><td>"+(r.kind=="mandatory"?(r.pass?"<span class=ok>Pass</span>":"<span class=bad>Fail</span>"):r.score+" / "+r.max)+"</td><td class='ev'>"+esc(r.evidence)+"</td></tr>").join("")+"</table></div></details></div>"});
 $("#res").innerHTML=h+'<p class="mute">Scores come from text matching. The evaluation committee reviews and signs every scorecard.</p>'};
