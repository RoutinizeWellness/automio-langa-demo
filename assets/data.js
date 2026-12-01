"use strict";
const HOY="2026-12-02";
const D=s=>new Date(s+"T00:00:00Z");
const diff=(a,b)=>Math.round((D(a)-D(b))/864e5);
const add=(s,n)=>{const d=D(s);d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const fd=s=>s?s.slice(8,10)+"/"+s.slice(5,7):"sin fecha";
const eur=n=>n.toLocaleString("es-ES",{minimumFractionDigits:0,maximumFractionDigits:2})+" €";
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const $=s=>document.querySelector(s);
const SUP={
 s1:{n:"Hidráulica Norte",m:"ventas@hidraulicanorte.example",c:"Marta"},
 s2:{n:"Aceros Ribera",m:"pedidos@acerosribera.example",c:"Equipo de pedidos"},
 s3:{n:"Juntas y Retenes Levante",m:"comercial@juntaslevante.example",c:"Pablo"},
 s4:{n:"Tornillería Castilla",m:"administracion@tornilleriacastilla.example",c:"Lucía"},
 s5:{n:"Pinturas Industriales del Mar",m:"pedidos@pinturasdelmar.example",c:"Equipo de pedidos"},
 s6:{n:"Bombas Ibéria",m:"comercial@bombasiberia.example",c:"Andrés"},
 s7:{n:"Ruedas y Neumáticos Sur",m:"ventas@ruedassur.example",c:"Elena"},
 s8:{n:"Mangueras Técnicas",m:"pedidos@manguerastecnicas.example",c:"Equipo de pedidos"},
 s9:{n:"Limpiezas Atalaya",m:"info@atalaya.example",c:""},
 s10:{n:"Elevación y Servicio",m:"servicio@elevacion.example",c:""}
};
function seed(){
return [
 {id:"PC-26-1184",s:"s1",it:"Cilindro hidráulico 80/40",q:6,p:1180,prom:"2026-11-25",conf:"2026-11-25",dw:"PL-4410 rev C",cert:"cuerpo",ev:[["2026-11-02","Pedido emitido"],["2026-11-04","Confirmado por el proveedor para el 25/11"],["2026-11-26","Fecha vencida"],["2026-12-01","Reclamación preparada (pendiente de enviar)"]]},
 {id:"PC-26-1187",s:"s2",it:"Chapa inox 304, 3 mm",q:40,p:212,prom:"2026-11-20",conf:null,dw:"PL-2208 rev B",ev:[["2026-11-05","Pedido emitido"],["2026-11-21","Fecha vencida"],["2026-11-28","Correo de reclamación enviado"],["2026-12-01","Respuesta recibida sin asunto"]]},
 {id:"PC-26-1190",s:"s3",it:"Kit de juntas Ø80",q:120,p:14.5,prom:"2026-12-04",conf:"2026-12-04",dw:"PL-3305 rev A",cert:"nota",ev:[["2026-11-12","Pedido emitido"],["2026-11-13","Confirmado para el 04/12"]]},
 {id:"PC-26-1193",s:"s4",it:"Tornillería DIN 912 M10",q:5000,p:0.21,prom:"2026-11-30",conf:"2026-11-30",ev:[["2026-11-10","Pedido emitido"],["2026-12-01","Fecha vencida"],["2026-12-01","Correo de reclamación enviado"]]},
 {id:"PC-26-1196",s:"s5",it:"Pintura epoxi gris RAL 7035",q:24,p:58,prom:"2026-12-10",conf:"2026-12-10",ev:[["2026-11-18","Pedido emitido"],["2026-11-19","Confirmado para el 10/12"]]},
 {id:"PC-26-1199",s:"s6",it:"Bomba manual 700 bar",q:8,p:1240,prom:"2026-12-12",conf:"2026-12-12",dw:"PL-5001 rev D",cert:"nota",ev:[["2026-11-20","Pedido emitido"],["2026-11-21","Confirmado para el 12/12"]]},
 {id:"PC-26-1202",s:"s7",it:"Rueda neumática 400×100",q:16,p:96,prom:"2026-11-18",conf:null,dw:"PL-6120 rev A",ev:[["2026-11-03","Pedido emitido"],["2026-11-19","Fecha vencida"],["2026-11-24","Correo de reclamación enviado"],["2026-11-24","Sin respuesta"]]},
 {id:"PC-26-1205",s:"s8",it:"Manguera alta presión 3/8",q:60,p:23,prom:"2026-12-05",conf:"2026-12-05",ev:[["2026-11-15","Pedido emitido"],["2026-11-16","Confirmado para el 05/12"]]},
 {id:"PC-26-1208",s:"s1",it:"Racor 90° JIC",q:200,p:6.8,prom:"2026-11-27",conf:null,dw:"PL-4452 rev A",ev:[["2026-11-08","Pedido emitido"],["2026-11-28","Fecha vencida"]]},
 {id:"PC-26-1211",s:"s2",it:"Tubo calibrado Ø60",q:30,p:44,prom:"2026-12-18",conf:"2026-12-18",dw:"PL-2230 rev A",ev:[["2026-11-24","Pedido emitido"],["2026-11-25","Confirmado para el 18/12"]]},
 {id:"PC-26-1214",s:"s6",it:"Válvula limitadora de presión",q:10,p:310,prom:"2026-11-24",conf:"2026-11-24",dw:"PL-5120 rev A",cert:"cuerpo",ev:[["2026-11-04","Pedido emitido"],["2026-11-05","Confirmado para el 24/11"],["2026-11-25","Fecha vencida"]]},
 {id:"PC-26-1217",s:"s4",it:"Arandela Grower M12",q:8000,p:0.05,prom:"2026-12-15",conf:"2026-12-15",ev:[["2026-11-26","Pedido emitido"]]},
 {id:"PC-26-1223",s:"s3",it:"Retenes de vástago",q:300,p:3.2,prom:"2026-11-22",conf:null,dw:"PL-3310 rev B",ev:[["2026-11-06","Pedido emitido"],["2026-11-23","Fecha vencida"]]},
 {id:"PC-26-1220",s:"s9",it:"Limpieza de cristales, nave 2",q:1,p:380,prom:"2026-11-26",conf:null,svc:1,ev:[["2026-11-15","Pedido emitido"]]},
 {id:"PC-26-1221",s:"s10",it:"Mantenimiento de montacargas (revisión anual)",q:1,p:920,prom:"2026-11-28",conf:null,svc:1,ev:[["2026-11-15","Pedido emitido"]]}
];}
function hist(){
 const prof={s1:[2,3],s2:[-5,5],s3:[0,2],s4:[1,2],s5:[0,2],s6:[3,3],s7:[3,4],s8:[-1,3]};
 let x=7;const r=()=>{x=(x*1103515245+12345)%2147483648;return x/2147483648};
 const out=[];
 Object.keys(prof).forEach((k,si)=>{for(let j=0;j<9;j++){
  const prom=add("2026-09-03",Math.floor((j*9.6)+r()*6+si%3));
  const g=(r()+r()+r()-1.5)*2;const d=Math.round(prof[k][0]+g*prof[k][1]);
  out.push({s:k,prom,got:add(prom,d),d,id:"PC-26-"+(1000+si*9+j)});}});
 out.push({s:"s5",prom:"2026-12-20",got:"2026-11-20",d:-30,id:"PC-26-1156",it:"Imprimación antioxidante, 20 latas",star:1});
 return out.filter(o=>o.got<=HOY);
}
const MAILS=[
 {id:"m1",from:"ventas@hidraulicanorte.example",sub:"RE: Reclamación PC-26-1184 y PC-26-1208",body:"Buenos días,\n\nDisculpad el retraso. El cilindro de la 1184 lo tenemos confirmado para el 18/12. Los racores de la 1208 salen esta semana.\n\nUn saludo,\nMarta",
  link:["PC-26-1184"],how:"Asunto con la referencia del pedido y respuesta a vuestra reclamación del 01/12.",conf:"alta",ch:[{k:"plazo",o:"25/11",n:"18/12",f:"«lo tenemos confirmado para el 18/12»",set:{conf:"2026-12-18"}}],second:"PC-26-1208 (racores): «salen esta semana», sin fecha. Pedid fecha exacta."},
 {id:"m2",from:"pedidos@acerosribera.example",sub:"",body:"Hola, el material sale el viernes 11 en camión. Un saludo",
  link:["PC-26-1187"],how:"El correo no tiene asunto. Lo enlazo por el remitente, por vuestra reclamación del 28/11 y porque es la única línea vencida de este proveedor.",conf:"alta",ch:[{k:"plazo",o:"20/11 (vencido)",n:"11/12",f:"«sale el viernes 11»",set:{conf:"2026-12-11"}}]},
 {id:"m3",from:"administracion@tornilleriacastilla.example",sub:"Factura noviembre",body:"Sí",
  link:["PC-26-1193"],how:"El asunto no tiene que ver. Es una respuesta directa a vuestro correo del 01/12, donde preguntabais: «¿Podéis confirmar entrega el 09/12?».",conf:"media",ch:[{k:"plazo",o:"30/11 (vencido)",n:"09/12",f:"«Sí» a «¿Podéis confirmar entrega el 09/12?»",set:{conf:"2026-12-09"}}]},
 {id:"m4",from:"comercial@bombasiberia.example",sub:"Oferta actualizada pedido 1199",body:"Por la subida del acero, el precio unitario pasa de 1.240 € a 1.360 €. El plazo no cambia (12/12).\n\nAndrés",
  link:["PC-26-1199"],how:"El asunto cita el pedido. Detecto un cambio de precio en el texto.",conf:"alta",ch:[{k:"precio",o:"1.240 € / ud",n:"1.360 € / ud (+9,7 %)",f:"«el precio unitario pasa de 1.240 € a 1.360 €»",set:{p:1360}}],extra:"Impacto en el pedido: +960 € (8 uds)."},
 {id:"m5",from:"pedidos@manguerastecnicas.example",sub:"Confirmación pedido PC-26-1205",body:"Servimos 40 uds el 05/12 y las otras 20 uds en la primera semana de enero.\n\nGracias",
  link:["PC-26-1205"],how:"Asunto con la referencia del pedido.",conf:"alta",ch:[{k:"cantidad",o:"60 uds el 05/12",n:"40 uds el 05/12 + 20 uds en enero",f:"«40 uds el 05/12 y las otras 20 uds en la primera semana de enero»",set:{q:40,conf:"2026-12-05"}}]},
 {id:"m6",from:"comercial@juntaslevante.example",sub:"Confirmación PC-26-1190",body:"Confirmado para el 04/12. Adjuntamos el certificado 3.1 junto con el albarán.",
  link:["PC-26-1190"],how:"Asunto con la referencia del pedido.",conf:"alta",ch:[],att:["Albaran_1190.pdf","Certificado_3.1_1190.pdf"]},
 {id:"m7",from:"ventas@ruedassur.example",sub:"RE: Pedido",body:"Ok, lo miramos.\n\nElena",
  link:["PC-26-1202"],amb:["PC-26-1202","PC-26-1223"],how:"",conf:"baja",ch:[]}
];
