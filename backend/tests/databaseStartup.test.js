import test from "node:test";
import assert from "node:assert/strict";
import {testDatabaseConnection} from "../config/database.js";

test("startup database verification succeeds with a queryable database and releases its connection",async()=>{
 let queried=false,released=false;
 const database={getConnection:async()=>({query:async(sql)=>{queried=true;assert.equal(sql,"SELECT DATABASE() AS database_name");return[[{database_name:"dream_destination"}]];},release:()=>{released=true;}})};
 assert.equal(await testDatabaseConnection(database),true);assert.equal(queried,true);assert.equal(released,true);
});

test("startup database verification fails safely and releases a connection after query errors",async()=>{
 let released=false;
 const database={getConnection:async()=>({query:async()=>{throw Object.assign(new Error("private host details"),{code:"ECONNREFUSED"});},release:()=>{released=true;}})};
 assert.equal(await testDatabaseConnection(database),false);assert.equal(released,true);
});

test("startup database verification returns false when a connection cannot be acquired",async()=>{
 const database={getConnection:async()=>{throw new Error("private connection details");}};
 assert.equal(await testDatabaseConnection(database),false);
});
