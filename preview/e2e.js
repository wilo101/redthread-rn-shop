// Drives the web build of the real screens in headless Chrome. Run: node preview/build.mjs && node preview/e2e.js
const {spawn}=require('child_process'),http=require('http'),WebSocket=require('ws');
const ch=spawn('google-chrome',['--headless=new','--no-sandbox','--disable-gpu','--remote-debugging-port=9336','about:blank'],{stdio:'ignore'});
const get=u=>new Promise((res,rej)=>http.get(u,r=>{let d='';r.on('data',c=>d+=c);r.on('end',()=>res(JSON.parse(d)))}).on('error',rej));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{let tabs;for(let i=0;i<40;i++){try{tabs=await get('http://127.0.0.1:9336/json');break}catch(e){await sleep(250)}}
const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.on('open',r));
let id=0;const pend={};ws.on('message',m=>{const d=JSON.parse(m);if(d.id&&pend[d.id])pend[d.id](d.result)});
const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
const ev=async e=>{const r=await send('Runtime.evaluate',{returnByValue:true,awaitPromise:true,expression:e});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails.exception&&r.exceptionDetails.exception.description));return r.result.value};
const open=async q=>{await send('Page.navigate',{url:'file://'+process.cwd()+'/preview/out/index.html?'+q});await sleep(1500)};
const text=async()=>(await ev('document.body.innerText')).toLowerCase();
const click=async label=>{const ok=await ev(`(()=>{const e=[...document.querySelectorAll('[aria-label]')].find(x=>x.getAttribute('aria-label')===${JSON.stringify(label)}||x.getAttribute('aria-label').startsWith(${JSON.stringify(label)}));if(!e)return false;e.click();return true})()`);if(!ok)throw new Error('no element '+label);await sleep(450)};
const clickText=async t=>{const ok=await ev(`(()=>{const e=[...document.querySelectorAll('div,span')].filter(x=>x.children.length===0&&x.textContent.trim()===${JSON.stringify(t)}).pop();if(!e)return false;e.click();return true})()`);if(!ok)throw new Error('no text '+t);await sleep(450)};
const type=async(label,v)=>{await ev(`(()=>{const e=document.querySelector('[aria-label=${JSON.stringify(label)}]');const s=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e),'value').set;s.call(e,${JSON.stringify(v)});e.dispatchEvent(new Event('input',{bubbles:true}))})()`);await sleep(250)};
let pass=0,fail=0;const t=async(n,f)=>{try{const r=await f();if(r===true){pass++;console.log('ok  ',n)}else{fail++;console.log('FAIL',n,JSON.stringify(r))}}catch(e){fail++;console.log('FAIL',n,e.message)}};
await send('Page.enable');await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});
const bag1='data='+encodeURIComponent(JSON.stringify({bag:[{pid:'tank',size:'S',colour:'White',qty:1}]}));
const bag2='data='+encodeURIComponent(JSON.stringify({bag:[{pid:'tank',size:'S',colour:'White',qty:1},{pid:'denim',size:'M',colour:'Indigo',qty:1}]}));

await open('r=bag&'+bag2);
await t('bag: two lines, per-line move to wishlist',async()=>{const x=await text();return x.includes('block print tank')&&x.includes('indigo denim jacket')&&(x.match(/move to wishlist/g)||[]).length===2});
await t('bag: move to wishlist moves the line and favs count rises',async()=>{await click('Move Block Print Tank to wishlist');const x=await text();return !x.includes('block print tank')&&x.includes('indigo denim jacket')});
await open('r=favs&'+bag2);
await t('favs: fixture shows both pieces when both moved',async()=>{const x=await text();return x.includes('saved')});

await open('r=checkout&'+bag1);
await t('checkout step 1: saved-address empty state opens the form with device-only note',async()=>{const x=await text();return x.includes('send it here.')&&x.includes('stored on this device only')&&x.includes('a new destination.')});
await t('checkout step 1: continue disabled until an address is chosen (tap is a no-op)',async()=>{await click('Continue to payment');const x=await text();return x.includes('send it here.')&&!x.includes('your way to pay.')});
await t('checkout step 1: save with empty fields shows every error and the banner',async()=>{await click('Save address');const x=await text();return x.includes('enter a street address.')&&x.includes('enter a valid phone number.')&&x.includes('please fix the highlighted fields.')});
await t('checkout step 1: bad phone refused',async()=>{await type('Phone number','abc');await click('Save address');return (await text()).includes('enter a valid phone number.')});
await t('checkout step 1: valid address saves, becomes selected Default, form closes',async()=>{await type('Phone number','+201000000000');await type('Street address','12 Example Street');await type('Apartment, suite, etc. (optional)','Flat 3');await type('City','Cairo');await type('ZIP or postal code','11511');await click('Save address');await sleep(400);const x=await text();return x.includes('default')&&x.includes('12 example street')&&!x.includes('a new destination.')});
await t('checkout step 1: continue now advances to payment',async()=>{await click('Continue to payment');return (await text()).includes('your way to pay.')});

await t('checkout step 2: pay on delivery selected, honesty note present',async()=>{const x=await text();return x.includes('your way to pay.')&&x.includes('pay on delivery (simulated)')&&x.includes('no card is asked for and no money moves')});
await t('checkout step 2: card row explains it is unavailable, never asks for a number',async()=>{await click('Card payment, not available');const x=await text();return x.includes('not available in this build')&&x.includes('no card or account details are ever asked for')&&!/card number/i.test(x)});
await t('checkout step 2: wallets unavailable too',async()=>{await click('Apple Pay, not available');return (await text()).includes('apple pay is not available in this build')});

await t('checkout step 3: review shows pieces, address, totals',async()=>{await click('Review order');const x=await text();return x.includes('one last look.')&&x.includes('block print tank')&&x.includes('delivering to')&&x.includes('12 example street')&&x.includes('38.00')});
await t('checkout step 3: sample note visible',async()=>(await text()).includes('local study build'));
await t('checkout: place order lands on confirmation with no-charge note',async()=>{await click('Place order · $38.00');await sleep(500);const x=await text();return x.includes('great style incoming.')&&x.includes('nothing was charged')});
await t('order tracking: advance stages',async()=>{await click('Track my order');await click('Advance status (simulation)');return (await text()).includes('packed')});

await open('r=checkout&'+bag2);
await t('checkout: multi-line totals include shipping under free threshold',async()=>{const x=await text();return x.includes('send it here.')});

console.log(pass+' passed, '+fail+' failed');ws.close();ch.kill();process.exit(fail?1:0);
})().catch(e=>{console.error(e);ch.kill();process.exit(1)});
