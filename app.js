// Pulse dashboard — all interactions are implemented with vanilla JavaScript.
const $ = (selector) => document.querySelector(selector);
const money = (value) => new Intl.NumberFormat("en-US", {style:"currency",currency:"USD",maximumFractionDigits:0}).format(value);
const today = new Date("2026-11-30T12:00:00");
const names = ["Olivia Chen","Noah Williams","Emma Johnson","Liam Patel","Sophia Garcia","Mason Brown","Ava Wilson","Ethan Davis","Isabella Martin","Lucas Anderson","Mia Thompson","James Taylor","Amelia Moore","Benjamin Lee","Charlotte Clark","Elijah Lewis","Harper Walker","Henry Hall","Evelyn Young","Daniel King","Abigail Wright","Michael Scott","Ella Green","Alexander Baker"];
const categories = ["Electronics","Fashion","Home","Beauty","Sports"];
const products = ["Wireless headphones","Everyday sneakers","Ceramic table set","Skincare essentials","Fitness tracker","Smart speaker","Cotton jacket","Desk lamp","Travel backpack","Yoga mat"];
const statuses = ["Completed","Completed","Completed","Pending","Refunded"];
let orders = Array.from({length: forty()}, (_,i) => {
  const day = (i*7+2)%90;
  const date = new Date(today); date.setDate(date.getDate()-day);
  const category = categories[(i*3+Math.floor(i/4))%categories.length];
  return {id:`#ORD-${String(1048+i).padStart(4,"0")}`,customer:names[(i*7)%names.length],product:products[(i*3)%products.length],date,category,amount:Math.round(35+((i*83+127)%760)+((i%3)*.99)),status:statuses[(i*7+Math.floor(i/3))%statuses.length]};
});
function forty(){return 40}
let page=1, pageSize=7, toastTimer;
const colors={Electronics:"#765de8",Fashion:"#53a0e8",Home:"#f1a65b",Beauty:"#5bc39a",Sports:"#c1a1e9"};
const initials=(name)=>name.split(" ").map(x=>x[0]).join("").slice(0,2).toUpperCase();

function filteredOrders(){
  const term=$("#searchInput").value.trim().toLowerCase(), status=$("#statusFilter").value, category=$("#categoryFilter").value, period=$("#periodFilter").value;
  const cutoff=new Date(today); if(period!=="all") cutoff.setDate(cutoff.getDate()-Number(period));
  let result=orders.filter(o=>(!term||[o.id,o.customer,o.product,o.category].some(v=>v.toLowerCase().includes(term)))&&(status==="all"||o.status===status)&&(category==="all"||o.category===category)&&(period==="all"||o.date>=cutoff));
  const sort=$("#sortFilter").value;
  result.sort((a,b)=>sort==="oldest"?a.date-b.date:sort==="highest"?b.amount-a.amount:sort==="lowest"?a.amount-b.amount:b.date-a.date);
  return result;
}
function render(){
  const data=filteredOrders(), revenue=data.filter(o=>o.status==="Completed").reduce((s,o)=>s+o.amount,0), customers=new Set(data.map(o=>o.customer)).size;
  $("#revenueValue").textContent=money(revenue); $("#ordersValue").textContent=data.length.toLocaleString(); $("#customersValue").textContent=customers.toLocaleString(); $("#aovValue").textContent=money(data.length?revenue/Math.max(1,data.filter(o=>o.status==="Completed").length):0);
  $("#resultCount").textContent=`${data.length} result${data.length===1?"":"s"}`;
  const pages=Math.max(1,Math.ceil(data.length/pageSize)); page=Math.min(page,pages);
  const start=(page-1)*pageSize, shown=data.slice(start,start+pageSize);
  $("#ordersTable").innerHTML=shown.map(o=>`<tr><td>${o.id}</td><td><div class="customer-cell"><span class="customer-avatar">${initials(o.customer)}</span>${escapeHTML(o.customer)}</div></td><td>${o.date.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})}</td><td>${o.category}</td><td><strong>${money(o.amount)}</strong></td><td><span class="status ${o.status.toLowerCase()}">${o.status}</span></td><td><button class="row-menu" aria-label="More options for ${o.id}" data-order="${o.id}">···</button></td></tr>`).join("");
  $("#pageInfo").textContent=`Showing ${data.length?start+1:0}–${Math.min(start+pageSize,data.length)} of ${data.length}`;
  $("#pageNumber").textContent=`${page} / ${pages}`; $("#prevPage").disabled=page===1; $("#nextPage").disabled=page===pages;
  $("#emptyState").hidden=data.length!==0; $(".table-scroll").style.display=data.length?"block":"none"; $(".table-footer").style.display=data.length?"flex":"none";
  renderCategories(data); renderChart(data);
}
function escapeHTML(str){return str.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderCategories(data){
  const totals=categories.map(c=>({name:c,value:data.filter(o=>o.category===c&&o.status==="Completed").reduce((s,o)=>s+o.amount,0)}));
  const total=totals.reduce((s,x)=>s+x.value,0); $("#categoryTotal").textContent=money(total);
  let angle=0; const stops=totals.map(x=>{const start=angle;angle+=total?x.value/total*100:0;return `${colors[x.name]} ${start}% ${angle}%`;});
  $("#categoryDonut").style.background=total?`conic-gradient(${stops.join(",")})`:"conic-gradient(#e8eaf1 0 100%)";
  $("#categoryLegend").innerHTML=totals.map(x=>`<div class="category-item"><i style="background:${colors[x.name]}"></i>${x.name}<strong>${total?Math.round(x.value/total*100):0}%</strong></div>`).join("");
}
function renderChart(data){
  const canvas=$("#revenueChart"),ctx=canvas.getContext("2d"),rect=canvas.getBoundingClientRect(),dpr=window.devicePixelRatio||1;
  canvas.width=Math.max(1,rect.width*dpr);canvas.height=Math.max(1,rect.height*dpr);ctx.scale(dpr,dpr);
  const w=rect.width,h=rect.height,pad={l:38,r:10,t:12,b:12},plotW=w-pad.l-pad.r,plotH=h-pad.t-pad.b;
  const mode=$("#chartPeriod").value, count=mode==="week"?7:mode==="year"?12:30, labels=mode==="week"?["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]:mode==="year"?["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]:["1","5","9","13","17","21","25","30"];
  const values=Array(count).fill(0);
  data.filter(o=>o.status==="Completed").forEach(o=>{
    let index;
    if(mode==="week"){const d=(today.getDay()+6)%7;const startDate=new Date(today);startDate.setDate(startDate.getDate()-d);index=Math.floor((o.date-startDate)/86400000);}
    else if(mode==="year") index=o.date.getMonth();
    else index=Math.floor((today.getDate()-o.date.getDate())/4);
    if(index>=0&&index<count)values[index]+=o.amount;
  });
  // When current filtered data is sparse, keep the chart readable without fabricating transaction totals.
  const max=Math.max(100,...values)*1.18,points=values.map((v,i)=>({x:pad.l+(i/(Math.max(1,count-1)))*plotW,y:pad.t+plotH-(v/max)*plotH}));
  ctx.font="9px DM Sans";ctx.fillStyle="#a3a6b2";ctx.strokeStyle=getComputedStyle(document.body).getPropertyValue("--line");
  for(let i=0;i<4;i++){const y=pad.t+i*plotH/3;ctx.beginPath();ctx.moveTo(pad.l,y);ctx.lineTo(w-pad.r,y);ctx.stroke();ctx.fillText(money(max*(1-i/3)).replace(".00",""),2,y+3);}
  const gradient=ctx.createLinearGradient(0,pad.t,0,h);gradient.addColorStop(0,"rgba(118,93,232,.22)");gradient.addColorStop(1,"rgba(118,93,232,0)");
  ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.lineTo(points.at(-1).x,h-pad.b);ctx.lineTo(points[0].x,h-pad.b);ctx.closePath();ctx.fillStyle=gradient;ctx.fill();
  ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.strokeStyle="#765de8";ctx.lineWidth=2.5;ctx.lineJoin="round";ctx.stroke();
  points.forEach((p,i)=>{if(count<=12||i%4===0){ctx.beginPath();ctx.arc(p.x,p.y,3,0,Math.PI*2);ctx.fillStyle="#fff";ctx.fill();ctx.strokeStyle="#765de8";ctx.lineWidth=2;ctx.stroke();}});
  $("#chartTotal").textContent=money(values.reduce((s,v)=>s+v,0));
  const axis=mode==="week"?labels:mode==="year"?labels:labels;$("#chartAxis").innerHTML=axis.map((l,i)=>`<span>${l}</span>`).join("");
}
function notify(message){const el=$("#toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2600);}
["searchInput","statusFilter","categoryFilter","periodFilter","sortFilter"].forEach(id=>$("#"+id).addEventListener(id==="searchInput"?"input":"change",()=>{page=1;render();}));
$("#chartPeriod").addEventListener("change",render);
$("#resetFilters").addEventListener("click",resetFilters);$("#emptyReset").addEventListener("click",resetFilters);
function resetFilters(){$("#searchInput").value="";["statusFilter","categoryFilter","periodFilter","sortFilter"].forEach((id)=>$("#"+id).selectedIndex=id==="periodFilter"?2:0);page=1;render();notify("Filters have been reset.");}
$("#prevPage").addEventListener("click",()=>{page--;render();});$("#nextPage").addEventListener("click",()=>{page++;render();});
$("#exportBtn").addEventListener("click",()=>{
  const rows=filteredOrders(),headers=["Order ID","Customer","Product","Date","Category","Amount","Status"];
  const csv=[headers,...rows.map(o=>[o.id,o.customer,o.product,o.date.toISOString().slice(0,10),o.category,o.amount.toFixed(2),o.status])].map(row=>row.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\n");
  const blob=new Blob([csv],{type:"text/csv;charset=utf-8;"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="pulse-transactions.csv";a.click();URL.revokeObjectURL(url);notify(`Exported ${rows.length} transactions.`);
});
const dialog=$("#orderDialog");$("#addOrderBtn").addEventListener("click",()=>dialog.showModal());$("#closeDialog").addEventListener("click",()=>dialog.close());$("#cancelDialog").addEventListener("click",()=>dialog.close());
$("#orderForm").addEventListener("submit",e=>{e.preventDefault();const fd=new FormData(e.currentTarget),amount=Number(fd.get("amount"));if(!Number.isFinite(amount)||amount<=0)return;orders.unshift({id:`#ORD-${1048+orders.length}`,customer:String(fd.get("customer")).trim(),product:"New order",date:new Date(today),category:fd.get("category"),amount,status:fd.get("status")});e.currentTarget.reset();dialog.close();page=1;render();notify("Your new order has been added.");});
$("#ordersTable").addEventListener("click",e=>{const btn=e.target.closest("[data-order]");if(btn)notify(`Order ${btn.dataset.order} selected.`);});
$("#themeToggle").addEventListener("click",()=>{document.body.classList.toggle("dark");localStorage.setItem("pulse-theme",document.body.classList.contains("dark")?"dark":"light");drawAfterTheme();});
function drawAfterTheme(){requestAnimationFrame(()=>render());}
if(localStorage.getItem("pulse-theme")==="dark")document.body.classList.add("dark");
$("#menuToggle").addEventListener("click",()=>{const open=$("#sidebar").classList.toggle("open");$("#menuToggle").setAttribute("aria-expanded",String(open));});
document.addEventListener("click",e=>{if(window.innerWidth<=760&&!$("#sidebar").contains(e.target)&&!$("#menuToggle").contains(e.target))$("#sidebar").classList.remove("open");});
document.addEventListener("keydown",e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();$("#searchInput").focus();}});
let resizeTimer;window.addEventListener("resize",()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(render,120);});
render();
