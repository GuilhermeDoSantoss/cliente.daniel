/* Inside Football — Quality Gate (Playwright + axe-core)
   Uso: em uma pasta fora do site:  npm i playwright axe-core
        python3 -m http.server 8765   (na raiz do site)
        NODE_PATH=<pasta>/node_modules BASE_URL=http://localhost:8765/ node tests/qa.js
   Gera qa-output/qa-result.json + screenshots (320, 768, 2560, sem JS). */
const { chromium, devices } = require('playwright');
const fs=require('fs'); const U=process.env.BASE_URL||'http://localhost:8765/'; const OUT=process.env.OUT||'qa-output'; fs.mkdirSync(OUT,{recursive:true});
const R={};
(async()=>{
  const b=await chromium.launch();
  // 1. Resources / console across desktop+mobile
  R.http=[]; R.console=[];
  for (const opt of [{viewport:{width:1440,height:900}}, {...devices['iPhone 13']}]) {
    const ctx=await b.newContext(opt); const p=await ctx.newPage();
    p.on('response',r=>{ if(r.status()>=400) R.http.push(r.status()+' '+r.url()); });
    p.on('requestfailed',r=>{ if(r.url().startsWith(U)) R.http.push('FAILED '+r.url()); });
    p.on('console',m=>{ if(['error','warning'].includes(m.type())) R.console.push(m.text()); });
    p.on('pageerror',e=>R.console.push('pageerror '+e.message));
    await p.goto(U,{waitUntil:'networkidle'}); await p.waitForTimeout(2500);
    const h=await p.evaluate(()=>document.documentElement.scrollHeight);
    for(let y=0;y<h;y+=250){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(40);}
    await p.waitForTimeout(800);
    for (const f of ['senior','youth','all']) { await p.click(`.filter-btn[data-filter="${f}"]`); await p.waitForTimeout(500); }
    // icons referenced in head
    const heads=await p.$$eval('link[rel*=icon],link[rel=manifest]',l=>l.map(x=>x.href));
    for (const u of heads){ const r=await p.request.get(u); if(!r.ok()) R.http.push(r.status()+' '+u); }
    await ctx.close();
  }
  // 2. Resolutions
  R.res=[];
  for (const w of [320,360,375,390,414,768,820,1024,1280,1366,1440,1680,1920,2560]) {
    const ctx=await b.newContext({viewport:{width:w,height: w<800? 780 : 1000}}); const p=await ctx.newPage();
    await p.addInitScript(()=>sessionStorage.setItem('if-intro','1'));
    await p.goto(U); await p.waitForTimeout(1800);
    const r=await p.evaluate(()=>{
      const sw=document.documentElement.scrollWidth, cw=document.documentElement.clientWidth;
      // elements wider than viewport (excluding intentionally clipped decorative layers)
      const offenders=[...document.querySelectorAll('main *, header *, footer *')].filter(el=>{
        if (el.closest('.hero__bg,.hero__wall,.ticker,.partners-track-wrap,.sprite,.nav-links')) return false;
        const b=el.getBoundingClientRect(); return b.width>0 && (b.right>cw+1 || b.left<-1);
      }).slice(0,5).map(el=>el.className||el.tagName);
      const brand=document.querySelector('.brand').getBoundingClientRect(), hb=document.querySelector('#hamburger').getBoundingClientRect(), cta=document.querySelector('.nav-cta').getBoundingClientRect();
      const right = hb.width? hb : cta;
      const smallText=[...document.querySelectorAll('main p, main span, main a, main button, main label')].filter(e=>e.offsetParent && e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize)<9.5).length;
      const tapSmall=[...document.querySelectorAll('a[href],button')].filter(e=>{const b=e.getBoundingClientRect();return e.offsetParent&&b.width>0&&(b.height<40||b.width<40)&&!e.closest('.footer-nav,.nav-links,.skip-link')&&getComputedStyle(e).visibility!=='hidden'}).map(e=>e.className||e.textContent.trim()).slice(0,6);
      return {sw,cw,offenders,navOverlap: brand.right>right.left, smallText, tapSmall};
    });
    R.res.push({w,...r});
    if ([320,768,2560].includes(w)) await p.screenshot({path:`${OUT}/res-${w}.png`});
    await ctx.close();
  }
  // 3. axe-core
  R.axe={};
  const axe=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
  for (const [n,opt] of [['desktop',{viewport:{width:1440,height:900}}],['mobile',{...devices['Pixel 7']}]]) {
    const ctx=await b.newContext({...opt,reducedMotion:'reduce'}); const p=await ctx.newPage();
    await p.goto(U); await p.waitForTimeout(800); await p.addScriptTag({content:axe});
    const res=await p.evaluate(async()=>{const r=await axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']});return r.violations.map(v=>({id:v.id,impact:v.impact,n:v.nodes.length,ex:v.nodes.slice(0,2).map(x=>x.target.join(' '))}))});
    R.axe[n]=res; await ctx.close();
  }
  // 4. No-JS
  { const ctx=await b.newContext({viewport:{width:1280,height:900},javaScriptEnabled:false}); const p=await ctx.newPage();
    await p.goto(U); await p.waitForTimeout(500);
    R.nojs=await p.evaluate(()=>{
      const cards=[...document.querySelectorAll('.athlete-card')];
      const vis=cards.filter(c=>{const s=getComputedStyle(c);return s.display!=='none'&&s.opacity!=='0'&&s.visibility!=='hidden'});
      const names=vis.map(c=>c.querySelector('.ac-name').innerText);
      const hiddenReveal=[...document.querySelectorAll('[data-reveal]')].filter(e=>getComputedStyle(e).opacity==='0').length;
      return {cards:cards.length,visible:vis.length,names,hiddenReveal,heroTitle:document.querySelector('.hero-title').innerText.replace(/\n/g,' / '),stats:[...document.querySelectorAll('.hstat-n')].map(e=>e.textContent),introVisible:getComputedStyle(document.querySelector('.intro-screen')).display};
    });
    await p.evaluate(()=>document.getElementById('athletes').scrollIntoView()); await p.screenshot({path:OUT+'/nojs-athletes.png'});
    await p.evaluate(()=>document.getElementById('partners').scrollIntoView()); await p.screenshot({path:OUT+'/nojs-partners.png'});
    await ctx.close(); }
  // 5. Reduced motion
  { const ctx=await b.newContext({viewport:{width:1280,height:900},reducedMotion:'reduce'}); const p=await ctx.newPage();
    await p.goto(U); await p.waitForTimeout(1500);
    R.reduced=await p.evaluate(()=>({cls:document.documentElement.className, runningInfinite:document.getAnimations().filter(a=>a.effect && a.effect.getTiming().iterations===Infinity && a.playState==='running').length, canvas:!!document.querySelector('.hero__particles'), splitWords:document.querySelectorAll('.split-w').length}));
    await ctx.close(); }
  // 6. Links, manifest, JSON-LD, meta
  { const ctx=await b.newContext(); const p=await ctx.newPage(); await p.goto(U); await p.waitForTimeout(800);
    R.links=await p.$$eval('a[href]',as=>{const out={};as.forEach(a=>{const h=a.href;if(h.startsWith('http')&&!h.includes('localhost')){const k=h.split('?')[0];out[k]=out[k]||{count:0,blank:true,noopener:true};out[k].count++;out[k].blank&&=a.target==='_blank';out[k].noopener&&=/noopener/.test(a.rel)}});return out});
    R.mailto=await p.$$eval('a[href^=mailto]',as=>as.map(a=>a.getAttribute('href')+' (texto: '+a.textContent.trim()+')'));
    R.anchors=await p.$$eval('a[href^="#"]',as=>[...new Set(as.map(a=>a.getAttribute('href')))].map(h=>h+':'+(h.length<2||!!document.getElementById(h.slice(1)))));
    R.waMessage=await p.$eval('.float-whatsapp',a=>decodeURIComponent(a.href));
    R.jsonld=await p.$$eval('script[type="application/ld+json"]',s=>s.map(x=>{try{const j=JSON.parse(x.textContent);return {ok:true,type:j['@type'],keys:Object.keys(j)}}catch(e){return {ok:false,err:e.message}}}));
    R.meta=await p.evaluate(()=>({title:document.title,desc:document.querySelector('meta[name=description]').content.length,canonical:document.querySelector('link[rel=canonical]').href,og:[...document.querySelectorAll('meta[property^="og:"]')].length,tw:[...document.querySelectorAll('meta[name^="twitter:"]')].length,h1:document.querySelectorAll('h1').length,headings:[...document.querySelectorAll('h1,h2,h3,h4')].map(h=>h.tagName).join(''),imgsNoAlt:[...document.querySelectorAll('img:not([alt])')].length,imgsNoDims:[...document.querySelectorAll('img')].filter(i=>!i.getAttribute('width')||!i.getAttribute('height')).length,lang:document.documentElement.lang}));
    const man=await (await p.request.get(U+'site.webmanifest')).json();
    R.manifest={name:man.name,icons:[]};
    for (const ic of man.icons){ const r=await p.request.get(U+ic.src.replace(/^\//,'')); const buf=await r.body(); const w=buf.readUInt32BE(16),h=buf.readUInt32BE(20); R.manifest.icons.push(`${ic.src} ${ic.sizes} purpose=${ic.purpose} -> HTTP ${r.status()} real ${w}x${h}`); }
    await ctx.close(); }
  fs.writeFileSync(OUT+'/qa-result.json',JSON.stringify(R,null,1));
  console.log(JSON.stringify(R,null,1));
  await b.close();
})();
