/* InspectAI v19.3: exact-component issue presets. */
(function(){
  'use strict';
  const issue=(title,description)=>[title,description];
  const I={
    'Wall siding':[
      issue('Damaged siding','Siding was visibly damaged at the stated location.'),
      issue('Loose siding','Siding was loose or insufficiently secured at the stated location.'),
      issue('Deteriorated siding','Siding was deteriorated at the stated location.'),
      issue('Inadequate siding clearance','Siding was too close to or in contact with soil or another surface at the stated location.')
    ],
    'Trim and penetrations':[
      issue('Damaged trim','Exterior trim was damaged or deteriorated at the stated location.'),
      issue('Loose trim','Exterior trim was loose or insufficiently secured at the stated location.'),
      issue('Unsealed penetration','An exterior wall penetration was not fully sealed at the stated location.'),
      issue('Open joint at trim','A gap or open joint was visible at the exterior trim at the stated location.')
    ],
    'Paint or finish':[
      issue('Peeling or flaking finish','Paint or finish was peeling or flaking at the stated location.'),
      issue('Deteriorated coating','The protective coating was worn or deteriorated at the stated location.'),
      issue('Exposed unfinished material','Exterior material was exposed or unfinished at the stated location.'),
      issue('Finish damage','The exterior finish was visibly damaged at the stated location.')
    ],
    'Sealant and flashing':[
      issue('Missing sealant','Sealant was missing at an exterior joint or penetration at the stated location.'),
      issue('Deteriorated sealant','Sealant was cracked, separated, or deteriorated at the stated location.'),
      issue('Missing flashing','Flashing was not visible where expected at the stated location.'),
      issue('Damaged or improper flashing','Flashing was damaged, incomplete, or improperly terminated at the stated location.'),
      issue('Open exterior joint','An open joint that may permit water entry was visible at the stated location.')
    ],
    'Windows': ISSUE_LIBRARY.Windows,
    'Exterior doors': ITEM_ISSUES['Exterior doors'],
    'Garage door interface': ITEM_ISSUES['Garage door interface'],
    'Gutters': ITEM_ISSUES.Gutters,
    'Downspouts':[
      ...ITEM_ISSUES.Downspouts,
      issue('Downspout discharge concern','The downspout discharged too close to the foundation at the stated location.'),
      issue('Missing extension','A downspout extension was not present at the stated location.'),
      issue('Disconnected extension','The downspout extension was disconnected at the stated location.')
    ],
    'Structure':[
      issue('Structural support concern','A visible support concern was observed at the stated location.'),
      issue('Damaged structural member','A structural member was visibly damaged or deteriorated at the stated location.'),
      issue('Loose connection','A structural connection was loose or incomplete at the stated location.')
    ],
    'Decking':[
      issue('Damaged decking','Decking was damaged or deteriorated at the stated location.'),
      issue('Loose decking','Decking was loose or insufficiently secured at the stated location.'),
      issue('Uneven decking','Decking was uneven or displaced at the stated location.')
    ],
    'Guards and handrails':[
      issue('Loose guard or handrail','A guard or handrail was loose at the stated location.'),
      issue('Missing guard or handrail','A guard or handrail was not present at the stated location.'),
      issue('Damaged guard or handrail','A guard or handrail was damaged at the stated location.'),
      issue('Guard opening concern','A guard opening or configuration concern was observed at the stated location.')
    ],
    'Stairs and landings':[
      issue('Damaged stair or landing','A stair, step, or landing was damaged at the stated location.'),
      issue('Uneven stair or landing','A stair, step, or landing was uneven or irregular at the stated location.'),
      issue('Loose stair component','A stair component was loose at the stated location.')
    ],
    'Ceiling finish': ISSUE_LIBRARY.Ceilings,
    'Light or fan':[
      issue('Light not operating','The light did not operate at the stated location.'),
      issue('Fan not operating','The fan did not operate at the stated location.'),
      issue('Loose fixture','The light or fan fixture was loose at the stated location.'),
      issue('Damaged fixture','The light or fan fixture was damaged at the stated location.')
    ],
    'Wall finish': ISSUE_LIBRARY.Walls,
    'Trim and baseboards':[
      issue('Damaged trim or baseboard','Trim or baseboard material was damaged at the stated location.'),
      issue('Loose trim or baseboard','Trim or baseboard material was loose at the stated location.'),
      issue('Missing trim or baseboard','Trim or baseboard material was missing at the stated location.')
    ],
    'Floor covering': ISSUE_LIBRARY.Floors,
    'Operation':[
      issue('Difficult to operate','The selected component was difficult to operate at the stated location.'),
      issue('Not operating','The selected component did not operate at the stated location.')
    ],
    'Locks and hardware':[
      issue('Lock not operating','The lock did not operate at the stated location.'),
      issue('Loose hardware','Hardware was loose at the stated location.'),
      issue('Damaged hardware','Hardware was damaged at the stated location.')
    ],
    'Glass and seals':[
      issue('Cracked glass','Glass was cracked or damaged at the stated location.'),
      issue('Failed seal suspected','Cloudiness or condensation was visible between insulated glass panes at the stated location.'),
      issue('Loose glazing','Glazing was loose or insufficiently secured at the stated location.')
    ],
    'Frames and trim':[
      issue('Damaged frame or trim','The frame or trim was damaged at the stated location.'),
      issue('Deteriorated frame or trim','The frame or trim was deteriorated at the stated location.'),
      issue('Open joint','An open joint was visible at the frame or trim at the stated location.')
    ],
    'Screens':[
      issue('Missing screen','The screen was missing at the stated location.'),
      issue('Damaged screen','The screen was damaged at the stated location.'),
      issue('Loose screen','The screen was loose or did not fit properly at the stated location.')
    ],
    'Receptacles tested': ISSUE_LIBRARY.Electrical.filter(x=>/ground|polarity|receptacle/i.test(x[0])),
    'Polarity and grounding': ISSUE_LIBRARY.Electrical.filter(x=>/ground|polarity/i.test(x[0])),
    'GFCI/AFCI protection': ISSUE_LIBRARY.Electrical.filter(x=>/GFCI/i.test(x[0])),
    'Switches and lighting':[
      issue('Switch not operating','A switch did not operate as intended at the stated location.'),
      issue('Light not operating','A light did not operate at the stated location.'),
      issue('Damaged switch or fixture','A switch or light fixture was damaged at the stated location.')
    ],
    'Cover plates and visible wiring': ISSUE_LIBRARY.Electrical.filter(x=>/cover plate|exposed wiring/i.test(x[0])),
    'Sink and faucet': ISSUE_LIBRARY['Sink / Plumbing'].filter(x=>/leak|faucet|sealant|corrod/i.test(x[0])),
    'Sink drainage': ISSUE_LIBRARY['Sink / Plumbing'].filter(x=>/drain/i.test(x[0])),
    'Drainage': ISSUE_LIBRARY['Sink / Plumbing'].filter(x=>/drain/i.test(x[0])),
    'Supply and shutoffs': ISSUE_LIBRARY['Sink / Plumbing'].filter(x=>/leak|corrod/i.test(x[0])),
    'Toilet': ISSUE_LIBRARY.Fixtures.filter(x=>/toilet/i.test(x[0])),
    'Tub': ISSUE_LIBRARY.Fixtures.filter(x=>/tile|grout|caulk|leak/i.test(x[0])),
    'Shower': ISSUE_LIBRARY.Fixtures.filter(x=>/tile|grout|caulk|leak/i.test(x[0])),
    'Shower enclosure': ISSUE_LIBRARY.Fixtures.filter(x=>/enclosure|caulk/i.test(x[0])),
    'Tile and grout': ISSUE_LIBRARY.Fixtures.filter(x=>/tile|grout/i.test(x[0])),
    'Caulking and sealant': ISSUE_LIBRARY.Fixtures.filter(x=>/caulk/i.test(x[0])),
    'Foundation walls': ISSUE_LIBRARY.Foundation,
    'Vapor barrier': ISSUE_LIBRARY['Vapor Barrier'],
    'Vapor barrier coverage': ISSUE_LIBRARY['Vapor Barrier'],
    'Washer connections':[
      issue('Washer connection leakage','Leakage or moisture evidence was observed at a washer connection at the stated location.'),
      issue('Damaged washer connection','A washer connection was damaged or deteriorated at the stated location.')
    ],
    'Drain connection':[
      issue('Drain connection concern','The washer drain connection was loose, damaged, or improperly configured at the stated location.'),
      issue('Drain leakage','Leakage was observed at the washer drain connection at the stated location.')
    ],
    'Dryer connection':[
      issue('Dryer connection concern','The dryer connection was damaged, loose, or incomplete at the stated location.')
    ],
    'Dryer exhaust':[
      issue('Disconnected dryer exhaust','The dryer exhaust was disconnected at the stated location.'),
      issue('Damaged dryer exhaust','The dryer exhaust was damaged at the stated location.'),
      issue('Restricted dryer exhaust','The dryer exhaust appeared restricted at the stated location.'),
      issue('Improper dryer termination','The dryer exhaust termination was improper at the stated location.')
    ],
    'Panel identification':[issue('Missing panel identification','The electrical panel was not clearly identified at the stated location.')],
    'Deadfront cover':[issue('Damaged or missing deadfront','The panel deadfront was damaged, incomplete, or missing at the stated location.')],
    'Breakers / fuses':[issue('Improper breaker or fuse','A breaker or fuse concern was observed at the stated location.')],
    'Panel wiring':[issue('Panel wiring concern','A visible wiring concern was observed inside the panel at the stated location.')],
    'Grounding / bonding':[issue('Grounding or bonding concern','A grounding or bonding concern was observed at the stated location.')]
  };
  suggestions=function(component,type,item=''){
    if(type==='Final Walkthrough')return [];
    if(item)return I[item]||[];
    return [];
  };
  openIssuePicker=function(component,preferredItem='',itemKey=''){
    const r=cur().rooms.find(x=>x.id===activeRoom),items=issueItems(component,r);
    const selected=preferredItem&&items.includes(preferredItem)?preferredItem:(items[0]||component);
    pendingIssueItemKey=itemKey||'';pendingIssueComponent=component;pendingIssueItem=selected;
    show(`<h2>${esc(r.name)} · ${esc(component)}</h2><p class="muted">Choose the component where the issue was observed. Only realistic issues for that exact component are shown.</p><div class="quick" id="issueItemTabs">${items.map(i=>`<button class="issuebtn ${i===selected?'selected':''}" onclick="selectIssueItemV10('${escAttr(component)}','${escAttr(i)}',this)">${esc(i)}</button>`).join('')}</div><div class="search field"><input id="issueSearch" placeholder="Search issues for ${esc(selected)}" oninput="filterIssues()" spellcheck="true"></div><div id="issueChoices" class="issueGrid"></div>`);
    renderIssueChoicesV10(component,selected);
  };
  window.InspectAIIssuePresets={version:'19.3',byItem:I};
})();
