import { DiseaseId, DiseaseInfo } from '../types/poultry';

export const DISEASES: DiseaseInfo[] = [
  {
    id: 'normal',
    name: 'Normal / Healthy',
    shortName: 'Normal',
    category: 'Healthy',
    severity: 'Normal',
    quarantineRequired: false,
    summary: 'Firm olive-brown or khaki dropping topped with a clean white urate cap and minimal excess fluid.',
    description:
      'Healthy poultry droppings consist of digested fecal material (olive-brown to dark khaki) paired with a chalky white urate cap excreted from the kidneys. Note that once every 8–10 droppings, healthy birds also pass cecal droppings—smooth, caramel-to-chocolate brown pasty stools—which are normal.',
    causativeAgent: 'Normal gastrointestinal & renal physiology',
    transmissionRoutes: ['Non-infectious (healthy baseline)'],
    fecalCharacteristics:
      'Coiled or formed solid mass in medium olive-brown to earthy brown, crowned with a distinct white urate cap. No frank blood, neon green bile, or excessive frothy water.',
    swatchColors: ['#5E4934', '#7C6245', '#F4F4EE'],
    watchlistSymptoms: [
      'Alert posture, bright eyes, and active foraging or feeding',
      'Clean vent feathers without pasted chalk or wet staining',
      'Consistent water intake and steady egg production or weight gain',
    ],
    treatmentProtocols: [
      'No medical treatment required.',
      'Continue regular clean water, balanced ration, and routine litter dry-down checks.',
      'Re-screen if sudden watery diarrhea, blood, or lethargy appears in multiple birds.',
    ],
    preventionMeasures: [
      'Provide continuous fresh, clean drinking water and clean drinkers daily.',
      'Maintain dry, well-aerated litter and prevent feed spoilage or damp mold.',
      'Follow standard farm biosecurity and routine vaccination schedules.',
    ],
    keywords: ['healthy', 'normal', 'brown', 'white cap', 'urate', 'formed', 'firm', 'cecal'],
  },
  {
    id: 'coccidiosis',
    name: 'Coccidiosis',
    shortName: 'Coccidiosis',
    category: 'Parasitic',
    severity: 'Moderate',
    quarantineRequired: true,
    summary: 'Blood-tinged, crimson-streaked, or rusty-orange mucosal droppings caused by intestinal protozoa.',
    description:
      'Coccidiosis is a common, fast-spreading parasitic intestinal disease caused by Eimeria protozoa. It damages the intestinal lining and ceca, leading to bloody or orange-mucus droppings, poor nutrient absorption, dehydration, and mortality if untreated—especially in 3–8 week old chicks.',
    causativeAgent: 'Protozoan parasites of the genus Eimeria (e.g., E. tenella, E. necatrix, E. acervulina)',
    transmissionRoutes: [
      'Ingestion of sporulated oocysts from damp litter, soil, or contaminated feed/water',
      'Mechanical spread on boots, equipment, wild birds, and insects',
    ],
    fecalCharacteristics:
      'Bright red blood streaks, rust-orange intestinal mucosal shreds, or dark tarry-red cecal diarrhea mixed with soft brown stool.',
    swatchColors: ['#8B1E1E', '#B84A27', '#5E3A24'],
    watchlistSymptoms: [
      'Ruffled feathers, huddling together under heat or in corners, drooping wings',
      'Pale combs and wattles (anemia from intestinal bleeding)',
      'Reduced feed intake, sudden drop in growth, and soiled vent feathers',
    ],
    treatmentProtocols: [
      'Consult a veterinarian promptly for anticoccidial water therapy (e.g., Amprolium, Toltrazuril, or sulfonamides per veterinary dosing).',
      'Provide vitamin K and electrolytes in drinking water to support recovery and prevent dehydration.',
      'Isolate visibly weak birds and remove wet, caked litter around drinkers immediately.',
    ],
    preventionMeasures: [
      'Keep brooder and coop litter dry and crumbly; fix leaking nipple or bell drinkers immediately.',
      'Avoid overcrowding and maintain clean raised feeders to prevent fecal contamination.',
      'Use coccidiostat starter feeds or coccidiosis vaccines where recommended by your vet.',
    ],
    keywords: ['blood', 'red', 'crimson', 'rust', 'coccidiosis', 'mucus', 'eimeria', 'chicks', 'bloody'],
  },
  {
    id: 'newcastle',
    name: 'Newcastle Disease',
    shortName: 'Newcastle',
    category: 'Viral',
    severity: 'Critical',
    quarantineRequired: true,
    summary: 'Bright emerald-green watery diarrhea often accompanied by respiratory distress and neurological signs.',
    description:
      'Newcastle Disease (ND) is a highly contagious, notifiable viral infection affecting respiratory, digestive, and nervous systems. Virulent strains can cause sudden high mortality across unvaccinated flocks within days.',
    causativeAgent: 'Avian paramyxovirus serotype 1 (APMV-1)',
    transmissionRoutes: [
      'Aerosols from coughing/sneezing birds and respiratory secretions',
      'Fecal-oral contamination of feed, water, crates, footwear, and wild birds',
    ],
    fecalCharacteristics:
      'Profuse, watery bright apple-green to emerald-green diarrhea containing white urates and bile-stained fluid.',
    swatchColors: ['#2F7D3B', '#5CA443', '#ECEEE7'],
    watchlistSymptoms: [
      'Gasping, coughing, sneezing, nasal discharge, and swelling around eyes/neck',
      'Twisted neck (torticollis), tremors, circling, or wing/leg paralysis',
      'Sudden sharp drop in egg production with soft-shelled or misshapen eggs',
    ],
    treatmentProtocols: [
      'No specific antiviral cure exists; immediately quarantine the entire coop and stop all bird movement.',
      'Contact a licensed veterinarian and local agricultural/veterinary authorities immediately (notifiable disease).',
      'Provide supportive electrolytes and vitamins to unaffected pens; follow official biosecurity directives.',
    ],
    preventionMeasures: [
      'Maintain strict routine vaccination schedules (e.g., Hitchner B1, LaSota, or thermostable I-2 vaccines).',
      'Enforce footbaths, dedicated farm boots, and 14–21 day quarantine for any newly introduced birds.',
      'Restrict visitor access and prevent wild birds from entering poultry houses.',
    ],
    keywords: ['green', 'emerald', 'watery', 'newcastle', 'twisted neck', 'respiratory', 'viral', 'critical'],
  },
  {
    id: 'gumboro',
    name: 'Infectious Bursal Disease (Gumboro)',
    shortName: 'Gumboro',
    category: 'Viral',
    severity: 'Critical',
    quarantineRequired: true,
    summary: 'Profuse chalky-white, milky watery diarrhea that mats around the vent in young growing chickens.',
    description:
      'Infectious Bursal Disease (IBD / Gumboro) targets the bursa of Fabricius—the primary immune organ in young chickens (typically 3–6 weeks old). It causes acute dehydration, kidney urate overload, severe immunosuppression, and rapid flock losses.',
    causativeAgent: 'Infectious Bursal Disease Virus (Avibirnavirus)',
    transmissionRoutes: [
      'Direct fecal-oral contact with infected droppings',
      'Highly resilient virus persisting on contaminated litter, feed bags, darkling beetles, and equipment',
    ],
    fecalCharacteristics:
      'Abundant, watery chalky-white or milky-cream mucoid diarrhea with little brown solid fecal matter, staining vent feathers white.',
    swatchColors: ['#F2F3EE', '#D9DDD2', '#A8AF9E'],
    watchlistSymptoms: [
      'Sudden depression, trembling, ruffled feathers, and birds pecking at their own vents',
      'Severe dehydration, reluctance to walk, and prostration',
      'Rapid spike in mortality between 3 and 6 weeks of age',
    ],
    treatmentProtocols: [
      'No direct antiviral cure; immediately isolate affected houses and call a poultry veterinarian.',
      'Supply oral rehydration electrolytes, glucose, and kidney-flushing supportive care as advised by a vet.',
      'Do not stress birds with unnecessary handling; maintain warm, draft-free housing.',
    ],
    preventionMeasures: [
      'Vaccinate chicks according to maternal antibody timing and regional IBD strain risk.',
      'Thoroughly clean, wash, and disinfect coops with virucidal disinfectants between batches (virus resists standard soaps).',
      'Practice all-in/all-out flock management with adequate downtime between flocks.',
    ],
    keywords: ['white', 'chalky', 'milky', 'watery', 'gumboro', 'ibd', 'bursal', 'vent', 'young'],
  },
  {
    id: 'salmonellosis',
    name: 'Salmonellosis',
    shortName: 'Salmonellosis',
    category: 'Bacterial',
    severity: 'Severe',
    quarantineRequired: true,
    summary: 'Pasty chalk-white (Pullorum) or sulfur-yellow/mustard greenish diarrhea with vent pasting.',
    description:
      'Avian salmonellosis—including Pullorum Disease (S. pullorum) in chicks and Fowl Typhoid (S. gallinarum) in older birds—is a serious bacterial infection affecting the digestive tract, liver, and reproductive organs.',
    causativeAgent: 'Salmonella enterica serovars Pullorum, Gallinarum, or Enteritidis/Typhimurium',
    transmissionRoutes: [
      'Vertical transmission from infected breeder hens through hatching eggs',
      'Horizontal spread via droppings, contaminated feed/water, and rodents',
    ],
    fecalCharacteristics:
      'Sticky chalky-white diarrhea pasting around the chick vent (Pullorum) or watery sulfur-yellow to mustard-ochre diarrhea (Fowl Typhoid).',
    swatchColors: ['#D4A024', '#EAE6CF', '#8A6F2A'],
    watchlistSymptoms: [
      'Chicks huddling near heat with pasted white vents, shrill chirping, and weakness',
      'Pale or shrunken combs, loss of appetite, and high thirst',
      'Drop in egg production, hatchability, and occasional joint swelling',
    ],
    treatmentProtocols: [
      'Consult a veterinarian for targeted bacterial sensitivity testing and prescribed antibiotic therapy.',
      'Separate sick birds immediately; keep water lines sanitized and provide probiotics after vet-directed treatment.',
      'Practice strict handwashing—certain Salmonella serovars are zoonotic (can infect humans).',
    ],
    preventionMeasures: [
      'Source day-old chicks exclusively from certified Salmonella-free hatcheries.',
      'Implement aggressive rodent and fly control around feed stores and coops.',
      'Disinfect incubators, drinkers, and egg trays thoroughly and avoid feeding raw/contaminated eggshells.',
    ],
    keywords: ['yellow', 'sulfur', 'mustard', 'white', 'pasty', 'salmonella', 'pullorum', 'typhoid', 'vent'],
  },
  {
    id: 'ecoli',
    name: 'E. coli Infection',
    shortName: 'E. coli',
    category: 'Bacterial',
    severity: 'Moderate',
    quarantineRequired: false,
    summary: 'Frothy, foamy yellow-tan or greenish-brown mucoid droppings often linked to dirty water or stress.',
    description:
      'Avian colibacillosis is caused by pathogenic Escherichia coli. It frequently develops as a secondary infection following ammonia buildup, damp litter, contaminated drinking water, or viral respiratory stress.',
    causativeAgent: 'Avian Pathogenic Escherichia coli (APEC)',
    transmissionRoutes: [
      'Contaminated drinking water, dirty nipple lines, or fecal-soiled feed',
      'Inhalation of dusty, ammonia-heavy coop air or entry via yolk sac in newborn chicks',
    ],
    fecalCharacteristics:
      'Foamy or bubbly yellowish-tan to olive-yellow watery droppings with excess mucus and foul odor.',
    swatchColors: ['#B79E4C', '#8F8A47', '#E3DAB0'],
    watchlistSymptoms: [
      'Lethargy, ruffled feathers, swollen belly or navel (omphalitis in chicks)',
      'Mild sneezing/rattling breathing if respiratory air sacs are involved',
      'Uneven flock size, soiled vents, and reduced feed conversion',
    ],
    treatmentProtocols: [
      'Have a veterinarian confirm bacterial involvement before selecting a targeted antibiotic.',
      'Immediately flush and sanitize water lines/drinkers and switch to clean, safe water.',
      'Improve coop ventilation to clear ammonia and replace wet litter around waterers.',
    ],
    preventionMeasures: [
      'Sanitize water tanks and pipes regularly; scrub open drinkers daily.',
      'Maintain good airflow without cold drafts to keep ammonia levels minimal.',
      'Collect hatching eggs cleanly and sanitize nests regularly.',
    ],
    keywords: ['foamy', 'frothy', 'bubbles', 'yellow', 'tan', 'ecoli', 'colibacillosis', 'mucus', 'water'],
  },
  {
    id: 'avian_influenza',
    name: 'Avian Influenza',
    shortName: 'Avian Flu',
    category: 'Viral',
    severity: 'Critical',
    quarantineRequired: true,
    summary: 'Dark greenish-black or blood-tinged watery diarrhea with sudden mortality and swollen, darkened combs.',
    description:
      'Highly Pathogenic Avian Influenza (HPAI) is a severe, rapidly fatal viral disease and a top-priority notifiable agricultural emergency. It causes systemic organ failure, severe hemorrhaging, and rapid flock death.',
    causativeAgent: 'Influenza A virus (H5 / H7 and other avian subtypes)',
    transmissionRoutes: [
      'Direct contact with migratory wild waterfowl, shared water sources, or infected poultry',
      'Airborne droplets, feces, contaminated vehicles, crates, and clothing',
    ],
    fecalCharacteristics:
      'Dark olive-black, hemorrhagic red-black, or watery bright-green diarrhea with heavy wet sheen.',
    swatchColors: ['#222D21', '#4A1D1B', '#3E5734'],
    watchlistSymptoms: [
      'Sudden unexplained death of multiple birds without prior warning signs',
      'Purple/bluish swollen combs, wattles, and hemorrhages on shanks/legs',
      'Severe facial swelling, nasal discharge, coughing, and severe neurological collapse',
    ],
    treatmentProtocols: [
      'DO NOT transport birds, eggs, or litter off the farm. Lock down the premises immediately.',
      'Report immediately to local veterinary authorities and national animal health officials.',
      'Wear protective mask, gloves, and boots if handling dead birds; Avian Influenza poses zoonotic risks.',
    ],
    preventionMeasures: [
      'Zero contact between domestic poultry and wild waterfowl or open ponds.',
      'Strict perimeter biosecurity: netting over runs, disinfection gates, and restricted visitor access.',
      'Never introduce birds from live markets without rigorous quarantine and veterinary clearance.',
    ],
    keywords: ['avian influenza', 'bird flu', 'hpai', 'black', 'dark', 'hemorrhagic', 'purple comb', 'critical'],
  },
  {
    id: 'parasites',
    name: 'Internal Parasites / Worms',
    shortName: 'Worms / Parasites',
    category: 'Parasitic',
    severity: 'Moderate',
    quarantineRequired: false,
    summary: 'Pale ochre mucoid droppings sometimes showing visible spaghetti-like roundworms or tapeworm segments.',
    description:
      'Internal helminths—including large roundworms (Ascaridia galli), cecal worms (Heterakis), and tapeworms—compete for nutrients, irritate the gut lining, and reduce egg production and weight gain, especially in free-range birds.',
    causativeAgent: 'Nematodes (Ascaridia, Capillaria, Heterakis) and Cestodes (tapeworms)',
    transmissionRoutes: [
      'Ingestion of worm eggs from contaminated soil or litter',
      'Eating intermediate hosts such as earthworms, slugs, beetles, and flies',
    ],
    fecalCharacteristics:
      'Soft pale tan or ochre-brown mucoid droppings containing visible white/cream thread-like worms or flat rice-like segments.',
    swatchColors: ['#9E8358', '#EDE7D3', '#7A613E'],
    watchlistSymptoms: [
      'Weight loss despite normal or increased appetite ("light" breast keel)',
      'Pale combs, dull plumage, reduced egg size or production',
      'Occasional visible worms in fresh morning droppings',
    ],
    treatmentProtocols: [
      'Administer an appropriate veterinary poultry dewormer (e.g., fenbendazole, levamisole, or praziquantel for tapeworms) following egg-withdrawal guidelines.',
      'Repeat deworming on vet schedule to break the parasite egg cycle.',
      'Provide vitamin supplementation after deworming to restore gut recovery.',
    ],
    preventionMeasures: [
      'Rotate outdoor pasture runs and avoid standing puddles or muddy patches.',
      'Remove droppings regularly and replace top litter layers to lower worm egg buildup.',
      'Control flies, beetles, and snails around the coop.',
    ],
    keywords: ['worms', 'parasites', 'roundworm', 'tapeworm', 'strands', 'segments', 'tan', 'mucus', 'weight loss'],
  },
  {
    id: 'nutritional',
    name: 'Nutritional Deficiency',
    shortName: 'Nutritional',
    category: 'Nutritional',
    severity: 'Mild',
    quarantineRequired: false,
    summary: 'Watery, pale bleached tan or feed-flecked droppings caused by diet imbalance, excess heat water intake, or salt/protein issues.',
    description:
      'Non-infectious digestive upsets and nutritional imbalances—such as sudden feed changes, excessive dietary salt/protein, heat-stress over-drinking, vitamin A/E/B deficiencies, or moldy grain—alter stool consistency and color without an active contagious pathogen.',
    causativeAgent: 'Ration imbalance, mycotoxins, electrolyte/water overconsumption, or sudden feed switch',
    transmissionRoutes: ['Non-infectious (dietary / environmental management)'],
    fecalCharacteristics:
      'Pale sandy-tan, bleached gray-white, or watery droppings containing visible undigested feed particles.',
    swatchColors: ['#B6A27E', '#D5C7AC', '#E7E4D8'],
    watchlistSymptoms: [
      'Increased water intake during hot weather leading to wet litter',
      'Undigested grain fragments visible in stools or slow feathering',
      'Normal flock alertness without fever, respiratory gasping, or sudden mortality',
    ],
    treatmentProtocols: [
      'Inspect feed bags for dampness, caking, or mold odor; discard spoiled feed immediately.',
      'Provide clean cool water and transition feed formulas gradually over 5–7 days.',
      'Supplement balanced poultry multivitamins and insoluble grit (for whole-grain diets) as advised.',
    ],
    preventionMeasures: [
      'Store feed in dry, elevated, rodent-proof containers and use within recommended shelf life.',
      'Match starter, grower, and layer rations to bird age and production stage.',
      'Ensure adequate shade and ventilation during hot weather to curb heat-induced flushing.',
    ],
    keywords: ['nutritional', 'feed', 'undigested', 'pale', 'watery', 'diet', 'vitamin', 'mild', 'heat'],
  },
];

export const DISEASE_MAP: Record<DiseaseId, DiseaseInfo> = DISEASES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<DiseaseId, DiseaseInfo>
);
