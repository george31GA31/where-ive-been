// Editorial examples, not inventory. Costs are GBP per person, never an offer.
// Country IDs also serve as destination page slugs.
export const places = {
  portugal: {
    name:'Portugal', region:'Europe', image:'porto',
    story:'Start above the Douro, with the tiled churches and covered market of Porto. Walk down to Ribeira and look back from Gaia as the light shifts across the waterfront.',
    season:'Spring and early autumn suit long walks. In winter leave room for rain and move a cellar visit to the wettest afternoon.',
    highlights:['São Bento station','Luís I Bridge','Gaia cellars'],
    practical:'Allow time for steep streets between the river and the upper town. Ask about step-free access before choosing a cellar or boat. Currency is the euro.',
    advice:'portugal'
  },
  'cape-verde': {
    name:'Cape Verde', region:'Africa', image:'wreck',
    story:'On Boa Vista the road gives way to sand before the rusted hull of Cabo Santa Maria comes into view. On Sal a tunnel through a crater wall leads to the salt lake at Pedra de Lume.',
    season:'March to May is a good window for humpback trips off Boa Vista. A windy day can keep boats in port, so leave a spare morning.',
    highlights:['Viana dunes','Cabo Santa Maria','Pedra de Lume'],
    practical:'Check inter-island schedules before committing to flights. Allow a buffer before the journey home. Boat boarding, deep sand and rocky shallows can limit access. Currency is the Cape Verdean escudo.',
    advice:'cape-verde'
  },
  malta: {
    name:'Malta', region:'Europe', image:'valletta',
    story:'Watch the harbour ferries from Valletta’s bastions. Across the water, narrow streets lead to the boatyards of the Three Cities. Save a couple of nights for Gozo after the day boats leave.',
    season:'April, May and October are useful starting points for a walking trip. In summer plan exposed sites for early morning.',
    highlights:['Grand Harbour','Mdina','Gozo’s Citadel'],
    practical:'Buses link the main towns. Check the Gozo ferry before planning a connection and ask about lifts at the terminals. Currency is the euro.',
    advice:'malta'
  },
  'trinidad-tobago': {
    name:'Trinidad & Tobago', region:'Caribbean', image:'tobago',
    story:'Follow the edge of Queen’s Park Savannah in Port of Spain, then take a small boat into the mangroves at Caroni. On Tobago, the wooded hills drop almost straight to the water at Castara.',
    season:'The drier months generally run from January to May. Check Carnival dates if you want a quieter stay or need rooms in Port of Spain.',
    highlights:['Queen’s Park Savannah','Caroni Swamp','Castara Bay'],
    practical:'Plan the crossing between islands before fixing accommodation. Ask operators about boarding steps and transfers. Currency is the Trinidad and Tobago dollar.',
    advice:'trinidad-and-tobago'
  }
};
export const trips = [
  {
    id:'porto-cape-verde', name:'Porto & Cape Verde', countries:['portugal','cape-verde'],
    photos:['porto','wreck','salrei','carmo'], styles:['Culture','Adventure','Wildlife'], activity:'Moderate',
    price:757.12, sampleDate:'12–18 March 2027', month:'March', pdf:'Herald-Porto-and-Cape-Verde-2027.pdf',
    intro:'Follow the Douro to the port cellars of Gaia, then trade cobbled lanes for dunes on Boa Vista and a salt lake on Sal.',
    route:'London Stansted → Porto → Boa Vista → Sal → Bristol',
    highlights:['Douro cruise','Cabo Santa Maria','Shark Bay'],
    days:[
      ['London to Porto','Leave Stansted at 20:35 and reach Porto at 23:00 on the sample schedule. Tell Lost Inn Porto to hold your room if you arrive after midnight.'],
      ['Across the Douro','Begin at Bolhão market, visit São Bento and walk down to Ribeira. Cross the lower deck of Luís I Bridge for the Six Bridges cruise and a cellar visit. Book the early taxi tonight.'],
      ['To Sal Rei','Leave at 03:15 for the 06:15 flight. Land on Boa Vista at 09:40 and head to Sal Rei. Walk along Estoril beach or arrange a return taxi to Praia de Chaves.'],
      ['Cabo Santa Maria & Viana','Take a 4×4 north to the wreck. Give yourself time to walk down the shore for a view along the hull. Continue through the Viana dunes and Rabil valley.'],
      ['Whales & the flight to Sal','If the sea allows, take a morning whale-watching boat. Leave for the airport at 15:15 for the proposed 17:25 flight to Sal. Head to Santa Maria for dinner.'],
      ['The salt crater','Visit Palmeira and the Blue Eye at Buracona. Join a guide at Shark Bay, then walk through the tunnel to the salt lake at Pedra de Lume.'],
      ['Santa Maria to Bristol','Spend the morning by the fishing pier. Leave at 12:30 for the 16:10 flight to Bristol, arriving at 22:55 on the illustrated schedule.']
    ],
    stay:'Two nights each at Lost Inn Porto, ka-Bela in Sal Rei and Surf House Hostel. These are the properties used for the estimate.',
    transport:'Four flights, airport taxis and local transport. The UK airports differ. Verify all fares, times and baggage before buying separate tickets.',
    access:'Steep streets, uneven tracks and boat boarding. Skip the tower stairs, ask about vehicle access and bring water shoes for Shark Bay.',
    includes:['Flights £164.53','Six nights £140.56','Activities £167.03','Local transport £110','Meals £130','Fees and incidentals £45'],
    excludes:['Travel to Stansted and home from Bristol','Extra baggage and insurance'],
    faq:['What if the whale trip is cancelled?','Stay in Sal Rei or use the morning for the wreck if needed. A later sailing could put the flight to Sal at risk.']
  },
  {
    id:'malta-gozo', name:'Malta & Gozo', countries:['malta'], photos:['valletta','harbour','malta','gozo'],
    styles:['Culture','Relaxation'], activity:'Moderate', price:820,
    intro:'Take the harbour ferry to Birgu, walk the walls of Mdina and spend two nights on Gozo with time to linger in Victoria.',
    route:'Valletta → Birgu → Mdina → Gozo → Malta',
    highlights:['Grand Harbour','Mdina','Victoria'],
    days:[
      ['Valletta at dusk','Settle near the city gate and walk to Upper Barrakka Gardens to see the harbour before supper.'],
      ['A morning in Birgu','Cross to the Three Cities by boat. Walk from the marina towards the old lanes of Birgu, returning to Valletta in the afternoon.'],
      ['Mdina & Rabat','Start at the main gate before day visitors arrive. Follow the ramparts, then cross to Rabat for pastizzi.'],
      ['Ferry to Gozo','Take the ferry from Ċirkewwa. Drop bags in Victoria and head up to the Citadel as the light softens.'],
      ['Gozo at your pace','Choose a coastal walk around Xlendi or a shorter outing to the waterfront. Set aside the evening for Victoria’s cafés.'],
      ['Back to Malta','Cross back early. Leave several hours for the transfer from the ferry terminal to the airport.']
    ],
    stay:'Three nights in Valletta and two in Victoria. Small guesthouses are suggested, with no property held.',
    transport:'Local buses, harbour boat and Gozo ferry. Consider a car transfer if returning for an early flight.',
    access:'Limestone steps and uneven lanes. Ask for a room with lift access. Replace the cliff walk with the waterfront.',
    includes:['Five guesthouse nights','Public transport and ferries','Meal and museum allowance'],
    excludes:['Flights to Malta','Private transfers and insurance'],
    faq:['Can I stay in Valletta throughout?','Yes. Visit Gozo for the day and focus on Victoria to keep the ferry journey manageable.']
  },
  {
    id:'trinidad-tobago', name:'Trinidad & Tobago', countries:['trinidad-tobago'], photos:['tobago','castara','jetty'],
    styles:['Wildlife','Relaxation'], activity:'Easy', price:1290,
    intro:'Look for scarlet ibis at dusk in Caroni, then slow down on Tobago between Castara Bay and the palms of Pigeon Point.',
    route:'Port of Spain → Caroni → Crown Point → Castara → Crown Point',
    highlights:['Caroni by boat','Pigeon Point','Castara Bay'],
    days:[
      ['Port of Spain','Meet a prearranged driver and settle into your accommodation. Keep the evening free.'],
      ['Savannah to swamp','See the Magnificent Seven from Queen’s Park Savannah. Join a late afternoon boat at Caroni to look for ibis returning to roost.'],
      ['Over to Tobago','Take a morning island flight. Spend the afternoon by the thatched pier at Pigeon Point.'],
      ['Castara Bay','Arrange a return drive to Castara. Stop at a viewpoint above the village, then head to the beachfront for lunch.'],
      ['A free day on the coast','Keep the day for the beach or ask a local guide about a short bird walk suited to the weather.'],
      ['Crown Point','Plan a transfer to the airport. Leave a generous margin if travelling onwards via Trinidad.']
    ],
    stay:'Two nights in Port of Spain and three near Crown Point. Guesthouse locations depend on transport needs.',
    transport:'Prearranged road transfers and a one-way island flight. Check whether you also need to return to Trinidad.',
    access:'Short walks with some uneven paths. Boat boarding can involve a large step. Request a land-based alternative if needed.',
    includes:['Five guesthouse nights','Local drivers and one island flight','Caroni excursion and meal allowance'],
    excludes:['International flights and return island connection','Extra activities and insurance'],
    faq:['Are sightings guaranteed?','No. The boat follows local conditions and the birds move freely. Bring binoculars if you have them.']
  },
  {
    id:'porto-douro', name:'A long weekend in Porto', countries:['portugal'], photos:['carmo','porto'],
    styles:['Culture','Food & wine'], activity:'Easy', price:395,
    intro:'Spend three nights in one neighbourhood, with mornings for tiled churches and markets and a slow afternoon across the river.',
    route:'Porto → Vila Nova de Gaia → Foz do Douro → Porto',
    highlights:['Bolhão market','Port tasting','Foz waterfront'],
    days:[
      ['The old town','Arrive by metro. Find the tiled hall at São Bento and take a short evening walk near your hotel.'],
      ['Lunch at the market','Try a bifana near Bolhão. Take a taxi down to the quay and cross the lower bridge to Gaia for a cellar tour.'],
      ['Where the river meets the sea','Ride to Foz and walk a section of the Atlantic promenade. Return to the centre for dinner.'],
      ['One last coffee','Visit the outside of Igreja do Carmo and pick up a pastry before heading to the airport.']
    ],
    stay:'Three nights in a central hotel near a metro stop. Confirm step-free access before booking.',
    transport:'Metro, bus and a taxi allowance to avoid the steepest climbs.',
    access:'Short stages with cobbles. Some cellars have steps. Choose an accessible tasting room in advance.',
    includes:['Three hotel nights','Local travel and meals','Cellar tasting'],
    excludes:['Flights and insurance','Additional museum tickets'],
    faq:['Is there an alternative to wine tasting?','Spend the afternoon on a river cruise or visit the riverside markets instead.']
  },
  {
    id:'boa-vista-sal', name:'Boa Vista & Sal', countries:['cape-verde'], photos:['atlantic','salrei','wreck'],
    styles:['Adventure','Relaxation'], activity:'Moderate', price:1120,
    intro:'Settle into Sal Rei, follow the sand tracks north to a stranded freighter and cross to Sal for a day among the salt pans.',
    route:'Sal Rei → Viana → Santa Maria → Pedra de Lume → Santa Maria',
    highlights:['Viana dunes','Shipwreck beach','Salt lake'],
    days:[
      ['Sal Rei','Transfer from Rabil and walk to the harbour for dinner.'],
      ['The northern track','Allow half a day for the drive to Cabo Santa Maria and a walk in the dunes.'],
      ['Praia de Chaves','Arrange a collection with your driver before setting off along the beach.'],
      ['Time on Boa Vista','Keep a spare day for weather changes or a return to the fishing harbour.'],
      ['Fly to Sal','Check the island timetable before choosing dates. Transfer to Santa Maria on arrival.'],
      ['Pedra de Lume','Visit the crater salt lake and the fishing village of Palmeira with a local driver.'],
      ['Santa Maria','Watch the morning catch arrive at the pier, then leave the rest of the day free.'],
      ['Departure','Have breakfast near the beach and transfer to Sal airport.']
    ],
    stay:'Four nights in Sal Rei and three in Santa Maria in locally run apartments, subject to checks.',
    transport:'Island flight, taxis and a guided 4×4 trip. The crossing day may change with the timetable.',
    access:'Bumpy tracks, sand and uneven ground at the crater. A shorter stop near the vehicle may be preferable.',
    includes:['Seven nights','Inter-island flight and local transport','Two outings and meal allowance'],
    excludes:['International flights and insurance','Optional boat trips'],
    faq:['Can I fly home from Boa Vista?','Yes, but reverse the order of the islands to avoid an extra crossing on the last day.']
  }
];
