// Tiny JSON-file persistence (swap for SQLite/Postgres in production).
const fs=require('fs'),path=require('path');
const FILE=path.join(__dirname,'..','db.json');
let db={users:{}};
try{db=JSON.parse(fs.readFileSync(FILE,'utf8'))}catch{}
const fresh=()=>({profile:{diet:"veg",og:false,spice:2,avoid:[],slot:"Lunch",budget:3000},planId:null,left:0,paused:false,skips:{},orders:[],seed:0,mcp:0,log:[]});
module.exports={
 user(id){if(!db.users[id])db.users[id]=fresh();return db.users[id]},
 save(){fs.writeFileSync(FILE,JSON.stringify(db))},
 reset(id){db.users[id]=fresh()}};
