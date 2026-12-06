/* Starter knowledge dataset. Plain-language inspection guidance only.
   It does not reproduce the copyrighted IRC text and does not declare violations. */
window.WATSON_KNOWLEDGE_SEED = [
  {
    id: 'idaho-2018-irc-profile', kind: 'jurisdiction', title: 'Idaho residential code profile',
    area: 'General', component: 'Code reference', jurisdiction: 'Idaho', edition: '2018 IRC amended',
    section: 'State adoption profile',
    summary: 'Use the installed 2018 IRC reference profile for Idaho, subject to state and local amendments and the construction context.',
    guidance: 'Confirm the property jurisdiction, adopted amendments, permit history, and relevant construction date before treating an observation as a code violation.',
    recommendation: 'Describe the observed condition. Use “possible code concern” unless the applicable requirement has been verified.',
    keywords: ['idaho', 'irc', '2018', 'code', 'jurisdiction', 'amendments'],
    source: 'ICC Idaho adopted codes page', sourceUrl: 'https://codes.iccsafe.org/codes/Idaho',
    disclaimer: 'Reference aid only. Not a legal determination or substitute for the authority having jurisdiction.'
  },
  {
    id: 'irc-ch3-building-planning', title: 'Building planning reference', kind: 'irc-reference',
    area: 'Safety', component: 'Building planning', jurisdiction: 'Idaho', edition: '2018 IRC amended', section: 'Chapter 3',
    summary: 'Chapter 3 is the primary installed reference category for general building-planning and life-safety topics.',
    guidance: 'Use this category to locate guidance for guards, handrails, emergency escape, glazing, alarms, and similar planning concerns. Verify the specific section before citing a requirement.',
    recommendation: 'Report the actual observed condition and recommend evaluation or correction when warranted.',
    keywords: ['stairs', 'guards', 'handrails', 'egress', 'escape', 'glazing', 'smoke alarm', 'carbon monoxide'],
    aliases: ['life safety'], source: '2018 IRC index', sourceUrl: 'https://codes.iccsafe.org/content/IRC2018P7/index',
    disclaimer: 'Chapter-level reference only; verify the exact section and local amendments.'
  },
  {
    id: 'irc-ch4-foundations', title: 'Foundations reference', kind: 'irc-reference',
    area: 'Foundation', component: 'Foundation', jurisdiction: 'Idaho', edition: '2018 IRC amended', section: 'Chapter 4',
    summary: 'Chapter 4 is the installed reference category for residential foundations.',
    guidance: 'Document visible foundation materials, support conditions, movement indicators, moisture evidence, access limitations, and altered supports without assuming cause.',
    recommendation: 'Recommend qualified evaluation when significant movement, unsafe support, or unresolved water entry is observed.',
    keywords: ['foundation', 'footing', 'crawlspace', 'basement', 'pier', 'post', 'crack', 'support'],
    source: '2018 IRC index', sourceUrl: 'https://codes.iccsafe.org/content/IRC2018P7/index',
    disclaimer: 'Inspection guidance, not a structural diagnosis.'
  },
  {
    id: 'irc-ch5-floors', title: 'Floor systems reference', kind: 'irc-reference',
    area: 'Interior', component: 'Floors', jurisdiction: 'Idaho', edition: '2018 IRC amended', section: 'Chapter 5',
    summary: 'Chapter 5 is the installed reference category for residential floor construction.',
    guidance: 'Inspect accessible framing, supports, subfloor surfaces, alterations, deterioration, and apparent deflection. Record limitations separately.',
    recommendation: 'Recommend repair or further evaluation based on the observed condition and severity.',
    keywords: ['floor', 'joist', 'beam', 'subfloor', 'deflection', 'framing'], source: '2018 IRC index', sourceUrl: 'https://codes.iccsafe.org/content/IRC2018P7/index',
    disclaimer: 'Verify exact code provisions before citing.'
  },
  {
    id: 'irc-ch7-wall-covering', title: 'Wall covering reference', kind: 'irc-reference',
    area: 'Exterior', component: 'Wall covering', jurisdiction: 'Idaho', edition: '2018 IRC amended', section: 'Chapter 7',
    summary: 'Chapter 7 is the installed reference category for wall covering and related exterior protection.',
    guidance: 'Inspect visible siding, trim, penetrations, flashing, sealants, clearances, and signs of deterioration. Enter defects as issues rather than permanent checklist items.',
    recommendation: 'Recommend repair by a qualified contractor when the covering or water-management details are damaged or incomplete.',
    issueTitle: 'Exterior flashing or water-management concern', issueDescription: 'Visible flashing or exterior water-management details were incomplete, damaged, or improperly terminated at the selected location. The concealed condition and extent of any resulting moisture entry could not be determined during this visual inspection.',
      keywords: ['siding', 'trim', 'flashing', 'window flashing', 'door flashing', 'sealant', 'wall covering', 'exterior'], source: '2018 IRC index', sourceUrl: 'https://codes.iccsafe.org/content/IRC2018P7/index',
    disclaimer: 'Verify product instructions and local amendments.'
  },
  {
    id: 'irc-ch8-roof-ceiling', title: 'Roof-ceiling construction reference', kind: 'irc-reference',
    area: 'Attic', component: 'Roof structure', jurisdiction: 'Idaho', edition: '2018 IRC amended', section: 'Chapter 8',
    summary: 'Chapter 8 is the installed reference category for roof-ceiling construction.',
    guidance: 'Inspect accessible rafters or trusses, sheathing, connections, alterations, ventilation paths, and visible moisture indicators.',
    recommendation: 'Recommend qualified evaluation for damaged, altered, or apparently inadequate structural members.',
    keywords: ['attic', 'rafter', 'truss', 'sheathing', 'roof structure', 'ceiling'], source: '2018 IRC index', sourceUrl: 'https://codes.iccsafe.org/content/IRC2018P7/index',
    disclaimer: 'Do not infer structural failure from appearance alone.'
  },
  {
    id: 'irc-ch9-roof-assemblies', title: 'Roof assemblies reference', kind: 'irc-reference',
    area: 'Roof', component: 'Roof covering', jurisdiction: 'Idaho', edition: '2018 IRC amended', section: 'Chapter 9',
    summary: 'Chapter 9 is the installed reference category for roof assemblies.',
    guidance: 'Inspect visible covering, flashings, penetrations, drainage components, installation details, and access limitations.',
    recommendation: 'Describe the observed defect and recommend repair or specialist evaluation as appropriate.',
    issueTitle: 'Roof covering or flashing concern', issueDescription: 'A visible roof-covering, penetration, or flashing condition may reduce weather protection at the selected location. The concealed condition and extent of any moisture entry could not be determined during this visual inspection.',
      keywords: ['roof', 'shingle', 'roof flashing', 'penetration', 'underlayment', 'drainage'], source: '2018 IRC index', sourceUrl: 'https://codes.iccsafe.org/content/IRC2018P7/index',
    disclaimer: 'Verify exact section, manufacturer requirements, and amendments.'
  },
  {
    id: 'irc-ch15-exhaust', title: 'Exhaust systems reference', kind: 'irc-reference',
    area: 'Mechanical', component: 'Exhaust', jurisdiction: 'Idaho', edition: '2018 IRC amended', section: 'Chapter 15',
    summary: 'Chapter 15 is the installed reference category for exhaust systems.',
    guidance: 'Inspect accessible bathroom, kitchen, and clothes-dryer exhaust components and where they discharge.',
    recommendation: 'Recommend correction when exhaust is damaged, disconnected, restricted, or terminates at an inappropriate location.',
    keywords: ['exhaust', 'bath fan', 'dryer vent', 'range hood', 'attic discharge'], source: '2018 IRC index', sourceUrl: 'https://codes.iccsafe.org/content/IRC2018P7/index',
    disclaimer: 'Verify the exact applicable requirement before citing.'
  },
  {
    id: 'irc-ch20-water-heaters', title: 'Boilers and water heaters reference', kind: 'irc-reference',
    area: 'Utility / Mechanical', component: 'Water heater', jurisdiction: 'Idaho', edition: '2018 IRC amended', section: 'Chapter 20',
    summary: 'Chapter 20 is the installed mechanical reference category for boilers and water heaters.',
    guidance: 'Inspect accessible equipment, fuel or energy source, venting, T&P relief components, discharge piping, leakage, corrosion, and restraints where applicable.',
    recommendation: 'Recommend qualified service for unsafe, leaking, damaged, or improperly installed equipment.',
    keywords: ['water heater', 'boiler', 't&p', 'relief valve', 'discharge pipe', 'venting'], source: '2018 IRC index', sourceUrl: 'https://codes.iccsafe.org/content/IRC2018P7/index',
    disclaimer: 'Verify equipment listing, manufacturer instructions, and local amendments.'
  },
  {
    id: 'irc-ch24-fuel-gas', title: 'Fuel gas reference', kind: 'irc-reference',
    area: 'Utility / Mechanical', component: 'Fuel gas', jurisdiction: 'Idaho', edition: '2018 IRC amended', section: 'Chapter 24',
    summary: 'Chapter 24 is the installed reference category for residential fuel-gas systems.',
    guidance: 'Inspect visible piping, shutoffs, connectors, supports, appliance connections, combustion-air provisions, and venting without performing destructive testing.',
    recommendation: 'Recommend immediate qualified evaluation when an apparent gas-safety concern is observed.',
    keywords: ['gas', 'fuel', 'connector', 'shutoff', 'combustion air', 'vent'], source: '2018 IRC index', sourceUrl: 'https://codes.iccsafe.org/content/IRC2018P7/index',
    disclaimer: 'Safety reference only; follow emergency procedures for suspected gas leakage.'
  },
  {
    id: 'irc-ch25-33-plumbing', title: 'Plumbing reference group', kind: 'irc-reference',
    area: 'Plumbing', component: 'Plumbing', jurisdiction: 'Idaho', edition: '2018 IRC amended', section: 'Chapters 25-33',
    summary: 'Chapters 25 through 33 are the installed reference categories for plumbing administration, fixtures, water heaters, supply, drainage, vents, traps, and storm drainage.',
    guidance: 'Inspect accessible fixtures, supply and drain piping, supports, shutoffs, traps, venting indicators, drainage performance, and visible leakage.',
    recommendation: 'Recommend repair by a qualified plumbing professional for leakage, improper drainage, damage, or unsafe installation.',
    keywords: ['plumbing', 'fixture', 'supply', 'drain', 'waste', 'vent', 'trap', 'leak'], source: '2018 IRC index', sourceUrl: 'https://codes.iccsafe.org/content/IRC2018P7/index',
    disclaimer: 'Chapter-range reference only; verify the exact section.'
  },
  {
    id: 'irc-ch34-43-electrical', title: 'Electrical reference group', kind: 'irc-reference',
    area: 'Electrical', component: 'Electrical', jurisdiction: 'Idaho', edition: '2018 IRC amended', section: 'Chapters 34-43',
    summary: 'Chapters 34 through 43 are the installed reference categories for residential electrical systems.',
    guidance: 'Inspect accessible service equipment, panels, conductors, overcurrent protection, grounding and bonding, wiring methods, receptacles, luminaires, and appliance connections.',
    recommendation: 'Recommend evaluation or repair by a qualified electrician when unsafe or defective conditions are observed.',
    keywords: ['electrical', 'panel', 'breaker', 'fuse', 'grounding', 'bonding', 'receptacle', 'gfci', 'afci', 'wiring'], source: '2018 IRC index', sourceUrl: 'https://codes.iccsafe.org/content/IRC2018P7/index',
    disclaimer: 'Chapter-range reference only; verify the exact section and adopted electrical provisions.'
  }
];
