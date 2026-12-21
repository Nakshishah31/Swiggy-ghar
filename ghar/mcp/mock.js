// Simulated Swiggy MCP. Same interface as real.js, so the backend never changes.
const {KITCHENS,MEALS}=require('../data/catalog');
const STAGE_MS=3500;
module.exports=class MockSwiggyMcp{
 async searchRestaurants(){return KITCHENS}
 async getMenu(kitchenIds){return MEALS.filter(m=>kitchenIds.includes(m.kitchenId))}
 async placeOrder({meal}){return {orderId:"MOCK-"+Date.now(),mealId:meal.id}}
 async trackOrder(orderId,placedAt){return {stage:Math.min(3,Math.floor((Date.now()-placedAt)/STAGE_MS))}}
};
