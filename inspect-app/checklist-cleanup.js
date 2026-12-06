
(function(){
  'use strict';
  document.title='InspectAI v18.6';
  const title=document.querySelector('.top b');if(title)title.textContent='InspectAI v18.6';

  const clone=o=>JSON.parse(JSON.stringify(o));
  const GENERAL_CLEAN={
    'Ceilings':['Ceiling finish','Light or fan'],
    'Walls':['Wall finish','Trim and baseboards'],
    'Floors':['Floor covering'],
    'Windows':['Operation','Locks and hardware','Glass and seals','Frames and trim','Screens'],
    'Doors':['Operation','Latch and lock','Door and frame','Hardware and stops','Safety glazing'],
    'Electrical':['Receptacles tested','Polarity and grounding','GFCI/AFCI protection','Switches and lighting','Cover plates and visible wiring'],
    'HVAC / Comfort':['Supply register','Return air','Airflow observed','Supplemental heat'],
    'Safety':['Smoke alarm','Carbon monoxide alarm','Guards and handrails']
  };
  const BEDROOM_CLEAN=clone(GENERAL_CLEAN);
  BEDROOM_CLEAN.Windows.push('Window egress');
  BEDROOM_CLEAN.Safety.push('Emergency escape');
  const HALL_CLEAN=clone(GENERAL_CLEAN);
  HALL_CLEAN['Stairs / Landings']=['Stairs and steps','Landings','Handrails','Guards'];
  const LAUNDRY_CLEAN=clone(GENERAL_CLEAN);
  LAUNDRY_CLEAN['Laundry Equipment']=['Washer connections','Drain connection','Dryer connection','Dryer exhaust'];
  const KITCHEN_CLEAN=clone(GENERAL_CLEAN);
  delete KITCHEN_CLEAN.Electrical;
  KITCHEN_CLEAN['Cabinets / Counters']=['Cabinets and drawers','Countertops','Backsplash'];
  KITCHEN_CLEAN['Sink / Plumbing']=['Sink and faucet','Drainage','Supply and shutoffs','Disposal'];
  KITCHEN_CLEAN.Appliances=['Range / cooktop','Oven','Dishwasher','Microwave','Range hood / exhaust','Refrigerator connection'];
  KITCHEN_CLEAN['Kitchen Electrical']=['Countertop receptacles','GFCI protection','Island / peninsula receptacles','Lighting','Anti-tip device'];
  const BATH_CLEAN=clone(GENERAL_CLEAN);
  delete BATH_CLEAN.Electrical;
  BATH_CLEAN.Fixtures=['Sink and faucet','Sink drainage','Toilet','Tub','Shower','Shower enclosure'];
  BATH_CLEAN['Water / Drainage']=['Hot and cold orientation','Water pressure','Drainage','Shutoff valves'];
  BATH_CLEAN['Wet-Area Finishes']=['Tile and grout','Caulking and sealant','Floor around fixtures'];
  BATH_CLEAN['Ventilation / Electrical / Safety']=['Exhaust fan','Fan discharge','GFCI protection','Safety glazing','Heating'];

  const CLEAN_SPECIAL={
    'Site / Grounds':{'Grading & Drainage':['Grading at foundation','Swales and drainage','Vegetation / clearance','Retaining walls'],'Walks / Drives':['Driveway','Walkways','Steps and landings'],'Utilities':['Water service','Sewer cleanout','Gas service','Electrical service route']},
    'Exterior - Front':{'Siding & Trim':['Wall siding','Trim and penetrations','Paint or finish','Sealant and flashing'],'Openings':['Windows','Exterior doors','Garage door interface'],'Drainage':['Gutters','Downspouts'],'Porches / Decks':['Structure','Decking','Guards and handrails','Stairs and landings']},
    'Roof':{'Roof Covering':['Roof covering','Flashing','Roof penetrations'],'Drainage':['Gutters','Downspouts'],'Structure / Access':['Roof structure','Chimneys','Skylights']},
    'Garage':clone(SPECIAL.Garage),
    'Kitchen':KITCHEN_CLEAN,
    'Bathroom':BATH_CLEAN,
    'Attic':{'Access':['Access opening','Attic accessibility / walkway'],'Structure':['Rafters / trusses','Roof sheathing','Connections and alterations'],'Moisture / Ventilation':['Ventilation'],'Insulation':['Insulation type','Insulation coverage','Depth where measured'],'Systems':['Electrical','Plumbing vents','HVAC ducts','Bath fan discharge']},
    'Crawlspace':{'Access':['Access opening','Crawlspace entrance / access'],'Moisture / Drainage':['Drainage or sump'],'Vapor Barrier':['Vapor barrier coverage','Vapor barrier','Vapor barrier seams / penetrations'],'Foundation':['Foundation walls','Piers / posts','Beams and supports'],'Floor Structure':['Joists','Subfloor','Framing alterations'],'Plumbing':['Supply piping','Drain piping','Supports'],'Electrical':['Wiring','Junction boxes','Receptacles / lighting'],'HVAC / Insulation':['Ductwork','Floor insulation','Ventilation']},
    'Basement':{'Foundation':['Foundation walls','Columns and beams'],'Water Management':['Sump system'],'Systems':['Electrical','Plumbing','HVAC'],'Interior':['Walls','Ceiling','Floor','Windows and doors']},
    'Utility / Mechanical':{'Water Heater':['Water heater / fuel type','T&P relief valve','Discharge pipe','Seismic restraint','Venting'],'Heating System':['Heating equipment','Filter','Venting','Condensate','Disconnect and service access'],'Cooling System':['Cooling equipment','Refrigerant lines','Condensate','Disconnect','Temperature split'],'Main Plumbing':['Main shutoff','Visible supply piping','Drain / waste piping','Water pressure'],'Electrical Panel':['Panel identification','Deadfront cover','Service conductors','Breakers / fuses','Panel wiring','Grounding / bonding']},
    'Final Walkthrough':clone(SPECIAL['Final Walkthrough'])
  };
  const templateFor=type=>{
    if(type==='Bedroom')return clone(BEDROOM_CLEAN);
    if(type==='Kitchen')return clone(KITCHEN_CLEAN);
    if(type==='Bathroom')return clone(BATH_CLEAN);
    if(type==='Hallway')return clone(HALL_CLEAN);
    if(type==='Laundry'||type==='Laundry / Mudroom')return clone(LAUNDRY_CLEAN);
    if(['Living Room','Dining Room','Office','Bonus Room','Interior Room','Entry / Foyer','Entry / Living Room'].includes(type))return clone(GENERAL_CLEAN);
    if(CLEAN_SPECIAL[type])return clone(CLEAN_SPECIAL[type]);
    if(String(type).startsWith('Exterior'))return clone(CLEAN_SPECIAL['Exterior - Front']);
    return null;
  };
  const ALIASES={
    'Ceilings|Ceiling finish':['Ceilings|Finish and condition'],
    'Walls|Wall finish':['Walls|Finish and condition'],
    'Windows|Window egress':['Windows|Egress where applicable'],
    'Doors|Safety glazing':['Doors|Safety glazing where applicable'],
    'Electrical|GFCI/AFCI protection':['Electrical|GFCI/AFCI where applicable'],
    'HVAC / Comfort|Return air':['HVAC / Comfort|Return air where present'],
    'Safety|Carbon monoxide alarm':['Safety|Carbon monoxide alarm where applicable'],
    'Grading & Drainage|Grading at foundation':['Grading & Drainage|Grade at foundation'],
    'Grading & Drainage|Vegetation / clearance':['Grading & Drainage|Vegetation clearance'],
    'Roof Covering|Roof covering':['Roof Covering|Covering condition'],
    'Roof Covering|Roof penetrations':['Roof Covering|Penetrations'],
    'Structure / Access|Roof structure':['Structure / Access|Visible roof structure'],
    'Access|Attic accessibility / walkway':['Access|Walkway and visibility'],
    'Insulation|Insulation type':['Insulation|Type'],
    'Insulation|Insulation coverage':['Insulation|Coverage'],
    'Access|Crawlspace entrance / access':['Access|Entry conditions'],
    'Vapor Barrier|Vapor barrier coverage':['Vapor Barrier|Coverage'],
    'Vapor Barrier|Vapor barrier':['Vapor Barrier|Condition'],
    'Vapor Barrier|Vapor barrier seams / penetrations':['Vapor Barrier|Seams and penetrations'],
    'Floor Structure|Framing alterations':['Floor Structure|Alterations'],
    'Water Heater|Water heater / fuel type':['Water Heater|Type and fuel'],
    'Water Heater|T&P relief valve':['Water Heater|Temperature/pressure relief'],
    'Water Heater|Seismic restraint':['Water Heater|Seismic restraint where applicable'],
    'Heating System|Heating equipment':['Heating System|Equipment condition'],
    'Cooling System|Cooling equipment':['Cooling System|Equipment condition'],
    'Cooling System|Temperature split':['Cooling System|Temperature split if measured'],
    'Main Plumbing|Water pressure':['Main Plumbing|Water pressure if measured'],
    'Electrical Panel|Panel wiring':['Electrical Panel|Visible wiring conditions'],
    'Electrical Panel|Grounding / bonding':['Electrical Panel|Grounding / bonding observations']
  };
  function alignRoom(r){
    const tpl=templateFor(r.type);if(!tpl)return;
    const old=r.items||{},next={};
    Object.entries(tpl).forEach(([c,list])=>list.forEach(item=>{
      const key=c+'|'+item;
      let value=old[key];
      if(value===undefined){for(const alias of (ALIASES[key]||[])){if(old[alias]!==undefined){value=old[alias];break;}}}
      next[key]=value||'Not Inspected';
    }));
    r.components=tpl;r.items=next;
  }
  Object.assign(GENERAL,GENERAL_CLEAN);
  Object.assign(SPECIAL,CLEAN_SPECIAL);
  const baseComponentsFor=componentsFor;
  componentsFor=function(type,name){return templateFor(type)||baseComponentsFor(type,name)};
  db.jobs.forEach(j=>(j.rooms||[]).forEach(alignRoom));
  db.settings??={};db.settings.checklistSchema='18.6';
  localStorage.setItem('apaInspectV6',JSON.stringify(db));

  const baseSuggestions=suggestions;
  suggestions=function(component,type,item=''){
    if(item&&ITEM_ISSUES[item])return ITEM_ISSUES[item];
    if(type==='Final Walkthrough')return [];
    const direct={
      'Ceilings':'Ceilings','Walls':'Walls','Floors':'Floors','Windows':'Windows','Doors':'Doors','Electrical':'Electrical',
      'Kitchen Electrical':'Electrical','Ventilation / Electrical / Safety':'Electrical','Sink / Plumbing':'Sink / Plumbing','Fixtures':'Fixtures',
      'Foundation':'Foundation','Grading & Drainage':'Grading & Drainage','Roof Covering':'Roof Covering','Garage Structure':'Garage Structure',
      'Moisture / Drainage':'Moisture / Soil','Vapor Barrier':'Vapor Barrier'
    }[component];
    if(direct&&ISSUE_LIBRARY[direct])return ISSUE_LIBRARY[direct];
    if(type==='Attic'){
      if(component==='Structure')return ISSUE_LIBRARY.Attic.filter(x=>x[0]==='Roof staining');
      if(component==='Insulation')return ISSUE_LIBRARY.Attic.filter(x=>/insulation/i.test(x[0]));
      if(component==='Systems')return ISSUE_LIBRARY.Attic.filter(x=>/Bath fan/i.test(x[0]));
      return [];
    }
    if(component==='Electrical Panel')return [
      ['Missing panel identification','The electrical panel was not clearly identified. Label the panel as appropriate.'],
      ['Damaged or missing deadfront','The panel deadfront was damaged, incomplete, or missing. Have a qualified electrician correct the condition.'],
      ['Improper breaker or fuse','A breaker or fuse concern was observed. Have a qualified electrician evaluate and correct the condition.'],
      ['Panel wiring concern','A visible wiring concern was observed in the panel. Have a qualified electrician evaluate and correct the condition.'],
      ['Grounding or bonding concern','A grounding or bonding concern was observed. Have a qualified electrician evaluate and correct the condition.']
    ];
    if(component==='Fire Separation')return [
      ['Opening in separation','An opening or unsealed penetration was visible in the garage-to-dwelling separation. Repair with appropriate materials.'],
      ['Door to dwelling concern','The door between the garage and dwelling did not close or latch properly. Adjust or replace it as appropriate.'],
      ['Damaged separation surface','The garage separation wall or ceiling surface was damaged or incomplete. Repair with appropriate materials.']
    ];
    return baseSuggestions(component,type,item);
  };

  const baseRenderRoom=renderRoom;
  renderRoom=function(){
    baseRenderRoom();
    const work=document.getElementById('roomWork');
    if(!work)return;
    const firstCard=work.querySelector(':scope > .currentAreaBanner + .card, :scope > .card');
    const meta=firstCard?.querySelector(':scope > .row > .grow');
    if(meta)meta.classList.add('currentAreaMetaDuplicate');
  };
  render();
})();
