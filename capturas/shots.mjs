import { chromium } from 'playwright';
const OUT=new URL('./', import.meta.url).pathname;
const b=await chromium.launch({channel:'chrome'});
const pg=await b.newPage({viewport:{width:1460,height:1000},deviceScaleFactor:2});
const ready=async()=>{await pg.waitForFunction(()=>maps.pax.loaded()&&maps.cho.loaded()&&maps.pan&&maps.pan.loaded()&&maps.pax.areTilesLoaded()&&maps.cho.areTilesLoaded()&&maps.pan.areTilesLoaded(),null,{timeout:30000});await pg.waitForTimeout(1200)};
const shot=async(sel,name)=>{await pg.locator(sel).screenshot({path:OUT+name+'.png',omitBackground:true});console.log(name)};
const act=async(a)=>pg.evaluate(a=>document.querySelector(`[data-act=${a}]`).click(),a);
const waitLlego=()=>pg.waitForFunction(()=>S.llego===true,null,{timeout:30000});
const run=async(argos,met)=>{
  const tag=(argos?'B':'A')+'-'+met;
  await pg.goto(`http://127.0.0.1:3670/?argos=${argos?1:0}`);await ready();
  if(met==='efectivo'&&!argos){await shot('#dev-pax','pax-01-idle');await shot('#dev-cho','cho-01-idle');await shot('#dev-pan','pan-A-idle');await pg.screenshot({path:OUT+'stage-A.png'})}
  if(met==='tarjeta')await pg.evaluate(()=>document.querySelector('[data-met=tarjeta]').click());
  await act('pedir');await pg.waitForFunction(()=>S.estado==='solicitud');await pg.waitForTimeout(900);
  if(!argos&&met==='efectivo'){await shot('#dev-cho','cho-02-solicitud');await shot('#dev-pax','pax-02-buscando')}
  await act('aceptar');await pg.waitForTimeout(3200);
  if(!argos&&met==='efectivo'){await shot('#dev-pax','pax-03-acamino');await shot('#dev-cho','cho-03-acamino')}
  await waitLlego();await act('llegue');await pg.waitForTimeout(500);
  if(!argos&&met==='efectivo'){await shot('#dev-pax','pax-04-llego');await shot('#dev-cho','cho-04-esperando')}
  await act('iniciar');await pg.waitForTimeout(4000);
  if(!argos&&met==='efectivo'){await shot('#dev-pax','pax-05-enviaje');await shot('#dev-cho','cho-05-enviaje');await pg.screenshot({path:OUT+'stage-A-enviaje.png'})}
  await waitLlego();await act('terminar');await pg.waitForTimeout(500);
  if(met==='efectivo'&&!argos){await shot('#dev-pax','pax-06-cobro-efectivo');await shot('#dev-cho','cho-06-cobro-efectivo')}
  if(met==='tarjeta'&&!argos){await shot('#dev-pax','pax-06-pago-tarjeta');await shot('#dev-cho','cho-06-esperando-pago')}
  if(argos){await shot('#dev-cho','cho-B-argos-viaje');await shot('#dev-pan','pan-B-argos');await pg.screenshot({path:OUT+'stage-B.png'})}
  if(met==='efectivo'){await act('pagado')}else{await pg.evaluate(()=>{const f=document.getElementById('f-card');f.num.value='4242424242424242';f.exp.value='12/28';f.cvc.value='123';f.requestSubmit()});await pg.waitForFunction(()=>S.estado==='calificar',null,{timeout:10000})}
  await pg.waitForTimeout(400);
  if(!argos&&met==='efectivo'){await shot('#dev-pax','pax-07-calificar');await pg.evaluate(()=>document.querySelector('[data-star="5"]').click());await pg.waitForTimeout(200);await act('cerrar');await pg.waitForTimeout(400);await shot('#dev-pax','pax-08-recibo');await shot('#dev-cho','cho-08-dia');await shot('#dev-pan','pan-A-viajes')}
};
await run(false,'efectivo');await run(false,'tarjeta');await run(true,'efectivo');
await b.close();
