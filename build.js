const fs=require('fs'),p=require('path');
const R=f=>JSON.parse(fs.readFileSync(p.join('content',f),'utf8'));
const e=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const S=R('site.json'),I=R('initiatives.json').items,P=R('people.json').groups,PA=R('partners.json').groups;
const ul=t=>`<ul>${String(t||'').split('\n').filter(Boolean).map(l=>`<li>${e(l)}</li>`).join('')}</ul>`;
const img=(s,a,c='')=>s?`<img class="${c}" src="${e(s)}" alt="${e(a)}" loading="lazy">`:`<div class="ph ${c}" role="img" aria-label="Photo placeholder">Photo</div>`;
const logo=S.logo?`<img class="logo" src="${e(S.logo)}" alt="${e(S.name)}">`:`<div class="logo ph" role="img" aria-label="Logo placeholder">LOGO</div>`;
const tel=e(S.phone.replace(/[^+\d]/g,''));
const nav=[['Home','index.html'],...I.map(i=>[i.nav||i.title,i.id+'.html']),['Our People','people.html'],['Our Partners','partners.html'],['Donate','donate.html'],['Contact','contact.html']];
const badge=s=>`<span class="badge ${s==='Coming Soon'?'soon':''}">${e(s)}</span>`;
const person=m=>`<article class="card person">${img(m.photo,m.name,'avatar')}<h3>${e(m.name)}</h3><p class="role">${e(m.role)}</p><p>${e(m.bio)}</p></article>`;
const page=(file,title,body)=>`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(title)} · ${e(S.name)}</title><meta name="description" content="${e(S.welcome)}"><link rel="stylesheet" href="assets/style.css"></head><body><a class="skip" href="#main">Skip to content</a>
<div class="top"><div class="wrap"><a href="tel:${tel}">${e(S.phone)}</a><a href="mailto:${e(S.email)}">${e(S.email)}</a></div></div>
<header><div class="wrap bar"><a class="brand" href="index.html">${logo}<span>${e(S.name)}</span></a><nav aria-label="Main">${nav.map(([l,h])=>`<a href="${h}"${h===file?' aria-current="page"':''}>${e(l)}</a>`).join('')}</nav></div></header>
<main id="main">${body}</main><footer><div class="wrap">© ${new Date().getFullYear()} ${e(S.name)}</div></footer></body></html>`;
const fm=f=>f.url?`<a class="btn" href="${e(f.url)}" target="_blank" rel="noopener">Open form</a>`:`<p class="muted">Form coming soon. Please email or call us in the meantime.</p>`;
const out={};
out['index.html']=page('index.html','Home',`<section class="hero"><div class="wrap"><h1>${e(S.name)}</h1><p class="welcome">${e(S.welcome)}</p></div></section>
<section class="wrap mv"><h2>Our Mission</h2><p>${e(S.mission)}</p><h2>Our Vision</h2><p>${e(S.vision)}</p></section>
<section class="wrap"><h2 class="sec">Our Work</h2><div class="grid">${I.map(i=>`<article class="card">${badge(i.status)}<h3>${e(i.title)}</h3><p>${e(i.summary)}</p><a class="link" href="${e(i.id)}.html">Learn more →</a></article>`).join('')}</div><p><a class="btn" href="people.html">Meet our people</a> <a class="btn alt" href="contact.html">Contact us</a></p></section>`);
for(const i of I){const forms=(i.forms||[]).filter(f=>f.title);
out[i.id+'.html']=page(i.id+'.html',i.title,`<div class="wrap"><div class="head">${badge(i.status)}<h1>${e(i.title)}</h1><p class="lead">${e(i.summary)}</p></div>${img(i.image,i.title,'hero-img')}
${i.hadith_ar?`<blockquote><p class="ar" lang="ar" dir="rtl">${e(i.hadith_ar)}</p><p>${e(i.hadith_en)}</p><cite>${e(i.hadith_src)}</cite></blockquote>`:''}
${(i.sections||[]).map(s=>`<div class="pt3"><h3>${e(s.title)}</h3>${s.text?ul(s.text):''}</div>`).join('')}
${forms.length?`<h2 class="sec">Get involved</h2>${forms.map(f=>`<div class="form"><h3>${e(f.title)}</h3><p>${e(f.blurb)}</p>${fm(f)}</div>`).join('')}`:`<p class="sec">Interested in this work? <a href="contact.html">Contact us</a>.</p>`}
</div>`);}
const grp=G=>G.map(g=>`<section><h2 class="sec">${e(g.title)}</h2><p>${e(g.intro)}</p><div class="grid">${(g.members||[]).map(person).join('')}</div></section>`).join('');
out['people.html']=page('people.html','Our People',`<div class="wrap"><h1>Our People</h1>${grp(P)}</div>`);
out['partners.html']=page('partners.html','Our Partners',`<div class="wrap"><h1>Our Partners</h1>${grp(PA)}</div>`);
out['contact.html']=page('contact.html','Contact',`<div class="wrap narrow"><h1>Contact</h1><p class="lead">We would love to hear from you.</p><p><a class="btn" href="tel:${tel}">Call ${e(S.phone)}</a> <a class="btn alt" href="mailto:${e(S.email)}">Email us</a></p>${S.address?`<p>${e(S.address)}</p>`:''}</div>`);
out['donate.html']=page('donate.html','Donate',`<div class="wrap narrow"><h1>How to Donate</h1><p class="lead">${e(S.donate_text)}</p>${S.donate_url?`<p><a class="btn" href="${e(S.donate_url)}" target="_blank" rel="noopener">Donate</a></p>`:''}</div>`);
fs.rmSync('dist',{recursive:true,force:true});fs.mkdirSync('dist');
for(const[f,h]of Object.entries(out))fs.writeFileSync(p.join('dist',f),h);
fs.cpSync('assets','dist/assets',{recursive:true});if(fs.existsSync('media'))fs.cpSync('media','dist/media',{recursive:true});
console.log('Built',Object.keys(out).length,'pages');
