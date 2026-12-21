const KITCHENS=[{id:"k1",name:"Maa’s Rasoi"},{id:"k2",name:"Gujju Thaal Ghar"},{id:"k3",name:"Jain Bhojnalay"},{id:"k4",name:"Punjabi Home Kitchen"}];
const M=(id,n,k,veg,jain,og,sp,al)=>({id,name:n,kitchenId:k,veg,jain,og,spice:sp,allergens:al});
const MEALS=[
M(1,"Dal, roti, rice and seasonal sabzi","k1",1,0,1,2,["dairy"]),
M(2,"Gujarati kadhi, khichdi and papad","k2",1,0,0,1,["dairy"]),
M(3,"Chole, roti and rice","k4",1,0,1,3,[]),
M(4,"Jain thali","k3",1,1,0,1,["dairy"]),
M(5,"Egg curry, roti and rice","k1",0,0,1,2,[]),
M(6,"Rajma chawal with salad","k4",1,0,1,2,[]),
M(7,"Moong dal khichdi and papad","k2",1,0,0,1,[]),
M(8,"Jain dal, roti, rice and lauki sabzi","k3",1,1,0,2,[]),
M(9,"Jain chole, roti and jeera rice","k3",1,1,0,3,[]),
M(10,"Jain kadhi, khichdi and papad","k2",1,1,0,1,["dairy"]),
M(11,"Jain paneer curry, roti and rice","k3",1,1,0,2,["dairy"]),
M(12,"Chicken curry, roti and rice","k1",0,0,1,3,[]),
M(13,"Gujarati dal, bhindi and rotli","k2",1,0,1,2,[]),
M(14,"Vegetable pulao, raita and salad","k1",1,0,1,1,["dairy"]),
M(15,"Aloo gobi, dal and phulka","k4",1,0,1,2,[]),
M(16,"Masala dosa and coconut chutney","k2",1,0,0,2,[]),
M(17,"Jain vegetable pulao and cucumber","k3",1,1,0,1,[]),
M(18,"Jain aloo gobi, dal and phulka","k3",1,1,0,2,[]),
M(19,"Jain moong dal and jeera rice","k3",1,1,0,1,[]),
M(20,"Jain Gujarati dal and rotli","k3",1,1,0,2,[]),
M(21,"Paneer bhurji, roti and rice","k1",1,0,1,3,["dairy"]),
M(22,"Egg bhurji, roti and salad","k4",0,0,1,2,[]),
M(23,"Chicken biryani and raita","k1",0,0,1,3,["dairy"]),
M(24,"Fish curry, rice and seasonal veg","k4",0,0,1,2,[])];
// Illustrative prices, not Swiggy figures.
const SINGLE=150;
const PLANS=[
{id:"w1",name:"Weekly lunch",meals:6,price:130,desc:"6 lunches a week"},
{id:"w2",name:"Weekly lunch and dinner",meals:12,price:130,desc:"12 meals a week"},
{id:"m",name:"Monthly meal plan",meals:26,price:125,desc:"26 lunches a month",best:true},
{id:"s",name:"Single meals, no plan",meals:0,price:SINGLE,desc:"Pay per meal"}];
const DAYS=Array.from({length:7},(_,i)=>{
const d=new Date();d.setDate(d.getDate()+i);
return ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][d.getDay()]+" "+d.getDate()+" "+["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][d.getMonth()]});
module.exports={KITCHENS,MEALS,PLANS,SINGLE,DAYS};
