import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const OUT=new URL('./', import.meta.url).pathname;
const b=await chromium.launch({channel:'chrome'});
const ctx=await b.newContext({viewport:{width:1460,height:1000},deviceScaleFactor:2});
const pg=await ctx.newPage();
pg.on('pageerror',e=>{console.log('PAGEERROR',e.message)});
const ready=async(p=pg)=>{await p.waitForFunction(()=>maps.pax.loaded()&&maps.cho.loaded()&&maps.pax.areTilesLoaded()&&maps.cho.areTilesLoaded(),null,{timeout:30000});await p.waitForTimeout(800)};
const act=(a,extra='')=>pg.evaluate(([a,x])=>document.querySelector(`[data-act=${a}]${x}`).click(),[a,extra]);
const estado=()=>pg.evaluate(()=>S.estado);
const txt=sel=>pg.evaluate(s=>document.querySelector(s).innerText,sel);
const shot=async(sel,name)=>{await pg.locator(sel).screenshot({path:OUT+name+'.png',omitBackground:true});console.log('shot',name)};
await pg.goto('http://127.0.0.1:3670/?argos=0');await ready();

// 1) Programar viaje desde HUX con vuelo
await pg.selectOption('[data-sel=o]','HUX');await pg.selectOption('[data-sel=d]','DRE');
await pg.fill('[data-in=vuelo]','ws 2270');await pg.locator('[data-in=vuelo]').blur();
await pg.click('[data-cuando=programar]');
assert.ok(await pg.isDisabled('[data-act=pedir]'),'pedir deshabilitado sin fecha');
await pg.fill('[data-in=fecha]','2026-11-07T14:35');await pg.locator('[data-in=fecha]').blur();
await shot('#dev-pax','pax-10-programar');
await act('pedir');assert.equal(await pg.evaluate(()=>S.programados.length),1);assert.equal(await pg.evaluate(()=>S.programados[0].vuelo),'WS 2270');
assert.ok((await txt('#sh-pax')).includes('Pedir ya'));assert.ok((await txt('#pan-bot')).toLowerCase().includes('viajes programados'));
await shot('#dev-pax','pax-10b-programado');
console.log('1 OK programar + vuelo');
// 2) Pedir ya → chofer ve vuelo, pax ve llegadas
await act('prog-ahora');assert.equal(await pg.evaluate(()=>S.programados.length),0);assert.equal(await pg.evaluate(()=>S.v.vuelo),'WS 2270');
await pg.waitForFunction(()=>S.estado==='solicitud');assert.ok((await txt('#sh-cho')).includes('Vuelo WS 2270'));
await shot('#dev-cho','cho-10-solicitud-vuelo');
await act('aceptar');await pg.waitForFunction(()=>S.estado==='acamino');assert.ok((await txt('#sh-pax')).includes('salida de llegadas'));
console.log('2 OK recogida por vuelo');
// 3) SOS del pax en camino → panel banner → atendida
await act('sos');assert.ok((await txt('#sh-pax')).includes('Alerta SOS'));assert.ok((await txt('#pan-top')).includes('SOS · Sofía'));
await shot('#dev-pax','pax-11-sos');await shot('#dev-pan','pan-11-sos');
await act('sos-off');assert.equal(await pg.evaluate(()=>S.sos),null);
console.log('3 OK SOS');
// 4) Compartir en vivo: liga abre en otro tab y ve el coche
const link=await pg.evaluate(()=>`${location.origin}${location.pathname}?viaje=${S.v.id}`);
const pg2=await ctx.newPage();await pg2.goto(link);await pg2.waitForFunction(()=>maps.pax.loaded()&&maps.pax.areTilesLoaded(),null,{timeout:30000});await pg2.waitForTimeout(800);
const t2=await pg2.evaluate(()=>document.querySelector('#sh-pax').innerText);assert.ok(t2.includes('Luis Hernández')&&t2.toLowerCase().includes('en vivo'),'seguidor ve chofer: '+t2);
assert.ok(await pg2.evaluate(()=>getComputedStyle(document.getElementById('dev-cho')).display==='none'));
await pg2.locator('#dev-pax').screenshot({path:OUT+'pax-12-seguir.png',omitBackground:true});console.log('shot pax-12-seguir');
console.log('4 OK liga compartida en vivo');
// 5) Terminar viaje efectivo, luego historial + factura
await pg.waitForFunction(()=>S.llego===true,null,{timeout:30000});await act('llegue');await act('iniciar');await pg.waitForFunction(()=>S.llego===true,null,{timeout:30000});await act('terminar');
await act('pagado');await pg.click('[data-star="5"]');await act('cerrar');assert.equal(await estado(),'recibo');
await pg2.waitForTimeout(300);assert.ok((await pg2.evaluate(()=>document.querySelector('#sh-pax').innerText)).includes('ya terminó'),'seguidor ve fin');
await act('reset');await act('historial');assert.equal(await estado(),'historial');
const h=await txt('#sh-pax');assert.ok(h.includes('Aeropuerto HUX → Dreams')&&h.includes('Factura'));
await shot('#dev-pax','pax-13-historial');
const id=await pg.evaluate(()=>S.viajes.find(x=>!x.demo).id);await act('facturar',`[data-id="${id}"]`);assert.equal(await estado(),'factura');
await pg.fill('#f-cfdi [name=rfc]','malo');await pg.fill('#f-cfdi [name=razon]','Sofía Pérez');await pg.fill('#f-cfdi [name=correo]','sofia@correo.com');await pg.click('#f-cfdi button[type=submit]');
assert.ok((await txt('#cfdi-err')).includes('RFC inválido'));
await pg.fill('#f-cfdi [name=rfc]','PESO850101AB1');await shot('#dev-pax','pax-14-factura');await pg.click('#f-cfdi button[type=submit]');
assert.ok((await txt('#sh-pax')).includes('Factura solicitada'));assert.equal(await pg.evaluate(()=>S.facturas),1);assert.ok((await txt('#pan-top')).includes('Facturas CFDI solicitadas: 1'));
await shot('#dev-pax','pax-14b-factura-ok');
await act('historial');assert.ok((await txt('#sh-pax')).includes('Facturado'));
console.log('5 OK historial + factura');
// 6) Soporte: liga wa.me con número de viaje
await act('volver');const href=await pg.getAttribute('.pie a','href');assert.ok(href.startsWith('https://wa.me/?text='));
console.log('6 OK soporte WhatsApp');
await b.close();console.log('TODO OK');
