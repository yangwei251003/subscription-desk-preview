"use strict";

// Shared scalar validators. This module never receives the pasted document.
const DeskFields = (() => {
  const plans = new Map([
    ["free","Free"], ["免费","Free"], ["go","Go"], ["plus","Plus"],
    ["pro","Pro"], ["pro100","Pro 100"], ["pro200","Pro 200"]
  ]);
  function emailValid(s) {
    return typeof s==="string" && s.length<=254 && s.split("@")[0].length<=64 &&
      !/^(eyj.{30,}|bearer|cookie=)|(?:\d[ _.-]*){13}/i.test(s) &&
      /^[a-z0-9_+%-]+(?:\.[a-z0-9_+%-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(s);
  }
  function tier(value){
    if(typeof value!=="string"||value.length>24)return null;
    return plans.get(value.trim().toLowerCase().replace(/^pro[ -](100|200)$/, "pro$1"))||null;
  }
  function preview(data){
    if(!data||typeof data!=="object"||Array.isArray(data)||
       Object.keys(data).length!==3||
       !["email","base","due"].every(k=>Object.prototype.hasOwnProperty.call(data,k)))return null;
    const {email,base,due}=data;
    if(!emailValid(email)||(base!=="未记录"&&(!tier(base)||tier(base)!==base))||
       (due!==null&&typeof due!=="boolean"))return null;
    return {email:email.toLowerCase(),base,due};
  }
  return Object.freeze({emailValid,tier,preview});
})();
if(typeof module!=="undefined")module.exports=DeskFields;
