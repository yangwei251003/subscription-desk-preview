"use strict";

(() => {
  const fields=typeof module!=="undefined"?require("./fields.js"):DeskFields;

  // Read one JSON document without building a tree of unrelated fields. Skip string
  // contents in place, including escapes. Only decode short structural keys and
  // the two allowed string values. Reject ambiguous duplicates on selected paths.
  function project(text){
    if(typeof text!=="string"||text.length>524288)return null;
    const result={email:"",base:"未记录",due:null};
    const paths={
      root:{user:"person",account:"billing"},
      person:{email:"email"},
      billing:{planType:"plan",isDelinquent:"flag"}
    };
    let i=text.charCodeAt(0)===0xfeff?1:0;
    const invalid=()=>{throw new Error("invalid");};
    const skip=()=>{while(i<text.length&&" \n\r\t".includes(text[i]))i++;};
    function string(limit){
      if(text[i++]!=='"')invalid();
      const start=i-1;
      while(i<text.length){
        const ch=text[i++];
        if(ch==='"')return limit&&i-start<=limit?JSON.parse(text.slice(start,i)):null;
        if(ch<' ')invalid();
        if(ch==="\\"){
          const esc=text[i++];
          if(esc==="u"){
            for(let n=0;n<4;n++)if(i>=text.length||!/[0-9a-f]/i.test(text[i++]))invalid();
          }else if(!'"\\/bfnrt'.includes(esc))invalid();
        }
      }
      invalid();
    }
    const number=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;
    function read(path,depth){
      if(depth>64)invalid();
      skip();
      const ch=text[i];
      const scope=paths[path];
      if(ch==="{"||ch==="["){
        const object=ch==="{",end=object?"}":"]";
        const seen=scope?new Set():null;
        i++;skip();
        if(text[i]===end){i++;return;}
        while(true){
          let next="";
          if(object){
            const key=string(scope?96:0);
            if(scope&&Object.prototype.hasOwnProperty.call(scope,key)){
              if(seen.has(key))invalid();
              seen.add(key);next=scope[key];
            }
            skip();if(text[i++]!==":")invalid();
          }
          read(next,depth+1);
          skip();
          if(text[i]===end){i++;return;}
          if(text[i++]!==",")invalid();
          skip();
        }
      }
      if(ch==='"'){
        if(path==="email")result.email=string(1530)?.trim()||"";
        else if(path==="plan")result.base=fields.tier(string(146))||"未记录";
        else string(0);
        return;
      }
      for(const literal of ["true","false","null"]){
        if(text.startsWith(literal,i)){
          if(path==="flag"&&literal!=="null")result.due=literal==="true";
          i+=literal.length;
          return;
        }
      }
      number.lastIndex=i;
      if(!number.test(text))invalid();
      i=number.lastIndex;
    }
    try{
      read("root",0);skip();
      return i===text.length?fields.preview(result):null;
    }catch{return null;}
    finally{
      // Also release legacy RegExp input state when a malformed paste is retried.
      /^$/.test("");
    }
  }

  if(typeof module!=="undefined"){module.exports=project;return;}

// No output channel to the surrounding page or to the simulated order.
  if(window===window.top||window.origin!=="null")return;
  const el=id=>document.getElementById(id);
  const pad=el("pad"),note=el("note");
  el("keys").textContent=/Mac|iPhone|iPad/.test(navigator.platform)?"⌘ V":"Ctrl + V";
  function clear(){
    pad.value="";
    el("email").textContent="";
    el("base").textContent=el("due").textContent="待识别";
    el("due").className="";
    el("display").hidden=true;
    el("entry").hidden=false;
    note.textContent="仅本人本机查看 · 请勿转发登录资料";
    note.className="";
    pad.disabled=false;
  }
  el("wipe").addEventListener("click",()=>{clear();pad.focus();});
  window.addEventListener("pagehide",clear);
  for(const type of ["beforeinput","dragover","drop"]){
    document.addEventListener(type,e=>e.preventDefault());
  }
  pad.addEventListener("input",()=>{pad.value="";});
  pad.addEventListener("paste",event=>{
    event.preventDefault();
    event.stopImmediatePropagation();
    if(pad.disabled||document.activeElement!==pad)return;
    let view;
    try{view=project(event.clipboardData?.getData("text/plain"));}catch{}
    if(!view){
      note.textContent="未识别到有效邮箱，请检查 JSON 是否完整";
      note.className="warn";
      return;
    }
    pad.disabled=true;
    el("entry").hidden=true;
    el("display").hidden=false;
    el("email").textContent=view.email;
    el("base").textContent=view.base;
    el("due").textContent=view.due===true?"有欠费标记":view.due===false?"无欠费标记":"未提供";
    el("due").className=view.due===true?"warn":view.due===false?"ok":"";
    note.textContent=view.due===true?"请核实账单，模拟操作不会改变欠费状态。":
      view.base==="Pro"?"未提供 Pro 具体档位，请自行核对。":"仅显示文本中的信息，未联网核验订阅资格。";
    note.className=view.due===true?"warn":"";
    el("wipe").focus({preventScroll:true});
  });
  clear();
})();
