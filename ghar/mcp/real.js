// Real Swiggy MCP client skeleton (JSON-RPC "tools/call" over HTTP).
// Fill TOOLS with the exact tool names from the competition MCP documentation,
// then set SWIGGY_MCP_MODE=real, SWIGGY_MCP_URL and SWIGGY_MCP_TOKEN.
const TOOLS={search:null,menu:null,placeOrder:null,track:null}; // TODO: confirm names
module.exports=class RealSwiggyMcp{
 async call(tool,args){
  if(!tool)throw new Error("Swiggy MCP tool name not configured in mcp/real.js");
  const r=await fetch(process.env.SWIGGY_MCP_URL,{method:"POST",headers:{"content-type":"application/json",authorization:"Bearer "+process.env.SWIGGY_MCP_TOKEN},
   body:JSON.stringify({jsonrpc:"2.0",id:Date.now(),method:"tools/call",params:{name:tool,arguments:args}})});
  return (await r.json()).result;}
 async searchRestaurants(a){return this.call(TOOLS.search,a)}
 async getMenu(ids){return this.call(TOOLS.menu,{restaurantIds:ids})}
 async placeOrder(a){return this.call(TOOLS.placeOrder,a)}
 async trackOrder(id){return this.call(TOOLS.track,{orderId:id})}
};
