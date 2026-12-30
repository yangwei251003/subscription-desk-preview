const fs=require("node:fs")
const crypto=require("node:crypto")
const read=f=>fs.readFileSync(f,"utf8").replace(/\r\n/g,"\n").trim()
const hash=s=>`'sha256-${crypto.createHash('sha256').update(s).digest('base64')}'`
const policy=(scripts,styles,top=false)=>[
 "default-src 'none'","connect-src 'none'","form-action 'none'","base-uri 'none'",
 "object-src 'none'","worker-src 'none'",
 "script-src "+scripts.map(hash).join(" "),
 "style-src "+styles.map(hash).join(" "),
 top?"frame-src 'self'; img-src data:":"frame-src 'none'; img-src 'none'"
].join("; ")
const escape=s=>s.replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;").replaceAll(">","&gt;")
const panelCode=read("fields.js")+"\n"+read("filter.js")
const panelHTML=read("panel.html")
const panelCSS=panelHTML.split("<style>")[1].split("</style>")[0]
const panel=panelHTML.replace("%%POLICY%%",policy([panelCode],[panelCSS])).replace("%%CODE%%",()=>panelCode)
const css=read("app.css")
const code=read("desk.js")
const slots={POLICY:policy([panelCode,code],[panelCSS,css],true),CSS:css,LOGO:read("symbol.svg"),CODE:code,PANEL:escape(panel)}
const html=read("page.html").replace(/%%(\w+)%%/g,(_,k)=>slots[k])
if(/%%|postMessage|localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon|WebSocket|navigator\.clipboard|console\.|serviceWorker|@import|url\(/i.test(html))throw Error("Unexpected channel or placeholder")
fs.writeFileSync("index.html",html+"\n")
