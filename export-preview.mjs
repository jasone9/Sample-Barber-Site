// Export every page and image as one offline, double-clickable HTML preview.
import {readFile,writeFile} from "node:fs/promises";
import path from "node:path";
import {fileURLToPath} from "node:url";
const root=path.dirname(fileURLToPath(import.meta.url));
const read=name=>readFile(path.join(root,name),"utf8");
const names=["index.html","services.html","team.html","visit.html","booking.html"];
const pages=Object.fromEntries(await Promise.all(names.map(async name=>[name,await read(name)])));
const scripts=Object.fromEntries(await Promise.all(["data.js","app.js","booking.js"].map(async name=>[name,await read(name)])));
const css=await read("styles.css");
const images=Object.fromEntries(await Promise.all(["studio.png","crew.png","favicon.svg"].map(async name=>[
  "assets/"+name,"data:"+(name.endsWith(".svg")?"image/svg+xml":"image/png")+";base64,"+(await readFile(path.join(root,"assets",name))).toString("base64")
])));
const payload=JSON.stringify({pages,scripts,css,images}).replaceAll("<","\\u003c");
const out=path.resolve(process.argv[2]||path.join(root,"FORME-Preview.html"));
const startScript = `
const bundle=JSON.parse(document.getElementById("forme-bundle").textContent);
const frame=document.getElementById("forme-preview");
const safeRoute=route=>{
  const parsed=new URL(route,"https://forme.example/");
  const file=parsed.pathname.slice(1)||"index.html";
  return parsed.hostname==="forme.example"&&Object.hasOwn(bundle.pages,file)?{file,query:parsed.search,hash:parsed.hash}:null;
};
function openPage(route){
 const target=safeRoute(route)||safeRoute("index.html");
 let html=bundle.pages[target.file];
 html=html.replace(/<script\\b[^>]*src="[^"]+"[^>]*><\\/script>/g,"");
 html=html.replace('<link rel="stylesheet" href="styles.css">',()=>"<style>"+bundle.css+"</style>");
 html=html.replace(/<link rel="preload"[^>]*>/g,"");
 html=html.replace("<body ","<body data-demo-query="+JSON.stringify(target.query)+" ");
 for(const [asset,data] of Object.entries(bundle.images))html=html.replaceAll(asset,data);
 const closeScript="</scr"+"ipt>";
 const childNav='document.addEventListener("click",function(e){const a=e.target.closest("a[href]");if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const href=a.getAttribute("href");if(href.startsWith("#")){e.preventDefault();document.getElementById(href.slice(1))?.scrollIntoView();return;}if(/^(index|services|team|visit|booking)\\\\.html(?:[?#]|$)/.test(href)){e.preventDefault();parent.postMessage({type:"forme-navigate",route:href},"*");}});';
 const pageScripts=["data.js","app.js",...(target.file==="booking.html"?["booking.js"]:[])].map(name=>"<script>"+bundle.scripts[name]+closeScript).join("");
 const scrollScript=target.hash?"document.getElementById("+JSON.stringify(decodeURIComponent(target.hash.slice(1)))+")?.scrollIntoView();":"";
 html=html.replace("</body>",()=>pageScripts+"<script>"+childNav+scrollScript+closeScript+"</body>");
 frame.srcdoc=html;
 document.title=(target.file==="index.html"?"FORME. — Salon & Barbershop":"FORME. — "+target.file.replace(".html",""))+" · Sample Preview";
}
window.addEventListener("message",e=>{
 if(e.source!==frame.contentWindow||e.data?.type!=="forme-navigate"||!safeRoute(e.data.route))return;
 const route=e.data.route;
 if(decodeURIComponent(location.hash.slice(1))===route)openPage(route);
 else location.hash=encodeURIComponent(route);
});
window.addEventListener("hashchange",()=>openPage(decodeURIComponent(location.hash.slice(1))));
openPage(location.hash?decodeURIComponent(location.hash.slice(1)):"index.html");
`;
const output='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>FORME. — Sample Preview</title><style>html,body{height:100%;margin:0;background:#f4f1e9}iframe{border:0;display:block;width:100%;height:100dvh;height:100vh}</style></head><body><iframe id="forme-preview" title="FORME sample salon and barbershop" sandbox="allow-scripts allow-forms allow-downloads"></iframe><script id="forme-bundle" type="application/json">'+payload+'</scr'+'ipt><script>'+startScript+'</scr'+'ipt></body></html>';
await writeFile(out,output);
console.log("Created "+out+" ("+Buffer.byteLength(output)+" bytes)");

