module.exports=()=>process.env.SWIGGY_MCP_MODE==="real"?new (require("./real"))():new (require("./mock"))();
