import { LanguageCode } from '../types/poultry';

export type BiosecurityCategory =
  | 'Perimeter & Access'
  | 'Coop & Litter'
  | 'Water & Feed'
  | 'Quarantine & Flock Health';

export type BiosecurityFrequency = 'Daily' | 'Weekly' | 'Per Batch' | 'Ongoing';

export interface BiosecurityItem {
  id: string;
  category: BiosecurityCategory;
  frequency: BiosecurityFrequency;
  title: Record<LanguageCode, string>;
  tip: Record<LanguageCode, string>;
  keywords: string[];
}

export const BIOSECURITY_STORAGE_KEY = 'poultryscan_biosecurity_checked';

export function loadCheckedBiosecurityIds(): string[] {
  try {
    const raw = localStorage.getItem(BIOSECURITY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export const BIOSECURITY_CATEGORIES: BiosecurityCategory[] = [
  'Perimeter & Access',
  'Coop & Litter',
  'Water & Feed',
  'Quarantine & Flock Health',
];

export const BIOSECURITY_CATEGORY_LABELS: Record<BiosecurityCategory, Record<LanguageCode, string>> = {
  'Perimeter & Access': {
    en: 'Perimeter & Access',
    sw: 'Mpaka na Kuingia',
  },
  'Coop & Litter': {
    en: 'Coop & Litter',
    sw: 'Banda na Matandiko',
  },
  'Water & Feed': {
    en: 'Water & Feed',
    sw: 'Maji na Chakula',
  },
  'Quarantine & Flock Health': {
    en: 'Quarantine & Flock Health',
    sw: 'Karantini na Afya ya Kuku',
  },
};

export const BIOSECURITY_FREQUENCY_LABELS: Record<BiosecurityFrequency, Record<LanguageCode, string>> = {
  Daily: {
    en: 'Daily',
    sw: 'Kila Siku',
  },
  Weekly: {
    en: 'Weekly',
    sw: 'Kila Wiki',
  },
  'Per Batch': {
    en: 'Per Batch',
    sw: 'Kila Kundi',
  },
  Ongoing: {
    en: 'Ongoing',
    sw: 'Kila Wakati',
  },
};

export const BIOSECURITY_ITEMS: BiosecurityItem[] = [
  {
    id: 'footbath-disinfectant',
    category: 'Perimeter & Access',
    frequency: 'Daily',
    title: {
      en: 'Maintain active disinfectant footbaths at every coop entrance',
      sw: 'Weka maji ya dawa ya kukanyaga kwenye kila mlango wa banda',
    },
    tip: {
      en: 'Scrub organic mud or droppings off boots before stepping in, and refresh disinfectant solution every 2–3 days or whenever visibly cloudy so pathogens are neutralized.',
      sw: 'Safisha matope au kinyesi kwenye viatu kabla ya kukanyaga dawa, na badilisha dawa kila baada ya siku 2–3 au inapochafuka.',
    },
    keywords: ['footbath', 'boots', 'disinfectant', 'entrance', 'door', 'shoes', 'sanitation', 'dawa', 'viatu'],
  },
  {
    id: 'dedicated-boots-clothing',
    category: 'Perimeter & Access',
    frequency: 'Ongoing',
    title: {
      en: 'Use farm-dedicated boots and coveralls inside poultry houses',
      sw: 'Tumia viatu na nguo maalum za shambani unapoingia bandani',
    },
    tip: {
      en: 'Never wear street shoes or clothing worn at live bird markets or neighboring farms inside your coop. Keep clean slip-on boots right at the coop threshold.',
      sw: 'Usivae viatu vya mtaani au vilivyotoka sokoni ndani ya banda. Tenga viatu maalum vya bandani pekee.',
    },
    keywords: ['boots', 'coveralls', 'clothing', 'visitors', 'market', 'cross-contamination', 'nguo', 'wageni'],
  },
  {
    id: 'visitor-vehicle-restriction',
    category: 'Perimeter & Access',
    frequency: 'Ongoing',
    title: {
      en: 'Restrict non-essential visitors and keep delivery vehicles outside',
      sw: 'Zuia wageni wasio wa lazima na magari ya mizigo kuingia karibu na mabanda',
    },
    tip: {
      en: 'Log all essential visitors, require handwashing and clean footwear, and park feed or egg collection trucks away from coop air intakes and manure zones.',
      sw: 'Weka daftari la wageni muhimu, wahitaji kunawa mikono na kuvaa viatu safi, na egesha magari mbali na mabanda.',
    },
    keywords: ['visitors', 'vehicles', 'trucks', 'log', 'gate', 'fence', 'traffic', 'magari', 'wageni'],
  },
  {
    id: 'wild-bird-rodent-exclusion',
    category: 'Perimeter & Access',
    frequency: 'Weekly',
    title: {
      en: 'Seal coop mesh against wild birds, rodents, and stray animals',
      sw: 'Ziba nyavu za banda kuzuia ndege pori, panya, na wanyama wengine',
    },
    tip: {
      en: 'Inspect wire mesh, eaves, and door gaps weekly for holes. Wild waterfowl and sparrows carry Avian Influenza and mites, while rodents spread Salmonella.',
      sw: 'Kagua nyavu na mapengo kila wiki. Ndege pori huleta mafua ya ndege na panya hueneza Salmonella.',
    },
    keywords: ['wild birds', 'rodents', 'rats', 'mice', 'mesh', 'netting', 'avian influenza', 'salmonella', 'panya', 'ndege'],
  },
  {
    id: 'dry-litter-management',
    category: 'Coop & Litter',
    frequency: 'Daily',
    title: {
      en: 'Keep bedding dry and remove wet caked litter around drinkers',
      sw: 'Weka matandiko makavu na ondoa sehemu zilizolowana karibu na vyombo vya maji',
    },
    tip: {
      en: 'Damp, crusted litter triggers coccidia oocyst sporulation and raises ammonia burns. Stir dry shavings and replace wet patches daily.',
      sw: 'Matandiko mabichi huchochea Coccidiosis na harufu kali ya amonia. Geuza na uondoe matandiko yaliyolowana kila siku.',
    },
    keywords: ['litter', 'bedding', 'shavings', 'wet', 'moisture', 'coccidiosis', 'ammonia', 'matandiko', 'unyevu'],
  },
  {
    id: 'all-in-all-out-cleaning',
    category: 'Coop & Litter',
    frequency: 'Per Batch',
    title: {
      en: 'Follow All-In / All-Out deep cleaning and 14-day coop rest',
      sw: 'Safisha banda lote kwa kina na liache wazi siku 14 kabla ya kundi jipya',
    },
    tip: {
      en: 'Remove all old litter, scrub walls and equipment with detergent, rinse, apply broad-spectrum disinfectant, and leave the house empty for 2 weeks before restocking.',
      sw: 'Ondoa mbolea yote, sugua kuta na vifaa kwa sabuni, puliza dawa ya kuua wadudu, na liache banda likauke wiki 2.',
    },
    keywords: ['all-in', 'all-out', 'deep clean', 'detergent', 'rest', 'downtime', 'batch', 'disinfect', 'usafi'],
  },
  {
    id: 'ventilation-ammonia-control',
    category: 'Coop & Litter',
    frequency: 'Daily',
    title: {
      en: 'Check cross-ventilation and eliminate stale air or ammonia odor',
      sw: 'Hakikisha hewa safi inapita vizuri bila harufu kali ya amonia',
    },
    tip: {
      en: 'Adjust side curtains according to wind and temperature so birds get fresh oxygen without cold drafts. If you smell ammonia at bird height, air quality is harming respiratory defenses.',
      sw: 'Rekebisha mapazia kulingana na upepo na joto. Harufu ya amonia hudhoofisha mfumo wa upumuaji wa kuku.',
    },
    keywords: ['ventilation', 'air', 'curtains', 'ammonia', 'respiratory', 'draft', 'hewa', 'mapazia'],
  },
  {
    id: 'drinker-sanitization',
    category: 'Water & Feed',
    frequency: 'Daily',
    title: {
      en: 'Scrub and sanitize drinkers daily to eliminate biofilm',
      sw: 'Sugua na safisha vyombo vya maji kila siku kuondoa utelezi',
    },
    tip: {
      en: 'Slimy biofilm inside bell drinkers or nipples harbors E. coli and Salmonella. Wash with a dedicated brush and clean water daily, and flush water lines between flocks.',
      sw: 'Utelezi ndani ya vyombo vya maji huhifadhi bakteria wa E. coli na Salmonella. Sugua kwa brashi safi kila siku.',
    },
    keywords: ['water', 'drinkers', 'biofilm', 'ecoli', 'salmonella', 'nipples', 'wash', 'maji', 'vyombo'],
  },
  {
    id: 'clean-water-source',
    category: 'Water & Feed',
    frequency: 'Ongoing',
    title: {
      en: 'Provide treated, potable drinking water protected from sun and dust',
      sw: 'Toa maji safi yaliyotibiwa na kuyahifadhi mbali na jua au vumbi',
    },
    tip: {
      en: 'Cover overhead tanks to stop algae growth and fecal contamination. Sanitize untreated surface or borehole water appropriately before birds drink.',
      sw: 'Funika matangi ya maji kuzuia mwani na uchafu. Hakikisha maji ni salama kwa kunywa.',
    },
    keywords: ['water', 'tank', 'algae', 'sanitized', 'drinking', 'potable', 'maji', 'tangi'],
  },
  {
    id: 'elevated-rodent-proof-feed',
    category: 'Water & Feed',
    frequency: 'Ongoing',
    title: {
      en: 'Store feed bags off the floor on pallets in sealed containers',
      sw: 'Hifadhi mifuko ya chakula juu ya mbao kwenye chumba kilichofungwa vizuri',
    },
    tip: {
      en: 'Keep feed 15 cm off concrete floors and away from walls to prevent moisture wicking, mold/mycotoxins, and rodent droppings. Clean up spilled feed promptly.',
      sw: 'Weka chakula juu ya chaga mbali na ukuta kuzuia ukungu na uchafu wa panya. Zoa chakula kilichomwagika mara moja.',
    },
    keywords: ['feed', 'pallets', 'mold', 'mycotoxin', 'storage', 'spills', 'rodents', 'chakula', 'ukungu'],
  },
  {
    id: 'quarantine-new-birds',
    category: 'Quarantine & Flock Health',
    frequency: 'Per Batch',
    title: {
      en: 'Quarantine newly purchased or returning birds for 21 days',
      sw: 'Tenga kuku wapya au waliorudi kwa siku 21 kabla ya kuwachanganya',
    },
    tip: {
      en: 'House new stock in an isolated pen at least 30 meters from existing birds and tend them last each day. Monitor appetite, breathing, and droppings before mixing.',
      sw: 'Weka kuku wapya kwenye banda la karantini mbali na kuku wa zamani na wahudumie mwisho kila siku.',
    },
    keywords: ['quarantine', 'new birds', 'isolation', '21 days', 'introduction', 'flock', 'karantini', 'kuku wapya'],
  },
  {
    id: 'isolate-sick-birds',
    category: 'Quarantine & Flock Health',
    frequency: 'Daily',
    title: {
      en: 'Isolate lethargic or scouring birds immediately during morning checks',
      sw: 'Tenga kuku waliodhoofika au wanaoharisha mara moja wakati wa ukaguzi',
    },
    tip: {
      en: 'Observe healthy pens first and sick/quarantine pens last. Moving ruffled, coughing, or blood-scouring birds promptly limits pathogen shedding across the flock.',
      sw: 'Kagua mabanda yenye afya kwanza. Kumtenga kuku mgonjwa mapema hupunguza maambukizi kwa wengine.',
    },
    keywords: ['sick birds', 'isolate', 'scouring', 'bloody droppings', 'lethargy', 'culling', 'wagonjwa', 'kutenga'],
  },
  {
    id: 'safe-mortality-disposal',
    category: 'Quarantine & Flock Health',
    frequency: 'Daily',
    title: {
      en: 'Remove and safely bury, compost, or incinerate mortalities promptly',
      sw: 'Ondoa mizoga mara moja na uzike kwa kina, choma, au weka kwenye shimo salama',
    },
    tip: {
      en: 'Never leave dead birds in or outside the coop where dogs, scavengers, or flies can drag infection back into pens. Disinfect hands and tools afterward.',
      sw: 'Usitupe mizoga ovyo karibu na banda ambapo mbwa au nzi wanaweza kusambaza magonjwa.',
    },
    keywords: ['mortality', 'dead birds', 'carcass', 'burial', 'incinerate', 'compost', 'flies', 'mizoga'],
  },
  {
    id: 'vaccination-cold-chain',
    category: 'Quarantine & Flock Health',
    frequency: 'Ongoing',
    title: {
      en: 'Keep vaccinations on schedule and protect live vaccines with cold chain',
      sw: 'Fuata ratiba ya chanjo na tunza chanjo hai kwenye baridi (cold chain)',
    },
    tip: {
      en: 'Protect Newcastle, Gumboro, and Fowl Pox vaccines from heat and sunlight, use chlorine-free water for oral doses, and record batch numbers and dates.',
      sw: 'Linda chanjo za Mdondo na Gumboro dhidi ya joto na jua, tumia maji yasiyo na klorini, na andika tarehe zote.',
    },
    keywords: ['vaccine', 'vaccination', 'newcastle', 'gumboro', 'cold chain', 'schedule', 'chanjo'],
  },
];
