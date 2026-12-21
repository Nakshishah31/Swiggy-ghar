const http=require('http'),fs=require('fs'),path=require('path');
const {PLANS,SINGLE,DAYS,KITCHENS}=require('./data/catalog');
const store=require('./lib/store'),mcp=require('./mcp')();
const PORT=process.env.PORT||3000,PUB=path.join(__dirname,'public');
const LABELS=["Order confirmed","Kitchen is preparing","Out for delivery with your hostel batch","Delivered"];
const send=(res,c,o)=>{res.writeHead(c,{'content-type':'application/json'});res.end(JSON.stringify(o))};
const body=req=>new Promise(r=>{let d='';req.on('data',c=>d+=c);req.on('end',()=>{try{r(JSON.parse(d||'{}'))}catch{r({})}})});
const log=(u,kind,text)=>{u.log.unshift({kind,text,t:Date.now()});u.log=u.log.slice(0,100);if(kind==='mcp')u.mcp++};
const plan=u=>PLANS.find(p=>p.id===u.planId)||null;
function eligible(p,meals){
 const b=meals.filter(m=>p.diet==='jain'?m.jain:!(p.diet==='veg'&&!m.veg)&&!p.avoid.some(a=>m.allergens.includes(a)));
 const strict=b.filter(m=>(!p.og||!m.og)&&m.spice<=p.spice);
 if(strict.length>=2)return strict;
 const loose=b.filter(m=>!p.og||!m.og);
 return loose.length>=2?loose:b;}
function pickOptions(list,date,slot,seed){
 if(list.length<=4)return list;
 const combinations=[];
 for(let a=0;a<list.length-3;a++)for(let b=a+1;b<list.length-2;b++)
  for(let c=b+1;c<list.length-1;c++)for(let d=c+1;d<list.length;d++)
   combinations.push([list[a],list[b],list[c],list[d]]);
 const dayIndex=Math.max(0,DAYS.indexOf(date));
 const scheduleIndex=dayIndex*2+(slot==='Dinner'?1:0);
 const menuIndex=(scheduleIndex+Math.abs(+seed||0))%(DAYS.length*2);
 return combinations[Math.floor(menuIndex*combinations.length/(DAYS.length*2))];
}
async function currentOrder(u){
 const o=u.orders[0];if(!o)return null;
 const t=await mcp.trackOrder(o.mcpOrderId,o.createdAt);
 if(t.stage!==o.stage){o.stage=t.stage;log(u,'mcp','Order tracking: '+LABELS[t.stage]);
  if(t.stage===1)log(u,'sim','Hostel batching: grouped with other Boys Hostel A orders (sample)');store.save();}
 return {id:o.id,meal:o.meal,slot:o.slot||'Lunch',date:o.date||DAYS[0],stage:o.stage,label:LABELS[o.stage],rating:o.rating,auto:o.auto};}
async function state(u){const p=plan(u);
 const order=await currentOrder(u);
 return {profile:u.profile,plan:p,left:u.left,paused:u.paused,skips:u.skips,days:DAYS,order,
  orders:await Promise.all(u.orders.slice(0,14).map(async o=>{
   const t=await mcp.trackOrder(o.mcpOrderId,o.createdAt);
   return {id:o.id,meal:o.meal,slot:o.slot||'Lunch',date:o.date||DAYS[0],stage:t.stage,label:LABELS[t.stage],rating:o.rating,auto:o.auto};
  })),
  stats:{left:p&&p.meals?u.left:null,saved:p?u.orders.length*(SINGLE-p.price):0,mcp:u.mcp},log:u.log.slice(0,30),single:SINGLE};}
async function menu(u,seed,slot='Lunch',date=DAYS[0]){
 const ks=await mcp.searchRestaurants({area:'Nirma University'});
 const meals=await mcp.getMenu(ks.map(k=>k.id));
 const opts=pickOptions(eligible(u.profile,meals),date,slot,seed);
 return opts.map(m=>({...m,kitchen:(KITCHENS.find(k=>k.id===m.kitchenId)||{}).name}));}
async function place(u,meal,auto,slot='Lunch',date=DAYS[0]){
 if(!plan(u))return [409,{error:'Choose a plan first'}];
 if(u.paused)return [409,{error:'Subscription is paused'}];
 if(date!==DAYS[0])return [400,{error:'Meal selection opens on the scheduled day'}];
 const existing=u.orders.find(o=>(o.slot||'Lunch')===slot&&(o.date||DAYS[0])===date);
 if(existing&&(await mcp.trackOrder(existing.mcpOrderId,existing.createdAt)).stage<3)return [409,{error:'A '+slot.toLowerCase()+' order is already in progress'}];
 if(u.left<=0&&plan(u).meals)return [409,{error:'No meals left'}];
 const r=await mcp.placeOrder({meal,address:'Boys Hostel A, Nirma University'});
 if(plan(u).meals)u.left--;
 u.orders.unshift({id:'O'+Date.now(),mcpOrderId:r.orderId,meal,slot,date,createdAt:Date.now(),stage:0,auto,rating:0});
 log(u,'own',auto?'Cutoff reached with no choice: default pick from profile applied':'Student confirmed meal before cutoff');
 log(u,'mcp','Cart built and '+slot.toLowerCase()+' order placed: '+meal.name+' from '+meal.kitchen);
 store.save();return [200,await state(u)];}
const routes={
 'GET /api/state':async u=>[200,await state(u)],
 'GET /api/plans':async()=>[200,PLANS],
 'PUT /api/profile':async(u,b)=>{const p=u.profile;
  if(['veg','jain','nv'].includes(b.diet))p.diet=b.diet;p.og=!!b.og;p.spice=[1,2,3].includes(+b.spice)?+b.spice:2;
  p.avoid=Array.isArray(b.avoid)?b.avoid.filter(x=>x==='dairy'):[];p.slot=['Lunch','Dinner','Both'].includes(b.slot)?b.slot:'Lunch';
  p.budget=Math.max(500,Math.min(15000,+b.budget||3000));
  log(u,'own','Preference profile saved: '+p.diet+(p.og?', no onion-garlic':'')+', spice '+p.spice+(p.avoid.length?', avoids '+p.avoid.join('/'):'')+', '+p.slot);
  const ks=await mcp.searchRestaurants({area:'Nirma University'});log(u,'mcp','Restaurant search: '+ks.length+' home-style kitchens near Nirma University');
  store.save();return [200,await state(u)]},
 'POST /api/subscription':async(u,b)=>{const p=PLANS.find(x=>x.id===b.planId);if(!p)return [400,{error:'Unknown plan'}];
  u.planId=p.id;u.left=p.meals;u.paused=false;
  log(u,'sim','Subscription billing: '+p.name+' at ₹'+p.price+' a meal (illustrative price)');
  const m=await menu(u,0);log(u,'mcp','Menu retrieval: '+m.length+' meals match the student’s profile');
  store.save();return [200,await state(u)]},
 'POST /api/subscription/pause':async(u,b)=>{u.paused=!!b.paused;log(u,'own',u.paused?'Subscription paused; meals are kept':'Subscription resumed');store.save();return [200,await state(u)]},
 'POST /api/subscription/skip':async(u,b)=>{if(!DAYS.includes(b.date))return [400,{error:'Invalid date'}];
  u.skips[b.date]=!!b.skip;log(u,'own',u.skips[b.date]?'Skipped '+b.date+'; meal returned to counter (rollover)':'Un-skipped '+b.date);store.save();return [200,await state(u)]},
 'GET /api/menu/today':async(u,b,q)=>{const date=DAYS.includes(q.get('date'))?q.get('date'):DAYS[0],slot=['Lunch','Dinner'].includes(q.get('slot'))?q.get('slot'):'Lunch';return [200,{date,slot,options:await menu(u,+q.get('seed')||0,slot,date)}]},
 'POST /api/orders':async(u,b)=>{const slot=['Lunch','Dinner'].includes(b.slot)?b.slot:'Lunch',date=DAYS.includes(b.date)?b.date:DAYS[0];const m=(await menu(u,+b.seed||0,slot,date)).find(x=>x.id===+b.mealId);
  return m?place(u,m,false,slot,date):[400,{error:'Meal not available for this profile'}]},
 'POST /api/orders/cutoff':async(u,b)=>{const slot=['Lunch','Dinner'].includes(b.slot)?b.slot:'Lunch',date=DAYS.includes(b.date)?b.date:DAYS[0];const o=await menu(u,+b.seed||0,slot,date);return o.length?place(u,o[0],true,slot,date):[400,{error:'No meals available'}]},
 'POST /api/orders/rating':async(u,b)=>{const o=u.orders[0];const n=+b.rating;
  if(!o||o.stage<3||!(n>=1&&n<=5))return [400,{error:'Cannot rate yet'}];o.rating=n;
  log(u,'own','Meal rated '+n+'/5; feeds future recommendations');store.save();return [200,await state(u)]},
 'POST /api/reset':async(u,b,q,id)=>{store.reset(id);store.save();return [200,await state(store.user(id))]}};
http.createServer(async(req,res)=>{
 try{const url=new URL(req.url,'http://x'),id=(req.headers['x-user-id']||'demo').slice(0,40);
  const h=routes[req.method+' '+url.pathname];
  if(h){const [c,o]=await h(store.user(id),req.method==='GET'?{}:await body(req),url.searchParams,id);return send(res,c,o)}
  if(url.pathname.startsWith('/api/'))return send(res,404,{error:'Not found'});
  const f=path.join(PUB,url.pathname==='/'?'index.html':path.normalize(url.pathname).replace(/^(\.\.[\/\\])+/,''));
  if(!f.startsWith(PUB)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);return res.end('Not found')}
  res.writeHead(200,{'content-type':{'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res);
 }catch(e){send(res,500,{error:e.message})}
}).listen(PORT,()=>console.log('Swiggy Ghar running at http://localhost:'+PORT+' (MCP mode: '+(process.env.SWIGGY_MCP_MODE||'mock')+')'));
