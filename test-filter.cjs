"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const project=require("./filter.js");
const {preview}=require("./fields.js");
const email="owner@example.invalid";
const fixture=(account,extras={})=>JSON.stringify({...extras,user:{email,name:"Ignored"},account});
const result=(base="未记录",due=null)=>({email,base,due});

test("only three fields survive a long clipboard document",()=>{
  const text=fixture({planType:"PLUS",isDelinquent:false,eligible:true,status:"hidden"},{
    password:"ignored",noise:"x".repeat(40000),expires:"2030-03-10",
    nested:[true,null,0.125,-42,{user:{email:"wrong@example.invalid"}}],
    name:"Not shown",labels:["}[],\\","\"email\":\"bad\"","😺","line 1\nline 2"]
  });
  assert.deepEqual(project("\uFEFF \n"+text+"\r\n"),result("Plus",false));
});
test("allow explicit billing booleans only",()=>{
  for(const flag of [true,false,"true","false",undefined,null,1,{},[]]){
    assert.deepEqual(project(fixture({planType:"free",isDelinquent:flag})),
      result("Free",typeof flag==="boolean"?flag:null));
  }
});
test("unknown or missing fields are never inferred",()=>{
  for(const planType of ["","Pro annual","paid",{},3,null,["Pro"],"f-r-ee"]){
    assert.deepEqual(project(fixture({planType},{planType:"Plus",isDelinquent:true})),result());
  }
  assert.deepEqual(project(fixture(undefined)),result());
});
test("no guessed Pro tier",()=>{
  for(const [a,b] of [["go","Go"],["pro","Pro"],["pro100","Pro 100"],["Pro 200","Pro 200"]]){
    assert.deepEqual(project(fixture({planType:a})),result(b));
  }
});
test("escaped keys and exact paths",()=>{
  assert.deepEqual(project(String.raw`{"us\u0065r":{"email":"Own\u0065r@Example.invalid"},"account":{"planType":"Go"},"x":-1.5e-9}`),result("Go"));
  assert.equal(project(JSON.stringify({user:{nested:{email}},account:{email}})),null);
});
test("invalid or ambiguous data does not yield partial results",()=>{
  const formatted=fixture({planType:"Plus"});
  const eg=`"email":"${email}"`;
  for(const text of [undefined,1,null,"","null","[]",`[${formatted}]`,formatted+formatted,
    formatted.slice(0,-2),formatted+" extra",fixture(null,{data:"z".repeat(524288)}),
    `{"user":{${eg},${eg}}}`,`{"user":{${eg}},"user":{${eg}}}`,
    `{"user":{${eg}},"account":{"isDelinquent":true,"isDelinquent":false}}`,
    `{"user":{${eg}},"account":{"planType":"Pro","planType":"Plus"}}`,
    `{"user":{"email":"<script>"}}`,`{"user":{${eg}},"a":01}`,`{"user":{${eg}},"a":"\\q"}`,
    `{"user":{${eg}},"a":[1,]}`,`{"user":{${eg}},"a":${"[".repeat(80)}0${"]".repeat(80)}}`]){
    assert.equal(project(text),null);
  }
  assert.deepEqual(project(formatted),result("Plus"));
});
test("projection rejects extra keys, non-enums, missing and malformed scalars",()=>{
  const safe=result("Pro",true);
  assert.deepEqual(preview(safe),safe);
  for(const value of [null,[],{}, {...safe,email:"not an address"},{...safe,eligible:true},
    {...safe,name:"Ignored"},{...safe,due:"false"},{...safe,base:"Unrecognized"},
    {...safe,base:"pro"},{...safe,base:null},{...safe,due:undefined}, {email,base:"Free"}]){
    assert.equal(preview(value),null);
  }
});
