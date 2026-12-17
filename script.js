// SaloneTech Hub - shared script (each feature runs only on pages that have it)
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const store={get:(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const SEED_TEAM=[{name:'Elder Moses',id:'905006404',cls:'BIT1102',photo:'team-elder-moses'},{name:'Veronica Bullie',id:'905006404',cls:'BIT1102',photo:'team-veronica-bullie'},{name:'Cyril Metzger',id:'905006404',cls:'BIT1102',photo:'team-cyril-metzger'},{name:'Festus Amadu Kamara',id:'905006404',cls:'BIT1102',photo:'team-festus-amadu-kamara'},{name:'Fuhad Dumbuya',id:'905006404',cls:'BIT1102',photo:'team-fuhad-dumbuya'}];
const photoSrc=p=>!p?'':/^data:/.test(p)?p:(typeof IMGS!=='undefined'&&IMGS[p])||'images/'+p+'.jpg';
const memCard=(m,btn)=>`<div class="card">${m.photo?`<img class="avatar" src="${esc(photoSrc(m.photo))}" alt="${esc(m.name)}" loading="lazy">`:''}<h3>${esc(m.name)}</h3>${m.cls?`<span class="tag">${esc(m.cls)}</span>`:''}${m.id?`<p>Student ID: ${esc(m.id)}</p>`:''}${btn}</div>`;
const hooks=[];const getT=()=>{const L=store.get('sl_team',null);if(!L)return SEED_TEAM;return L.map(m=>'photo' in m?m:{...m,photo:(SEED_TEAM.find(t=>t.name===m.name)||{}).photo||''})};
// ===== Inbox: every message sent from the Contact or Quote form is saved here and shown in Admin > Inbox =====
const getM=()=>{let L=store.get('sl_messages',null);if(L===null){ // first run: move any quote requests saved by the older version
L=store.get('sl_quotes',[]).map((q,i)=>({id:'q'+i+'-'+Date.parse(q.date),type:'quote',name:q.name,email:q.email,phone:q.phone||'',message:q.message,to:'SaloneTech Team',date:q.date,read:false,details:`Website type: ${q.type} · Pages: ${q.pages} · Hosting setup: ${q.hosting?'yes':'no'} · SEO basics: ${q.seo?'yes':'no'}`}));store.set('sl_messages',L)}return L};
const addMsg=m=>{const L=getM();L.unshift({id:'m'+Date.now()+Math.random().toString(36).slice(2,6),read:false,date:new Date().toISOString(),account:(typeof ME!=='undefined'&&ME)?ME.email:'',...m});return store.set('sl_messages',L)};
// ===== Formspree: also email every Contact / Quote submission to the team =====
const FORMSPREE_URL='https://formspree.io/f/xdezzaja';
const sendToFormspree=data=>fetch(FORMSPREE_URL,{method:'POST',headers:{'Accept':'application/json','Content-Type':'application/json'},body:JSON.stringify(data)}).then(r=>r.ok).catch(()=>false);
// Roles come from auth.js: user = view only, team = add/edit, admin = everything
const isAdmin=()=>SLAuth.is('admin'),canEdit=()=>SLAuth.is('team','admin');
// ===== PLACEHOLDER DATA: sample projects (delete them or add your real ones) =====
const CATS={'Website Development':['Business Website','School Website','NGO Website','Portfolio Site'],'Online Shops':['Online Store','Product Catalogue','Order Portal','Market Listings'],'UI/UX Design':['App Prototype','Dashboard Design','Style Guide','Wireframe Set'],'Branding':['Brand Identity','Logo Pack','Colour & Type System','Social Media Kit'],'Training':['Web Design Class','Student Workshop','Staff Training','Bootcamp'],'Deployment':['Site Launch','GitHub Pages Setup','Netlify Deployment','Vercel Deployment']};
const projImg=p=>p.img||'images/'+(CAT_IMG[p.cat]||'webdev')+'.jpg',projCls=p=>p.img?'own':(CAT_IMG[p.cat]||'webdev');
const CAT_IMG={'Website Development':'webdev','Online Shops':'shops','UI/UX Design':'uiux','Branding':'branding','Training':'classes','Deployment':'deployment'};
const seedProjects=()=>[]; // no sample projects: add your real work in Admin > Projects
const getP=()=>{let L=store.get('sl_projects',null);if(L&&L.some(p=>/^s\d+$/.test(p.id))){L=L.filter(p=>!/^s\d+$/.test(p.id));store.set('sl_projects',L)}
if(!L){L=seedProjects();store.set('sl_projects',L)}
else if(!L.some(p=>p.cat==='Deployment')){L=L.concat(seedProjects().filter(p=>p.cat==='Deployment'));store.set('sl_projects',L)}return L};
const liveCount=k=>k==='team'?getT().length:k==='clients'?new Set(getP().filter(p=>p.imp==='happy').map(p=>p.client.trim().toLowerCase())).size:getP().length;
const syncLive=()=>$$('[data-live]').forEach(el=>{const n=liveCount(el.dataset.live);el.dataset.n=n;el.textContent=n});
const refresh=()=>{syncLive();hooks.forEach(f=>f())};addEventListener('hashchange',refresh);
const sure=(b,fn)=>{if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to confirm';return}fn()};
const projForm=x=>`<div class="card"><h3>Add a project</h3><div class="frm"><div><label for="${x}Name">Project name</label><input id="${x}Name"></div><div><label for="${x}Client">Client</label><input id="${x}Client"></div><div><label for="${x}Cat">Category</label><select id="${x}Cat">${Object.keys(CATS).map(c=>`<option>${c}</option>`).join('')}</select></div><div><label for="${x}Year">Year</label><input id="${x}Year" type="number" min="2015" max="2100"></div></div><label for="${x}Desc">Description</label><input id="${x}Desc"><label>Client impression</label><div class="chips"><button class="chip on" data-imp="${x}:happy" type="button">Happy</button><button class="chip" data-imp="${x}:unhappy" type="button">Not happy</button></div><label><input id="${x}Mob" type="checkbox" style="width:auto"> Mobile-ready</label><label for="${x}Img">Design image (optional)</label><div class="photoRow"><img class="avatar sm" id="${x}Prev" alt="Design image preview" hidden><div><input id="${x}Img" type="file" accept="image/*"><button class="del" id="${x}NoImg" type="button" hidden>Remove image</button></div></div><div class="err" id="${x}Err" role="alert"></div><button class="btn" id="${x}Add" type="button">Add project</button></div>`;
const bindProj=(x,after)=>{let imp='happy',pimg='';const clrI=()=>{pimg='';$('#'+x+'Prev').hidden=true;$('#'+x+'NoImg').hidden=true;$('#'+x+'Img').value=''};
$('#'+x+'Img').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{pimg=await readImg(f,640,.72);$('#'+x+'Prev').src=pimg;$('#'+x+'Prev').hidden=false;$('#'+x+'NoImg').hidden=false;$('#'+x+'Err').textContent=''}catch(z){clrI();$('#'+x+'Err').textContent='That file could not be read as an image.'}};
$('#'+x+'NoImg').onclick=clrI;const v=i=>$('#'+x+i).value.trim(),er=m=>$('#'+x+'Err').textContent=m;
$$(`[data-imp^="${x}:"]`).forEach(b=>b.onclick=()=>{imp=b.dataset.imp.split(':')[1];$$(`[data-imp^="${x}:"]`).forEach(y=>y.classList.toggle('on',y===b))});
$('#'+x+'Add').onclick=()=>{const y=+v('Year');if(!v('Name')||!v('Client'))return er('Enter the project name and client.');if(!y)return er('Enter the year.');
const L=getP();L.unshift({id:'p'+Date.now(),name:v('Name'),client:v('Client'),cat:$('#'+x+'Cat').value,year:y,desc:v('Desc')||'Delivered project.',status:'Delivered',imp,mobile:$('#'+x+'Mob').checked,img:pimg});if(!store.set('sl_projects',L))return er('Browser storage is full. Use fewer or smaller images.');
['Name','Client','Year','Desc'].forEach(i=>$('#'+x+i).value='');clrI();$('#'+x+'Mob').checked=false;er('');after()}};
const memForm=x=>`<div class="card"><h3>Add a team member</h3><div class="frm"><div><label for="${x}Name">Full name</label><input id="${x}Name"></div><div><label for="${x}Id">Student ID</label><input id="${x}Id"></div><div><label for="${x}Cls">Class</label><input id="${x}Cls" placeholder="e.g. BIT1102"></div></div><label for="${x}Photo">Photo (optional)</label><div class="photoRow"><img class="avatar sm" id="${x}Prev" alt="Photo preview" hidden><div><input id="${x}Photo" type="file" accept="image/*"><button class="del" id="${x}NoPhoto" type="button" hidden>Remove photo</button></div></div><div class="err" id="${x}Err" role="alert"></div><button class="btn" id="${x}Add" type="button">Add member</button></div>`;
const bindMem=(x,after)=>{const v=i=>$('#'+x+i).value.trim();let photo='';
const clr=()=>{photo='';$('#'+x+'Prev').hidden=true;$('#'+x+'NoPhoto').hidden=true;$('#'+x+'Photo').value=''};
$('#'+x+'Photo').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{photo=await readImg(f);$('#'+x+'Prev').src=photo;$('#'+x+'Prev').hidden=false;$('#'+x+'NoPhoto').hidden=false;$('#'+x+'Err').textContent=''}catch(z){clr();$('#'+x+'Err').textContent='That file could not be read as an image.'}};
$('#'+x+'NoPhoto').onclick=clr;$('#'+x+'Add').onclick=()=>{if(!v('Name')||!v('Id')||!v('Cls'))return $('#'+x+'Err').textContent='Fill in name, student ID and class.';
const L=getT();L.push({name:v('Name'),id:v('Id'),cls:v('Cls'),photo});if(!store.set('sl_team',L))return $('#'+x+'Err').textContent='Browser storage is full. Use fewer or smaller images.';['Name','Id','Cls'].forEach(i=>$('#'+x+i).value='');clr();$('#'+x+'Err').textContent='';after()}};
// ===== Editors (team members and projects) =====
const editor=(title,body,onSave,onOpen)=>{
const o=document.createElement('div');o.className='modal';
o.innerHTML=`<div class="card mbox" role="dialog" aria-modal="true" aria-label="${esc(title)}"><h3>${esc(title)}</h3>${body}<div class="err" id="eErr" role="alert"></div><div class="mbtns"><button class="btn" id="eSave" type="button">Save changes</button><button class="btn back" id="eCancel" type="button">Cancel</button></div></div>`;
document.body.appendChild(o);
const onKey=e=>{if(e.key==='Escape')close()},close=()=>{o.remove();removeEventListener('keydown',onKey)};
addEventListener('keydown',onKey);o.onclick=e=>{if(e.target===o)close()};
$('#eCancel').onclick=close;if(onOpen)onOpen();
$('#eSave').onclick=()=>{const r=onSave();if(r)$('#eErr').textContent=r;else{close();refresh()}};
const f=o.querySelector('input');if(f)f.focus()};
const readImg=(f,M=500,Q=.82)=>new Promise((res,rej)=>{const r=new FileReader();r.onerror=rej;r.onload=()=>{const im=new Image();im.onerror=rej;im.onload=()=>{const k=Math.min(1,M/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',Q))};im.src=r.result};r.readAsDataURL(f)});
const editMember=i=>{const L=getT(),m=L[i];if(!m)return;let photo=m.photo||'';
editor('Edit team member',`<div class="frm"><div><label for="eName">Full name</label><input id="eName" value="${esc(m.name)}"></div><div><label for="eId">Student ID</label><input id="eId" value="${esc(m.id||'')}"></div><div><label for="eCls">Class</label><input id="eCls" value="${esc(m.cls||'')}"></div></div><label for="ePhoto">Photo</label><div class="photoRow"><img class="avatar sm" id="ePrev" alt="Current photo" src="${esc(photoSrc(photo))}"${photo?'':' hidden'}><div><input id="ePhoto" type="file" accept="image/*"><button class="del" id="eNoPhoto" type="button">Remove photo</button></div></div>`,
()=>{const n=$('#eName').value.trim();if(!n)return 'Enter the name.';L[i]={...m,name:n,id:$('#eId').value.trim(),cls:$('#eCls').value.trim(),photo};if(!store.set('sl_team',L))return 'Browser storage is full. Use fewer or smaller images.'},
()=>{$('#ePhoto').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{photo=await readImg(f);$('#ePrev').src=photo;$('#ePrev').hidden=false;$('#eErr').textContent=''}catch(x){$('#eErr').textContent='That file could not be read as an image.'}};
$('#eNoPhoto').onclick=()=>{photo='';$('#ePrev').hidden=true;$('#ePhoto').value=''}})};
const editProject=id=>{const L=getP(),k=L.findIndex(p=>p.id===id);if(k<0)return;const p=L[k];let imp=p.imp||null,img=p.img||'';
const cats=[...new Set([...Object.keys(CATS),p.cat])],sts=[...new Set(['Delivered','Live & Supported',p.status])];
editor('Edit project',`<div class="frm"><div><label for="eName">Project name</label><input id="eName" value="${esc(p.name)}"></div><div><label for="eClient">Client</label><input id="eClient" value="${esc(p.client)}"></div><div><label for="eCat">Category</label><select id="eCat">${cats.map(c=>`<option${c===p.cat?' selected':''}>${esc(c)}</option>`).join('')}</select></div><div><label for="eYear">Year</label><input id="eYear" type="number" min="2015" max="2100" value="${esc(p.year)}"></div><div><label for="eStatus">Status</label><select id="eStatus">${sts.map(c=>`<option${c===p.status?' selected':''}>${esc(c)}</option>`).join('')}</select></div></div><label for="eDesc">Description</label><input id="eDesc" value="${esc(p.desc||'')}"><label for="eImg">Design image</label><div class="photoRow"><img class="avatar sm" id="ePrev" alt="Design image" src="${esc(img)}"${img?'':' hidden'}><div><input id="eImg" type="file" accept="image/*"><button class="del" id="eNoImg" type="button">Remove image</button></div></div><label>Client impression</label><div class="chips"><button class="chip" data-ei="happy" type="button">Happy</button><button class="chip" data-ei="unhappy" type="button">Not happy</button><button class="chip" data-ei="" type="button">Not rated</button></div><label><input id="eMob" type="checkbox" style="width:auto"${p.mobile?' checked':''}> Mobile-ready</label>`,
()=>{const y=+$('#eYear').value,n=$('#eName').value.trim(),c=$('#eClient').value.trim();if(!n||!c)return 'Enter the project name and client.';if(!y)return 'Enter the year.';L[k]={...p,name:n,client:c,cat:$('#eCat').value,year:y,status:$('#eStatus').value,desc:$('#eDesc').value.trim()||'Delivered project.',imp:imp||null,mobile:$('#eMob').checked,img};if(!store.set('sl_projects',L))return 'Browser storage is full. Use fewer or smaller images.'},
()=>{$('#eImg').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{img=await readImg(f,640,.72);$('#ePrev').src=img;$('#ePrev').hidden=false;$('#eErr').textContent=''}catch(x){$('#eErr').textContent='That file could not be read as an image.'}};
$('#eNoImg').onclick=()=>{img='';$('#ePrev').hidden=true;$('#eImg').value=''};const mark=()=>$$('[data-ei]').forEach(b=>b.classList.toggle('on',(b.dataset.ei||null)===imp));mark();$$('[data-ei]').forEach(b=>b.onclick=()=>{imp=b.dataset.ei||null;mark()})})};



// 1. Mobile menu
const menuBtn=$('#menuBtn');
if(menuBtn)menuBtn.onclick=()=>{const o=$('#nav').classList.toggle('open');menuBtn.setAttribute('aria-expanded',o)};

// 1b. Signed-in chip + log out (the login gate itself lives in auth.js)
const ME=SLAuth.user();
if(!isAdmin())$$('nav .admin-btn').forEach(a=>a.remove());
if(ME&&$('#nav')){const w=document.createElement('span');w.className='who';
w.innerHTML=`<span class="role role-${ME.role}">${SLAuth.labels[ME.role]}</span><span class="wname">${esc(ME.name)}</span><button class="icon" id="logoutBtn" type="button">Log out</button>`;
$('#nav').insertBefore(w,$('#themeBtn'));$('#logoutBtn').onclick=()=>SLAuth.logout()}
if(ME&&$('#home')){const p=document.createElement('p');p.className='muted welcome';p.innerHTML=`Welcome back, <b>${esc(ME.name)}</b>`;$('#home').prepend(p)}

// 2. Dark/light theme (remembered between pages)
try{const t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t}catch(e){}
const themeBtn=$('#themeBtn');
if(themeBtn)themeBtn.onclick=()=>{const d=document.documentElement,dark=getComputedStyle(d).getPropertyValue('--bg').trim()==='#0d1424';
d.dataset.theme=dark?'light':'dark';try{localStorage.setItem('theme',d.dataset.theme)}catch(e){}};

// 3. Animated counters (Home)
$$('[data-live]').forEach(el=>el.dataset.n=liveCount(el.dataset.live));
$$('[data-n]').forEach(el=>{const to=+el.dataset.n;let c=0;const step=Math.max(1,Math.ceil(to/40));
const t=setInterval(()=>{c=Math.min(to,c+step);el.textContent=c;if(c>=to)clearInterval(t)},30)});

// 4. FAQ accordion (About)
$$('.faq button').forEach(b=>b.onclick=()=>b.nextElementSibling.classList.toggle('open'));

// 5. Service search + filter (Services)
if($('#svcGrid')){
const S=[['','UI/UX design','design','Wireframes, prototypes and style guides in Figma.','uiux','uiux'],['','Website development','dev','Responsive sites built with HTML, CSS and JS.','webdev','webdev'],['','Online shops','dev','Product pages, carts and simple checkout flows.','shops','shops'],['','Branding','design','Logos, colour palettes and typography.','branding','branding'],['','Web design classes','training','Beginner-friendly weekly workshops.','classes','classes'],['','Deployment','dev','Publishing on GitHub Pages, Netlify or Vercel.','deployment','deployment']];
let filt='all';
const render=()=>{const q=$('#search').value.toLowerCase();
$('#svcGrid').innerHTML=S.filter(s=>(filt==='all'||s[2]===filt)&&(s[1]+s[3]).toLowerCase().includes(q))
.map(s=>`<div class="card"><img class="thumb poster ${s[4]}" src="images/${s[4]}.jpg" alt="${s[1]}" loading="lazy" width="800" height="450"><h3>${s[1]}</h3><span class="tag">${s[2]}</span><p>${s[3]}</p><a class="btn go" href="projects.html#${s[5]}" aria-label="View ${s[1]} projects">View projects →</a></div>`).join('')||'<p>No services match your search.</p>'};
$('#search').oninput=render;
$$('.chip').forEach(c=>c.onclick=()=>{filt=c.dataset.f;$$('.chip').forEach(x=>x.classList.toggle('on',x===c));render()});
render();}

// 6. Cost estimator (Estimator)
const HOST_PRICE=5330; // price to host ONE website, in Leones
const hostCount=()=>Math.max(0,Math.floor(+$('#host').value||0));
if($('#pg')){
const calc=()=>{const p=+$('#pg').value;$('#pgv').textContent=p;
const site=+$('#type').value+p*40+($('#seo').checked?80:0),h=hostCount(),cost=h*HOST_PRICE,le=x=>'Le '+x.toLocaleString('en-US');
$('#total').textContent=le(site+cost);
$('#breakdown').textContent=`Website: ${le(site)} + Hosting (${h} × ${le(HOST_PRICE)}): ${le(cost)}`};
['pg','type','host','seo'].forEach(i=>$('#'+i).addEventListener('input',calc));calc();}
if($('#quoteForm')){
const QUOTE_EMAIL=''; // put the team's real inbox here, e.g. 'hello@yourdomain.com', so each request opens in the visitor's email app addressed to you
const qr={qn:v=>v.trim().length>=3||'Enter your full name (3+ characters).',
qe:v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)||'Enter a valid email address.',
qp:v=>v===''||/^\+?[0-9\s]{8,15}$/.test(v)||'Enter a valid phone number.',
qm:v=>v.trim().length>=20||'Please tell us a little more (20+ characters).'};
const qc=k=>{const el=$('#'+k),r=qr[k](el.value);$('#e'+k).textContent=r===true?'':r;el.classList.toggle('bad',r!==true);el.classList.toggle('good',r===true&&el.value!=='');return r===true};
Object.keys(qr).forEach(k=>$('#'+k).addEventListener('input',()=>qc(k)));
$('#quoteForm').onsubmit=ev=>{ev.preventDefault();const ok=Object.keys(qr).map(qc).every(Boolean);
if(!ok){$('#qdone').innerHTML='';return}
const q={name:$('#qn').value.trim(),email:$('#qe').value.trim(),phone:$('#qp').value.trim(),message:$('#qm').value.trim(),pages:+$('#pg').value,type:$('#type').selectedOptions[0].text,hosting:hostCount(),seo:$('#seo').checked,date:new Date().toISOString()};
addMsg({type:'quote',name:q.name,email:q.email,phone:q.phone,message:q.message,to:QUOTE_EMAIL||'SaloneTech Team',details:`Website type: ${q.type} · Pages: ${q.pages} · Websites to host: ${q.hosting} · SEO basics: ${q.seo?'yes':'no'}`});
sendToFormspree({_subject:'New quote request from '+q.name,name:q.name,email:q.email,phone:q.phone||'-',website_type:q.type,pages:q.pages,websites_to_host:q.hosting,seo_basics:q.seo?'yes':'no',message:q.message});
const body=`Name: ${q.name}\nEmail: ${q.email}\nPhone: ${q.phone||'-'}\nWebsite type: ${q.type}\nPages: ${q.pages}\nWebsites to host: ${q.hosting}\nSEO basics: ${q.seo?'yes':'no'}\n\n${q.message}`;
const mail=QUOTE_EMAIL?`<p><a class="btn" href="mailto:${QUOTE_EMAIL}?subject=${encodeURIComponent('Quote request from '+q.name)}&body=${encodeURIComponent(body)}">Email this request to the team</a></p>`:'';
$('#qdone').innerHTML='<div class="ok" role="status">Thank you, '+esc(q.name)+'! A member of our team will read your request and reply within one working day.</div>'+mail;
ev.target.reset();$$('#quoteForm input,#quoteForm textarea').forEach(x=>x.classList.remove('good'))}}

// 7. Validated contact form (Contact)
if($('#form')){
const rules={n:v=>v.trim().length>=3||'Enter your full name (3+ characters).',
e:v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)||'Enter a valid email address.',
p:v=>v===''||/^\+?[0-9\s]{8,15}$/.test(v)||'Enter a valid phone number.',
m:v=>v.trim().length>=20||'Message must be at least 20 characters.'};
const check=k=>{const el=$('#'+k),r=rules[k](el.value);$('#e'+k).textContent=r===true?'':r;
el.classList.toggle('bad',r!==true);el.classList.toggle('good',r===true&&el.value!=='');return r===true};
Object.keys(rules).forEach(k=>$('#'+k).addEventListener('input',()=>check(k)));
$('#form').onsubmit=ev=>{ev.preventDefault();const ok=Object.keys(rules).map(check).every(Boolean);
if(ok)addMsg({type:'contact',name:$('#n').value.trim(),email:$('#e').value.trim(),phone:$('#p').value.trim(),message:$('#m').value.trim(),to:'SaloneTech Team'});
if(ok)sendToFormspree({_subject:'New contact message from '+$('#n').value.trim(),name:$('#n').value.trim(),email:$('#e').value.trim(),phone:$('#p').value.trim()||'-',message:$('#m').value.trim()});
$('#done').innerHTML=ok?'<div class="ok" role="status">Thank you, '+$('#n').value.trim().replace(/</g,'&lt;')+'! Your message has been sent.</div>':'';
if(ok){ev.target.reset();$$('#form input,#form textarea').forEach(x=>x.classList.remove('good'))}};}

// 8. Projects page (add / delete, saved in this browser)
if($('#projGrid')){
const PAGE=24;let shown=PAGE;const ids=['pq','pCat','pYear','pClient','pStatus'];
const fill=(id,label,v)=>{const el=$('#'+id),c=el.value;el.innerHTML=`<option value="">${label}</option>`+v.map(x=>`<option>${esc(x)}</option>`).join('');el.value=v.map(String).includes(c)?c:''};
const ok=p=>{const q=$('#pq').value.trim().toLowerCase();return(!q||(p.name+' '+p.desc+' '+p.client).toLowerCase().includes(q))&&(!$('#pCat').value||p.cat===$('#pCat').value)&&(!$('#pYear').value||''+p.year===$('#pYear').value)&&(!$('#pClient').value||p.client===$('#pClient').value)&&(!$('#pStatus').value||p.status===$('#pStatus').value)};
const drawProj=()=>{const P=getP(),adm=isAdmin(),ed=canEdit(),u=k=>[...new Set(P.map(p=>p[k]))];
$('#pManage').innerHTML=ed?`<button class="btn" id="pToggle" type="button">＋ Add project</button><div id="pFormWrap" hidden>${projForm('q')}</div>`:'<p class="muted">View-only access. Team and Admin accounts can add and edit projects.</p>';
if(ed){$('#pToggle').onclick=()=>{$('#pFormWrap').hidden=!$('#pFormWrap').hidden};bindProj('q',refresh)}
fill('pCat','All categories',u('cat'));fill('pYear','All years',u('year').sort().reverse());fill('pClient','All clients',u('client').sort());fill('pStatus','All statuses',u('status'));
const L=P.filter(ok);$('#pCount').textContent=`Showing ${Math.min(shown,L.length)} of ${L.length} projects (${P.length} total)`;
$('#projGrid').innerHTML=L.slice(0,shown).map(p=>`<div class="card"><img class="thumb poster ${projCls(p)}" src="${esc(projImg(p))}" alt="${esc(p.name)}" loading="lazy" width="800" height="450"><span class="tag">${esc(p.cat)}</span><h3>${esc(p.name)}</h3><p>${esc(p.desc)}</p><div class="meta"><span>${esc(p.client)} · ${p.year}</span><span class="status${p.status==='Delivered'?'':' live'}">${esc(p.status)}</span></div>${ed?`<button class="editb" data-ep="${p.id}" type="button">Edit</button> `:''}${adm?`<button class="del" data-dp="${p.id}">Delete</button>`:''}</div>`).join('')||'<p>No projects match your filters.</p>';
if(!L.length)$('#projGrid').innerHTML='<p class="muted">'+(P.length?'No projects match your search.':'Our real projects are being added by the team. Please check back soon.')+'</p>';
$$('#projGrid [data-ep]').forEach(b=>b.onclick=()=>editProject(b.dataset.ep));
$('#pMore').style.display=L.length>shown?'inline-block':'none';
$$('[data-dp]').forEach(b=>b.onclick=()=>sure(b,()=>{store.set('sl_projects',getP().filter(p=>p.id!==b.dataset.dp));refresh()}))};
hooks.push(drawProj);
ids.forEach(i=>$('#'+i).addEventListener('input',()=>{shown=PAGE;drawProj()}));
$('#pMore').onclick=()=>{shown+=PAGE;drawProj()};
$('#pReset').onclick=()=>{ids.forEach(i=>$('#'+i).value='');shown=PAGE;drawProj()};
drawProj();
const HASH_CAT={uiux:'UI/UX Design',webdev:'Website Development',shops:'Online Shops',branding:'Branding',classes:'Training',deployment:'Deployment'};
const hashFocus=()=>{const h=location.hash.slice(1);if(h==='clients')$('#pClient').focus();
else if(HASH_CAT[h]){$('#pCat').value=HASH_CAT[h];shown=PAGE;drawProj();$('#pCat').scrollIntoView({block:'center'})}};hashFocus();addEventListener('hashchange',hashFocus);}

// 9. Team page (add / delete members)
if($('#teamGrid')){
const drawTeam=()=>{const adm=isAdmin(),ed=canEdit();
$('#tManage').innerHTML=ed?`<button class="btn" id="tToggle" type="button">＋ Add member</button><div id="tFormWrap" hidden>${memForm('t')}</div>`:'<p class="muted">View-only access. Team and Admin accounts can add and edit members.</p>';
if(ed){$('#tToggle').onclick=()=>{$('#tFormWrap').hidden=!$('#tFormWrap').hidden};bindMem('t',refresh)}
$('#teamGrid').innerHTML=getT().map((m,i)=>memCard(m,ed?`<button class="editb" data-em="${i}">Edit</button>${adm?` <button class="del" data-dt="${i}">Delete</button>`:''}`:'')).join('')||'<p>No members yet.</p>';
$$('[data-em]').forEach(b=>b.onclick=()=>editMember(+b.dataset.em));
$$('[data-dt]').forEach(b=>b.onclick=()=>sure(b,()=>{const L=getT();L.splice(+b.dataset.dt,1);store.set('sl_team',L);refresh()}))};
hooks.push(drawTeam);drawTeam();}

// 10. Admin dashboard (auth.js only lets Admin accounts open this page)
if($('#dash')){
$('#aOut').onclick=()=>SLAuth.logout();
$$('[data-tab]').forEach(b=>b.onclick=()=>{$$('[data-tab]').forEach(x=>x.classList.toggle('on',x===b));['ov','pj','tm','ib','ac'].forEach(t=>$('#tab-'+t).hidden=t!==b.dataset.tab)});
$('#jForm').innerHTML=projForm('j');bindProj('j',refresh);$('#mForm').innerHTML=memForm('m');bindMem('m',refresh);
$('#jClear').onclick=function(){sure(this,()=>{store.set('sl_projects',[]);refresh();this.textContent='Delete all projects';delete this.dataset.sure})};
let rec=6,jShown=30;const drawDash=()=>{const P=getP(),n=P.length,h=P.filter(p=>p.imp==='happy').length,u=P.filter(p=>p.imp==='unhappy').length,m=P.filter(p=>p.mobile).length,pc=x=>n?Math.round(x/n*100)+'%':'0%';
$('#ovGrid').innerHTML=[['Total projects',n,'total'],['Happy clients',h,'happy'],['Not happy',u,'unhappy'],['Not rated yet',n-h-u,'unrated'],['Mobile-ready',m,'mobile'],['Mobile-ready rate',pc(m),'rate'],['Team members',getT().length,'team'],['New messages',getM().filter(m=>!m.read).length,'inbox']].map(c=>`<button class="card stat link" data-ov="${c[2]}" type="button"><b>${c[1]}</b>${c[0]}<small>${c[2]==='total'?'View breakdown ↓':c[2]==='inbox'?'Open inbox →':'View details ↓'}</small></button>`).join('');
$$('[data-ov]').forEach(b=>b.onclick=()=>{const k=b.dataset.ov;if(k==='inbox'){$('[data-tab="ib"]').click();return}if(k==='total'){const a=$('#analytics');a.scrollIntoView({behavior:'smooth',block:'start'});a.focus({preventScroll:true});a.classList.remove('flash');void a.offsetWidth;a.classList.add('flash');return}
if(location.hash==='#'+k)refresh();else location.hash=k;setTimeout(()=>{const d=$('#detail');d.scrollIntoView({behavior:'smooth',block:'start'});d.focus({preventScroll:true})},60)});
const dKey=location.hash.slice(1),dRow=p=>`<tr><td>${esc(p.name)}</td><td>${esc(p.cat)}</td><td>${esc(p.client)}</td><td>${p.year}</td><td>${p.imp==='happy'?'Happy':p.imp==='unhappy'?'Not happy':'Not rated'}${p.mobile?' · ◐':''}</td><td><button class="editb" data-ep="${p.id}" type="button">Edit</button></td></tr>`,
dTbl=(arr,empty)=>arr.length?`<div class="tbl"><table><thead><tr><th scope="col">Project</th><th scope="col">Category</th><th scope="col">Client</th><th scope="col">Year</th><th scope="col">Impression</th><th scope="col">Edit</th></tr></thead><tbody>${arr.slice(0,100).map(dRow).join('')}</tbody></table></div>${arr.length>100?`<p class="muted">Showing the first 100 of ${arr.length}. Use the Projects tab to see all.</p>`:''}`:`<p class="muted">${empty}</p>`,
DT={happy:['Happy clients',P.filter(p=>p.imp==='happy'),'No happy clients recorded yet. Open a project, click Edit and set the client impression.'],unhappy:['Not happy clients',P.filter(p=>p.imp==='unhappy'),'No unhappy clients recorded.'],unrated:['Projects not rated yet',P.filter(p=>!p.imp),'Every project has been rated.'],mobile:['Mobile-ready projects',P.filter(p=>p.mobile),'No project is marked mobile-ready yet. Open a project, click Edit and tick Mobile-ready.']};
let dHtml='';
if(DT[dKey]){const[t,arr,e]=DT[dKey];dHtml=`<h2>${t} (${arr.length})</h2>${dTbl(arr,e)}`}
else if(dKey==='rate'){const rows=[...new Set([...Object.keys(CATS),...P.map(p=>p.cat)])].map(c=>{const a=P.filter(p=>p.cat===c),k=a.filter(p=>p.mobile).length;return `<tr><td>${esc(c)}</td><td>${a.length}</td><td>${k}</td><td>${a.length?Math.round(k/a.length*100)+'%':'0%'}</td></tr>`}).join('');dHtml=`<h2>Mobile-ready rate: ${pc(m)}</h2><p class="muted">${m} of ${n} projects are mobile-ready.</p><div class="tbl"><table><thead><tr><th scope="col">Category</th><th scope="col">Projects</th><th scope="col">Mobile-ready</th><th scope="col">Rate</th></tr></thead><tbody>${rows}<tr class="sum"><td>Total</td><td>${n}</td><td>${m}</td><td>${pc(m)}</td></tr></tbody></table></div><h3>Not mobile-ready yet (${n-m})</h3>${dTbl(P.filter(p=>!p.mobile),'All projects are mobile-ready.')}`}
else if(dKey==='team'){const T=getT();dHtml=`<h2>Team members (${T.length})</h2><div class="grid">${T.map((t,i)=>memCard(t,`<button class="editb" data-em="${i}" type="button">Edit</button>`)).join('')||'<p>No members yet.</p>'}</div>`}
$('#detail').innerHTML=dHtml?`<div class="card"><div style="display:flex;justify-content:flex-end"><button class="btn back" id="dClose" type="button">Close</button></div>${dHtml}</div>`:'';
if(dHtml){$('#dClose').onclick=()=>{location.hash=''};if($('#tab-ov').hidden){$('[data-tab="ov"]').click()}}
const yr={},ct={};P.forEach(p=>{yr[p.year]=(yr[p.year]||0)+1;ct[p.cat]=(ct[p.cat]||0)+1});
const tbl=(head,rows,empty)=>rows.length?`<table><thead><tr>${head.map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>`:`<p class="muted">${empty}</p>`;
const share=(v,max)=>`<span class="share"><i style="width:${max?Math.round(v/max*100):0}%"></i></span> ${pc(v)}`;
const yrs=Object.keys(yr).sort((a,b)=>b-a),yMax=Math.max(0,...Object.values(yr)),cats=[...new Set([...Object.keys(CATS),...Object.keys(ct)])],cMax=Math.max(0,...Object.values(ct));
$('#byYear').innerHTML=tbl(['Year','Projects','Share'],yrs.map(y=>`<tr><td>${y}</td><td>${yr[y]}</td><td>${share(yr[y],yMax)}</td></tr>`).concat(yrs.length?[`<tr class="sum"><td>Total</td><td>${n}</td><td></td></tr>`]:[]),'No projects yet.');
$('#byCat').innerHTML=tbl(['Category','Projects','Share'],cats.map(c=>`<tr><td><a href="projects.html#${CAT_IMG[c]||'clients'}">${esc(c)}</a></td><td>${ct[c]||0}</td><td>${share(ct[c]||0,cMax)}</td></tr>`).concat([`<tr class="sum"><td>Total</td><td>${n}</td><td></td></tr>`]),'');
$('#recent').innerHTML=tbl(['Project','Category','Client','Year','Status'],P.slice(0,rec).map(p=>`<tr><td>${esc(p.name)}</td><td>${esc(p.cat)}</td><td>${esc(p.client)}</td><td>${p.year}</td><td><span class="status${p.status==='Delivered'?'':' live'}">${esc(p.status)}</span></td></tr>`),'No projects yet. Add one in the Projects tab.');
$('#recMore').hidden=n<=rec;$('#recMore').onclick=()=>{rec+=6;drawDash()};
const q=($('#jSearch').value||'').trim().toLowerCase(),F=q?P.filter(p=>[p.name,p.client,p.cat,p.year,p.status].join(' ').toLowerCase().includes(q)):P;
$('#jList').innerHTML=F.slice(0,jShown).map(p=>`<div class="card"><img class="thumb poster ${projCls(p)}" src="${esc(projImg(p))}" alt="${esc(p.name)}" loading="lazy" width="800" height="450"><span class="tag">${esc(p.cat)}</span><h3>${esc(p.name)}</h3><p>${esc(p.desc)}</p><div class="meta"><span>${esc(p.client)} · ${p.year}</span><span>${p.imp==='happy'?'Happy':p.imp==='unhappy'?'Not happy':'Not rated'}${p.mobile?' · ◐':''}</span></div><button class="editb" data-ep="${p.id}">Edit</button> <button class="del" data-dp="${p.id}">Delete</button></div>`).join('')||'<p>No projects match.</p>';
$('#jNote').textContent=`Showing ${Math.min(jShown,F.length)} of ${F.length} projects.`;$('#jMore').hidden=F.length<=jShown;
$('#mList').innerHTML=getT().map((t,i)=>memCard(t,`<button class="editb" data-em="${i}">Edit</button> <button class="del" data-dm="${i}">Remove</button>`)).join('')||'<p>No members yet.</p>';
$$('#jList [data-dp]').forEach(b=>b.onclick=()=>sure(b,()=>{store.set('sl_projects',getP().filter(p=>p.id!==b.dataset.dp));refresh()}));
$$('#mList [data-em],#detail [data-em]').forEach(b=>b.onclick=()=>editMember(+b.dataset.em));
$$('#jList [data-ep],#detail [data-ep]').forEach(b=>b.onclick=()=>editProject(b.dataset.ep));
$$('[data-dm]').forEach(b=>b.onclick=()=>sure(b,()=>{const L=getT();L.splice(+b.dataset.dm,1);store.set('sl_team',L);refresh()}))};
$('#jSearch').oninput=()=>{jShown=30;drawDash()};$('#jMore').onclick=()=>{jShown+=30;drawDash()};
// ----- Inbox tab -----
let ibF='all',ibSeen=getM().length;
const drawInbox=()=>{const A=getM(),un=A.filter(m=>!m.read).length,q=($('#ibSearch').value||'').trim().toLowerCase();
const F=A.filter(m=>(ibF==='all'||(ibF==='unread'?!m.read:m.type===ibF))&&(!q||[m.name,m.email,m.to,m.message,m.phone,m.details].join(' ').toLowerCase().includes(q)));
const b=$('#ibBadge');b.hidden=!un;b.textContent=un;b.setAttribute('aria-label',un+' unread');
$$('#ibFilters [data-if]').forEach(c=>c.classList.toggle('on',c.dataset.if===ibF));
if(A.length>ibSeen){const n=A[0];$('#ibLive').textContent='New message from '+n.name+' just arrived.'}ibSeen=A.length;
$('#ibNote').textContent=A.length?`${A.length} message${A.length===1?'':'s'}, ${un} unread. Showing ${F.length}.`:'';
$('#ibList').innerHTML=F.map(m=>{const when=new Date(m.date).toLocaleString(undefined,{year:'numeric',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
return `<div class="card msg${m.read?'':' unread'}"><div class="msg-head"><h3>${m.read?'':'<span class="newdot" title="Unread"></span>'}${esc(m.name)}</h3><span class="when">${esc(when)}</span></div>
<div class="meta2"><span class="tag">${m.type==='quote'?'Quote request':'Contact message'}</span> From: ${esc(m.email)}${m.phone?' · '+esc(m.phone):''} · Sent to: <b>${esc(m.to||'SaloneTech Team')}</b>${m.account&&m.account!==m.email?' · Signed in as '+esc(m.account):''}</div>
${m.details?`<div class="det">${esc(m.details)}</div>`:''}<p class="body">${esc(m.message)}</p>
<div class="acts"><button class="editb" data-mr="${esc(m.id)}" type="button">${m.read?'Mark as unread':'Mark as read'}</button><a class="editb" href="mailto:${esc(m.email)}?subject=${encodeURIComponent('Re: '+(m.type==='quote'?'Your quote request':'Your message to SaloneTech Hub'))}">Reply by email</a><button class="del" data-md="${esc(m.id)}" type="button">Delete</button></div></div>`}).join('')||`<p class="muted">${A.length?'No messages match.':'No messages yet. When someone sends a message from the Contact or Get a quote page, it will appear here straight away.'}</p>`;
$$('#ibList [data-mr]').forEach(x=>x.onclick=()=>{const L=getM(),m=L.find(y=>y.id===x.dataset.mr);if(m){m.read=!m.read;store.set('sl_messages',L);refresh()}});
$$('#ibList [data-md]').forEach(x=>x.onclick=()=>sure(x,()=>{store.set('sl_messages',getM().filter(y=>y.id!==x.dataset.md));refresh()}))};
$$('#ibFilters [data-if]').forEach(c=>c.onclick=()=>{ibF=c.dataset.if;drawInbox()});
$('#ibSearch').oninput=drawInbox;
$('#ibReadAll').onclick=()=>{store.set('sl_messages',getM().map(m=>({...m,read:true})));refresh()};
$('#ibClear').onclick=function(){sure(this,()=>{store.set('sl_messages',[]);refresh();this.textContent='Delete all messages';delete this.dataset.sure})};
// live: a message sent from another tab of this browser shows up without reloading
addEventListener('storage',e=>{if(e.key==='sl_messages')refresh()});
// ----- Accounts tab -----
const fmtD=t=>t?new Date(t).toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'}):'';
const drawAcc=()=>{const me=SLAuth.user(),A=SLAuth.list();
$('#acList').innerHTML=`<table><thead><tr><th scope="col">Name</th><th scope="col">Email</th><th scope="col">Role</th><th scope="col">Created</th><th scope="col">Actions</th></tr></thead><tbody>${A.map(a=>`<tr><td>${esc(a.name)}${me&&me.email===a.email?' <span class="tag">you</span>':''}</td><td>${esc(a.email)}</td><td><span class="role role-${a.role}">${SLAuth.labels[a.role]}</span></td><td>${fmtD(a.created)}</td><td><button class="editb" data-ea="${esc(a.email)}" type="button">Edit</button>${me&&me.email===a.email?'':` <button class="del" data-da="${esc(a.email)}" type="button">Delete</button>`}</td></tr>`).join('')}</tbody></table>`;
$('#acNote').textContent=`${A.length} account${A.length===1?'':'s'}: ${A.filter(a=>a.role==='admin').length} Admin, ${A.filter(a=>a.role==='team').length} Team, ${A.filter(a=>a.role==='user').length} User.`;
$$('[data-ea]').forEach(b=>b.onclick=()=>{const a=A.find(x=>x.email===b.dataset.ea);if(!a)return;
editor('Edit account',`<p class="muted">${esc(a.email)}</p><div class="frm"><div><label for="eAName">Full name</label><input id="eAName" value="${esc(a.name)}"></div><div><label for="eARole">Role</label><select id="eARole">${SLAuth.roles.map(r=>`<option value="${r}"${r===a.role?' selected':''}>${SLAuth.labels[r]}</option>`).join('')}</select></div></div><label for="eAPass">New password (leave empty to keep the current one)</label><input id="eAPass" type="text" autocomplete="off">`,
()=>SLAuth.update(a.email,{name:$('#eAName').value,role:$('#eARole').value,password:$('#eAPass').value})||undefined)});
$$('[data-da]').forEach(b=>b.onclick=()=>sure(b,()=>{const r=SLAuth.remove(b.dataset.da);if(r){$('#acNote').textContent=r;b.textContent='Delete';delete b.dataset.sure}else refresh()}))};
$('#acAdd').onclick=()=>{const r=SLAuth.add({name:$('#acName').value,email:$('#acEmail').value,role:$('#acRole').value,password:$('#acPass').value});
if(r)return $('#acErr').textContent=r;$('#acErr').textContent='';['acName','acEmail','acPass'].forEach(i=>$('#'+i).value='');refresh()};
hooks.push(drawDash,drawInbox,drawAcc);drawDash();drawInbox();drawAcc();}
