import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const OUT=new URL('./', import.meta.url).pathname;
const b=await chromium.launch({channel:'chrome'});
const pg=await b.newPage({viewport:{width:1460,height:1000},deviceScaleFactor:2});
pg.on('pageerror',e=>{console.log('PAGEERROR',e.message)});
const ready=async()=>{await pg.waitForFunction(()=>maps.pax.loaded()&&maps.cho.loaded()&&maps.pan&&maps.pan.loaded()&&maps.pax.areTilesLoaded()&&maps.cho.areTilesLoaded(),null,{timeout:30000});await pg.waitForTimeout(800)};
const act=a=>pg.evaluate(a=>document.querySelector(`[data-act=${a}]`).click(),a);
const estado=()=>pg.evaluate(()=>S.estado);
const txt=sel=>pg.evaluate(s=>document.querySelector(s).innerText,sel);
const card=async(num,exp='12/28')=>pg.evaluate(([n,e])=>{const f=document.getElementById('f-card');f.num.value=n;f.exp.value=e;f.cvc.value='123';f.requestSubmit()},[num,exp]);
const viajeHasta=async(hastaEstado)=>{ // de buscando hasta 'cobro'
  await pg.waitForFunction(()=>S.estado==='solicitud');await act('aceptar');
  await pg.waitForFunction(()=>S.llego===true,null,{timeout:30000});await act('llegue');await act('iniciar');
  await pg.waitForFunction(()=>S.llego===true,null,{timeout:30000});await act('terminar');
};
const tarjeta=()=>pg.evaluate(()=>document.querySelector('[data-met=tarjeta]').click());
const shot=async(sel,name)=>{await pg.locator(sel).screenshot({path:OUT+name+'.png',omitBackground:true});console.log('shot',name)};

await pg.goto('http://127.0.0.1:3670/?argos=0');await ready();
// 1) tarjeta buena: preauth -> buscar -> captura OK
await tarjeta();await act('pedir');assert.equal(await estado(),'preauth');
await shot('#dev-pax','pax-06b-preauth');
await card('4242424242424242');await pg.waitForFunction(()=>S.estado==='buscando',null,{timeout:5000});
assert.ok((await txt('#sh-pax')).includes('autorizada ••••4242'),'pax ve autorizada');
await pg.waitForFunction(()=>S.estado==='solicitud');assert.ok((await txt('#sh-cho')).includes('Pago garantizado'),'chofer ve garantizado');
await shot('#dev-cho','cho-02b-solicitud-garantizado');
await act('aceptar');await pg.waitForFunction(()=>S.llego===true,null,{timeout:30000});await act('llegue');await act('iniciar');await pg.waitForFunction(()=>S.llego===true,null,{timeout:30000});await act('terminar');
assert.ok((await txt('#sh-pax')).includes('Cobrando'),'pax cobrando');
await pg.waitForFunction(()=>S.estado==='calificar',null,{timeout:6000});console.log('1 OK tarjeta buena');
await pg.evaluate(()=>reset());
// 2) tarjeta 0002 rechazada en hold -> error -> efectivo
await tarjeta();await act('pedir');await card('4000000000000002');await pg.waitForTimeout(1600);
assert.equal(await estado(),'preauth');assert.ok((await txt('#card-err')).includes('rechazó'),'error visible');
await act('efectivo-hold');assert.equal(await estado(),'buscando');assert.equal(await pg.evaluate(()=>S.v.metodo),'efectivo');console.log('2 OK rechazo en hold -> efectivo');
await pg.evaluate(()=>reset());
// 3) 0341: hold ok, captura falla -> retry -> efectivo-fin -> chofer cobra
await tarjeta();await act('pedir');await card('4000000000000341');await pg.waitForFunction(()=>S.estado==='buscando');
await viajeHasta();await pg.waitForFunction(()=>S.pago.ctx==='retry',null,{timeout:6000});
assert.ok((await txt('#sh-pax')).includes('rechazó el cobro'));assert.ok((await txt('#sh-cho')).includes('rechazó el cobro'));
await shot('#dev-pax','pax-06c-rechazo');await shot('#dev-cho','cho-06c-rechazo');
await act('efectivo-fin');assert.ok((await txt('#sh-cho')).includes('Cobra $'));await act('pagado');assert.equal(await estado(),'calificar');console.log('3 OK rechazo en captura -> efectivo');
await pg.evaluate(()=>reset());
// 4) 0341 -> retry -> dejar pendiente -> deuda -> pagar con wallet
await tarjeta();await act('pedir');await card('4000000000000341');await pg.waitForFunction(()=>S.estado==='buscando');
await viajeHasta();await pg.waitForFunction(()=>S.pago.ctx==='retry',null,{timeout:6000});
await act('deuda');assert.equal(await estado(),'calificar');assert.ok((await txt('#sh-cho')).includes('Pagado por la plataforma'));
await pg.evaluate(()=>document.querySelector('[data-star="4"]').click());await act('cerrar');await act('reset');
assert.ok((await txt('#sh-pax')).includes('pendientes'));assert.ok(await pg.evaluate(()=>document.querySelector('[data-act=pedir]').disabled),'pedir bloqueado');
assert.ok((await txt('#pan-top')).includes('Cobros pendientes'));
await shot('#dev-pax','pax-09-deuda');
await act('pagar-deuda');assert.equal(await estado(),'deuda');await act('wallet');await pg.waitForFunction(()=>S.estado==='idle',null,{timeout:5000});
assert.equal(await pg.evaluate(()=>S.deuda),0);assert.ok(!await pg.evaluate(()=>document.querySelector('[data-act=pedir]').disabled));console.log('4 OK deuda -> wallet');
// 5) wallet en hold
await tarjeta();await act('pedir');await act('wallet');await pg.waitForFunction(()=>S.estado==='buscando',null,{timeout:5000});
assert.ok((await txt('#sh-pax')).includes('autorizada'));console.log('5 OK wallet en hold');
await b.close();console.log('TODO OK');
