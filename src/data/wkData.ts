import heroLutonHeatingImg from '../assets/images/hero_luton_heating_1795624473114.jpg';
import upscaledBaxiPcbImg from '../assets/images/upscaled_baxi_pcb_1795672723407.jpg';
import upscaledBoilerInstallImg from '../assets/images/upscaled_boiler_install_1795672723722.jpg';
import upscaledWorcesterServiceImg from '../assets/images/upscaled_worcester_service_1795672723716.jpg';
import upscaledManometerTestImg from '../assets/images/upscaled_manometer_test_1795672728856.jpg';
import upscaledTribuneCylinderImg from '../assets/images/upscaled_tribune_cylinder_clean_1795672768196.jpg';
import upscaledDiverterCheckImg from '../assets/images/upscaled_diverter_check_1795672729966.jpg';

export type ServiceId =
  | 'emergency-boiler-repair'
  | 'new-boiler-installation'
  | 'boiler-service-cp12'
  | 'heating-powerflush-controls'
  | 'general-plumbing-cylinders';

export type SlotId = 'morning' | 'midday' | 'afternoon' | 'urgent';

export type BookingStatus = 'pending' | 'confirmed' | 'dispatched' | 'completed' | 'cancelled';

export interface BookingRecord {
  id: string;
  reference: string;
  serviceId: ServiceId;
  serviceName: string;
  date: string;
  slotId: SlotId;
  slotLabel: string;
  isUrgent: boolean;
  customerName: string;
  phone: string;
  email: string;
  postcode: string;
  addressLine?: string;
  notes: string;
  propertySummary?: string;
  estimatedMin: number;
  estimatedMax: number;
  status: BookingStatus;
  etaMinutes?: number;
  etaWindow?: string;
  etaOrigin?: string;
  etaDistanceText?: string;
  engineerNote?: string;
  dispatchedAt?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SlotLockRecord {
  id: string;
  date: string;
  slotId: SlotId;
  bookingId: string;
  isUrgent: boolean;
  status: 'booked' | 'completed' | 'cancelled';
}

export const BRAND = {
  name: 'WK Heating & Plumbing',
  phoneDisplay: '07930 000505',
  phoneHref: 'tel:+447930000505',
  whatsappNumber: '447930000505',
  email: 'wkheatingandplumbing@gmail.com',
  gasSafeNumber: '954821',
  primaryCorridor:
    'Milton Keynes · Luton · Dunstable · Hemel Hempstead · Leighton Buzzard · Redbourn · Hitchin',
  basePostcode: 'LU1',
  heroImage: heroLutonHeatingImg,
  logoImage: '/assets/aistudio/image_826dfd6e.png',
} as const;

export interface ServiceItem {
  id: ServiceId;
  number: string;
  title: string;
  shortTitle: string;
  summary: string;
  description: string;
  priceFrom: number;
  priceTypicalMax: number;
  responseTag: string;
  warranty: string;
  image: string;
  imageAlt: string;
  highlights: string[];
  brands?: string[];
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'emergency-boiler-repair',
    number: '01',
    title: '2-Hour Emergency Boiler Repair & Breakdowns',
    shortTitle: 'Emergency Boiler Repair',
    summary: 'Rapid fault diagnostics across Luton LU1–LU4 and surrounding Bedfordshire towns with common boiler parts carried on the van.',
    description:
      'No heating, no hot water, locking out with an error code, or leaking condensate? Our Luton Gas Safe engineers prioritise emergency breakdowns with a 2-hour response target and transparent fixed-rate diagnostics.',
    priceFrom: 95,
    priceTypicalMax: 240,
    responseTag: '2-Hour Emergency Target',
    warranty: '12-Month Repair Guarantee',
    image: upscaledBaxiPcbImg,
    imageAlt: 'WK Heating & Plumbing engineer replacing a genuine Baxi PCB board during an emergency boiler breakdown repair',
    highlights: [
      'Same-day fault finding on combi, system & regular boilers',
      'Genuine PCB, diverter valve, fan, pump & ignition spares',
      'Gas tightness & combustion analyser safety verification',
      'No hidden callout surcharges — upfront quote before parts',
    ],
    brands: ['Worcester Bosch', 'Vaillant', 'Viessmann', 'Ideal', 'Baxi'],
  },
  {
    id: 'new-boiler-installation',
    number: '02',
    title: 'New Combi & System Boiler Installations',
    shortTitle: 'New Boiler Installation',
    summary: 'A-rated condensing boiler swaps and system conversions with up to 10–12 year manufacturer-backed warranties.',
    description:
      'Engineered to last with clean symmetrical copper pipework, magnetic system filtration, chemical flush, and Gas Safe Building Regulations registration included as standard.',
    priceFrom: 1850,
    priceTypicalMax: 3450,
    responseTag: 'Next-Day Installs Available',
    warranty: 'Up to 12-Year Manufacturer Warranty',
    image: upscaledBoilerInstallImg,
    imageAlt: 'New wall-hung condensing boiler installation with precision copper pipework and flue commissioning',
    highlights: [
      'Worcester Bosch, Vaillant, Viessmann, Ideal & Baxi specialists',
      'Magnetic system filter, scale reducer & smart thermostat setup',
      'Full flue analysis, U-gauge pressure check & Benchmark logbook',
      'Old boiler & packaging safely removed and recycled',
    ],
    brands: ['Worcester Bosch', 'Vaillant', 'Viessmann', 'Ideal', 'Baxi'],
  },
  {
    id: 'boiler-service-cp12',
    number: '03',
    title: 'Annual Boiler Servicing & Landlord CP12 Certificates',
    shortTitle: 'Boiler Service & CP12',
    summary: 'Thorough Gas Safe annual servicing to protect manufacturer warranties plus digital CP12 landlord certificates.',
    description:
      'Keep your boiler efficient, safe, and warranty-compliant. Landlords across Luton, Dunstable, and Milton Keynes receive digital CP12 PDF certificates immediately upon completion.',
    priceFrom: 75,
    priceTypicalMax: 135,
    responseTag: 'Same-Week & Multi-Property Slots',
    warranty: 'Official Gas Safe Digital Certificate',
    image: upscaledWorcesterServiceImg,
    imageAlt: 'Worcester Bosch combi boiler undergoing annual Gas Safe service inspection in a Luton home',
    highlights: [
      'Full flue gas combustion analysis & operating pressure test',
      'Heat exchanger, condensate trap & burner seal inspection',
      'Combined Boiler Service + Landlord CP12 bundle discounts',
      'Automated annual renewal reminder for local landlords',
    ],
  },
  {
    id: 'heating-powerflush-controls',
    number: '04',
    title: 'Central Heating Powerflushing, Smart Thermostats & Radiators',
    shortTitle: 'Powerflushing & Controls',
    summary: 'Restore cold radiators, remove black iron-oxide sludge, and upgrade to Hive, Nest, or Tado smart zoning.',
    description:
      'Sludge buildup cuts radiator output and destroys boiler pumps and plate heat exchangers. We powerflush heating circuits, balance every radiator, install TRVs, and wire weather-compensating smart controls.',
    priceFrom: 165,
    priceTypicalMax: 580,
    responseTag: 'Boost Heat Output by up to 30%',
    warranty: 'Inhibitor Protected Systems',
    image: upscaledManometerTestImg,
    imageAlt: 'Gas Safe boiler pressure testing with U-gauge manometer and insulated copper heating pipes',
    highlights: [
      'High-velocity powerflush with magnetic sludge capture',
      'Sentinel / Fernox corrosion inhibitor dosing & TDS testing',
      'Hive, Google Nest, Tado & Honeywell smart thermostat wiring',
      'Designer radiator installations & thermostatic valve upgrades',
    ],
  },
  {
    id: 'general-plumbing-cylinders',
    number: '05',
    title: 'General Plumbing, Leak Detection & Unvented Hot Water Cylinders',
    shortTitle: 'Plumbing & Unvented Cylinders',
    summary: 'G3-certified unvented cylinder installations, mains pressure boosts, pipe leak repairs, and zone valve replacements.',
    description:
      'From Range Tribune HE unvented cylinders delivering high-pressure showers across multi-bathroom homes to urgent burst pipe isolations, tap swaps, and motorised valve replacements.',
    priceFrom: 85,
    priceTypicalMax: 1450,
    responseTag: 'G3 Unvented Qualified',
    warranty: '12-Month Workmanship Warranty',
    image: upscaledTribuneCylinderImg,
    imageAlt: 'Range Tribune HE unvented hot water cylinder installed with lagged pipework, expansion vessel, and motorised zone valves',
    highlights: [
      'G3-certified unvented cylinder installs & annual safety checks',
      'Motorised 2-port / 3-port zone valves & heating circulation pumps',
      'Trace-and-access leak repairs, stopcocks & pressure reducing valves',
      'Kitchen, bathroom & outdoor tap installations and pipe rerouting',
    ],
  },
];

export interface TimeSlot {
  id: SlotId;
  label: string;
  window: string;
  isUrgent: boolean;
  note: string;
}

export const TIME_SLOTS: TimeSlot[] = [
  {
    id: 'morning',
    label: 'Morning (08:00–12:00)',
    window: '08:00–12:00',
    isUrgent: false,
    note: 'Standard arrival window',
  },
  {
    id: 'midday',
    label: 'Midday (12:00–15:00)',
    window: '12:00–15:00',
    isUrgent: false,
    note: 'Midday arrival window',
  },
  {
    id: 'afternoon',
    label: 'Afternoon (15:00–18:00)',
    window: '15:00–18:00',
    isUrgent: false,
    note: 'Late-day arrival window',
  },
  {
    id: 'urgent',
    label: 'Urgent 2-Hour Dispatch',
    window: 'Within 2 Hours',
    isUrgent: true,
    note: 'Priority emergency breakdown queue',
  },
];

export interface CoverageArea {
  id: string;
  name: string;
  postcodes: string;
  county: string;
  typicalResponse: string;
  lat: number;
  lng: number;
  highlight?: boolean;
}

export const COVERAGE_AREAS: CoverageArea[] = [
  {
    id: 'luton-central',
    name: 'Luton Town & Stopsley',
    postcodes: 'LU1, LU2',
    county: 'Bedfordshire',
    typicalResponse: '25–45 mins',
    lat: 51.8787,
    lng: -0.42,
    highlight: true,
  },
  {
    id: 'luton-north-west',
    name: 'Luton North, Bramingham & Leagrave',
    postcodes: 'LU3, LU4',
    county: 'Bedfordshire',
    typicalResponse: '20–40 mins',
    lat: 51.903,
    lng: -0.451,
    highlight: true,
  },
  {
    id: 'dunstable',
    name: 'Dunstable & Houghton Regis',
    postcodes: 'LU5, LU6',
    county: 'Bedfordshire',
    typicalResponse: '25–45 mins',
    lat: 51.886,
    lng: -0.521,
    highlight: true,
  },
  {
    id: 'leighton-buzzard',
    name: 'Leighton Buzzard',
    postcodes: 'LU7',
    county: 'Bedfordshire',
    typicalResponse: '35–55 mins',
    lat: 51.9165,
    lng: -0.6617,
  },
  {
    id: 'milton-keynes',
    name: 'Milton Keynes',
    postcodes: 'MK1–MK14',
    county: 'Buckinghamshire',
    typicalResponse: '40–60 mins',
    lat: 52.0406,
    lng: -0.7594,
  },
  {
    id: 'hemel-hempstead',
    name: 'Hemel Hempstead',
    postcodes: 'HP1, HP2, HP3',
    county: 'Hertfordshire',
    typicalResponse: '35–50 mins',
    lat: 51.7526,
    lng: -0.4718,
  },
  {
    id: 'harpenden',
    name: 'Harpenden',
    postcodes: 'AL5',
    county: 'Hertfordshire',
    typicalResponse: '25–40 mins',
    lat: 51.8167,
    lng: -0.3547,
  },
  {
    id: 'redbourn-st-albans',
    name: 'Redbourn & St Albans',
    postcodes: 'AL1, AL3',
    county: 'Hertfordshire',
    typicalResponse: '30–45 mins',
    lat: 51.787,
    lng: -0.399,
  },
  {
    id: 'hitchin',
    name: 'Hitchin',
    postcodes: 'SG4, SG5',
    county: 'Hertfordshire',
    typicalResponse: '30–45 mins',
    lat: 51.9465,
    lng: -0.2785,
  },
  {
    id: 'barton-le-clay',
    name: 'Barton-le-Clay',
    postcodes: 'MK45',
    county: 'Bedfordshire',
    typicalResponse: '25–40 mins',
    lat: 51.9668,
    lng: -0.4227,
  },
  {
    id: 'flitwick-ampthill',
    name: 'Flitwick & Ampthill',
    postcodes: 'MK45',
    county: 'Bedfordshire',
    typicalResponse: '30–45 mins',
    lat: 52.008,
    lng: -0.494,
  },
  {
    id: 'toddington',
    name: 'Toddington',
    postcodes: 'LU5',
    county: 'Bedfordshire',
    typicalResponse: '25–40 mins',
    lat: 51.9478,
    lng: -0.5313,
  },
];

export interface WorkProject {
  id: string;
  title: string;
  location: string;
  postcode: string;
  category: 'Boiler Repair' | 'New Installation' | 'Cylinders & Plumbing' | 'Servicing & Gas Safe';
  duration: string;
  outcome: string;
  summary: string;
  image: string;
  imageAlt: string;
}

export const RECENT_WORK: WorkProject[] = [
  {
    id: 'work-manometer-commissioning',
    title: 'Condensing Boiler Commissioning & U-Gauge Pressure Test',
    location: 'Stopsley, Luton',
    postcode: 'LU2',
    category: 'New Installation',
    duration: '1 Day',
    outcome: '21 mbar working gas pressure verified',
    summary:
      'Full copper primary repipe with thermally lagged flow/return lines, full-bore isolation valves, and calibrated U-gauge working gas pressure verification.',
    image: upscaledManometerTestImg,
    imageAlt: 'Calibrated U-gauge manometer testing gas working pressure on a newly commissioned condensing boiler in Luton LU2',
  },
  {
    id: 'work-baxi-pcb-repair',
    title: 'Emergency Baxi Combi PCB Replacement',
    location: 'Leagrave, Luton',
    postcode: 'LU4',
    category: 'Boiler Repair',
    duration: '90 Mins',
    outcome: 'Heating restored same evening',
    summary:
      'Diagnosed intermittent flame-failure lockout on a Baxi combi boiler, fitted a genuine sealed manufacturer PCB, and ran full combustion safety checks.',
    image: upscaledBaxiPcbImg,
    imageAlt: 'Genuine Baxi PCB replacement in progress on a wall-mounted combi boiler in Leagrave LU4',
  },
  {
    id: 'work-tribune-cylinder',
    title: 'Range Tribune HE Unvented Hot Water Cylinder Upgrade',
    location: 'Harpenden',
    postcode: 'AL5',
    category: 'Cylinders & Plumbing',
    duration: '1 Day',
    outcome: 'Mains-pressure hot water to 3 bathrooms',
    summary:
      'G3-compliant installation of a Range Tribune HE unvented cylinder complete with expansion vessel, S-Plan motorised zone valves, circulation pump, and full pipe lagging.',
    image: upscaledTribuneCylinderImg,
    imageAlt: 'Range Tribune HE unvented hot water cylinder installation with copper pipework and zone valves',
  },
  {
    id: 'work-diverter-heat-exchanger',
    title: 'Combi Diverter Valve & Plate Heat Exchanger Diagnostics',
    location: 'Bramingham, Luton',
    postcode: 'LU3',
    category: 'Boiler Repair',
    duration: '2 Hours',
    outcome: 'Consistent 55°C hot water flow restored',
    summary:
      'Pinpointed a seizing three-way diverter valve cartridge and partially sludged secondary plate heat exchanger causing lukewarm showers; replaced and flushed clean.',
    image: upscaledDiverterCheckImg,
    imageAlt: 'Internal combi boiler inspection highlighting the diverter valve and stainless steel plate heat exchanger',
  },
  {
    id: 'work-worcester-service',
    title: 'Worcester Bosch Annual Gas Safe Service & CP12',
    location: 'Dunstable',
    postcode: 'LU6',
    category: 'Servicing & Gas Safe',
    duration: '60 Mins',
    outcome: '10-year warranty kept valid + digital CP12',
    summary:
      'Complete burner and condensate trap service, flue CO/CO₂ ratio check, expansion vessel recharge to 1.0 bar, and instant landlord Gas Safety Certificate.',
    image: upscaledWorcesterServiceImg,
    imageAlt: 'Worcester Bosch combi boiler serviced and safety-checked in Dunstable LU6',
  },
  {
    id: 'work-boiler-flue-install',
    title: 'High-Efficiency Garage Boiler & Flue Conversion',
    location: 'Hitchin',
    postcode: 'SG4',
    category: 'New Installation',
    duration: '1.5 Days',
    outcome: '28% lower winter gas consumption',
    summary:
      'Replaced a 19-year-old cast-iron heat-only boiler with a high-modulation condensing unit, vertical roof flue kit, frost protection stat, and magnetic filter.',
    image: upscaledBoilerInstallImg,
    imageAlt: 'Internal view of a newly installed condensing boiler mounted on brick with neat copper pipework and flue',
  },
];

export interface CustomerReview {
  id: string;
  author: string;
  area: string;
  service: string;
  rating: number;
  date: string;
  quote: string;
}

export const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-nicky',
    author: 'Nicky Ashberry',
    area: 'Google Review',
    service: 'Gas Leak & New Pipework',
    rating: 5,
    date: '6 months ago',
    quote:
      'We had a gas leak so I contacted WK heating & plumbing after the emergency gas man had left. Waseem came out the same afternoon, & managed to connect us back up to the boiler the same day, so we had hot water. The following weekend he came to finish the rest of the new pipework needed for reconnecting the gas cooker. It needed to go around the house & him & his colleague did a fantastic job. Great workmanship & very neat & tidy pipework. Very impressed! I would 100% recommend WK heating & plumbing to all my friends now. 5 stars!!',
  },
  {
    id: 'rev-naima',
    author: 'Naima Islam',
    area: 'Google Review',
    service: 'Boiler Repair',
    rating: 5,
    date: '3 weeks ago',
    quote:
      'A huge thank you to Waseem for fixing our boiler! We honestly couldn’t be happier with the service. He was professional, friendly, reliable and genuinely went above and beyond to get everything sorted. It’s such a relief to have our heating and hot water back up and running. We truly appreciate his hard work, kindness and dedication. Would highly recommend Waseem to anyone looking for someone trustworthy and excellent at what they do. Thank you so much!',
  },
  {
    id: 'rev-chloe',
    author: 'Chloe-Bella Shrago',
    area: 'Google Review · £1–200',
    service: 'Radiator Replacement',
    rating: 5,
    date: '2 weeks ago',
    quote:
      'He did a really good job changing the old large radiator to a smaller one. He had all the right equipment and was very considerate, even knocking on the door every time he needed to come into my room to check the heating. A really nice person and I would definitely recommend him!',
  },
  {
    id: 'rev-yves',
    author: 'Yves Stewart',
    area: 'Google Review · £1–200',
    service: 'Rapid Boiler Repair & Parts',
    rating: 5,
    date: '2 months ago',
    quote:
      'Waseem was brilliant: arrived in no time, had the parts needed and left the area cleaner than before. We are so lucky to have found him.',
  },
  {
    id: 'rev-prayag',
    author: 'Prayag Katechia',
    area: 'Google Review',
    service: 'Boiler Diagnostics & Parts',
    rating: 5,
    date: '7 months ago',
    quote:
      'Waseem provided a great service from start to finish. The engineer arrived right on time, was professional, efficient, and clearly very knowledgeable. He went above and beyond by carrying out thorough checks and replacing parts where needed, making sure everything was safe and running properly. He also took the time to explain things clearly, which was really reassuring. Very approachable and friendly throughout — I wouldn’t hesitate to recommend. A well-deserved 5-star review!',
  },
  {
    id: 'rev-sarah',
    author: 'Sarah Legge',
    area: 'Google Review',
    service: 'Heating System Repair',
    rating: 5,
    date: '7 months ago',
    quote:
      'Waseem provided an excellent service, identifying the problem quickly and fixing it. He also checked our entire heating system and resolved other potential issues at no extra cost. He came promptly, his work was excellent and reasonably priced. I would highly recommend him and WK Heating and Plumbing.',
  },
  {
    id: 'rev-mehmet',
    author: 'Mehmet Tahir Dede',
    area: 'Google Local Guide',
    service: 'Emergency Boiler Leak Repair',
    rating: 5,
    date: '11 months ago',
    quote:
      'Waseem provided outstanding service. He travelled all the way from Luton to Maidenhead to help us with a serious leakage issue. He understood the problem just from the photos I sent and arrived quickly to fix it. In these cold days, he truly saved us from being without heating and getting sick. Highly recommended — reliable, professional, and incredibly helpful.',
  },
  {
    id: 'rev-tay',
    author: 'Tay',
    area: 'Google Local Guide',
    service: 'Annual Boiler Service',
    rating: 5,
    date: '8 months ago',
    quote:
      'I booked Waseem for a boiler service after finding him online back in December, and I’m really glad I chose him. From the very first phone call, he was respectful, helpful, and quick to offer me an appointment on the exact day I needed. When he arrived, he was kind, polite, and easy to talk to. He worked cleanly, explained everything clearly, and didn’t mind me asking lots of random questions — he answered each one with patience and made sure I understood what was going on. It’s rare to find someone who’s this professional and this friendly. I’ll definitely be using Waseem for all future plumbing and boiler jobs, and I’d happily recommend him to anyone looking for a reliable and trustworthy tradesperson.',
  },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQS: FaqItem[] = [
  {
    question: 'How quickly can you attend an emergency boiler breakdown in Luton?',
    answer:
      'For urgent no-heat or active leak calls across Luton (LU1–LU4), Dunstable (LU5–LU6), and Harpenden (AL5), we aim to arrive within 2 hours. Once our engineer sets off, you receive an automated Live-ETA update showing exact arrival minutes.',
  },
  {
    question: 'Are all WK Heating & Plumbing engineers Gas Safe registered?',
    answer:
      'Yes. Every engineer is Gas Safe registered and G3-qualified for unvented hot water cylinders. You can inspect our official Gas Safe ID card on arrival and verify our registration directly on the Gas Safe Register.',
  },
  {
    question: 'Do you charge a callout fee before quoting for repairs?',
    answer:
      'We charge a clear, fixed diagnostic rate for breakdowns (shown upfront in our instant estimator) and always provide a written fixed price for any replacement parts before fitting them—zero surprise bills.',
  },
  {
    question: 'Which boiler manufacturers do you install and warranty?',
    answer:
      'We install and service Worcester Bosch, Vaillant, Viessmann, Ideal, and Baxi boilers. New boiler installations include manufacturer-backed warranties up to 10–12 years depending on model and magnetic filter pairing.',
  },
  {
    question: 'Can landlords book multiple CP12 certificates online?',
    answer:
      'Yes. Select Annual Boiler Servicing & CP12 in our booking calendar and note additional properties in the job details box, or message us directly on WhatsApp (07930 000505) for portfolio pricing across Bedfordshire & Hertfordshire.',
  },
  {
    question: 'How does the Live-ETA dispatch notification work?',
    answer:
      'After you book online, your job appears immediately in our mobile Engineer Dispatch Portal. When our engineer confirms your slot or heads to your postcode from our Luton base or previous job, we send a live route-calculated ETA straight to your email and WhatsApp.',
  },
];

export interface EstimateInput {
  serviceId: ServiceId;
  boilerType: 'combi' | 'system' | 'regular' | 'unsure';
  bedrooms: '1-2' | '3' | '4+';
  urgency: 'standard' | 'next-day' | 'urgent-2hr';
}

export interface EstimateResult {
  min: number;
  max: number;
  summary: string;
  note: string;
}

export function calculateEstimate(input: EstimateInput): EstimateResult {
  let min = 95;
  let max = 180;
  let note = 'Includes Gas Safe engineer visit, safety checks & written fixed quote.';

  switch (input.serviceId) {
    case 'emergency-boiler-repair': {
      min = 95;
      max = 220;
      if (input.boilerType === 'system' || input.boilerType === 'regular') {
        max += 45;
      }
      if (input.urgency === 'urgent-2hr') {
        min += 30;
        max += 55;
      }
      note = 'Diagnostic & labour guide; any specialist OEM parts are quoted upfront before fitting.';
      break;
    }
    case 'new-boiler-installation': {
      const baseMap = {
        '1-2': [1850, 2350],
        '3': [2150, 2750],
        '4+': [2550, 3450],
      } as const;
      [min, max] = baseMap[input.bedrooms];
      if (input.boilerType === 'system' || input.boilerType === 'regular') {
        min += 250;
        max += 350;
      }
      if (input.urgency === 'urgent-2hr') {
        min += 120;
        max += 180;
      }
      note = 'Includes A-rated boiler, flue kit, magnetic filter, chemical flush & Gas Safe registration.';
      break;
    }
    case 'boiler-service-cp12': {
      min = 75;
      max = 120;
      if (input.bedrooms === '4+') {
        min += 15;
        max += 25;
      }
      if (input.urgency === 'urgent-2hr') {
        min += 25;
        max += 35;
      }
      note = 'Includes full combustion analysis and digital Gas Safe CP12 / service report.';
      break;
    }
    case 'heating-powerflush-controls': {
      const baseMap = {
        '1-2': [320, 440],
        '3': [390, 520],
        '4+': [480, 680],
      } as const;
      [min, max] = baseMap[input.bedrooms];
      if (input.urgency === 'next-day') {
        min += 30;
        max += 40;
      }
      note = 'Covers full system powerflush, corrosion inhibitor & radiator balancing (smart stat optional).';
      break;
    }
    case 'general-plumbing-cylinders': {
      min = 85;
      max = 210;
      if (input.boilerType === 'system' || input.bedrooms === '4+') {
        min = 110;
        max = 360;
      }
      if (input.urgency === 'urgent-2hr') {
        min += 35;
        max += 55;
      }
      note = 'Guide price for repairs/valves; full unvented cylinder upgrades quoted after brief survey.';
      break;
    }
  }

  const boilerLabels: Record<EstimateInput['boilerType'], string> = {
    combi: 'Combi boiler',
    system: 'System boiler / cylinder',
    regular: 'Regular / heat-only boiler',
    unsure: 'Boiler type TBC',
  };

  const urgencyLabels: Record<EstimateInput['urgency'], string> = {
    standard: 'Standard slot',
    'next-day': 'Next-day priority',
    'urgent-2hr': 'Urgent 2-Hour Dispatch',
  };

  return {
    min,
    max,
    summary: `${input.bedrooms} bed · ${boilerLabels[input.boilerType]} · ${urgencyLabels[input.urgency]}`,
    note,
  };
}

export function generateBookingReference(): string {
  const year = new Date().getFullYear();
  const num = Math.floor(100 + Math.random() * 900);
  return `WK-${year}-${num}`;
}

export function getNextTenDays(): {
  iso: string;
  dayName: string;
  dayNum: string;
  monthShort: string;
  isToday: boolean;
}[] {
  const days = [];
  const base = new Date();
  for (let i = 0; i < 10; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    days.push({
      iso: `${yyyy}-${mm}-${dd}`,
      dayName: i === 0 ? 'Today' : d.toLocaleDateString('en-GB', { weekday: 'short' }),
      dayNum: dd,
      monthShort: d.toLocaleDateString('en-GB', { month: 'short' }),
      isToday: i === 0,
    });
  }
  return days;
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function downloadBookingIcs(booking: {
  reference: string;
  serviceName: string;
  date: string;
  slotId: SlotId;
  slotLabel: string;
  postcode: string;
  notes?: string;
}) {
  const [y, m, d] = booking.date.split('-').map(Number);
  const slotHours: Record<SlotId, [number, number]> = {
    morning: [8, 12],
    midday: [12, 15],
    afternoon: [15, 18],
    urgent: [Math.min(21, new Date().getHours() + 1), Math.min(23, new Date().getHours() + 3)],
  };
  const [startH, endH] = slotHours[booking.slotId] || [9, 12];
  const pad = (n: number) => String(n).padStart(2, '0');
  const dtStart = `${y}${pad(m)}${pad(d)}T${pad(startH)}0000`;
  const dtEnd = `${y}${pad(m)}${pad(d)}T${pad(endH)}0000`;
  const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  const cleanDesc = [
    `Booking Reference: ${booking.reference}`,
    `Service: ${booking.serviceName}`,
    `Arrival Window: ${booking.slotLabel}`,
    `Engineer Direct Line: ${BRAND.phoneDisplay}`,
    booking.notes ? `Notes: ${booking.notes}` : '',
  ]
    .filter(Boolean)
    .join('\\n');

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//WK Heating & Plumbing//Luton Booking//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${booking.reference}@wkheatingandplumbing.co.uk`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:WK Heating & Plumbing — ${booking.serviceName} (${booking.reference})`,
    `LOCATION:${booking.postcode.toUpperCase()}, Bedfordshire, UK`,
    `DESCRIPTION:${cleanDesc}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${booking.reference}-wk-heating.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
