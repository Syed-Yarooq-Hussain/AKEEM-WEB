const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const id='11111111-1111-4111-8111-111111111111';
  const job={id,title:'QA position',location:'Paphos',department:'Operations',employmentType:'FullTime',description:'Verified test description',requirements:'Test requirements',status:'Published',expiresAt:null};
  let mode='jobs',contactStatus=500,applyStatus=500,contacts=[],applications=[];
  // Every request to the live API is intercepted, including every POST.
  await page.route('https://api.akeem-group.com/**',async route=>{
   const request=route.request(),url=new URL(request.url());
   const respond=(status,json)=>route.fulfill({status,contentType:'application/json',body:JSON.stringify(json)});
   if(request.method()==='POST'){
    if(url.pathname.endsWith('/contact')){contacts.push(request.postDataJSON());await new Promise(r=>setTimeout(r,200));return respond(contactStatus,{id:'received'})}
    if(url.pathname.endsWith('/apply')){applications.push({headers:request.headers(),body:request.postDataBuffer().toString()});return respond(applyStatus,{id:'received'})}
    throw new Error('Unexpected POST');
   }
   if(url.pathname.endsWith('/jobs')){
    if(mode==='error')return respond(500,{});
    const current=Number(url.searchParams.get('page'));
    return respond(200,{data:mode==='empty'?[]:[job],total:mode==='empty'?0:21,page:current,limit:20});
   }
   if(url.pathname.endsWith('/'+id))return respond(mode==='missing'?404:200,mode==='missing'?{}:job);
   return respond(404,{});
  });
  await page.goto('http://127.0.0.1:5174/careers');
  await page.getByRole('heading',{name:'QA position'}).waitFor();
  await page.getByRole('button',{name:'Weiter',exact:true}).click();
  await page.waitForURL(/page=2/);assert.match(await page.locator('.jobs-pagination').innerText(),/2 \/ 2/);
  await page.getByRole('link',{name:'Stelle ansehen'}).click();
  await page.getByText('Verified test description',{exact:true}).waitFor();
  await page.locator('[name=applicantName]').fill('QA Applicant');
  await page.locator('[name=email]').fill('qa@example.com');
  await page.locator('[name=cv]').setInputFiles({name:'invalid.txt',mimeType:'text/plain',buffer:Buffer.from('x')});
  assert.equal(await page.locator('[name=cv]').evaluate(el=>el.checkValidity()),false);
  await page.locator('[name=cv]').setInputFiles({name:'large.pdf',mimeType:'application/pdf',buffer:Buffer.alloc(5*1024*1024+1)});
  assert.equal(await page.locator('[name=cv]').evaluate(el=>el.checkValidity()),false);
  await page.locator('[name=cv]').setInputFiles({name:'cv.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4 test')});
  await page.getByRole('button',{name:'Bewerbung senden'}).click();
  await page.locator('.application [role=alert]').waitFor();
  assert.equal(await page.locator('[name=applicantName]').inputValue(),'QA Applicant');
  applyStatus=201;
  await page.getByRole('button',{name:'Bewerbung senden'}).click();
  await page.getByText('Ihre Bewerbung ist eingegangen.',{exact:true}).waitFor();
  assert.equal(await page.locator('[name=applicantName]').inputValue(),'');
  assert.match(applications[0].headers['content-type'],/multipart\/form-data; boundary=/);
  assert.match(applications[0].body,/name="applicantName"/);assert.doesNotMatch(applications[0].body,/websiteId|captchaToken/);
  mode='missing';await page.reload();await page.getByText('Diese Stelle ist nicht mehr verfügbar.',{exact:true}).waitFor();
  mode='empty';await page.goto('http://127.0.0.1:5174/careers');await page.getByText(/Aktuell sind keine Stellen/).waitFor();
  mode='error';await page.reload();await page.getByRole('button',{name:'Erneut versuchen'}).waitFor();
  mode='jobs';await page.getByRole('button',{name:'Erneut versuchen'}).click();await page.getByRole('heading',{name:'QA position'}).waitFor();
  for(const lang of ['de','en','fr','es'])for(const width of [1440,768,390,360]){
   await page.setViewportSize({width,height:900});await page.locator('.language select').selectOption(lang);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`overflow ${lang} ${width}`);
  }
  await page.setViewportSize({width:1440,height:1000});await page.locator('.language select').selectOption('de');
  await page.goto('http://127.0.0.1:5174/');
  await page.locator('.enquiry-options button').first().click();
  await page.locator('.guided-form button[type=submit]').click();
  await page.locator('[name=message]').fill('This is a mocked integration test enquiry.');
  await page.locator('[name=company]').fill('Test Company');
  await page.locator('.guided-form button[type=submit]').click();
  await page.locator('[name=name]').fill('QA Contact');await page.locator('[name=email]').fill('qa@example.com');await page.locator('[name=phone]').fill('+49123456');
  await page.locator('.consent input').check();await page.locator('.guided-form button[type=submit]').click();
  await page.getByRole('button',{name:'Anfrage senden',exact:true}).click();
  await page.locator('.contact-send-status[role=alert]').waitFor();
  assert.equal(contacts.length,1);assert.deepEqual(Object.keys(contacts[0]).sort(),['email','message','name','phone','subject']);
  assert.match(contacts[0].message,/Test Company/);
  contactStatus=201;
  await page.getByRole('button',{name:'Anfrage senden',exact:true}).evaluate(button=>{button.click();button.click()});
  await page.getByText('Ihre Anfrage ist eingegangen.',{exact:true}).waitFor();assert.equal(contacts.length,2);
  await page.locator('.contact-send-status').locator('..').getByRole('button').click();
  assert.equal(await page.locator('.enquiry-options button[aria-pressed=true]').count(),0);
  await page.goto(`http://127.0.0.1:4174/careers/${id}`);
  await page.getByText('Die Sicherheitsprüfung ist derzeit nicht verfügbar. Bitte versuchen Sie es später erneut.',{exact:true}).waitFor();
  assert.equal(await page.getByRole('button',{name:'Bewerbung senden'}).isDisabled(),true);
  assert.match(await page.title(),/Karriere/);
  await page.setViewportSize({width:360,height:900});
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'detail mobile overflow');
  await page.screenshot({path:'scripts/careers-mobile.png',fullPage:true});
  assert.deepEqual(errors,[]);
  console.log('PASS: listing, pagination, details, 404, empty/error/retry, 4-language responsive layout, CV validation, multipart, contact payload, preserved failures, successful reset, duplicate prevention. All POSTs mocked.');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exit(1)});
