export type EventType =
  | 'Muhurtham'
  | 'Reception'
  | 'Engagement'
  | 'Pre-Bridal / Salon';

export type VenueType = 'In-Studio at Kattur' | 'Outstation Venue';

export type EnquiryStatus = 'New' | 'Date Locked' | 'Completed';

export interface BridalPackage {
  index: string;
  id: string;
  name: string;
  subtitle: string;
  priceRange: string;
  duration: string;
  defaultEventType: EventType;
  theme: 'plum' | 'champagne' | 'rose' | 'frosted';
  spanClass: string;
  inclusions: string[];
  image: string;
  imageAlt: string;
}

export interface LookbookItem {
  id: string;
  title: string;
  occasion: string;
  finish: string;
  packageId: string;
  eventType: EventType;
  image: string;
  alt: string;
}

export const STUDIO_INFO = {
  brandName: 'PHOENIX BRIDAL STUDIO',
  brandSubline: 'TRICHY • WOMEN EXCLUSIVE SALON',
  fullTitle: 'Phoenix Bridal Studio Trichy — Women Exclusive Bridal & Beauty Salon',
  addressLine1: 'Second Floor, S M R Complex, Raj Nagar, Amman Nagar',
  addressLine2: 'Pappakurichi Kattur, Tiruchirappalli, Tamil Nadu 620019',
  fullAddress:
    'Second Floor, S M R Complex, Raj Nagar, Amman Nagar, Pappakurichi Kattur, Tiruchirappalli, Tamil Nadu 620019',
  phoneDisplay: '+91 63796 39596',
  phoneHref: 'tel:+916379639596',
  whatsappDisplay: '+91 63796 39596',
  whatsappDigits: '916379639596',
  hoursWeekday: 'Mon–Sat: 10 AM – 8:30 PM',
  hoursSunday: 'Sun: 9 AM – 8:30 PM',
  hoursFull: 'Mon–Sat: 10 AM – 8:30 PM | Sun: 9 AM – 8:30 PM',
  ratingLabel: '5.0★ Google Rated • 176+ Happy Brides in Trichy',
  mapQuery: 'S M R Complex, Raj Nagar, Amman Nagar, Pappakurichi Kattur, Tiruchirappalli, Tamil Nadu 620019',
} as const;

export const STUDIO_IMAGES = {
  heroBride: '/src/assets/images/hero_south_indian_bride_1797039963464.jpg',
  silkBackdrop: '/src/assets/images/hero_silk_floral_backdrop_1797039964260.jpg',
  muhurtham: '/src/assets/images/lookbook_muhurtham_glam_1797039965721.jpg',
  reception: '/src/assets/images/lookbook_reception_couture_1797039967627.jpg',
  sareeFloral: '/src/assets/images/lookbook_saree_floral_hair_1797039969051.jpg',
  preBridal: '/src/assets/images/lookbook_prebridal_ritual_1797039968705.jpg',
} as const;

export const EVENT_TYPES: EventType[] = [
  'Muhurtham',
  'Reception',
  'Engagement',
  'Pre-Bridal / Salon',
];

export const VENUE_TYPES: VenueType[] = [
  'In-Studio at Kattur',
  'Outstation Venue',
];

export const ENQUIRY_STATUSES: EnquiryStatus[] = [
  'New',
  'Date Locked',
  'Completed',
];

export const BRIDAL_PACKAGES: BridalPackage[] = [
  {
    index: '01',
    id: 'royal-muhurtham-makeover',
    name: 'Royal Muhurtham Bridal Makeover',
    subtitle: 'HD / Silicon Airbrush Signature Bridal',
    priceRange: '₹18,000 – ₹28,000',
    duration: '3.5 – 4 hrs',
    defaultEventType: 'Muhurtham',
    theme: 'plum',
    spanClass: 'lg:col-span-7',
    inclusions: [
      'Sweat-proof 14-hour HD or Silicon Airbrush bridal base',
      'Kanjeevaram silk pre-pleating, iron-box folding & pinning',
      'Traditional South Indian temple jewelry & oddiyanam setting',
      'Fresh mallipoo veni, jada billai & authentic floral hair styling',
      'Complimentary lash customization & touch-up lip kit',
    ],
    image: STUDIO_IMAGES.muhurtham,
    imageAlt: 'South Indian Muhurtham bride with luminous HD makeup and temple jewelry',
  },
  {
    index: '02',
    id: 'reception-engagement-glam',
    name: 'Reception & Engagement Glam',
    subtitle: 'Luminous Couture Evening Artistry',
    priceRange: '₹12,000 – ₹19,000',
    duration: '2.5 – 3 hrs',
    defaultEventType: 'Reception',
    theme: 'champagne',
    spanClass: 'lg:col-span-5',
    inclusions: [
      'Soft-focus champagne glow HD or Airbrush skin finish',
      'Sculpted Hollywood waves, messy floral bun, or modern braid',
      'Designer lehenga, organza, or tissue silk saree draping',
      'Flash-photography tested eye artistry & contouring',
    ],
    image: STUDIO_IMAGES.reception,
    imageAlt: 'Bride in shimmering champagne-rose reception saree with soft sculpted waves',
  },
  {
    index: '03',
    id: 'saree-draping-floral-hair',
    name: 'Traditional Saree Draping & Floral Hair Styling',
    subtitle: 'Kanjeevaram Precision & Real Flower Weaving',
    priceRange: '₹3,500 – ₹7,500',
    duration: '1.5 hrs',
    defaultEventType: 'Engagement',
    theme: 'rose',
    spanClass: 'lg:col-span-5',
    inclusions: [
      'Crisp slim-fit box-pleating for heavy zari & Madisar sarees',
      'Intricate jada billai, baby’s breath, rose petal & jasmine styling',
      'Seamless real-hair extension volume & bridal bun architecture',
      'Available for brides, sisters & bridal family parties',
    ],
    image: STUDIO_IMAGES.sareeFloral,
    imageAlt: 'Traditional South Indian bridal braid with jasmine flowers and gold jada billai',
  },
  {
    index: '04',
    id: 'pre-bridal-skin-hair-rituals',
    name: 'Pre-Bridal Skin Glow & Hair Spa Rituals',
    subtitle: 'Women-Exclusive Sanctuary Prep (15–30 Days Prior)',
    priceRange: '₹6,500 – ₹14,500',
    duration: '2 – 4 Sessions',
    defaultEventType: 'Pre-Bridal / Salon',
    theme: 'frosted',
    spanClass: 'lg:col-span-7',
    inclusions: [
      '3-stage bridal radiance glass-skin facials & saffron brightening mask',
      'Full-body gentle de-tan polishing & aromatic oil ritual',
      'Deep botanical keratin hair spa & split-end silk conditioning',
      'Private women-only suite at our Kattur studio with brow & nail care',
    ],
    image: STUDIO_IMAGES.preBridal,
    imageAlt: 'Serene women-only pre-bridal spa suite with rose petals and botanical serums',
  },
];

export const LOOKBOOK_ITEMS: LookbookItem[] = [
  {
    id: 'look-muhurtham',
    title: 'Kanchipuram Morning Muhurtham',
    occasion: 'Muhurtham',
    finish: 'Silicon Airbrush · Real Mallipoo',
    packageId: 'royal-muhurtham-makeover',
    eventType: 'Muhurtham',
    image: STUDIO_IMAGES.muhurtham,
    alt: 'Muhurtham bride with glowing dewy airbrush makeup and gold temple jhumkas',
  },
  {
    id: 'look-reception',
    title: 'Champagne Rose Reception',
    occasion: 'Reception',
    finish: 'Soft-Glam HD · Sculpted Waves',
    packageId: 'reception-engagement-glam',
    eventType: 'Reception',
    image: STUDIO_IMAGES.reception,
    alt: 'Reception bride in champagne rose silk ensemble with luminous evening makeup',
  },
  {
    id: 'look-floral',
    title: 'Heritage Jada & Silk Pleats',
    occasion: 'Muhurtham & Engagement',
    finish: 'Jada Billai · Box-Folded Drape',
    packageId: 'saree-draping-floral-hair',
    eventType: 'Engagement',
    image: STUDIO_IMAGES.sareeFloral,
    alt: 'Detailed view of traditional South Indian bridal floral braid and zari silk pleats',
  },
  {
    id: 'look-sanctuary',
    title: 'Pre-Bridal Radiance Suite',
    occasion: 'Pre-Bridal Ritual',
    finish: 'Botanical Glow · Women-Only Sanctuary',
    packageId: 'pre-bridal-skin-hair-rituals',
    eventType: 'Pre-Bridal / Salon',
    image: STUDIO_IMAGES.preBridal,
    alt: 'Luxury women-only bridal beauty sanctuary with brass rose petal bowls',
  },
];

// Validation rules synchronized verbatim with firebase-blueprint.json
export const VALIDATION_LIMITS = {
  referenceIdPattern: /^PHOENIX-2026-[A-Z0-9]{4}$/,
  brideNameMin: 2,
  brideNameMax: 100,
  phonePattern: /^[+0-9\s\-()]{8,20}$/,
  eventDatePattern: /^20[2-3][0-9]-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/,
  venueLocationMax: 200,
  notesMax: 1000,
} as const;
