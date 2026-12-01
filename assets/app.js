"use strict";
const KEY="langa-demo-v2";
const ROLES={
 compras:{n:"Compras",d:"Prepara reclamaciones y propone cambios",av:"CO"},
 resp:{n:"Responsable de Compras",d:"Aprueba lo que se escribe en SAP",av:"RC"},
 calidad:{n:"Calidad",d:"Valida los certificados 3.1",av:"CA"},
 dir:{n:"Dirección",d:"Consulta OTIF y aprobaciones",av:"DI"},
 admin:{n:"Administración y TI",d:"Importa datos, conexión SAP y registro",av:"TI"}
};
const NAV=[
 ["inicio","Resumen","home",["compras","resp","calidad","dir","admin"]],
 ["pedidos","Pedidos","list",["compras","resp","calidad","dir","admin"]],
 ["bandeja","Bandeja de correo","mail",["compras","resp"]],
 ["recl","Reclamaciones","alert",["compras","resp"]],
 ["aprob","Aprobaciones SAP","check",["resp","dir","compras"]],
 ["cert","Certificados 3.1","file",["calidad","compras","resp"]],
 ["otif","OTIF","chart",["dir","resp","compras"]],
 ["sap","SAP e importación","db",["admin"]],
 ["act","Actividad","clock",["admin","resp","dir"]]
];
const ICO={home:'<path d="M3 11l9-8 9 8M5 10v10h14V10"/>',list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',alert:'<path d="M12 3l10 18H2L12 3zM12 10v5M12 18h.01"/>',check:'<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',file:'<path d="M6 3h8l5 5v13H6zM14 3v5h5"/>',chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',db:'<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24">${ICO[n]}</svg>`;
let S;
function fresh(){return{role:null,mode:"ficticio",o:seed(),h:hist(),sup:JSON.parse(JSON.stringify(SUP)),mails:MAILS.map(m=>({...m,st:"nuevo",pick:null})),claims:{},cert:{"PC-26-1184":"pendiente","PC-26-1190":"pendiente","PC-26-1199":"pendiente","PC-26-1214":"pendiente"},tol:{ad:7,re:2},chg:[],log:[],n:1,ui:{v:"inicio",tab:"todos",q:"",sort:"prom",dir:1,dense:0,page:1,sel:[],sup:"todos"}}}
function load(){try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&x.o)return x}catch(e){}return fresh()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
S=load();
const U=()=>S.ui;
const can=a=>({prop:["compras","resp"],aprob:["resp"],cert:["calidad"],admin:["admin"],recl:["compras","resp"],rec:["compras","resp"]}[a]||[]).includes(S.role);
const O=id=>S.o.find(o=>o.id===id);
const SP=k=>S.sup[k]||{n:k,m:"",c:""};
const eff=o=>o.conf||o.prom;
const lateDays=o=>diff(HOY,eff(o));
const isLate=o=>!o.svc&&!o.rec&&lateDays(o)>0;
function log(t,x){S.log.unshift({ts:HOY+" "+new Date().toTimeString().slice(0,5),role:S.role,t,x:x||""});S.log=S.log.slice(0,200)}
function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove("on"),2600)}
function status(o){if(o.rec)return'<span class="tag t-ok">Recibido</span>';if(o.svc)return'<span class="tag t-gray">Servicio</span>';
 const l=lateDays(o);let r=l>0?`<span class="tag t-bad">${l} d de retraso</span>`:l===0?'<span class="tag t-warn">Vence hoy</span>':'<span class="tag t-ok">En fecha</span>';
 if(!o.conf)r+=' <span class="tag t-warn">Sin confirmar</span>';return r}
function otifRows(){const r=S.h.slice();S.o.filter(o=>o.rec).forEach(o=>r.push({s:o.s,prom:o.prom,got:o.rec,d:diff(o.rec,o.prom),id:o.id,full:o.qrec>=o.q*0.95}));return r}
function otif(rows){let a=0,t=0,e=0,pf=0;rows.forEach(r=>{if(r.full===false)pf++;if(r.d>S.tol.re)t++;else if(r.d<-S.tol.ad)e++;else a++});const n=rows.length||1;
 const ok=rows.filter(r=>r.d<=S.tol.re&&r.d>=-S.tol.ad&&r.full!==false).length;return{a,t,e,pf,n:rows.length,pa:Math.round(100*a/n),pt:Math.round(100*t/n),pe:Math.round(100*e/n),ot:Math.round(100*ok/n)}}
const pend=()=>S.chg.filter(c=>c.st==="pendiente");
const unread=()=>S.mails.filter(m=>m.st==="nuevo").length;
/* shell */
function nav(){return NAV.filter(n=>n[3].includes(S.role))}
function badge(k){return k==="aprob"?pend().length:k==="bandeja"?unread():k==="recl"?S.o.filter(isLate).length&&new Set(S.o.filter(o=>isLate(o)&&!S.claims[o.s]).map(o=>o.s)).size:k==="cert"?Object.values(S.cert).filter(x=>x==="pendiente"||x==="recibido").length:0}
function shell(){
 if(!S.role){$("#root").innerHTML=`<div class="login"><div class="lcard"><div class="lg"><img src="assets/logo-blanco.png" alt="Langa Industrial"></div><h2>Portal de compras · entorno de pruebas</h2><p>Elige un perfil para probar el flujo entre áreas. No hay contraseña. Los datos de ejemplo son ficticios.</p>${Object.entries(ROLES).map(([k,r])=>`<button class="role" onclick="enter('${k}')"><span class="av">${r.av}</span><span><b>${r.n}</b><span>${r.d}</span></span></button>`).join("")}</div></div>`;return}
 const v=U().v,r=ROLES[S.role],ns=nav();
 $("#root").innerHTML=`<div class="app"><aside><div class="brand"><img src="assets/logo-blanco.png" alt="Langa Industrial"><small>Compras · seguimiento de proveedores</small></div><nav>${ns.map(n=>`<a class="${v===n[0]?"on":""}" onclick="go('${n[0]}')">${ic(n[2])}${n[1]}${badge(n[0])?`<span class="n">${badge(n[0])}</span>`:""}</a>`).join("")}</nav><div class="me"><span class="av">${r.av}</span><div><b>${r.n}</b><button onclick="leave()">Cambiar de perfil</button></div></div></aside>
 <main><div class="top"><h1 id="ttl"></h1><span class="sp"></span><span class="badge ${S.mode==="importado"?"ok":""}">${S.mode==="importado"?"Datos importados":"Datos ficticios · demo"}</span></div><div class="banner">Entorno de pruebas. Nada sale a proveedores y SAP está simulado. Tus cambios se guardan en este navegador.</div><div class="page" id="pg"></div></main></div>
 <div class="tbar">${ns.slice(0,5).map(n=>`<a class="${v===n[0]?"on":""}" onclick="go('${n[0]}')">${ic(n[2])}${({bandeja:"Correo",recl:"Reclam.",aprob:"SAP",cert:"Cert. 3.1"})[n[0]]||n[1].split(" ")[0]}${badge(n[0])?`<span class="n">${badge(n[0])}</span>`:""}</a>`).join("")}<a onclick="moreMenu()">${ic("list")}Más</a></div>`;
 view()}
function view(){const v=U().v;if(!nav().some(n=>n[0]===v)){U().v="inicio"}
 const f={inicio:vInicio,pedidos:vPedidos,bandeja:vBandeja,recl:vRecl,aprob:vAprob,cert:vCert,otif:vOtif,sap:vSap,act:vAct}[U().v];
 $("#ttl").textContent=nav().find(n=>n[0]===U().v)[1];$("#pg").innerHTML=f();window.scrollTo(0,0)}
function render(){save();const y=window.scrollY;shell();window.scrollTo(0,y)}
function enter(r){S.role=r;U().v="inicio";log("Entra como "+ROLES[r].n);render()}
function leave(){S.role=null;render()}
function go(v){U().v=v;U().page=1;U().sel=[];closeDr();render()}
function moreMenu(){const ns=nav().slice(5);modal(`<h2>Más</h2><div style="margin-top:10px">${ns.map(n=>`<button class="role" onclick="closeModal();go('${n[0]}')"><span class="av">${ic(n[2])}</span><b>${n[1]}</b></button>`).join("")}<button class="role" onclick="closeModal();leave()"><span class="av">↩</span><b>Cambiar de perfil</b></button></div>`)}
function modal(h){$("#modal").innerHTML=h;$("#ov").classList.add("on")}
function closeModal(){$("#ov").classList.remove("on")}
function closeDr(){$("#dr").classList.remove("on")}
/* inicio */
function vInicio(){
 const late=S.o.filter(isLate),unc=S.o.filter(o=>!o.svc&&!o.rec&&!o.conf),o=otif(otifRows());
 const k=(l,v,d,c,i,to)=>`<div class="card kpi" onclick="${to}"><div class="l"><span class="ic ${c}">${ic(i)}</span>${l}</div><div class="v">${v}</div><div class="d">${d}</div></div>`;
 const todo={compras:[["Correos por revisar",unread(),"bandeja"],["Proveedores con reclamación pendiente",badge("recl"),"recl"],["Cambios propuestos a la espera",pend().filter(c=>c.by==="compras").length,"aprob"]],
 resp:[["Cambios para aprobar y escribir en SAP",pend().length,"aprob"],["Correos por revisar",unread(),"bandeja"],["Reclamaciones por enviar",badge("recl"),"recl"]],
 calidad:[["Certificados 3.1 por validar",badge("cert"),"cert"]],dir:[["Cambios pendientes de aprobación",pend().length,"aprob"],["Lectura OTIF",o.ot+" %","otif"]],
 admin:[["Pedidos cargados",S.o.length,"sap"],["Escrituras en SAP (simuladas)",S.log.filter(l=>l.t==="Escritura en SAP").length,"act"]]}[S.role];
 return`<div class="grid g4"><div style="display:contents">${k("Pedidos vencidos",late.length,"respecto a la fecha confirmada o prometida","b","alert","go('pedidos');U().tab='vencidos';render()")}${k("Sin confirmar",unc.length,"el proveedor no ha dado fecha","w","clock","go('pedidos');U().tab='sinconf';render()")}${k("OTIF",o.ot+" %",o.n+" entregas en el histórico","g","chart","go('otif')")}${k("Por aprobar en SAP",pend().length,"cambios de precio, fecha o cantidad","","check","go('aprob')")}</div></div>
 <div class="grid g21" style="margin-top:16px"><div class="card"><h3>Tu cola de trabajo</h3><div class="sub">Lo que te toca hacer como ${ROLES[S.role].n}</div>${todo.map(t=>`<div class="log"><div class="row"><span style="flex:1">${t[0]}</span><b>${t[1]}</b><button class="btn sec sm" onclick="go('${t[2]}')">Abrir</button></div></div>`).join("")}</div>
 <div class="card"><h3>Flujo de una línea</h3><div class="sub">Quién hace qué</div><div class="log"><div class="row"><b>1</b><span>Compras recibe un correo o ve un pedido vencido y propone el cambio.</span></div><div class="row"><b>2</b><span>El Responsable de Compras lo revisa y lo aprueba.</span></div><div class="row"><b>3</b><span>Solo entonces se escribe en SAP. Queda el valor anterior y se puede revertir.</span></div><div class="row"><b>4</b><span>Calidad valida los certificados 3.1. Dirección ve el OTIF.</span></div></div></div></div>
 <div class="card" style="margin-top:16px"><h3>Últimos movimientos</h3><div class="sub">Registro de este navegador</div>${logHtml(6)}</div>`}
function logHtml(n){return`<div class="log">${S.log.slice(0,n).map(l=>`<div class="row"><span class="mut mono" style="width:112px;flex:none">${l.ts}</span><span><b>${esc(l.t)}</b> ${esc(l.x)}<br><span class="mut small">${ROLES[l.role]?ROLES[l.role].n:""}</span></span></div>`).join("")||'<div class="mut">Todavía no hay movimientos.</div>'}</div>`}
/* pedidos */
const COLS=[["id","Pedido"],["s","Proveedor"],["it","Artículo"],["q","Cant.","num"],["p","Precio","num"],["prom","Prometida"],["conf","Confirmada"],["st","Estado"]];
function rowsP(){const u=U();let r=S.o.slice();
 const tabs={todos:()=>true,vencidos:isLate,sinconf:o=>!o.svc&&!o.rec&&!o.conf,cert:o=>o.cert&&S.cert[o.id]!=="validado",recibidos:o=>o.rec};
 r=r.filter(tabs[u.tab]||tabs.todos);if(u.sup!=="todos")r=r.filter(o=>o.s===u.sup);
 if(u.q){const q=u.q.toLowerCase();r=r.filter(o=>(o.id+o.it+SP(o.s).n).toLowerCase().includes(q))}
 const key={s:o=>SP(o.s).n,st:o=>lateDays(o),conf:o=>o.conf||"9"}[u.sort]||(o=>o[u.sort]);
 r.sort((a,b)=>{const x=key(a),y=key(b);return(x>y?1:x<y?-1:0)*u.dir});return r}
function vPedidos(){const u=U(),all=rowsP(),per=12,pages=Math.max(1,Math.ceil(all.length/per));if(u.page>pages)u.page=pages;const rs=all.slice((u.page-1)*per,u.page*per);
 const cnt=f=>S.o.filter(f).length;
 const T=[["todos","Todos",S.o.length],["vencidos","Vencidos",cnt(isLate)],["sinconf","Sin confirmar",cnt(o=>!o.svc&&!o.rec&&!o.conf)],["cert","Certificado 3.1",cnt(o=>o.cert&&S.cert[o.id]!=="validado")],["recibidos","Recibidos",cnt(o=>o.rec)]];
 return`<div class="tb"><div class="tabs">${T.map(t=>`<button class="${u.tab===t[0]?"on":""}" onclick="U().tab='${t[0]}';U().page=1;render()">${t[1]}<em>${t[2]}</em></button>`).join("")}</div><span class="sp"></span>
 <select class="inp" onchange="U().sup=this.value;U().page=1;render()"><option value="todos">Todos los proveedores</option>${Object.keys(S.sup).map(k=>`<option value="${k}" ${u.sup===k?"selected":""}>${esc(SP(k).n)}</option>`).join("")}</select>
 <input class="inp search" placeholder="Buscar pedido, artículo o proveedor" value="${esc(u.q)}" oninput="U().q=this.value;U().page=1;typing()">
 <button class="btn sec" onclick="U().dense^=1;render()">${u.dense?"Normal":"Compacta"}</button><button class="btn sec" onclick="csvOut()">Exportar CSV</button></div>
 ${u.sel.length?`<div class="bulk"><b>${u.sel.length} seleccionados</b><span class="sp"></span>${can("recl")?'<button class="btn amb sm" onclick="bulkClaim()">Preparar reclamación</button>':""}${can("rec")?'<button class="btn sec sm" onclick="bulkRec()">Marcar como recibidos</button>':""}<button class="btn sec sm" onclick="U().sel=[];render()">Quitar</button></div>`:""}
 <div class="tw"><table class="rs ${u.dense?"dense":""}"><thead><tr><th class="ns"><input type="checkbox" onclick="event.stopPropagation();selAll(this.checked)" ${rs.length&&rs.every(o=>u.sel.includes(o.id))?"checked":""}></th>${COLS.map(c=>`<th class="${c[2]||""}" onclick="srt('${c[0]}')">${c[1]}${u.sort===c[0]?`<span class="ar">${u.dir>0?"▲":"▼"}</span>`:""}</th>`).join("")}</tr></thead><tbody>
 ${rs.map(o=>`<tr class="${u.sel.includes(o.id)?"sel":""}" onclick="openO('${o.id}')"><td class="ck" onclick="event.stopPropagation()"><input type="checkbox" ${u.sel.includes(o.id)?"checked":""} onclick="selOne('${o.id}',this.checked)"></td><td class="id">${o.id}</td><td data-l="Proveedor">${esc(SP(o.s).n)}</td><td data-l="Artículo">${esc(o.it)}${o.cert?' <span class="tag t-info">3.1</span>':""}</td><td class="num" data-l="Cantidad">${o.q.toLocaleString("es-ES")}</td><td class="num" data-l="Precio">${eur(o.p)}</td><td data-l="Prometida">${fd(o.prom)}</td><td data-l="Confirmada">${o.conf?fd(o.conf):'<span class="mut">sin fecha</span>'}</td><td data-l="Estado">${status(o)}</td></tr>`).join("")||`<tr><td colspan="9" class="mut" style="padding:30px;text-align:center">Ningún pedido con este filtro.</td></tr>`}</tbody></table></div>
 <div class="pg"><span>${all.length} pedidos</span><span class="sp"></span><button class="btn sec sm" ${u.page<=1?"disabled":""} onclick="U().page--;render()">Anterior</button><span>${u.page} / ${pages}</span><button class="btn sec sm" ${u.page>=pages?"disabled":""} onclick="U().page++;render()">Siguiente</button></div>`}
function typing(){clearTimeout(typing.h);typing.h=setTimeout(()=>{const p=document.activeElement,pos=p&&p.selectionStart;save();view();const s=$(".search");if(s){s.focus();s.setSelectionRange(pos,pos)}},180)}
function srt(k){const u=U();if(u.sort===k)u.dir*=-1;else{u.sort=k;u.dir=1}render()}
function selAll(c){const u=U(),ids=rowsP().slice((u.page-1)*12,u.page*12).map(o=>o.id);u.sel=c?[...new Set([...u.sel,...ids])]:u.sel.filter(i=>!ids.includes(i));render()}
function selOne(id,c){const u=U();u.sel=c?[...new Set([...u.sel,id])]:u.sel.filter(i=>i!==id);render()}
function csvOut(){const rs=rowsP();const L=["pedido","proveedor","articulo","cantidad","precio","fecha_prometida","fecha_confirmada"];
 const t=[L.join(";")].concat(rs.map(o=>[o.id,SP(o.s).n,o.it,o.q,String(o.p).replace(".",","),o.prom,o.conf||""].map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(";"))).join("\n");
 dl("pedidos-langa.csv","\ufeff"+t);log("Exporta pedidos a CSV",rs.length+" filas");toast("CSV exportado")}
function dl(n,t){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"text/csv;charset=utf-8"}));a.download=n;document.body.appendChild(a);a.click();a.remove()}
function bulkRec(){const ids=U().sel.filter(i=>{const o=O(i);return o&&!o.svc&&!o.rec});ids.forEach(i=>{const o=O(i);o.rec=HOY;o.qrec=o.q;o.ev.push([HOY,"Recibido completo"])});log("Marca como recibidos",ids.join(", "));U().sel=[];toast(ids.length+" pedidos recibidos");render()}
function bulkClaim(){const by={};U().sel.map(O).filter(o=>o&&isLate(o)).forEach(o=>(by[o.s]=by[o.s]||[]).push(o.id));const ks=Object.keys(by);if(!ks.length){toast("Ningún pedido seleccionado está vencido");return}if(ks.length>1){toast("Selecciona pedidos de un solo proveedor");return}openClaim(ks[0],by[ks[0]])}
/* drawer */
function openO(id){const o=O(id),s=SP(o.s),p=S.chg.filter(c=>c.oid===id);
 $("#dr").innerHTML=`<button class="x" onclick="closeDr()">×</button><div class="mut small">${esc(s.n)}</div><h2>${o.id}</h2><div style="margin:6px 0 0">${status(o)}</div>
 <div class="kv"><div>Artículo</div><div>${esc(o.it)}</div><div>Cantidad</div><div>${o.q.toLocaleString("es-ES")} uds${o.rec?` · recibidas ${o.qrec}`:""}</div><div>Precio unitario</div><div>${eur(o.p)} · total ${eur(o.p*o.q)}</div><div>Prometida (SAP)</div><div>${fd(o.prom)}</div><div>Confirmada</div><div>${o.conf?fd(o.conf):"sin fecha"}</div>${o.dw?`<div>Plano</div><div>${o.dw}</div>`:""}${o.cert?`<div>Certificado 3.1</div><div>${S.cert[o.id]||"pendiente"}</div>`:""}<div>Contacto</div><div>${esc(s.c||"—")} · ${esc(s.m)}</div></div>
 <div style="display:flex;gap:8px;flex-wrap:wrap">${can("prop")&&!o.rec?`<button class="btn" onclick="openChg('${o.id}')">Proponer cambio</button>`:""}${can("recl")&&isLate(o)&&!o.svc?`<button class="btn sec" onclick="openClaim('${o.s}',['${o.id}'])">Preparar reclamación</button>`:""}${can("rec")&&!o.rec&&!o.svc?`<button class="btn sec" onclick="openRec('${o.id}')">Registrar recepción</button>`:""}</div>
 ${p.length?`<h3 style="margin:20px 0 4px;font-size:14px">Cambios en SAP</h3>${p.map(c=>`<div class="log"><div class="row"><span class="tag ${c.st==="aprobado"?"t-ok":c.st==="rechazado"?"t-bad":"t-warn"}">${c.st}</span><span>${c.k}: ${esc(c.vo)} → <b>${esc(c.vn)}</b></span></div></div>`).join("")}`:""}
 <h3 style="margin:20px 0 4px;font-size:14px">Historial</h3><div class="tl">${o.ev.map(e=>`<div><b>${fd(e[0])}</b> ${esc(e[1])}</div>`).join("")}</div>`;$("#dr").classList.add("on")}
function openRec(id){const o=O(id);modal(`<h2>Registrar recepción · ${id}</h2><div class="mut small">Alimenta el OTIF del proveedor.</div><div class="field"><div>Fecha</div><div><input class="inp" id="rd" type="date" value="${HOY}"></div><div>Cantidad</div><div><input class="inp" id="rq" type="number" value="${o.q}" min="0"></div></div><div class="sbtn"><button class="btn sec" onclick="closeModal()">Cancelar</button><button class="btn" onclick="doRec('${id}')">Guardar</button></div>`)}
function doRec(id){const o=O(id);const d=$("#rd").value,q=+$("#rq").value;if(!d||!(q>=0)){toast("Revisa fecha y cantidad");return}o.rec=d;o.qrec=q;o.ev.push([d,`Recibido ${q} de ${o.q} uds`]);log("Recepción registrada",`${id}: ${q}/${o.q}, ${diff(d,o.prom)} d vs prometida`);closeModal();closeDr();toast("Recepción guardada");render()}
/* cambios SAP */
const KL={fecha:"Fecha de entrega",precio:"Precio unitario",cantidad:"Cantidad"};
function curV(o,k){return k==="fecha"?fd(o.prom):k==="precio"?eur(o.p):o.q+" uds"}
function openChg(id,pre){const o=O(id);modal(`<h2>Proponer cambio · ${id}</h2><div class="mut small">No se escribe en SAP hasta que lo apruebe el Responsable de Compras.</div>
 <div class="field"><div>Campo</div><div><select class="inp" id="ck" onchange="chgK('${id}')"><option value="fecha">Fecha de entrega</option><option value="precio">Precio unitario</option><option value="cantidad">Cantidad</option></select></div><div>Valor actual</div><div id="cc">${curV(o,"fecha")}</div><div>Valor nuevo</div><div id="cn"></div><div>Motivo</div><div><input class="inp" id="cm" placeholder="Por ejemplo: correo del proveedor del 02/12"></div></div><div class="sbtn"><button class="btn sec" onclick="closeModal()">Cancelar</button><button class="btn" onclick="saveChg('${id}')">Enviar a aprobación</button></div>`);chgK(id,pre)}
function chgK(id,pre){const o=O(id),k=$("#ck").value;$("#cc").textContent=curV(o,k);$("#cn").innerHTML=k==="fecha"?`<input class="inp" id="cv" type="date" value="${o.conf||o.prom}">`:`<input class="inp" id="cv" type="number" step="0.01" min="0" value="${k==="precio"?o.p:o.q}">`}
function saveChg(id,x){const o=O(id),k=$("#ck").value,v=$("#cv").value;if(!v||(k!=="fecha"&&+v<=0)){toast("Pon un valor válido");return}
 const vo=k==="fecha"?o.prom:k==="precio"?o.p:o.q,raw=k==="fecha"?v:+v;if(String(raw)===String(vo)){toast("El valor nuevo es igual al actual");return}
 addChg(o,k,vo,raw,$("#cm").value||"Sin motivo indicado");closeModal();closeDr();toast("Enviado a aprobación");render()}
function addChg(o,k,vo,vn,why,src){S.chg.unshift({id:"C-"+String(S.n++).padStart(3,"0"),oid:o.id,k,ov:vo,nv:vn,vo:k==="fecha"?fd(vo):k==="precio"?eur(vo):vo+" uds",vn:k==="fecha"?fd(vn):k==="precio"?eur(vn):vn+" uds",why,by:S.role,st:"pendiente",src:src||"Manual"});o.ev.push([HOY,`Cambio propuesto (${k}): ${k==="fecha"?fd(vo):vo} → ${k==="fecha"?fd(vn):vn}`]);log("Propone cambio",`${o.id} · ${KL[k]}`)}
function vAprob(){const u=U();const t=u.tab in{pendiente:1,aprobado:1,rechazado:1,todos:1}?u.tab:"pendiente";const rs=S.chg.filter(c=>t==="todos"||c.st===t);
 const cn=s=>S.chg.filter(c=>c.st===s).length;
 return`<div class="tb"><div class="tabs">${[["pendiente","Pendientes"],["aprobado","Escritos en SAP"],["rechazado","Rechazados"],["todos","Todos"]].map(x=>`<button class="${t===x[0]?"on":""}" onclick="U().tab='${x[0]}';render()">${x[1]}<em>${x[0]==="todos"?S.chg.length:cn(x[0])}</em></button>`).join("")}</div></div>
 ${S.role==="resp"?"":`<div class="mut small" style="margin-bottom:10px">Solo el Responsable de Compras puede aprobar y escribir en SAP. Ahora estás como ${ROLES[S.role].n}.</div>`}
 <div class="tw"><table class="rs"><thead><tr><th class="ns">Cambio</th><th class="ns">Pedido</th><th class="ns">Campo</th><th class="ns">Antes</th><th class="ns">Después</th><th class="ns">Origen</th><th class="ns">Estado</th></tr></thead><tbody>${rs.map(c=>`<tr onclick="openAp('${c.id}')"><td class="id">${c.id}</td><td data-l="Pedido">${c.oid}</td><td data-l="Campo">${KL[c.k]}</td><td data-l="Antes">${esc(c.vo)}</td><td data-l="Después"><b>${esc(c.vn)}</b></td><td data-l="Origen">${esc(c.src)}</td><td data-l="Estado"><span class="tag ${c.st==="aprobado"?"t-ok":c.st==="rechazado"?"t-bad":"t-warn"}">${c.st==="aprobado"?"escrito en SAP":c.st}</span></td></tr>`).join("")||`<tr><td colspan="7" class="mut" style="padding:30px;text-align:center">No hay cambios en esta pestaña. Propón uno desde un pedido o desde la bandeja de correo.</td></tr>`}</tbody></table></div>`}
function openAp(id){const c=S.chg.find(x=>x.id===id),o=O(c.oid);const ok=S.role==="resp"&&c.st==="pendiente";
 const fld={fecha:"ShipDate",precio:"UnitPrice",cantidad:"Quantity"}[c.k];
 modal(`<h2>${c.id} · ${KL[c.k]} · ${c.oid}</h2><div class="mut small">${esc(SP(o.s).n)} · propuesto por ${ROLES[c.by].n} · origen: ${esc(c.src)}</div>
 <div class="cmp"><div><small>Ahora en SAP</small><b>${esc(c.vo)}</b></div><div class="ar2" style="text-align:center">→</div><div class="nw"><small>Se escribirá</small><b>${esc(c.vn)}</b></div></div>
 <div class="kv"><div>Motivo</div><div>${esc(c.why)}</div><div>Se escribe vía</div><div><code>PATCH /b1s/v1/PurchaseOrders(DocEntry)</code> · línea · <code>${fld}</code></div><div>Estado</div><div>${c.st}</div>${c.res?`<div>Respuesta SAP</div><div><code>${c.res}</code> (simulada)</div>`:""}</div>
 ${ok?`<label style="display:flex;gap:8px;align-items:center;margin:12px 0"><input type="checkbox" id="rv" onchange="$('#okb').disabled=!this.checked"> He revisado el valor anterior y el nuevo</label><div class="sbtn"><button class="btn bad" onclick="rejChg('${c.id}')">Rechazar</button><button class="btn" id="okb" disabled onclick="okChg('${c.id}')">Aprobar y escribir en SAP</button></div>`:c.st==="aprobado"&&S.role==="resp"?`<div class="sbtn"><button class="btn sec" onclick="revChg('${c.id}')">Revertir al valor anterior</button></div>`:`<div class="sbtn"><button class="btn sec" onclick="closeModal()">Cerrar</button></div>`}
 <div class="mut small" style="margin-top:10px">Simulación: en producción esta escritura va por Service Layer o DI API, con el usuario técnico y solo tras la aprobación.</div>`)}
function apply(o,c,rev){const v=rev?c.ov:c.nv;if(c.k==="fecha")o.prom=v;else if(c.k==="precio")o.p=v;else o.q=v}
function okChg(id){const c=S.chg.find(x=>x.id===id),o=O(c.oid);apply(o,c);c.st="aprobado";c.res="HTTP 204 No Content";c.at=HOY;o.ev.push([HOY,`Escrito en SAP (${c.k}): ${c.vo} → ${c.vn}`]);log("Escritura en SAP",`${c.oid} · ${KL[c.k]}: ${c.vo} → ${c.vn} (anterior guardado)`);closeModal();toast("Escrito en SAP (simulado)");render()}
function rejChg(id){const c=S.chg.find(x=>x.id===id);c.st="rechazado";O(c.oid).ev.push([HOY,"Cambio rechazado: "+c.k]);log("Rechaza cambio",c.id);closeModal();toast("Cambio rechazado");render()}
function revChg(id){const c=S.chg.find(x=>x.id===id),o=O(c.oid);apply(o,c,1);c.st="rechazado";c.res="revertido";o.ev.push([HOY,`Revertido en SAP (${c.k}) a ${c.vo}`]);log("Escritura en SAP",`Revierte ${c.id}: ${c.oid} vuelve a ${c.vo}`);closeModal();toast("Valor anterior restaurado");render()}
/* bandeja */
function vBandeja(){return`<div class="mut small" style="margin-bottom:12px">Correos de ejemplo de proveedores. Automio los enlaza a un pedido, explica cómo y propone los cambios. Tú decides.</div>${S.mails.map(m=>mailCard(m)).join("")}`}
function mailCard(m){const o=m.link&&m.link[0]?O(m.link[0]):null;const done=m.st==="procesado";
 return`<div class="mail"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b>${esc(m.sub||"(sin asunto)")}</b><span class="sp"></span><span class="tag ${m.st==="nuevo"?"t-warn":"t-ok"}">${m.st==="nuevo"?"Nuevo":"Procesado"}</span></div><div class="mut small">${esc(m.from)}</div><pre>${esc(m.body)}</pre>
 ${m.amb?`<div class="tag t-bad" style="margin-bottom:8px">Ambiguo</div><div class="small">Podría ser ${m.amb.join(" o ")}. No lo enlazo sin que lo elijas.</div><div class="sbtn" style="justify-content:flex-start">${m.amb.map(i=>`<button class="btn sec sm" ${done?"disabled":""} onclick="pickMail('${m.id}','${i}')">Es ${i}</button>`).join("")}</div>`:
 `<div class="small"><b>Pedido:</b> ${m.link.join(", ")} · confianza ${m.conf}<br><span class="mut">${esc(m.how)}</span></div>${(m.ch||[]).map(c=>`<div class="cmp"><div><small>${c.k} · ahora</small><b>${esc(c.o)}</b></div><div class="ar2" style="text-align:center">→</div><div class="nw"><small>según el correo</small><b>${esc(c.n)}</b></div></div><div class="mut small">${esc(c.f)}</div>`).join("")}${m.second?`<div class="small" style="margin-top:8px"><b>Aviso:</b> ${esc(m.second)}</div>`:""}${m.extra?`<div class="small" style="margin-top:6px">${esc(m.extra)}</div>`:""}${m.att?`<div class="small" style="margin-top:6px">Adjuntos: ${m.att.join(", ")}</div>`:""}
 <div class="sbtn" style="justify-content:flex-start">${done?"":(can("prop")?`<button class="btn" onclick="procMail('${m.id}')">${(m.ch||[]).length?"Aceptar y proponer a SAP":"Marcar como procesado"}</button>`:'<span class="mut small">Solo Compras procesa correos.</span>')}</div>`}</div>`}
function pickMail(id,oid){const m=S.mails.find(x=>x.id===id);m.link=[oid];m.amb=null;m.how="Lo has elegido tú.";m.conf="alta";log("Enlaza correo",oid);render()}
function procMail(id){const m=S.mails.find(x=>x.id===id),o=O(m.link[0]);if(!o)return;let n=0;
 (m.ch||[]).forEach(c=>{const s=c.set||{};if(s.conf){o.conf=s.conf;o.ev.push([HOY,"Fecha confirmada por correo: "+fd(s.conf)]);if(s.conf!==o.prom){addChg(o,"fecha",o.prom,s.conf,"Correo de "+SP(o.s).n,"Correo");n++}}
  if(s.p&&s.p!==o.p){addChg(o,"precio",o.p,s.p,"Correo de "+SP(o.s).n,"Correo");n++}
  if(s.q&&s.q!==o.q){addChg(o,"cantidad",o.q,s.q,"Entrega parcial según correo","Correo");n++}});
 if(m.att)m.att.forEach(a=>{if(/Certificado/.test(a)&&S.cert[o.id]==="pendiente"){S.cert[o.id]="recibido";o.ev.push([HOY,"Certificado 3.1 recibido por correo"])}});
 m.st="procesado";log("Procesa correo",`${o.id}: ${n} cambios propuestos`);toast(n?n+(n>1?" cambios a aprobación":" cambio a aprobación"):"Correo procesado");render()}
/* reclamaciones */
function vRecl(){const l=S.o.filter(isLate),ks=[...new Set(l.map(o=>o.s))];
 return ks.length?ks.map(k=>{const ls=l.filter(o=>o.s===k).sort((a,b)=>lateDays(b)-lateDays(a)),sent=S.claims[k];return`<div class="card" style="margin-bottom:14px"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><b>${esc(SP(k).n)}</b><span class="mut small">${esc(SP(k).m)}</span><span class="sp"></span>${sent?`<span class="tag t-ok">Enviada el ${fd(sent)}</span>`:can("recl")?`<button class="btn" onclick="openClaim('${k}')">Preparar reclamación</button>`:""}</div>${ls.map(o=>`<div class="log"><div class="row" style="cursor:pointer" onclick="openO('${o.id}')"><b style="width:100px">${o.id}</b><span style="flex:1">${esc(o.it)}</span><span class="tag t-bad">${lateDays(o)} d</span></div></div>`).join("")}</div>`}).join(""):`<div class="card mut">No hay pedidos vencidos.</div>`}
function bodyClaim(k,ids){const ls=ids.map(O),s=SP(k),certs=ls.filter(o=>o.cert);
 let t=`Buenos días${s.c&&s.c!=="Equipo de pedidos"?", "+s.c:""}:\n\nOs escribimos por ${ls.length>1?"los siguientes pedidos, que han superado":"el siguiente pedido, que ha superado"} la fecha de entrega prometida:\n\n`;
 ls.forEach(o=>{t+=`- ${o.id} · ${o.it} · ${o.q} uds · prometido ${fd(o.prom)} · ${lateDays(o)} días de retraso\n`});
 t+=`\nNecesitamos una fecha de entrega confirmada por escrito para ${ls.length>1?"cada línea":"este pedido"}.\n`;
 if(certs.length)t+=`\n${certs.map(o=>o.id).join(" y ")}: ${certs.length>1?"llevan":"lleva"} certificado 3.1. Hacédnoslo llegar junto con el material.\n`;
 return t+`\nGracias,\nCompras · Langa Industrial`}
function openClaim(k,only){const ls=only?only.map(O):S.o.filter(o=>isLate(o)&&o.s===k),ids=ls.map(o=>o.id);if(!can("recl")){toast("Solo Compras prepara reclamaciones");return}
 const subj=ids.length>1?`Pedidos vencidos: ${ids.join(", ")}`:`Pedido vencido ${ids[0]}`;
 modal(`<h2>Reclamación a ${esc(SP(k).n)}</h2><div class="mut small">Borrador de Automio. Edítalo si quieres.</div><div class="field"><div>Para</div><div><input class="inp" value="${esc(SP(k).m)}"></div><div>Asunto</div><div><input class="inp" value="${esc(subj)}"></div></div><textarea class="inp" id="cb">${esc(bodyClaim(k,ids))}</textarea>
 <label style="display:flex;gap:8px;margin:12px 0;align-items:center"><input type="checkbox" onchange="$('#sb').disabled=!this.checked"> He revisado el correo</label><div class="sbtn"><button class="btn sec" onclick="closeModal()">Cancelar</button><button class="btn" id="sb" disabled onclick="sendClaim('${k}','${ids.join(",")}')">Aprobar y enviar</button></div><div class="mut small">En esta demo no sale ningún correo.</div>`)}
function sendClaim(k,ids){ids.split(",").forEach(i=>O(i).ev.push([HOY,"Reclamación enviada"]));S.claims[k]=HOY;log("Reclamación enviada (simulada)",SP(k).n+" · "+ids);closeModal();closeDr();U().sel=[];toast("Reclamación enviada (simulada)");render()}
/* certificados */
function vCert(){const os=S.o.filter(o=>o.cert);const st={pendiente:["t-warn","Pendiente"],recibido:["t-info","Recibido, por validar"],validado:["t-ok","Validado"],rechazado:["t-bad","Rechazado"]};
 return`<div class="mut small" style="margin-bottom:12px">Pedidos con requisito de certificado 3.1. Solo Calidad valida.</div><div class="tw"><table class="rs"><thead><tr><th class="ns">Pedido</th><th class="ns">Proveedor</th><th class="ns">Artículo</th><th class="ns">Estado</th><th class="ns"></th></tr></thead><tbody>${os.map(o=>{const s=S.cert[o.id]||"pendiente";return`<tr style="cursor:default"><td class="id">${o.id}</td><td data-l="Proveedor">${esc(SP(o.s).n)}</td><td data-l="Artículo">${esc(o.it)}</td><td data-l="Estado"><span class="tag ${st[s][0]}">${st[s][1]}</span></td><td>${can("cert")&&s==="pendiente"?`<button class="btn sec sm" onclick="setCert('${o.id}','recibido')">Marcar recibido</button>`:""}${can("cert")&&s==="recibido"?`<button class="btn sm" onclick="setCert('${o.id}','validado')">Validar</button> <button class="btn bad sm" onclick="setCert('${o.id}','rechazado')">Rechazar</button>`:""}${s==="rechazado"&&can("cert")?`<button class="btn sec sm" onclick="setCert('${o.id}','pendiente')">Reabrir</button>`:""}</td></tr>`}).join("")}</tbody></table></div>`}
function setCert(id,s){S.cert[id]=s;O(id).ev.push([HOY,"Certificado 3.1: "+s]);log("Certificado 3.1",id+" · "+s);toast("Certificado "+s);render()}
/* otif */
function vOtif(){const rows=otifRows(),t=otif(rows);const ks=Object.keys(S.sup).filter(k=>rows.some(r=>r.s===k));
 const bar=x=>`<div class="bar"><i style="width:${x.pa}%;background:#18794e"></i><i style="width:${x.pt}%;background:#b42318"></i><i style="width:${x.pe}%;background:#F4A900"></i></div>`;
 return`<div class="grid g3"><div class="card kpi"><div class="l">OTIF (a tiempo y completo)</div><div class="v">${t.ot} %</div><div class="d">${t.n} entregas</div></div><div class="card kpi"><div class="l">Con retraso</div><div class="v">${t.pt} %</div><div class="d">más de ${S.tol.re} días tarde</div></div><div class="card kpi"><div class="l">Adelantadas</div><div class="v">${t.pe} %</div><div class="d">más de ${S.tol.ad} días antes</div></div></div>
 <div class="card" style="margin-top:16px"><h3>Tolerancias</h3><div class="sub">Se aplican al cálculo y se guardan.</div><div style="display:flex;gap:14px;flex-wrap:wrap;align-items:center">Retraso admitido <input class="inp" style="width:70px" type="number" min="0" value="${S.tol.re}" onchange="S.tol.re=+this.value;render()"> días · Adelanto admitido <input class="inp" style="width:70px" type="number" min="0" value="${S.tol.ad}" onchange="S.tol.ad=+this.value;render()"> días</div></div>
 <div class="tw" style="margin-top:16px"><table class="rs"><thead><tr><th class="ns">Proveedor</th><th class="ns num">Entregas</th><th class="ns num">Desviación media</th><th class="ns num">OTIF</th><th class="ns" style="width:30%">Reparto</th></tr></thead><tbody>${ks.map(k=>{const r=rows.filter(x=>x.s===k),x=otif(r);return`<tr style="cursor:default"><td class="id">${esc(SP(k).n)}</td><td class="num" data-l="Entregas">${x.n}</td><td class="num" data-l="Desviación media">${avg(r.map(z=>z.d))>0?"+":""}${avg(r.map(z=>z.d))} d</td><td class="num" data-l="OTIF"><b>${x.ot} %</b></td><td>${bar(x)}</td></tr>`}).join("")}</tbody></table></div><div class="mut small" style="margin-top:10px">Verde en plazo, rojo tarde, ámbar pronto. El histórico de ejemplo es ficticio; las recepciones que registres se suman.</div>`}
function avg(xs){return xs.length?Math.round(10*xs.reduce((a,b)=>a+b,0)/xs.length)/10:0}
/* SAP e importación */
function vSap(){return`<div class="grid g2"><div class="card"><h3>Conexión SAP Business One</h3><div class="sub">Simulada en esta demo</div><div class="kv" style="grid-template-columns:140px 1fr"><div>Estado</div><div><span class="tag t-gray">Sin conectar · simulación</span></div><div>Lectura</div><div>Pedidos de compra y artículos (consultas de solo lectura)</div><div>Escritura</div><div>Solo con aprobación, vía Service Layer o DI API</div><div>Última carga</div><div>${S.mode==="importado"?"Fichero importado":"Datos de ejemplo"}</div></div></div>
 <div class="card"><h3>Importar pedidos</h3><div class="sub">CSV con separador ; o , y cabecera. El fichero no sale de tu navegador.</div><div class="drop"><input type="file" accept=".csv,.txt" onchange="impFile(this.files[0])"><div class="small" style="margin-top:8px">Columnas: pedido, proveedor, articulo, cantidad, precio, fecha_prometida, fecha_confirmada (opcional), fecha_recepcion (opcional)</div></div><div class="sbtn" style="justify-content:flex-start"><button class="btn sec" onclick="tpl()">Descargar plantilla</button></div></div></div>
 <div class="card" style="margin-top:16px"><h3>Datos de la demo</h3><div class="sub">Se guardan en este navegador.</div><div class="sbtn" style="justify-content:flex-start;margin:0"><button class="btn sec" onclick="resetAll()">Restaurar datos de ejemplo</button></div></div>`}
function tpl(){dl("plantilla-pedidos.csv","\ufeffpedido;proveedor;articulo;cantidad;precio;fecha_prometida;fecha_confirmada;fecha_recepcion\nPC-0001;Proveedor ejemplo;Artículo ejemplo;10;12,50;2026-12-20;;\n")}
function parseCsv(t){t=t.replace(/^\ufeff/,"");const first=t.split(/\r?\n/)[0];const sep=(first.match(/;/g)||[]).length>=(first.match(/,/g)||[]).length?";":",";const rows=[];let r=[],c="",q=false;
 for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch=='"'){if(t[i+1]=='"'){c+='"';i++}else q=false}else c+=ch}else if(ch=='"')q=true;else if(ch===sep){r.push(c);c=""}else if(ch==="\n"){r.push(c);rows.push(r);r=[];c=""}else if(ch!=="\r")c+=ch}
 if(c||r.length){r.push(c);rows.push(r)}return rows.filter(x=>x.some(y=>y.trim()))}
const nrm=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z_]/g,"");
const num=s=>parseFloat(String(s).replace(/\./g,x=>/,/.test(s)?"":x).replace(",","."));
function dt(s){s=(s||"").trim();if(!s)return null;let m=s.match(/^(\d{4})-(\d{2})-(\d{2})/);if(m)return m[0];m=s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/);return m?`${m[3]}-${m[2].padStart(2,"0")}-${m[1].padStart(2,"0")}`:null}
function impFile(f){if(!f)return;const rd=new FileReader();rd.onload=()=>{const rows=parseCsv(rd.result);if(rows.length<2){toast("El fichero está vacío");return}
 const h=rows[0].map(nrm),ix=n=>h.indexOf(n),need=["pedido","proveedor","articulo","cantidad","precio","fecha_prometida"],miss=need.filter(n=>ix(n)<0);
 if(miss.length){modal(`<h2>Faltan columnas</h2><p>No encuentro: <b>${miss.join(", ")}</b>. Descarga la plantilla y compara las cabeceras.</p><div class="sbtn"><button class="btn" onclick="closeModal()">Cerrar</button></div>`);return}
 const ok=[],bad=[];rows.slice(1).forEach((r,i)=>{const g=n=>ix(n)<0?"":(r[ix(n)]||"").trim();const q=num(g("cantidad")),p=num(g("precio")),prom=dt(g("fecha_prometida"));
  if(!g("pedido")||!g("proveedor")||!(q>0)||!(p>=0)||!prom){bad.push(i+2);return}ok.push({id:g("pedido"),sn:g("proveedor"),it:g("articulo"),q,p,prom,conf:dt(g("fecha_confirmada")),rec:dt(g("fecha_recepcion"))})});
 window._imp=ok;modal(`<h2>Vista previa de la importación</h2><p>${ok.length} filas válidas${bad.length?` · ${bad.length} con error (filas ${bad.slice(0,8).join(", ")}${bad.length>8?"…":""})`:""}.</p><div class="small mut">Reemplazar borra los datos de ejemplo, la bandeja y los cambios. Añadir los mantiene.</div><div class="sbtn"><button class="btn sec" onclick="closeModal()">Cancelar</button><button class="btn sec" ${ok.length?"":"disabled"} onclick="doImp(0)">Añadir</button><button class="btn" ${ok.length?"":"disabled"} onclick="doImp(1)">Reemplazar</button></div>`)};rd.readAsText(f,"utf-8")}
function doImp(rep){const ok=window._imp||[];if(rep){S.o=[];S.h=[];S.mails=[];S.chg=[];S.claims={};S.cert={};S.sup={};S.mode="importado"}
 const key=s=>Object.keys(S.sup).find(k=>S.sup[k].n.toLowerCase()===s.toLowerCase());let n=Object.keys(S.sup).length+1;
 ok.forEach(r=>{let k=key(r.sn);if(!k){k="s"+(n++);S.sup[k]={n:r.sn,m:"",c:""}}
  if(rep||!O(r.id)){const o={id:r.id,s:k,it:r.it,q:r.q,p:r.p,prom:r.prom,conf:r.conf,ev:[[HOY,"Importado"]]};if(r.rec){o.rec=r.rec;o.qrec=r.q}S.o.push(o)}});
 S.ui.sel=[];S.ui.page=1;S.ui.tab="todos";log("Importa pedidos",ok.length+" filas, "+(rep?"reemplazando":"añadiendo"));closeModal();toast(ok.length+" pedidos importados");go("pedidos")}
function resetAll(){modal(`<h2>Restaurar datos de ejemplo</h2><p>Se pierden los datos importados y los cambios hechos en este navegador.</p><div class="sbtn"><button class="btn sec" onclick="closeModal()">Cancelar</button><button class="btn" onclick="doReset()">Restaurar</button></div>`)}
function doReset(){const r=S.role;S=fresh();S.role=r;closeModal();toast("Datos restaurados");render()}
function vAct(){return`<div class="card"><h3>Registro de actividad</h3><div class="sub">Quién hizo qué. Las escrituras en SAP guardan el valor anterior.</div>${logHtml(80)}</div>`}
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeModal();closeDr()}});
render();
