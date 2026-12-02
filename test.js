const fs=require("fs");eval(["rules","engine","sample"].map(f=>fs.readFileSync(f+".js","utf8")).join("\n")+`
const inp={title:"Hill road repair",dept:"PWD",type:"Civil works (road/bridge)",terrain:"hills",budget:50,months:10};
const d=draft(inp);console.log(Object.keys(d).join(","),Object.values(d).flat().length,"clauses");
const bids=SAMPLE.split(/\\n---\\n/).map(t=>({name:t.split("\\n")[0].replace("Vendor: ",""),text:t.split("\\n").slice(1).join("\\n")}));
evaluate(inp,bids).forEach(o=>console.log(o.rank,o.name,o.total,o.tech,o.flags.join("|")));
const it=draft({...inp,type:"IT / Software",terrain:"plains"});console.log("IT security clauses",it.security.length);`);
