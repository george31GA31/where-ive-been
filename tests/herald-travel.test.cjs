const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const model=import('../travel/model.mjs');
test('trip finder combines filters, restores URL choices and ranks relevant trips',async()=>{
 const {read,matches}=await model;
 const state=read(new URLSearchParams('q=douro&destination=Africa&month=March&days=6-7&style=Adventure&level=Moderate&budget=500-999&sort=low'));
 assert.deepEqual(matches(state).map(t=>t.id),['porto-cape-verde']);
 for(const [k,v] of Object.entries({destination:'malta',month:'May',days:'1-5',style:'Relaxation',level:'Easy',budget:'under-500',q:'Caroni'}))assert.equal(matches({...state,[k]:v}).length,0);
 assert.deepEqual(read(new URLSearchParams('sort=bogus&level=other')), {q:''});
 assert.equal(matches({q:'Trinidad and Tobago'})[0].id,'trinidad-tobago');
 assert.equal(matches({q:'porto'})[0].id,'porto-cape-verde');
 assert.equal(matches({sort:'short'})[0].days.length,4);
 assert.equal(matches({sort:'long'})[0].days.length,8);
 assert.equal(matches({sort:'high'})[0].price,1290);
});
test('all guide images, pages and budget boundaries resolve',async()=>{
 const {trips,band,money,matches}=await model;
 assert.deepEqual([499.99,500,999.99,1000,2000].map(band),['under-500','500-999','500-999','1000-1999','2000-plus']);
 assert.equal(money(matches({sort:'low'})[0].price),'£395');
 for(const t of trips){
  for(const id of t.photos) assert.ok(fs.existsSync('travel/images/'+id+'.webp'));
  assert.ok(fs.readFileSync('itineraries/'+t.id+'/index.html','utf8').includes('plan/?trip='+t.id));
  if(t.pdf)assert.equal(t.includes.reduce((sum,x)=>sum+Math.round(Number(x.split('£')[1])*100),0),Math.round(t.price*100));
 }
});
const data={name:'Test Guest',email:'test@example.invalid',trip:'custom',destination:'Gozo',dates:'flexible',travellers:'3',budget:'flexible',requests:'',consent:true};
test('client blocks invalid fields before transport',async()=>{
 const {submit,validate}=await model;
 for(const [key,value] of Object.entries({trip:'bogus',name:'  ',email:'a@b',dates:'',travellers:'31',destination:'',consent:false,budget:'-',requests:'a'.repeat(1501),website:'spam'})){
  const bad={...data,[key]:value};assert.ok(validate(bad));let called=false;
  await assert.rejects(submit(bad,{},()=>{called=true}));assert.equal(called,false);
 }
});
test('receipt requires successful server response and a reference',async()=>{
 const {submit}=await model,config={url:'https://example.invalid',key:'public'};
 for(const response of [new Response('error',{status:500}),new Response('null'),new Response('{}'),new Response('busy',{status:429}),new Response('no',{status:400})]){
   await assert.rejects(submit(data,config,async()=>response));
 }
 await assert.rejects(submit(data,config,async()=>{throw Error()}));
 const ref=crypto.randomUUID();
 assert.equal(await submit(data,config,async(url,opts)=>{
   assert.equal(opts.method,'POST');assert.equal(url,config.url+'/rest/v1/rpc/submit_herald_enquiry');
   assert.deepEqual(JSON.parse(opts.body),{payload:data});return Response.json(ref);
 }),ref);
});
