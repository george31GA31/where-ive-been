import {places,trips} from './catalogue.mjs';
export {places,trips};
export const money = n => new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP',minimumFractionDigits:Number.isInteger(n)?0:2}).format(n);
export const budgets = {'under-500':'Under £500','500-999':'£500 – £999','1000-1999':'£1,000 – £1,999','2000-plus':'£2,000 or more'};
const unique = a => [...new Set(a)].sort();
const choices = list => Object.fromEntries(unique(list).map(s=>[s,s]));
export const filters = {
  destination:['Destination',{...choices(Object.values(places).map(p=>p.region)),...Object.fromEntries(Object.entries(places).map(([id,p])=>[id,p.name]))}],
  days:['Duration',{'1-5':'1–5 days','6-7':'6–7 days','8+':'8+ days'}],
  budget:['Budget per person',budgets],
  style:['Travel style',choices(trips.flatMap(t=>t.styles))],
  month:['Trip month',choices(trips.map(t=>t.month).filter(Boolean))],
  level:['Activity level',choices(trips.map(t=>t.activity))]
};
export const sorts={relevance:'Relevance',low:'Price: low to high',high:'Price: high to low',short:'Shortest first',long:'Longest first'};
export const band = n => Object.keys(budgets)[n<500?0:n<1000?1:n<2000?2:3];
export function read(params){
  const state={q:(params.get('q')||'').trim().slice(0,100)};
  for(const [key,[,options]] of Object.entries({...filters,sort:['',sorts]})){
    const val=params.get(key);
    if(Object.hasOwn(options,val))state[key]=val;
  }
  return state;
}
const normal = s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/\band\b|[^a-z0-9]+/g,' ').trim();
export function matches(s){
  const q=normal(s.q||'');
  const score=t=>q && normal(t.name).startsWith(q)?2:q && normal(t.name).includes(q)?1:0;
  return trips.filter(t=>{
    const d=t.days.length;
    const words=normal([t.name,t.route,t.intro,...t.highlights,...t.styles,...t.countries.map(id=>places[id].name+' '+places[id].region)].join(' '));
    return q.split(/ +/).every(w=>words.includes(w))
      && (!s.destination || t.countries.some(id=>id===s.destination||places[id].region===s.destination))
      && (!s.budget||band(t.price)===s.budget)
      && (!s.style||t.styles.includes(s.style))
      && (!s.level||s.level===t.activity)
      && (!s.month||s.month===t.month)
      && (!s.days||s.days===(d<=5?'1-5':d<=7?'6-7':'8+'));
  }).sort((a,b)=>({low:a.price-b.price,high:b.price-a.price,short:a.days.length-b.days.length,long:b.days.length-a.days.length}[s.sort]??score(b)-score(a)));
}
export function validate(p){
  const valid=(v,min,max)=>typeof v==='string'&&v.trim().length>=min&&v.length<=max&&!/[\x00-\x1F]/.test(v);
  if(p.trip!=='custom'&&!trips.some(t=>t.id===p.trip))return 'Choose a trip or a custom plan.';
  if(!valid(p.destination,2,120))return 'Enter a destination or tell us you are undecided.';
  if(!valid(p.dates,3,100))return 'Give a date range or enter “flexible”.';
  if(!/^([1-9]|[12]\d|30)$/.test(p.travellers))return 'Choose between 1 and 30 travellers.';
  if(!Object.hasOwn(budgets,p.budget)&&p.budget!=='flexible')return 'Choose a budget range.';
  if(!valid(p.name,2,100))return 'Enter your name.';
  if(!valid(p.email,5,254)||!/^\S+@[^\s@.]+(\.[^\s@.]+)+$/.test(p.email)||p.email.split('@').length!==2)return 'Enter a valid email address.';
  if(typeof p.requests!=='string'||p.requests.length>1500)return 'Keep requests under 1,500 characters.';
  if(!p.consent||p.website)return 'Please check the form and consent box.';
}
export async function submit(payload,config,send=fetch){
  const issue=validate(payload);
  if(issue)throw Error(issue);
  if(!config?.url||!config?.key)throw Error('Enquiries are unavailable. Please try again later.');
  const fail='We could not confirm receipt. Please retry without changing your details to avoid a duplicate.';
  let response;
  try{
    response=await send(config.url+'/rest/v1/rpc/submit_herald_enquiry',{
      method:'POST',headers:{apikey:config.key,'Content-Type':'application/json'},
      body:JSON.stringify({payload}),signal:AbortSignal.timeout(18000),credentials:'omit',referrerPolicy:'no-referrer'
    });
  }catch{throw Error(fail)}
  if(response.status===429)throw Error('Too many requests. Please try again in an hour.');
  if(!response.ok)throw Error(response.status===400?'Check the fields and try again. Your enquiry was rejected.':fail);
  const ref=await response.json().catch(()=>null);
  if(typeof ref!=='string'||!/^\w{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(ref))throw Error(fail);
  return ref;
}
