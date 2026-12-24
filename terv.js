/* Terveink: közös programok, utak, ötletek. A kulcs itt van a nyilvános kódban, ezért a tervek
   nem titkosak: aki megkeresi, el tudja olvasni őket. */
window.Terv=(()=>{
const DB="https://neked-42b2a-default-rtdb.europe-west1.firebasedatabase.app/neked";
const el=(t,p={},...g)=>{const e=Object.assign(document.createElement(t),p);e.append(...g.filter(x=>x!=null&&x!==false));return e};
const svg=(c,s)=>{const d=document.createElement("div");d.innerHTML=s;const v=d.firstChild;if(c)v.setAttribute("class",c);return v};
const TIP={program:{n:"Program",sz:"#c8413b"},utazas:{n:"Utazás",sz:"#6b4a7d"},otthon:{n:"Otthon",sz:"#4c7d62"},evf:{n:"Évforduló",sz:"#9a6414"}};
const V='<svg viewBox="0 0 110 110" preserveAspectRatio="xMidYMid slice" aria-hidden="true">';
const RAJZ={
program:V+'<rect x="-150" width="410" height="110" fill="#3f6f8f"/><g transform="rotate(-10 55 55)"><path d="M18 36h74v13a7 7 0 0 0 0 14v13H18V63a7 7 0 0 0 0-14Z" fill="#f0b95b"/><path d="M70 38v36" stroke="#3b2b26" stroke-width="3" stroke-dasharray="4 4"/><path d="M44 67c-9-6-12-10-12-15a6 6 0 0 1 12-2 6 6 0 0 1 12 2c0 5-3 9-12 15Z" fill="#c8413b"/></g></svg>',
utazas:V+'<rect x="-150" width="410" height="110" fill="#f0b98a"/><circle cx="82" cy="28" r="12" fill="#fff0c4"/><path d="M-150 84L-90 40l40 34 50-30L38 30l22 28 14-17 36 43 60-40 90 46v30h-410Z" fill="#6b4a7d"/><path d="M38 30l13 18-9 5-8-5-8 1Z" fill="#fff"/><path d="M-150 110V88q205-16 410 0v22Z" fill="#2f5a4c"/></svg>',
otthon:V+'<rect x="-150" width="410" height="110" fill="#e89a86"/><path d="M22 58L55 28l33 30v34H22Z" fill="#f6ecd9"/><path d="M14 62l41-38 41 38" fill="none" stroke="#3b2b26" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M55 82c-11-8-15-12-15-18a7.500 7.500 0 0 1 15-2 7.500 7.500 0 0 1 15 2c0 6-4 10-15 18Z" fill="#c8413b"/><rect x="-150" y="92" width="410" height="18" fill="#4c7d62"/></svg>',
evf:V+'<rect x="-150" width="410" height="110" fill="#f3d9b0"/><path d="M55 90C28 70 18 57 18 42a18 18 0 0 1 37-6 18 18 0 0 1 37 6c0 15-10 28-37 48Z" fill="#c8413b"/><path d="M55 81C34 65 25 55 25 43a12 12 0 0 1 24-4l6 7 6-7a12 12 0 0 1 24 4c0 12-9 22-30 38Z" fill="none" stroke="#f3d9b0" stroke-width="2.500" stroke-dasharray="6 4"/></svg>',
megl:V+'<rect x="-150" width="410" height="110" fill="#6b4a7d"/><rect x="26" y="50" width="58" height="40" rx="4" fill="#c8413b"/><rect x="21" y="38" width="68" height="16" rx="4" fill="#dc5a50"/><rect x="50" y="38" width="10" height="52" fill="#f3d9b0"/><path d="M55 38C38 38 34 20 45 20s10 18 10 18 0-18 10-18 7 18-10 18Z" fill="none" stroke="#f3d9b0" stroke-width="5"/></svg>'};
const SZIV='<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21C5 15.500 1 11.500 1 7a5.700 5.700 0 0 1 11-2.200A5.700 5.700 0 0 1 23 7c0 4.500-4 8.500-11 14Z" fill="currentColor"/></svg>';
const HO=["január","február","március","április","május","június","július","augusztus","szeptember","október","november","december"],NA=["vasárnap","hétfő","kedd","szerda","csütörtök","péntek","szombat"];
const n2=s=>{const[y,m,d]=s.split("-").map(Number);return Date.UTC(y,m-1,d)/864e5},iso=n=>new Date(n*864e5).toISOString().slice(0,10);
const ma=()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5};
const azon=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const datumSz=(n,nap=true)=>{const d=new Date(n*864e5),y=d.getUTCFullYear();return(y!==new Date().getFullYear()?y+". ":"")+HO[d.getUTCMonth()]+" "+d.getUTCDate()+"."+(nap?", "+NA[d.getUTCDay()]:"")};
let C,kulcs=null,T={},nyers={},hol="kozelgo",nyit=null,szur="",honap=null,valasztott=null,uzi="",ora=null,betoltve=false,urlapon=false,rsz="program",szerk=null;
const KULCS="OOWrikJlQB6FOnWyZ6tHyNOh",GYT="neked-terv-adat";
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch{return null}};

// ---- titkosítás ----
const b64=u=>{let s="";for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)},un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function kulcsBe(s){kulcs=await crypto.subtle.importKey("raw",await crypto.subtle.digest("SHA-256",new TextEncoder().encode("neked-terv:"+s)),"AES-GCM",false,["encrypt","decrypt"])}
async function zar(u,id){const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:new TextEncoder().encode(id)},kulcs,u)),o=new Uint8Array(12+c.length);o.set(iv);o.set(c,12);return b64(o)}
async function nyitK(s,id){const u=un64(s);return new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv:u.subarray(0,12),additionalData:new TextEncoder().encode(id)},kulcs,u.subarray(12)))}
const kiObj=async(s,id)=>JSON.parse(new TextDecoder().decode(await nyitK(s,id)));

// ---- adatbázis ----
async function api(u,o){let r;try{r=await fetch(DB+u+".json",{cache:"no-store",...o})}catch{throw Error("Nincs kapcsolat, próbáld újra.")}if(!r.ok)throw Error("Az adatbázis nem engedte ("+r.status+").");return r.json()}
async function feldolgoz(a){const uj={};for(const[id,s]of Object.entries(a||{})){if(nyers[id]===s&&T[id]){uj[id]=T[id];continue}try{const x=await kiObj(s,id);if(x&&typeof x.nev==="string"&&TIP[x.tip]){uj[id]={...x,id}}}catch{}}T=uj;nyers=a||{}}
async function frissit(rajzol=true){if(!kulcs)return;try{const a=await api("/tervek");const valt=JSON.stringify(a||{})!==JSON.stringify(nyers);if(valt||!betoltve){await feldolgoz(a);ls(GYT,JSON.stringify(a||{}));betoltve=true;if(rajzol&&!urlapon)rajz();C.valtozott?.()}betoltve=true}catch(e){if(!betoltve&&rajzol){uzi=e.message;rajz()}}}
// Mindig a legfrissebb példányt módosítjuk, hogy ne írjuk felül egymást
async function modosit(id,f){const s=await api("/tervek/"+id);if(!s)throw Error("Ezt a tervet közben törölték.");const x=await kiObj(s,id);f(x);await ment(id,x)}
async function ment(id,x){const{id:_,...y}=x,s=await zar(new TextEncoder().encode(JSON.stringify(y)),id);await api("/tervek/"+id,{method:"PUT",body:JSON.stringify(s)});nyers={...nyers,[id]:s};T={...T,[id]:{...y,id}};ls(GYT,JSON.stringify(nyers));C.valtozott?.()}
async function torol(id){const x=T[id];await api("/tervek/"+id,{method:"DELETE"});for(const k of[x?.kep,...(x?.emlek||[])].filter(Boolean))api("/kepek/"+k,{method:"DELETE"}).catch(()=>{});nyers={...nyers};delete nyers[id];T={...T};delete T[id];ls(GYT,JSON.stringify(nyers));C.valtozott?.()}
// ---- képek ----
const urlek={};
async function kepUrl(k){if(urlek[k])return urlek[k];return urlek[k]=(async()=>{const u=DB+"/kepek/"+k+".json";let t=null,r=null;try{t=await caches.open("neked-kepek");r=await t.match(u)}catch{}if(!r){r=await fetch(u);if(!r.ok)throw 0;const s=await r.clone().text();if(s==="null")throw 0;t?.put(u,r.clone()).catch(()=>{})}return URL.createObjectURL(new Blob([await nyitK(await r.json(),k)],{type:"image/jpeg"}))})().catch(e=>{delete urlek[k];throw e})}
async function kepFel(file){const im=new Image(),u=URL.createObjectURL(file);await new Promise((a,b)=>{im.onload=a;im.onerror=()=>b(Error("Ezt a képet nem tudom megnyitni."));im.src=u});const s=Math.min(1,1000/Math.max(im.naturalWidth,im.naturalHeight)),c=el("canvas");c.width=Math.round(im.naturalWidth*s);c.height=Math.round(im.naturalHeight*s);c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);const b=await new Promise(r=>c.toBlob(r,"image/jpeg",.8));if(!b)throw Error("A kép feldolgozása nem sikerült.");const k=azon();await api("/kepek/"+k,{method:"PUT",body:JSON.stringify(await zar(new Uint8Array(await b.arrayBuffer()),k))});return k}
const valaszt=f=>{const i=el("input",{type:"file",accept:"image/*",hidden:true});C.hely.append(i);i.onchange=()=>{const x=i.files[0];i.remove();if(x)f(x)};i.click()};
function kepe(x,c){if(rejt(x))return svg(c,RAJZ.megl);const k=x.emlek?.[0]||x.kep,r=svg(c,RAJZ[x.tip]);if(!k)return r;const d=el("div",{className:c+" kpt"},r);kepUrl(k).then(u=>d.replaceChildren(el("img",{src:u,alt:""}))).catch(()=>{});return d}

// ---- szabályok ----
const vege=x=>x.vege&&n2(x.vege)>n2(x.datum)?n2(x.vege):n2(x.datum);
const mult=x=>x.datum&&x.tip!=="evf"&&vege(x)<ma();
// Meglepetés: a másik a felfedésig, de legkésőbb az utolsó nap végéig nem látja a részleteket
const rejt=x=>!!x.megl&&!x.felfedve&&x.ki!==C.en&&!mult(x);
const neve=x=>rejt(x)?"Meglepetés":x.nev;
function kovEvf(x,tol){const[,m,d]=x.datum.split("-").map(Number);let y=new Date(tol*864e5).getUTCFullYear(),n=Date.UTC(y,m-1,d)/864e5;if(n<tol)n=Date.UTC(++y,m-1,d)/864e5;return n}
function mind(){const l=Object.values(T),e=C.egyutt?.();if(e)l.push({id:"_egyutt",tip:"evf",nev:"Évfordulónk",datum:e,auto:true});return l}
const evfSz=(x,n)=>{if(!x.auto)return"minden évben";const k=new Date(n*864e5).getUTCFullYear()-+x.datum.slice(0,4);return k>0?k+" éve együtt":"minden évben"};
function kozelgo(){const m=ma();return mind().filter(x=>x.datum&&!mult(x)).map(x=>({x,n:x.tip==="evf"?kovEvf(x,m):n2(x.datum)})).sort((a,b)=>a.n-b.n||(a.x.ido||"").localeCompare(b.x.ido||""))}
const mikor=(x,n)=>x.tip==="evf"?datumSz(n)+" · "+evfSz(x,n):vege(x)>n2(x.datum)?datumSz(n2(x.datum),false)+" – "+datumSz(vege(x),false):datumSz(n)+(x.ido?" "+x.ido:"");
const hatra=n=>{const d=n-ma();return d<0?["épp","most",""]:d===0?["","ma",""]:d===1?["","holnap",""]:["még",d,"nap"]};
const kesz=x=>{const l=[...(x.teendo||[]),...(x.csomag||[])];return l.length?l.filter(q=>q.k).length+" / "+l.length+" kész":""};
const szivek=(n)=>{const s=el("span",{className:"tsz"});for(let i=1;i<=5;i++){const h=svg("",SZIV);if(i>n)h.classList.add("nem");s.append(h)}s.setAttribute("role","img");s.setAttribute("aria-label",n+" szív az ötből");return s};
const g=(t,f,c="tg")=>el("button",{type:"button",textContent:t,onclick:f,className:c});
async function fut(b,f){const t=b?.textContent;if(b){b.disabled=true;b.textContent="Mentés…"}try{await f();return true}catch(e){uzi=e.message;const u=C.hely.querySelector(".tuzi");if(u)u.textContent=uzi;return false}finally{if(b){b.disabled=false;b.textContent=t}}}

// ---- naptárfájl (iPhone Naptár) ----
function ics(x,n){const e=s=>String(s).replace(/([\\;,])/g,"\\$1").replace(/\r?\n/g,"\\n"),d=n=>iso(n).replace(/-/g,""),r=rejt(x),l=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Neked//Terveink//HU","BEGIN:VEVENT","UID:"+x.id+"@neked","DTSTAMP:"+new Date().toISOString().replace(/[-:]|\.\d+/g,"")];
 if(x.ido&&vege(x)===n2(x.datum)&&x.tip!=="evf"){const[o,p]=x.ido.split(":").map(Number),v=o*60+p+120,vn=n+(v>=1440?1:0),w=v%1440,z=q=>String(q).padStart(2,"0");l.push("DTSTART:"+d(n)+"T"+z(o)+z(p)+"00","DTEND:"+d(vn)+"T"+z(w/60|0)+z(w%60)+"00")}else l.push("DTSTART;VALUE=DATE:"+d(n),"DTEND;VALUE=DATE:"+d((x.tip==="evf"?n:vege(x))+1));
 if(x.tip==="evf")l.push("RRULE:FREQ=YEARLY");l.push("SUMMARY:"+e(neve(x)));if(!r&&x.hol)l.push("LOCATION:"+e(x.hol));const pl=r||x.tip!=="utazas"?"":[...(x.program||[])].filter(q=>q.nap).sort((a,b)=>a.nap.localeCompare(b.nap)||idor(a,b)).map(q=>datumSz(n2(q.nap),false)+(q.ido?" "+q.ido:"")+" "+q.t).join("\n"),m=r?x.tipp:[x.megj,pl].filter(Boolean).join("\n\n");if(m)l.push("DESCRIPTION:"+e(m));
 l.push("BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:"+e(neve(x)),"TRIGGER:-P1D","END:VALARM","END:VEVENT","END:VCALENDAR");return l.join("\r\n")+"\r\n"}
async function naptarba(x,n){const t=ics(x,n),f=new File([t],"terv.ics",{type:"text/calendar"});
 if((navigator.standalone||matchMedia("(display-mode: standalone)").matches)&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name==="AbortError")return}}
 const u=URL.createObjectURL(f),a=el("a",{href:u});if(!/iPhone|iPad/.test(navigator.userAgent))a.download="terv.ics";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4)}

// ---- nézetek ----
function rajz(){const H=C.hely;if(!H||!H.isConnected&&H.parentNode===null)return;urlapon=false;const u=el("p",{className:"tuzi",textContent:uzi});u.setAttribute("role","status");uzi="";
 if(nyit&&(T[nyit]||nyit==="_egyutt"))return reszlet(u);nyit=null;
 H.replaceChildren(...fej(),valto(),u,...(hol==="naptar"?naptar():hol==="otlet"?otletek():lista()))}
const fej=()=>C.cim?[el("h1",{textContent:"Terveink"})]:[];
const valto=()=>{const d=el("div",{className:"tseg"});for(const[k,n]of[["kozelgo","Közelgő"],["naptar","Naptár"],["otlet","Ötletek"]]){const b=g(n,()=>{hol=k;rajz()},k===hol?"on":"");b.setAttribute("aria-pressed",k===hol);d.append(b)}return d};
const ujGomb=(d)=>g("+ Új terv",()=>urlap(null,d),"tuj");
const megnyit=id=>{nyit=id;rsz="program";szerk=null;rajz();C.hely.scrollIntoView({block:"start"})};
function sor(x,n){const h=n!==undefined?hatra(n):null,b=el("button",{type:"button",className:"tsor",onclick:()=>megnyit(x.id)},kepe(x,"tkis"),el("span",{className:"tsz_"},el("b",{textContent:neve(x)}),n!==undefined&&el("small",{textContent:mikor(x,n)}),rejt(x)?x.tipp&&el("small",{textContent:x.tipp}):n!==undefined&&kesz(x)&&el("small",{textContent:kesz(x)})));
 if(h)b.append(el("span",{className:"tnap"},el("b",{textContent:h[1]}),h[2]));return b}
function lista(){const k=kozelgo(),ki=[],e=k[0];
 if(e){const h=hatra(e.n);ki.push(el("button",{type:"button",className:"tkov",onclick:()=>megnyit(e.x.id)},kepe(e.x,"tnagy"),el("span",{className:"tket"},el("span",{},el("b",{className:"tnev",textContent:neve(e.x)}),el("small",{textContent:mikor(e.x,e.n)}),rejt(e.x)&&e.x.tipp&&el("small",{textContent:e.x.tipp}),!rejt(e.x)&&kesz(e.x)&&el("small",{textContent:kesz(e.x)})),el("span",{className:"tmeg"},h[0],el("b",{textContent:h[1]}),h[2]))))}
 if(!Object.keys(T).length)ki.push(el("p",{className:"tt",textContent:betoltve?"Még nincs közös tervetek. Vedd fel az elsőt!":"Betöltés…"}));
 k.slice(1).forEach(q=>ki.push(sor(q.x,q.n)));ki.push(ujGomb());
 const m=Object.values(T).filter(mult).sort((a,b)=>vege(b)-vege(a));if(m.length)ki.push(el("h3",{className:"tal",textContent:"Emlékeink"}),...m.map(x=>{const b=sor(x);b.querySelector(".tsz_").append(el("small",{textContent:datumSz(n2(x.datum),false)+(x.emlek?.length?"":" · adj hozzá képet!")}));return b}));return ki}
function naptar(){const m=ma();if(honap===null){const d=new Date();honap=d.getFullYear()*12+d.getMonth();valasztott=m}const y=Math.floor(honap/12),h=honap%12,e=Date.UTC(y,h,1)/864e5,db=new Date(Date.UTC(y,h+1,0)).getUTCDate(),el0=(new Date(e*864e5).getUTCDay()+6)%7;
 const nap=n=>mind().filter(x=>{if(!x.datum)return false;if(x.tip!=="evf")return n>=n2(x.datum)&&n<=vege(x);return n>=n2(x.datum)&&kovEvf(x,n)===n}).sort((a,b)=>(a.ido||"").localeCompare(b.ido||""));
 const lep=d=>{honap+=d;valasztott=null;rajz()},gr=el("div",{className:"tnt"});["H","K","Sze","Cs","P","Szo","V"].forEach(d=>gr.append(el("span",{className:"h",textContent:d})));for(let i=0;i<el0;i++)gr.append(el("span"));
 for(let i=0;i<db;i++){const n=e+i,l=nap(n),b=g(i+1,()=>{valasztott=n;rajz()},(n===m?"ma ":"")+(n===valasztott?"tval":""));if(l.length){b.style.background=rejt(l[0])?"#6d6a8c":TIP[l[0].tip].sz;b.style.color="#fff";if(l.length>1)b.append(el("i",{textContent:l.length}))}b.setAttribute("aria-label",datumSz(n)+(l.length?", "+l.map(neve).join(", "):""));gr.append(b)}
 const bal=g("‹",()=>lep(-1),"tny"),jobb=g("›",()=>lep(1),"tny");bal.setAttribute("aria-label","Előző hónap");jobb.setAttribute("aria-label","Következő hónap");
 const jel=el("div",{className:"tjel"},...Object.values(TIP).map(t=>{const i=el("i");i.style.background=t.sz;return el("span",{},i,t.n)}));
 const ki=[el("div",{className:"tk"},el("div",{className:"tket"},bal,el("h3",{textContent:y+". "+HO[h]}),jobb),gr,jel)];
 if(valasztott!==null){const l=nap(valasztott);ki.push(el("h3",{className:"tal",textContent:datumSz(valasztott)}),...l.flatMap(x=>{const p=rejt(x)||x.tip!=="utazas"?[]:(x.program||[]).filter(q=>q.nap===iso(valasztott)).sort(idor);return[sor(x,valasztott>=m?x.tip==="evf"?valasztott:n2(x.datum):undefined),...(p.length?[el("div",{className:"tk"},...p.map(q=>progSor(q)))]:[])]}));if(valasztott>=m)ki.push(ujGomb(iso(valasztott)));else if(!l.length)ki.push(el("p",{className:"tt",textContent:"Ezen a napon nem volt közös terv."}))}return ki}
const UVEG='<svg viewBox="0 0 250 215" aria-hidden="true"><rect x="62" y="8" width="126" height="26" rx="8" fill="#c8413b"/><path d="M72 21h106" stroke="#f3d9b0" stroke-width="3" stroke-dasharray="7 5"/><path d="M66 38h118q18 14 18 36v106q0 24-24 24H72q-24 0-24-24V74q0-22 18-36Z" fill="#ffffff22" stroke="#f6ecd9" stroke-width="5"/>';
let huzott=null;
function otletek(){const l=Object.values(T).filter(x=>!x.datum&&!(x.megl&&rejt(x))&&(!szur||x.tip===szur)).sort((a,b)=>((b.sziv?.a||0)+(b.sziv?.b||0))-((a.sziv?.a||0)+(a.sziv?.b||0))),ki=[],sz=el("div",{className:"tszur"});
 for(const[k,n]of[["","Mind"],["program","Program"],["utazas","Utazás"],["otthon","Otthon"]])sz.append(g(n,()=>{szur=k;huzott=null;rajz()},k===szur?"on":""));ki.push(sz);
 const sz_=["#f0b95b","#e89a86","#9cc3b0","#d9c7e8","#f6ecd9","#7fb4c9","#f0b95b","#e89a86"],h=[[85,175,12],[135,182,-14],[170,160,24],[110,150,-22],[150,135,8],[88,128,-6],[125,112,18],[165,108,-12]],u=svg("tuveg",UVEG+h.slice(0,l.length).map(([x,y,r],i)=>'<g transform="translate('+x+" "+y+") rotate("+r+')"><rect x="-25" y="-9" width="50" height="18" rx="4" fill="'+sz_[i]+'"/><path d="M-15 0h30" stroke="#3b2b2688" stroke-width="2.500"/></g>').join("")+"</svg>");ki.push(u);
 if(huzott&&l.some(x=>x.id===huzott)){const x=T[huzott],d=el("div",{className:"tk thuz"},el("p",{textContent:"Ezt húztátok:"}),el("b",{className:"tnev",textContent:x.nev}),x.megj&&el("p",{textContent:x.megj}),el("div",{className:"tket"},g("Másikat",huz),g("Legyen ez!",()=>urlap(x),"tf")));ki.push(d)}else if(l.length)ki.push(g("Húzz egy ötletet!",huz,"tf"));
 function huz(){const v=l.length>1?l.filter(x=>x.id!==huzott):l;huzott=v[Math.random()*v.length|0].id;u.classList.add("raz");setTimeout(rajz,matchMedia("(prefers-reduced-motion:reduce)").matches?0:650)}
 if(!l.length)ki.push(el("p",{className:"tt",textContent:"Üres az üveg. Vegyél fel egy tervet dátum nélkül, és ide kerül."}));
 l.forEach(x=>{const b=sor(x);b.querySelector(".tsz_").append(el("small",{},"Én: ",szivek(x.sziv?.[C.en]||0)),el("small",{},"Ő: ",szivek(x.sziv?.[C.en==="a"?"b":"a"]||0)));ki.push(b)});ki.push(ujGomb());return ki}
function reszlet(u){const x=T[nyit]||mind().find(q=>q.id===nyit),H=C.hely,r=rejt(x),en=x.ki===C.en,n=x.datum?x.tip==="evf"?kovEvf(x,ma()):n2(x.datum):undefined,mu=mult(x),h=n!==undefined&&!mu?hatra(n):null,ki=[];
 ki.push(el("div",{className:"ttop"},g("Vissza",()=>{nyit=null;szerk=null;rajz()},"tv"),el("span",{textContent:h?h.filter(q=>q!=="").join(" "):""})),u);
 const inf=el("div",{className:"tb"},el("b",{className:"tnev",textContent:neve(x)}),el("p",{textContent:n!==undefined?mikor(x,n):"Még nincs dátuma"}));
 if(r)inf.append(el("p",{textContent:x.tipp||"Többet még nem árulhatok el."}));else{if(x.hol)inf.append(el("p",{},"Hol: "+x.hol+" ",el("a",{href:"https://maps.apple.com/?q="+encodeURIComponent(x.hol),target:"_blank",rel:"noopener",textContent:"térkép"})));if(x.megj)inf.append(el("p",{className:"tm",textContent:x.megj}));if(x.megl&&en&&!x.felfedve&&!mu)inf.append(el("p",{className:"tmegj",textContent:"Ez meglepetés, a másik csak a dátumot és ezt látja: "+(x.tipp||"Többet még nem árulhatok el.")}))}
 ki.push(el("div",{className:"tkov"},kepe(x,"tnagy"),inf));
 if(x.megl&&en&&!x.felfedve&&!mu)ki.push(g("Meglepetés felfedése",async e=>{if(await fut(e.target,()=>modosit(x.id,q=>{q.felfedve=true})))rajz()},"tf"));
 if(!x.datum&&!r){const d=el("div",{className:"tk"},el("p",{textContent:"Mennyire szeretnéd?"})),s=el("div",{className:"tad"});for(let i=1;i<=5;i++){const b=g("",async()=>{if(await fut(null,()=>modosit(x.id,q=>{q.sziv={...q.sziv,[C.en]:i}})))rajz()},i<=(x.sziv?.[C.en]||0)?"on":"");b.innerHTML=SZIV;b.setAttribute("aria-label",i+" szív");s.append(b)}d.append(s,el("p",{},"Ő: ",szivek(x.sziv?.[C.en==="a"?"b":"a"]||0)));ki.push(d,g("Legyen dátuma!",()=>urlap(x),"tf"))}
 if(!r&&!x.auto&&x.tip!=="evf"){const ut=x.tip==="utazas";if(ut){const d=el("div",{className:"tseg"});for(const[q,n]of[["program","Program"],["teendo","Teendők"],["csomag","Csomag"]]){const b=g(n,()=>{rsz=q;szerk=null;rajz()},q===rsz?"on":"");b.setAttribute("aria-pressed",q===rsz);d.append(b)}ki.push(d)}
  if(ut&&rsz==="program")ki.push(...programok(x));else if(ut||!mu)ki.push(tetelek(x,ut?rsz:"teendo"));
  if(mu){const d=el("div",{className:"tk"},el("h3",{textContent:"Képek erről a napról"}),el("p",{textContent:"Amit ide feltöltötök, a játékokban is felbukkan."})),r=el("div",{className:"temk"});(x.emlek||[]).forEach(k=>{const b=g("×",async()=>{if(await fut(null,()=>modosit(x.id,z=>{z.emlek=(z.emlek||[]).filter(q=>q!==k)}))){api("/kepek/"+k,{method:"DELETE"}).catch(()=>{});rajz()}},"tx");b.setAttribute("aria-label","Kép törlése");const c=el("div",{},b);kepUrl(k).then(v=>c.prepend(el("img",{src:v,alt:"Emlék"}))).catch(()=>{});r.append(c)});const b=g("+ Kép",()=>valaszt(async f=>{if(await fut(b,async()=>{const k=await kepFel(f);await modosit(x.id,z=>{(z.emlek??=[]).push(k)})}))rajz()}),"tuj sot");d.append(r,b);ki.push(d)}}
 const also=el("div",{className:"talso"});if(n!==undefined&&!mu)also.append(g("Naptárba mentem",()=>naptarba(x,n)));if(!x.auto&&!r){also.append(g("Szerkesztés",()=>urlap(x)));let b2=0;const t=g("Törlés",async()=>{if(!b2){b2=1;t.textContent="Biztosan törlöd?";return}const id=x.id;if(await fut(t,()=>torol(id))){nyit=null;uzi="Törölve.";rajz()}});also.append(t)}ki.push(also);H.replaceChildren(...ki);if(szerk){urlapon=true;const f=H.querySelector(".tszerk");f?.querySelector("input")?.focus({preventScroll:true});f?.scrollIntoView({block:"nearest"})}}
// Tétel szerkesztője: teendő, csomag vagy program
function szerkeszto(x,k,q,nap){const o={...(q||{nap:nap||""})},u=el("p",{className:"tuzi"}),be=(c,m,t="text",p={})=>{const i=el(t==="area"?"textarea":"input",{value:o[m]||"",oninput:()=>o[m]=i.value,...p});if(t!=="area")i.type=t;return el("label",{},c,i)},pr=k==="program",mb=el("button",{className:"tf",textContent:"Kész"});u.setAttribute("role","alert");
 const napok=napjai(x),sel=el("select",{onchange:()=>o.nap=sel.value},el("option",{value:"",textContent:"Még nem tudjuk"}),...napok.map((n,i)=>el("option",{value:iso(n),textContent:(i+1)+". nap, "+datumSz(n)})));sel.value=napok.some(n=>iso(n)===o.nap)?o.nap:"";
 const zar_=()=>{szerk=null;rajz()},f=el("form",{className:"tszerk tform"+(pr?" tk":"")},be(pr?"Mit csinálunk?":k==="csomag"?"Mit vigyünk?":"Mi a teendő?","t","text",{maxLength:80}),pr&&napok.length>0&&el("label",{},"Melyik nap?",sel),pr&&el("div",{className:"tk2"},be("Időpont","ido","time"),be("Hol?","hol")),be("Leírás (nem kötelező)","l","area",{rows:3}),u,el("div",{className:"tket"},g("Mégse",zar_),q&&g("Törlés",async e=>{if(await fut(e.target,()=>modosit(x.id,z=>{z[k]=(z[k]||[]).filter(p=>p.i!==q.i)})))zar_()}),mb));f.noValidate=true;
 f.onsubmit=async e=>{e.preventDefault();const y={i:q?.i||azon(),t:(o.t||"").trim()};if(!y.t){u.textContent="Írj be valamit.";return}for(const m of["l","ido","hol","nap"])if((o[m]||"").trim())y[m]=o[m].trim();if(pr)y.nap=sel.value;if(!y.nap)delete y.nap;if(!pr)delete y.nap;
  if(await fut(mb,()=>modosit(x.id,z=>{const l=z[k]??=[],w=l.find(p=>p.i===y.i);if(w){for(const m of["t","l","ido","hol","nap"])if(y[m])w[m]=y[m];else delete w[m]}else l.push(y)})))zar_()};return f}
const napjai=x=>{if(!x.datum)return[];const a=n2(x.datum),ki=[];for(let n=a;n<=Math.min(vege(x),a+60);n++)ki.push(n);return ki};
const nyitSz=(k,i,nap)=>{szerk={k,i,nap};rajz()},toll=(nev,f)=>{const b=g("",f,"tx");b.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-5L16 4l4 4L9 19Z M13.500 6.500l4 4"/></svg>';b.setAttribute("aria-label",nev+" szerkesztése");return b};
function tetelek(x,k){const l=x[k]||[],cs=k==="csomag",d=el("div",{className:"tk"},el("h3",{textContent:cs?"Csomag":"Teendők"}));if(!l.length&&!(szerk?.k===k))d.append(el("p",{textContent:cs?"Mit ne felejtsünk otthon?":"Mit kell elintézni előtte?"}));
 l.forEach(q=>{if(szerk?.k===k&&szerk.i===q.i){d.append(szerkeszto(x,k,q));return}const cb=el("input",{type:"checkbox",checked:!!q.k,onchange:async()=>{if(!await fut(null,()=>modosit(x.id,z=>{const w=(z[k]||[]).find(p=>p.i===q.i);if(w)w.k=cb.checked})))cb.checked=!cb.checked}});d.append(el("div",{className:"tpipa"},el("label",{},cb,el("span",{},el("span",{className:"tcimt",textContent:q.t}),q.l&&el("small",{className:"tm",textContent:q.l}))),toll(q.t,()=>nyitSz(k,q.i))))});
 d.append(szerk?.k===k&&!szerk.i?szerkeszto(x,k):g(cs?"+ Új holmi":"+ Új teendő",()=>nyitSz(k),"tuj sot"));return d}
const idor=(a,b)=>(a.ido||"99").localeCompare(b.ido||"99");
function progSor(q,gomb){return el("div",{className:"tprog"},el("b",{textContent:q.ido||"–"}),el("div",{},el("span",{className:"tcimt",textContent:q.t}),q.hol&&el("small",{},q.hol+" ",el("a",{href:"https://maps.apple.com/?q="+encodeURIComponent(q.hol),target:"_blank",rel:"noopener",textContent:"térkép"})),q.l&&el("small",{className:"tm",textContent:q.l})),gomb)}
function programok(x){const l=x.program||[],n=napjai(x),v=n.map(iso),kartya=(cim,al,q,nap)=>{const d=el("div",{className:"tk"},el("h3",{textContent:cim}),al&&el("p",{className:"tnapal",textContent:al}));q.sort(idor).forEach(p=>d.append(szerk?.k==="program"&&szerk.i===p.i?szerkeszto(x,"program",p):progSor(p,toll(p.t,()=>nyitSz("program",p.i)))));d.append(szerk?.k==="program"&&!szerk.i&&szerk.nap===nap?szerkeszto(x,"program",null,nap):g("+ Program",()=>nyitSz("program",null,nap),"tuj sot"));return d};
 const ki=n.map((d,i)=>kartya((i+1)+". nap",datumSz(d),l.filter(p=>p.nap===v[i]),v[i])),m=l.filter(p=>!v.includes(p.nap));if(!n.length||m.length)ki.push(kartya(n.length?"Még nincs napja":"Programötletek",n.length?"":"Ha lesz dátuma az útnak, napokra is oszthatjátok.",m,""));return ki}

function urlap(x,dat){urlapon=true;const o=x?structuredClone(x):{tip:szur||"program",nev:"",datum:dat||""},H=C.hely,u=el("p",{className:"tuzi"});u.setAttribute("role","alert");let ujKep=null,kepTorol=false;
 const be=(c,k,t="text",p={})=>{const i=el(t==="area"?"textarea":"input",{value:o[k]||"",oninput:()=>o[k]=i.value,...p});if(t!=="area")i.type=t;return el("label",{},c,i)},f=el("form",{className:"tk tform"});f.noValidate=true;
 const tips=el("div",{className:"ttip"}),utan=el("div");const rajzT=()=>{tips.replaceChildren(...Object.entries(TIP).map(([k,t])=>{const b=g(t.n,()=>{o.tip=k;rajzT()},k===o.tip?"on":"");b.setAttribute("aria-pressed",k===o.tip);return b}));
  const evf=o.tip==="evf",ut=o.tip==="utazas",l=[el("div",{className:"tk2"},be(evf?"Eredeti nap":ut?"Mettől":"Nap",'datum',"date"),ut?be("Meddig","vege","date"):evf?null:be("Időpont","ido","time"))];
  if(!evf){l.push(be("Hol?","hol"),be("Megjegyzés","megj","area",{rows:2}));const kp=el("div",{className:"tkv"}),kr=()=>{const v=!kepTorol&&(ujKep||o.kep);kp.replaceChildren(g(v?"Másik kép":"+ Kép választása",()=>valaszt(q=>{ujKep=q;kepTorol=false;kr()}),"tuj sot"),v&&g("Kép törlése",()=>{ujKep=null;kepTorol=true;kr()}));if(ujKep){const w=el("img",{src:URL.createObjectURL(ujKep),alt:""});kp.prepend(w)}};kr();l.push(kp);
   const tp=be("Ennyit lát a másik","tipp","text",{placeholder:"pl. Öltözz melegen!"}),cb=el("input",{type:"checkbox",checked:!!o.megl,onchange:()=>{o.megl=cb.checked;tp.hidden=!cb.checked}});tp.hidden=!o.megl;if(!x||x.ki===C.en)l.push(el("label",{className:"tcb"},cb,el("span",{textContent:"Meglepetés, a részleteket csak én látom"})),tp)}utan.replaceChildren(...l.filter(Boolean))};rajzT();
 const mb=el("button",{className:"tf",textContent:"Terv mentése"});f.append(el("p",{className:"tcimke",textContent:"Mi lesz?"}),tips,be("Név","nev","text",{maxLength:60}),utan,u,mb);
 f.onsubmit=async e=>{e.preventDefault();o.nev=o.nev.trim();if(!o.nev){u.textContent="Adj neki egy nevet.";return}if(o.tip==="evf"&&!o.datum){u.textContent="Az évfordulóhoz dátum kell.";return}if(o.megl&&!o.datum&&o.tip!=="evf"){u.textContent="A meglepetéshez adj meg egy napot.";return}if(o.tip==="utazas"&&o.vege&&o.datum&&o.vege<o.datum){u.textContent="A vége nem lehet korábban, mint az eleje.";return}
  if(o.tip!=="utazas")delete o.vege;else delete o.ido;if(o.tip==="evf"){delete o.megl;delete o.ido}
  const id=x?x.id:azon();if(await fut(mb,async()=>{const regi=o.kep;if(ujKep)o.kep=await kepFel(ujKep);else if(kepTorol)delete o.kep;const m=["tip","nev","datum","vege","ido","hol","megj","kep","megl","tipp"];if(x)await modosit(id,z=>{const e=z.datum;m.forEach(k=>{if(o[k])z[k]=o[k];else delete z[k]});if(e&&z.datum&&e!==z.datum)(z.program||[]).forEach(p=>{if(p.nap)p.nap=iso(n2(p.nap)+n2(z.datum)-n2(e))})});else{const z={ki:C.en};m.forEach(k=>{if(o[k])z[k]=o[k]});await ment(id,z)}if(regi&&regi!==o.kep)api("/kepek/"+regi,{method:"DELETE"}).catch(()=>{})})){nyit=id;huzott=null;szerk=null;rajz();C.hely.scrollIntoView({block:"start"})}};
 H.replaceChildren(el("div",{className:"ttop"},g("Mégse",()=>{if(x)nyit=x.id;rajz()},"tv"),el("b",{className:"tnev",textContent:x?"Szerkesztés":"Új terv"})),f,el("p",{className:"tt",textContent:"Dátum nélkül az Ötletek közé kerül."}));C.hely.scrollIntoView({block:"start"})}

return{
 async init(c){C=c;await kulcsBe(KULCS);try{await feldolgoz(JSON.parse(ls(GYT)||"{}"))}catch{}},
 mutat(hely){if(hely)C.hely=hely;nyit=null;szerk=null;rajz();frissit();clearInterval(ora);ora=setInterval(()=>{if(!document.hidden&&C.hely.isConnected&&C.hely.offsetParent&&!urlapon&&!C.hely.contains(document.activeElement?.matches?.("input,textarea")?document.activeElement:null))frissit()},15e3)},
 rejt(){clearInterval(ora)},
 frissit:()=>frissit(false),
 // A megvolt programok képei a játékokhoz, dátummal
 async emlekek(){const ki=[];for(const x of Object.values(T).filter(mult))for(const k of x.emlek||[]){try{const u=await kepUrl(k),[ev,ho,nap]=x.datum.split("-");ki.push({kep:u,felirat:x.nev,ev,ho:String(+ho),nap:String(+nap)})}catch{}}return ki},
 _t:{ics,mind:()=>T}
}})();
