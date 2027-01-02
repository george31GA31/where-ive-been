const {chromium}=require('playwright'),bin=require('@sparticuz/chromium');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const site='https://travel.test/where-ive-been/',root=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.webp':'image/webp','.png':'image/png','.pdf':'application/pdf'};
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HV_CHROMIUM_PATH||await bin.executablePath(),args:bin.args.filter(a=>a!=='--single-process')});
 try{
  for(const width of [390,820,1440]){
   const page=await b.newPage({viewport:{width,height:850}});
   page.setDefaultTimeout(5000);
   const errors=[],posts=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',async route=>{
    const u=new URL(route.request().url());
    if(u.pathname==='/rest/v1/rpc/submit_herald_enquiry'){
      const {payload}=route.request().postDataJSON();posts.push(payload);
      if(posts.length===1)return route.fulfill({status:503,body:'busy'});
      return route.fulfill({json:'456789ab-0a14-4827-a95d-454a31ef4444'});
    }
    if(!u.href.startsWith(site))return route.abort();
    const file=path.resolve(root,u.pathname.slice('/where-ive-been/'.length)+(u.pathname.endsWith('/')?'index.html':''));
    if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.fulfill({status:404});
    return route.fulfill({path:file,contentType:mime[path.extname(file)]});
   });
   const el=s=>page.locator(s);
   async function fits(){assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,page.url())}
   await page.goto(site);await el('.hero').waitFor();await fits();
   await el('[name=q]').fill('Porto');await el('.hero button').click();await el('#count').getByText('2 trips').waitFor();
   await fits();
   await el('[name=sort]').selectOption('low');
   assert.equal(await el('.trip:visible').first().getAttribute('data-trip'),'porto-douro');
   await el('.trip:visible input').first().check();await el('.trip:visible input').last().check();
   await el('#selection button').first().click();assert.equal(await el('table a').count(),2);
   await page.keyboard.press('Escape');await el('#selection .plain').click();
   if(width<=900){
     await el('#openFilters').click();await el('[name=level]').selectOption('Easy');
     await el('#reset').click();assert.equal(await el('[name=level]').inputValue(),'');
   }
   await el('[name=destination]').selectOption('Africa');
   if(width<=900)await el('#drawer button:not([type])').click();
   await page.waitForURL(/destination=Africa/);
   assert.equal(await el('.trip:visible').count(),1);
   await el('#chips button').getByText('Africa').click();assert.equal(await el('.trip:visible').count(),2);
   const saved=page.url();
   await el('[data-trip=porto-cape-verde] h3 a').click();
   await el('.story').waitFor();await fits();
   await el('.gallery button').first().click();await page.keyboard.press('ArrowRight');await page.keyboard.press('Escape');
   await el('summary').nth(1).click();assert.equal(await el('.story details[open]').count(),2);
   assert.equal(await el('.pdf a[download]').count(),1);
   await page.goBack();await el('#count').getByText('2 trips').waitFor();assert.equal(page.url(),saved);assert.equal(await el('.trip:visible').count(),2);
   await el('[data-trip=porto-cape-verde] h3 a').click();
   await el(width<=900?'.mobileAction .btn':'aside .btn').click();
   await el('#brief button:enabled').waitFor();await fits();
   assert.equal(await el('[name=trip]').inputValue(),'porto-cape-verde');
   await el('[name=name]').fill('Test Traveller');await el('[name=email]').fill('qa@example.invalid');
   await el('[name=budget]').selectOption('500-999');await el('[name=consent]').check();
   await el('#brief button').click();await el('#error').getByText(/retry/i).waitFor();
   assert.equal(await el('#thanks').isVisible(),false);
   await el('#brief button').click();await el('#thanks').waitFor();
   assert.equal(posts.length,2);assert.deepEqual(posts[0],posts[1]);
   await page.goto(site+'itineraries/#porto-cape-verde');await el('.story').waitFor();
   await page.goto(site+'itineraries/?q=nonexistent');await el('#empty').waitFor();
   await el('#clear').click();assert.equal(await el('.trip:visible').count(),5);
   assert.deepEqual(errors,[]);console.log('Travel journey passed at '+width);await page.close();
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
