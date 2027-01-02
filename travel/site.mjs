import {trips,filters,sorts,money,read,matches,submit,validate} from './model.mjs';
const $=selector=>document.querySelector(selector);
const all=selector=>[...document.querySelectorAll(selector)];
const menu=$('.menu');
function setMenu(open){
  menu.setAttribute('aria-expanded',String(open));
  menu.textContent=open?'Close ×':'Menu ☰';
}
menu.onclick=()=>setMenu(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){setMenu(false);menu.focus()}
});
document.addEventListener('click',e=>{if(!e.target.closest('header'))setMenu(false)});
function finder(){
  const form=$('#search'),drawer=$('#drawer'),query=form.elements.q;
  const narrow=matchMedia('(max-width:900px)');
  const cards=new Map(all('[data-trip]').map(node=>[node.dataset.trip,node]));
  const chosen=new Set(),compare=$('#comparison');
  const current=()=>read(new URLSearchParams(location.search));
  function fill(s){
    for(const key of ['q','sort',...Object.keys(filters)])form.elements[key].value=s[key]||(key==='sort'?'relevance':'');
  }
  function render(){
    const state=current(),found=matches(state),chipBox=$('#chips');
    fill(state);
    chipBox.replaceChildren();
    for(const [key,value] of Object.entries(state)){
      if(!value||key==='sort'&&value==='relevance')continue;
      const button=document.createElement('button');
      const label=key==='q'?value:key==='sort'?sorts[value]:filters[key][1][value];
      button.type='button';button.textContent=label+' ×';button.setAttribute('aria-label','Remove '+label);
      button.onclick=()=>{delete state[key];update(state);($('#chips button')||query).focus()};
      chipBox.append(button);
    }
    $('#clear').hidden=!chipBox.childElementCount;
    $('#count').textContent=found.length+(found.length===1?' trip':' trips');
    $('#empty').hidden=!!found.length;
    cards.forEach(el=>el.hidden=true);
    for(const t of found){
      const el=cards.get(t.id);el.hidden=false;
      for(const a of el.querySelectorAll('a'))a.search=location.search;
      $('.trips').append(el);
    }
    $('#openFilters').textContent='Filters'+(Object.keys(filters).some(k=>state[k])?' •':'');
  }
  function update(s){
    const params=new URLSearchParams();
    for(const [k,v] of Object.entries(s))if(v&&!(k==='sort'&&v==='relevance'))params.set(k,v);
    const next=location.pathname+(params.size?'?'+params:'');
    if(next!==location.pathname+location.search)history.pushState(null,'',next);
    render();
  }
  function apply(){
    if(drawer.open)drawer.close();
    update(read(new URLSearchParams(new FormData(form))));
  }
  form.onsubmit=e=>{e.preventDefault();apply()};
  form.onchange=e=>{if(!drawer.open&&e.target.tagName==='SELECT')apply()};
  query.addEventListener('search',()=>{if(!query.value)apply()});
  function resize(){
    if(drawer.open)drawer.close();
    $(narrow.matches?'#slot':'#filterHost').append($('#fields'));
  }
  resize();narrow.addEventListener('change',resize);
  $('#openFilters').onclick=()=>drawer.showModal();
  $('#reset').onclick=()=>{for(const k in filters)form.elements[k].value=''};
  $('#closeFilters').onclick=()=>drawer.close();
  drawer.onclose=()=>{const s=current();for(const k in filters)form.elements[k].value=s[k]||''};
  $('#clear').onclick=()=>{update({});query.focus()};
  const boxes=all('.compare input');
  function selection(){
    $('#selection').hidden=!chosen.size;
    $('#selection span').textContent=chosen.size+' of 3 selected'+(chosen.size===1?' · Choose one more':'');
    $('#selection button').disabled=chosen.size<2;
    boxes.forEach(box=>{box.checked=chosen.has(box.value);box.disabled=!box.checked&&chosen.size>=3});
  }
  for(const box of boxes)box.onchange=()=>{chosen[box.checked?'add':'delete'](box.value);selection()};
  $('#selection .plain').onclick=()=>{chosen.clear();selection()};
  $('#selection button').onclick=()=>{
    const selected=trips.filter(t=>chosen.has(t.id)),table=document.createElement('table');
    for(const [name,get] of Object.entries({
      Trip:t=>t.name,Length:t=>t.days.length+' days',Budget:t=>money(t.price)+' pp · '+(t.sampleDate?'worked estimate':'demo'),
      Flights:t=>[...t.includes,...t.excludes.map(x=>'Excluded: '+x)].filter(x=>/flight|airport|island connection/i.test(x)).join(' · '),
      Route:t=>t.route,Activity:t=>t.activity,Style:t=>t.styles.join(', '),Stay:t=>t.stay
    })){
      const row=table.insertRow(),header=document.createElement('th');
      header.scope='row';header.textContent=name;row.append(header);
      for(const t of selected){
        const cell=row.insertCell();
        if(name==='Trip'){const link=cards.get(t.id).querySelector('h3 a').cloneNode(true);cell.append(link)}
        else cell.textContent=get(t)||'See estimate';
      }
    }
    $('.tablewrap').replaceChildren(table);compare.showModal();
  };
  $('#comparison button').onclick=()=>compare.close();
  addEventListener('popstate',render);
  addEventListener('pageshow',()=>{render();selection()});
  render();
}
if($('#search'))finder();
if($('.back')){
  const params=new URLSearchParams(read(new URLSearchParams(location.search)));
  if(!params.get('q'))params.delete('q');
  $('.back').search=params.toString();
  const dialog=$('#lightbox'),images=all('.gallery img');
  let index=0;
  function show(i){
    index=(i+images.length)%images.length;
    const source=images[index];
    $('figure img').hidden=false;$('figure img').src=source.src;$('figure img').alt=source.alt;
    $('figcaption').textContent=(index+1)+' / '+images.length+' · '+source.alt;
  }
  all('.gallery button').forEach((btn,i)=>btn.onclick=()=>{show(i);dialog.showModal()});
  const [close,prev,next]=all('#lightbox button');
  close.onclick=()=>dialog.close();prev.onclick=()=>show(index-1);next.onclick=()=>show(index+1);
  dialog.onkeydown=e=>{if(e.key==='ArrowRight')next.click();if(e.key==='ArrowLeft')prev.click()};
}
if($('#brief')){
  const form=$('#brief'),fields=form.elements,btn=$('#brief button'),error=$('#error');
  const selected=trips.find(t=>t.id===new URLSearchParams(location.search).get('trip'));
  function setTrip(){
    const trip=trips.find(t=>t.id===fields.trip.value);
    fields.destination.value=trip?.name||'';
    if(!fields.dates.value||fields.dates.dataset.auto==='true'){
      fields.dates.value=trip?.sampleDate||'';
      fields.dates.dataset.auto='true';
    }
  }
  fields.trip.value=selected?.id||'custom';setTrip();
  fields.trip.onchange=setTrip;fields.dates.oninput=()=>fields.dates.dataset.auto='false';
  if(location.hash==='#draft'){
    try{
      const draft=JSON.parse(sessionStorage.getItem('herald.transfer')||'null');
      sessionStorage.removeItem('herald.transfer');
      if(draft)for(const key of ['destination','dates','travellers','name','email','requests']){
        fields[key].value=String(draft[key]||'').slice(0,fields[key].maxLength>0?fields[key].maxLength:3);
      }
    }catch{/* No brief is required to use this page. */}
  }
  let previous='',requestId,busy=false;
  btn.disabled=false;
  form.onsubmit=async e=>{
    e.preventDefault();if(busy)return;
    const data=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]));
    data.consent=fields.consent.checked;
    error.textContent=validate(data)||'';
    if(error.textContent){error.focus();return}
    busy=true;btn.textContent='Sending…';form.setAttribute('aria-busy','true');
    for(const el of fields)el.disabled=true;
    try{
      const encoded=JSON.stringify(data);
      if(encoded!==previous){requestId=crypto.randomUUID();previous=encoded}
      const reference=await submit({...data,requestId},window.WIB_CONFIG);
      form.reset();form.hidden=true;
      $('#receipt').textContent='Reference '+reference;
      $('#thanks').hidden=false;$('#thanks').focus();
    }catch(err){
      error.textContent=err.message;error.focus();
    }finally{
      busy=false;btn.textContent='Send enquiry →';form.removeAttribute('aria-busy');
      for(const el of fields)el.disabled=false;
    }
  };
}
