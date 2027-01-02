// Static publishing for GitHub Pages. No traveller data is read at build time.
import fs from 'node:fs';
import {places,trips,filters,sorts,budgets,money} from '../travel/model.mjs';
const photos=JSON.parse(fs.readFileSync('travel/credits.json'));
const host='https://george31ga31.github.io/where-ive-been/';
const check=process.argv.includes('--check');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const entries=(o,fn)=>Object.entries(o).map(([id,p])=>fn(id,p)).join('');
const list=a=>'<ul>'+a.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
const options=o=>entries(o,(id,s)=>'<option value="'+esc(id)+'">'+esc(s)+'</option>');
const nav={discover:'Home',destinations:'Destinations',itineraries:'Itineraries',about:'About',plan:'Plan my trip'};
const imgPath=id=>'travel/images/'+id+'.webp';
const image=(id,priority=false)=>`<img src="@/${imgPath(id)}" alt="${esc(photos[id].alt)}" ${priority?'fetchpriority="high"':'loading="lazy"'}>`;
const cta=(href,s,cls='')=>`<a class="btn ${cls}" href="@/${href}">${esc(s)} <span aria-hidden="true">→</span></a>`;
const links=(path,active=true)=>entries(nav,(slug,text)=>`<a href="@/${slug}/" ${active&&path.split('/')[0]===slug?'aria-current="page"':''} class="${slug==='plan'?'btn':''}">${text}</a>`);
const pdf=t=>t.pdf?`<div class="pdf"><a href="@/itineraries/${t.pdf}" target="_blank" rel="noopener">View itinerary ↗︎</a><a href="@/itineraries/${t.pdf}" download>Download PDF ↓</a></div>`:'';
const plan=t=>'plan/?trip='+t.id;
const label=t=>t.sampleDate?'Worked estimate':'Demo estimate';
const price=t=>`<strong>${money(t.price)}</strong> per person <small>${label(t)}</small>`;
const placeNames=t=>t.countries.map(id=>places[id].name).join(' · ');
const title=(tag,name,lead)=>`<div class="title"><span class="kicker">${tag}</span><h1>${esc(name)}</h1><p>${esc(lead)}</p></div>`;
const card=t=>`<article class="trip" data-trip="${t.id}">
 <div class="cover">${image(t.photos[0])}<span>${t.days.length} days</span></div>
 <div class="copy"><div class="kicker">${esc(placeNames(t))}</div>
 <h3><a href="@/itineraries/${t.id}/">${esc(t.name)}</a></h3>
 <div class="facts">${esc(t.styles.join(' · '))} · ${t.activity}</div>
 <p>${esc(t.intro)}</p><div class="highlights">${esc(t.highlights.join('  •  '))}</div>
 <div class="cardfoot"><div>${price(t)}</div><a href="@/itineraries/${t.id}/" aria-label="View itinerary for ${esc(t.name)}">View itinerary →</a></div>
 <label class="compare"><input type="checkbox" value="${t.id}"> Compare<span class="sr"> ${esc(t.name)}</span></label></div></article>`;
const cards=(set,compare=false)=>`<div class="grid trips ${compare?'compareOn':''}">${set.map(card).join('')}</div>`;
const strip=(heading,url,text)=>`<div class="strip"><h2>${heading}</h2><a href="@/${url}">${text} →</a></div>`;
const pitch=`<section class="pitch"><div><h2>Have a different route in mind?</h2><p>Tell us where you want to go, what you can spend and how you like to travel.</p></div>${cta('plan/','Ask for a tailored plan')}</section>`;
const destCard=(id,p)=>`<a class="place" href="@/destinations/${id}/">${image(p.image)}<div><span>${p.region}</span><h3>${esc(p.name)} →</h3></div></a>`;
const steps=`<section class="steps"><h2>Why plan with Heralds?</h2><div class="grid">
 <div><h3>See the full day</h3><p>A six o’clock flight starts with a three o’clock taxi. Our routes put transfers alongside experiences so you can judge the pace.</p></div>
 <div><h3>See what the price covers</h3><p>Check which flights, transfers and meals are in each estimate before comparing two trips.</p></div>
 <div><h3>Change the plan</h3><p>Swap a steep walk for a harbour cruise or spend another night on an island. Send your preferences before agreeing any planning fee.</p></div>
 </div></section>`;
const guidance=`These are planning examples, not live fares. Demo estimates are illustrative budgets. Check each trip’s inclusions before comparing prices.`;
function page(path,name,desc,pic,body,type='WebPage',extra={}){
 const root='../'.repeat(path.split('/').length),url=host+path+'/',heading=name+' | Heralds';
 const schema={'@context':'https://schema.org','@type':type,name,description:desc,url,image:host+imgPath(pic),...extra};
 const html=`<!doctype html>
<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(heading)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}"><link rel="icon" href="@/assets/herald-favicon.png">
<meta name="theme-color" content="#8d2637"><meta property="og:type" content="website">
<meta property="og:url" content="${url}"><meta property="og:title" content="${esc(heading)}">
<meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${host+imgPath(pic)}">
<meta property="og:image:alt" content="${esc(photos[pic].alt)}"><meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>
<link rel="stylesheet" href="@/herald-tokens.css"><link rel="stylesheet" href="@/travel/site.css">
<script>try{document.documentElement.dataset.theme=localStorage.getItem('whereIveBeen.theme.v1')||'light'}catch{}</script>
${path==='plan'?'<script src="@/account-config.js" defer></script>':''}
${path==='itineraries'?`<script>if(location.hash==='#porto-cape-verde')location.replace('porto-cape-verde/')</script>`:''}
<script type="module" src="@/travel/site.mjs"></script></head>
<body class="${type==='TouristTrip'?'detail':''}"><a class="skip" href="#main">Skip to content</a>
<header><div class="wrap mast"><a class="logo" href="@/discover/" aria-label="Heralds home"><img src="@/assets/herald-logo-dark.png" alt=""><span>VOYAGES</span></a>
<button class="menu" aria-expanded="false" aria-controls="nav">Menu ☰</button>
<nav id="nav" aria-label="Main">${links(path)}<a class="tools" href="@/#/calendar">My travels ↗︎</a></nav></div></header>
<main id="main">${body}</main>
<footer><div class="wrap"><div><strong>Heralds</strong><p>Independent itinerary planning</p></div>
<nav aria-label="Footer">${links(path,false)}<a href="@/plan/">Contact</a><a href="@/#/calendar">Calendar</a><a href="@/#/travel-tools">Travel tools</a><a href="@/about/#privacy">Privacy</a><a href="@/about/#credits">Photography</a></nav></div></footer>
</body></html>`.replaceAll('@/',root);
 const file=path+'/index.html';
 if(check){if(fs.readFileSync(file,'utf8')!==html)throw Error('Rebuild '+file)}
 else {fs.mkdirSync(path,{recursive:true});fs.writeFileSync(file,html)}
}
page('discover','Independent trips and tailored itineraries','Explore routes across Portugal, Cape Verde, Malta and Trinidad & Tobago. Compare days, costs and transport or request a personal itinerary.','valletta',`
<section class="hero">${image('valletta',true)}<div class="wrap">
<span class="kicker">Independent travel planning</span><h1>Where will you<br>go next?</h1>
<p>Explore a day-by-day route or ask us to plan one around you.</p>
<form action="@/itineraries/" role="search"><label>Where to?<input type="search" name="q" maxlength="100" placeholder="Country, city or trip"></label>
<label>How long?<select name="days"><option value="">Any length</option>${options(filters.days[1])}</select></label>
<button>Find trips →</button></form></div><a class="caption" href="@/destinations/malta/">Valletta, Malta ↗︎</a></section>
<div class="wrap">${strip('Featured itineraries','itineraries/','All trips')}${cards(trips.slice(0,3))}
${strip('Where to go','destinations/','All destinations')}<div class="places">${entries(places,destCard)}</div>
<section class="styles"><h2>How do you like to travel?</h2>${entries(filters.style[1],(k,v)=>cta('itineraries/?style='+encodeURIComponent(k),v,'outline'))}</section>${steps}${pitch}</div>`);
page('destinations','Destinations','Browse Europe, Africa and the Caribbean by country, season and route.','tobago',`
<div class="wrap">${title('Explore by region','Destinations','Start with a country to see when to go, how to get around and which trips go there.')}
<div class="styles">${['Europe','Africa','Caribbean'].map(r=>cta('destinations/#'+r,r,'outline')).join('')}</div>
${['Europe','Africa','Caribbean'].map(r=>`<section class="region" id="${r}"><h2>${r}</h2><div class="places">${entries(places,(id,p)=>p.region===r?destCard(id,p):'')}</div></section>`).join('')}${pitch}</div>`,'CollectionPage');
for(const [id,p] of Object.entries(places)){
 page('destinations/'+id,p.name+' travel guide',p.story,p.image,`<div class="wrap">
 <div class="split">${image(p.image,true)}<div><a href="@/destinations/#${p.region}">← ${p.region}</a><h1>${esc(p.name)}</h1><p>${esc(p.story)}</p></div></div>
 <div class="grid notes"><div><h2>When to go</h2><p>${esc(p.season)}</p></div><div><h2>Highlights</h2>${list(p.highlights)}</div>
 <div><h2>On the ground</h2><p>${esc(p.practical)}</p><a href="https://www.gov.uk/foreign-travel-advice/${p.advice}">UK travel advice ↗︎</a></div></div>
 ${strip('Trips in '+esc(p.name),'itineraries/?destination='+id,'Compare trips')}${cards(trips.filter(t=>t.countries.includes(id)))}${pitch}</div>`,'CollectionPage');
}
page('itineraries','Find an itinerary','Filter independent travel ideas by country, length, activity and price. Compare routes and send a planning enquiry.','porto',`
<div class="wrap">${title('Trip finder','Itineraries','See where each day takes you. Select two or three trips to compare them side by side.')}
<form id="search" role="search">
<div class="searchrow"><label class="query"><span class="sr">Destination or trip</span><input type="search" name="q" maxlength="100" placeholder="Place or trip"></label>
<button>Search</button><button type="button" class="outline" id="openFilters" aria-haspopup="dialog">Filters</button>
<label class="sort">Sort by<select name="sort">${options(sorts)}</select></label></div>
<div id="filterHost"><div id="fields">${entries(filters,(id,[text,opts])=>`<label>${text}<select name="${id}"><option value="">Any</option>${options(opts)}</select></label>`)}</div></div>
<dialog id="drawer" aria-labelledby="filterTitle"><div class="strip"><h2 id="filterTitle">Filter trips</h2><button type="button" class="plain" id="closeFilters">Close ×</button></div><div id="slot"></div><div class="buttons"><button type="button" id="reset" class="outline">Reset</button><button>Apply filters</button></div></dialog>
</form>
<div class="results"><strong role="status" id="count">${trips.length} trips</strong><div id="chips"></div><button class="plain" id="clear" hidden>Clear all</button></div>
<p class="fine">${guidance} Month filters use dated examples only.</p>
<div id="selection" hidden><span></span> <button disabled>Compare trips</button><button class="plain">Clear selection</button></div>
<dialog id="comparison" aria-labelledby="compareTitle"><div class="strip"><h2 id="compareTitle">Compare trips</h2><button class="plain">Close ×</button></div><div class="tablewrap" tabindex="0"></div></dialog>
<noscript>Turn on JavaScript to filter or compare. All trips are listed below.</noscript>
${cards(trips,true)}
<div id="empty" hidden><h2>No trips match those choices</h2><p>Try fewer filters or search for a country instead of a city.</p><a class="btn" href="@/itineraries/">Show every trip</a></div>${pitch}</div>`,'CollectionPage');
for(const t of trips){
 const action=cta(plan(t),'Enquire about this trip');
 const facts=[t.days.length+' days',t.activity+' activity',...t.styles,...(t.sampleDate?['Example dates · '+t.sampleDate]:[])];
 const detail=(q,a,opened=false)=>`<details ${opened?'open':''}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`;
 const basis=t.sampleDate?'Based on a March 2027 plan for one person, using £0.87 per euro. Prices and flights can change.':'Illustrative budget for one traveller. This demo route has no fixed dates or supplier quote.';
 const related=trips.filter(v=>v!==t).sort((a,b)=>Number(b.countries.some(c=>t.countries.includes(c)))-Number(a.countries.some(c=>t.countries.includes(c)))).slice(0,2);
 page('itineraries/'+t.id,t.name+' in '+t.days.length+' days',t.intro,t.photos[0],`
 <div class="wrap"><a class="back" href="@/itineraries/">← All itineraries</a>
 <div class="tripTitle"><div class="quick">${price(t)}${action}</div><div class="kicker">${t.countries.map(id=>`<a href="@/destinations/${id}/">${esc(places[id].name)}</a>`).join(' · ')}</div>
 <h1>${esc(t.name)}</h1><p>${esc(t.intro)}</p><div class="facts">${esc(facts.join('   /   '))}</div></div>
 <div class="gallery" aria-label="Trip photos">${t.photos.map((id,i)=>`<button aria-label="Enlarge photo ${i+1}: ${esc(photos[id].alt)}">${image(id,i===0)}</button>`).join('')}</div>
 <dialog id="lightbox" aria-label="Trip photos"><button class="plain">Close ×</button><figure><img alt="" hidden><figcaption></figcaption></figure><div class="buttons"><button class="outline">← Previous</button><button class="outline">Next →</button></div></dialog>
 <div class="columns"><aside><div class="pricing">${price(t)}</div><p>${basis}</p>${action}<p class="fine">No live departures or bookings. An enquiry reserves nothing.</p>${pdf(t)}</aside>
 <div class="story"><h2>The route</h2><p>${esc(t.route)}</p>${list(t.highlights)}
 <h2>Day by day</h2>${t.days.map(([d,s],i)=>detail('Day '+(i+1)+'   ·   '+d,s,i===0)).join('')}
 <h2>Stays &amp; transfers</h2><h3>Where to stay</h3><p>${esc(t.stay)}</p><h3>Getting around</h3><p>${esc(t.transport)}</p>
 <h3>Access &amp; pace</h3><p>${esc(t.access)} Contact operators to confirm access before booking.</p>
 <h2>What the estimate covers</h2><p>These are planning allowances. No services have been reserved.</p>
 <div class="allowances"><div><h3>Included in the estimate</h3>${list(t.includes)}</div><div><h3>Excluded</h3>${list(t.excludes)}</div></div>
 <h2>Before you enquire</h2>${detail(...t.faq)}${detail('Can I change the route?','Yes. Tell us your dates and which stops to keep. A new route will need its own budget.')}
 ${detail('What am I committing to?','Only a request for travel planning. There is no deposit or confirmed departure. You would agree any planning fee separately and book directly with providers.')}
 </div></div>
 ${strip('Other routes to consider','itineraries/','All trips')}${cards(related)}
 <div class="mobileAction"><div>${price(t)}</div>${cta(plan(t),'Enquire')}</div></div>`,'TouristTrip',{itinerary:{'@type':'ItemList',itemListElement:t.days.map(([name,description],i)=>({'@type':'ListItem',position:i+1,name,description}))}});
}
page('about','About Heralds','How Heralds plans independent trips, estimates costs and handles personal enquiries.','harbour',`
<div class="wrap"><div class="split">${image('harbour',true)}<div><span class="kicker">About Heralds</span><h1>Time for the places in between.</h1>
<p>A shipwreck on Boa Vista is easy to put on a wish list. Fitting it between flights to two different islands takes a little more work. That’s where our itineraries start.</p>
<p>Heralds is an itinerary planning service. Browse independently, or send a brief for a route built around your dates and budget. You book travel directly with providers.</p>
${cta('plan/','Plan my trip')}</div></div>
${steps}
<div class="reading"><h2>How a request works</h2>
<p>Your brief goes to a private planning inbox. You can agree the route, scope and any fee by email before commissioning a plan. We don’t take payment or hold flights and hotels here.</p>
<p>Already planning your own trip? <a href="@/#/calendar">My travels</a> opens the personal calendar, saved journeys, maps and travel tools.</p>
<h2 id="privacy">Enquiry privacy</h2><p>Heralds stores your name, email and planning brief in a private Supabase database in the EU to consider your request and reply. The brief stays separate from your personal calendar. Please leave out payment details, passport numbers, medical information and other sensitive details.</p>
<p>To ask to review or delete a brief, use <a href="@/plan/">the contact form</a> with the original email and reference. Choose a custom plan, enter “Privacy request” for the destination and “Flexible” for dates. No marketing subscription is created.</p>
<h2 id="credits">Photography</h2><p>Images from Wikimedia Commons have been resized, converted to WebP and cropped for display. Each adaptation retains the licence shown.</p>
<ul class="credits">${entries(photos,(_,p)=>`<li><a href="${esc(p.src)}">${esc(p.alt)}</a> · ${esc(p.by)} · ${p.lic==='Public domain'?p.lic:`<a href="https://creativecommons.org/licenses/${p.lic.includes('SA')?'by-sa':'by'}/${p.lic.slice(-3)}/">${p.lic}</a>`}</li>`)}</ul></div></div>`,'AboutPage');
page('plan','Plan your trip','Send an itinerary enquiry or ask for a custom route. No reservation or payment is made.','castara',`
<div class="wrap contact">
<div>${title('Contact Heralds','Plan your trip','Tell us what you’d like to do and how you want to travel. Your enquiry goes to the planning inbox for review.')}
${image('castara')}<p>We’ll use your email to discuss the route and any planning fee. No payment is taken and no reservation is made.</p></div>
<div><form id="brief" method="post" class="panel">
<h2>Your travel brief</h2>
<label>Itinerary<select name="trip"><option value="custom">A custom plan</option>${trips.map(t=>`<option value="${t.id}">${esc(t.name)}</option>`).join('')}</select></label>
<label>Destination ideas<input name="destination" required minlength="2" maxlength="120" placeholder="Country, city or undecided"></label>
<label>Preferred dates or flexibility<input name="dates" required minlength="3" maxlength="100" placeholder="e.g. 12–18 March 2027 or flexible"></label>
<div class="pair"><label>Travellers<input name="travellers" type="number" min="1" max="30" required value="2"></label>
<label>Budget per person (GBP)<select name="budget" required><option value="">Choose a range</option>${options(budgets)}<option value="flexible">Flexible</option></select></label></div>
<label>Your name<input name="name" autocomplete="name" required minlength="2" maxlength="100"></label>
<label>Email for replies<input type="email" name="email" maxlength="254" required autocomplete="email"></label>
<label>Special requests (optional)<textarea name="requests" rows="4" maxlength="1500" placeholder="Pace, interests or changes to the suggested route"></textarea></label>
<label hidden>Leave blank<input name="website" tabindex="-1" autocomplete="off"></label>
<p class="fine">Please leave out sensitive details, passport and payment information.</p>
<label class="tick"><input type="checkbox" name="consent" required> <span>I agree to Heralds storing these details to handle my request. <a href="@/about/#privacy" target="_blank" rel="noopener">How we use your data ↗︎</a></span></label>
<p id="error" tabindex="-1" role="alert"></p>
<button type="submit" disabled>Send enquiry →</button>
<noscript>Please enable JavaScript to submit this form.</noscript>
</form><section class="panel" tabindex="-1" role="status" id="thanks" hidden><h2>Enquiry received</h2><p id="receipt"></p>
<p>Keep this reference for any follow-up. Your request is in the planning inbox. No reservation or payment has been made.</p><a href="@/itineraries/">Back to itineraries →</a></section></div></div>`,'ContactPage');
