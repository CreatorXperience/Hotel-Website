import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { doc, getDoc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';
import { useAuth } from '../lib/auth';

export const A = '/assets/';

/** Resolve a stored image reference to a usable src. Allows full URLs for images hosted elsewhere. */
export const assetUrl = (file: string) =>
  /^(https?:|\/|data:|blob:)/.test(file) ? file : A + file;

export const assetImages = [
  '1173a.png', '2eb22.png', '36051.png', '41f38.png', '597cf.png', '5b416.png',
  '6fb0d.png', '7caef.png', '7df4c.png', '82a3b.png', '92517.png', '9f01f.png',
  'a9255.png', 'a9af2.png', 'acc4a.png', 'b6a9f.png', 'bf640.png', 'e3c8f.png',
];

export type NavItem = { id: string; label: string; href: string };
export type HeroSlide = {
  id: string;
  image: string;
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
};
export type PageHero = {
  image: string;
  eyebrow: string;
  title: string;
  subtitle: string;
};
export type WingContent = {
  label: string;
  eyebrow: string;
  homeHeading: string;
  description: string;
  shortDescription: string;
  image: string;
  introEyebrow: string;
  introTitle: string;
  introBody: string;
  introBodyMobile: string;
};
export type RoomAmenity = { id: string; name: string; icon: string };
export type RoomRecord = {
  id: string;
  title: string;
  wing: 'garden' | 'forest';
  file: string;
  meta: string;
  text: string;
  mobile: string;
  guests: number;
  originalPrice: string;
  price: string;
  discount: string;
  amenities: RoomAmenity[];
  gallery: string[];
  priceValue: number;
  originalPriceValue: number;
  capacity: number;
  baseGuests: number;
  maxAdults: number;
  maxChildren: number;
  extraGuestFee: number;
  size: string;
  bed: string;
  view: string;
  detailDescription: string;
};
export type Restaurant = {
  id: string;
  title: string;
  file: string;
  wing: string;
  text: string;
  mobile: string;
};
export type Facility = { id: string; icon: string; title: string; text: string; image: string };
export type Attraction = { id: string; title: string; text: string; image: string };
export type Gathering = { id: string; title: string; image: string };
export type Step = { id: string; icon?: string; title: string; text: string };
export type GalleryPhoto = { id: string; file: string; title: string; category: string; mobile: boolean };
export type ContentAmenity = { id: string; label: string; icon: string };
export type ContentFeature = { id: string; title: string; description: string; icon: string };
export type OfferCard = {
  id: string;
  badge: string;
  title: string;
  description: string;
  image: string;
  ctaLabel: string;
  ctaHref: string;
  active: boolean;
};
export type SiteCopy = {
  welcome: {
    eyebrow: string;
    headingDesktop: string;
    headingMobile: string;
    bodyDesktop: string;
    bodyMobile: string;
    extraBody: string;
    image: string;
    primaryLabel: string;
    primaryHref: string;
    secondaryLabel: string;
    secondaryHref: string;
  };
  homeRooms: { eyebrow: string; heading: string };
  roomsPage: { eyebrow: string; heading: string; description: string; gardenLabel: string; forestLabel: string };
  homeDining: { eyebrow: string; heading: string };
  diningPage: { eyebrow: string; heading: string };
  homeCta: { eyebrow: string; heading: string; primaryLabel: string; secondaryLabel: string; secondaryHref: string };
  facilities: {
    eyebrow: string;
    headingDesktop: string;
    headingMobile: string;
    description: string;
    attractionsEyebrow: string;
    attractionsHeadingDesktop: string;
    attractionsHeadingMobile: string;
    attractionsDescription: string;
  };
  events: {
    eyebrowDesktop: string;
    eyebrowMobile: string;
    heading: string;
    stepsEyebrow: string;
    stepsHeading: string;
  };
  gallery: { eyebrow: string; heading: string };
  diningCta: {
    eyebrow: string;
    heading: string;
    description: string;
    primaryLabel: string;
    primarySubject: string;
    secondaryLabel: string;
  };
  eventsCta: { eyebrow: string; heading: string; primaryLabel: string; secondaryLabel: string };
};

export type SiteContent = {
  version: number;
  site: {
    email: string;
    address: string;
    addressShort: string;
    checkIn: string;
    checkOut: string;
    socialNote: string;
    footerSubtitle: string;
    footerSocialHeading: string;
    footerExploreHeading: string;
    footerContactHeading: string;
    findBookingLabel: string;
  };
  nav: NavItem[];
  homeHero: HeroSlide[];
  pageHeroes: Record<string, PageHero>;
  wings: { garden: WingContent; forest: WingContent };
  rooms: RoomRecord[];
  dining: Restaurant[];
  facilities: Facility[];
  attractions: Attraction[];
  events: { gatherings: Gathering[]; steps: Step[] };
  gallery: GalleryPhoto[];
  offers: { eyebrow: string; image: string; perks: string[]; list: OfferCard[] };
  copy: SiteCopy;
  promo: {
    enabled: boolean;
    eyebrow: string;
    title: string;
    emphasis: string;
    description: string;
    ctaLabel: string;
    image: string;
  };
  roomPage: {
    amenities: ContentAmenity[];
    features: ContentFeature[];
    checkInNote: string;
    checkOutNote: string;
  };
  dayTour: {
    adultPrice: number;
    childPrice: number;
    petNote: string;
    steps: { id: string; icon: string; title: string; text: string }[];
  };
  payments: {
    fullPaymentEnabled: boolean;
    halfPaymentEnabled: boolean;
    holdMinutes: number;
    paymentNote: string;
    banks: { id: string; name: string; accountName: string; accountNumber: string; instructions?: string; enabled: boolean }[];
  };
};

const roomAmenityIds = (items: [string, string][]): RoomAmenity[] =>
  items.map(([name, icon], index) => ({ id: `amenity-${index}`, name, icon }));

export const defaultContent: SiteContent = {
  version: 1,
  site: {
    email: 'reservations@johnhay-hotels.com',
    address: 'Camp John Hay, Loakan Road, Baguio City, Benguet, Philippines',
    addressShort: 'Camp John Hay, Loakan Road, Baguio City',
    checkIn: '2:00 PM',
    checkOut: '12:00 NN',
    socialNote: 'Follow us on social media to keep up-to-date with latest news, discounts and events.',
    footerSubtitle: 'THE MANOR & FOREST LODGE',
    footerSocialHeading: 'OUR SOCIAL MEDIA CHANNELS',
    footerExploreHeading: 'Explore',
    footerContactHeading: 'Contact',
    findBookingLabel: 'Find my booking',
  },
  nav: [
    { id: 'nav-home', label: 'Home', href: '#home' },
    { id: 'nav-dining', label: 'Dining', href: '#dining' },
    { id: 'nav-daytour', label: 'Day tour', href: '#daytour' },
    { id: 'nav-garden', label: 'Garden Wing', href: '#garden' },
    { id: 'nav-forest', label: 'Forest Wing', href: '#forest' },
    { id: 'nav-facilities', label: 'Facilities', href: '#facilities' },
    { id: 'nav-events', label: 'Meetings & Events', href: '#events' },
    { id: 'nav-gallery', label: 'Gallery', href: '#gallery' },
    { id: 'nav-offers', label: 'Offers', href: '#offers' },
    { id: 'nav-attractions', label: 'Attractions', href: '#attractions' },
    { id: 'nav-contact', label: 'Contact us', href: '#contact' },
  ],
  homeHero: [
    {
      id: 'slide-story',
      image: '36051.png',
      eyebrow: 'New vision, timeless charm',
      title: 'AT YOUR FAVORITE CAMP JOHN HAY HOTELS',
      description: "High in the Cordillera mountains, Baguio's Summer Capital welcomes you with pine-scented air, a cool 19°C climate, and quiet luxury at Camp John Hay.",
      ctaLabel: 'Discover our story',
      ctaHref: '#welcome',
    },
    {
      id: 'slide-garden',
      image: 'a9255.png',
      eyebrow: 'Garden Wing',
      title: 'QUIET LUXURY AMONG THE PINES',
      description: 'Refined mountain rooms and suites with pinewood interiors, private balconies, and gardens that open onto the Cordillera range.',
      ctaLabel: 'Explore the Garden Wing',
      ctaHref: '#garden',
    },
    {
      id: 'slide-forest',
      image: '7df4c.png',
      eyebrow: 'Forest Wing',
      title: 'A CONTEMPORARY CABIN IN THE PINES',
      description: 'A five-storey cabin lodge made for families and adventurers, with contemporary comfort and the forest at your door.',
      ctaLabel: 'Explore the Forest Wing',
      ctaHref: '#forest',
    },
    {
      id: 'slide-dining',
      image: '597cf.png',
      eyebrow: 'Food & beverage',
      title: 'DINE AMONG THE PINES',
      description: 'From the flagship Le Chef to the Fireplace Lounge, every table is set among the pines of Camp John Hay.',
      ctaLabel: 'View dining',
      ctaHref: '#dining',
    },
  ],
  pageHeroes: {
    dining: {
      image: '597cf.png',
      eyebrow: 'Food & beverage',
      title: 'DINE AT JOHN HAY HOTELS',
      subtitle: 'From the flagship Le Chef of Chef Billy King to a warm fireplace lounge and a classic bar, every table at the Garden Wing and Forest Wing is set among the pines of Camp John Hay.',
    },
    events: {
      image: '7caef.png',
      eyebrow: 'Meetings & events',
      title: 'ROOM FOR EVERY\nREASON TO GATHER',
      subtitle: 'Corporate meetings, conferences, family reunions, and milestone celebrations, hosted in flexible venue set-ups surrounded by the Camp John Hay pine forest.',
    },
    contact: {
      image: '36051.png',
      eyebrow: 'Camp John Hay, Baguio',
      title: 'CONTACT US',
      subtitle: 'We’d love to host you at Camp John Hay',
    },
    garden: {
      image: '36051.png',
      eyebrow: 'Formerly the Manor',
      title: 'GARDEN WING',
      subtitle: 'Rooms & suites at John Hay Hotels',
    },
    forest: {
      image: '7df4c.png',
      eyebrow: 'Formerly the Forest Lodge',
      title: 'FOREST WING',
      subtitle: 'Rooms & suites at John Hay Hotels',
    },
    facilities: {
      image: 'bf640.png',
      eyebrow: 'Camp John Hay estate',
      title: 'FACILITIES & ATTRACTIONS',
      subtitle: 'Everything the estate has to offer',
    },
    attractions: {
      image: 'bf640.png',
      eyebrow: 'Camp John Hay estate',
      title: 'FACILITIES & ATTRACTIONS',
      subtitle: 'Everything the estate has to offer',
    },
    gallery: {
      image: '82a3b.png',
      eyebrow: 'Camp John Hay, Baguio',
      title: 'EVERY ANGLE OF\nJOHN HAY',
      subtitle: 'A closer look at the wings, rooms, dining, and grounds of Camp John Hay.',
    },
    offers: {
      image: 'a9255.png',
      eyebrow: 'Direct booking',
      title: 'OFFERS & PACKAGES',
      subtitle: 'Book directly with us for the best available rate and thoughtful extras.',
    },
    allrooms: {
      image: '36051.png',
      eyebrow: 'Rooms & suites',
      title: 'ROOM AND SUITES',
      subtitle: 'Choose from the Garden Wing and Forest Wing, each with its own character and the same quiet comfort among the pines.',
    },
  },
  wings: {
    garden: {
      label: 'Garden Wing',
      eyebrow: '(Formerly the Manor)',
      homeHeading: 'The garden wing',
      description: 'At the heart of Camp John Hay’s historic grounds, the Garden Wing is a refined mountain retreat of pinewood and Benguet stone finishes, shingled gable roofs, and expansive balconies that open onto sweeping gardens and panoramic views of the Cordillera mountain range.',
      shortDescription: 'A refined mountain retreat of pinewood and Benguet stone finishes, shingled gable roofs, and expansive balconies overlooking the Cordillera range.',
      image: '36051.png',
      introEyebrow: 'Stay at the garden wing',
      introTitle: 'Refined mountain heritage',
      introBody: 'At the heart of Camp John Hay’s historic grounds, the Garden Wing is a refined mountain retreat of pinewood and Benguet stone finishes, shingled gable roofs, and expansive balconies that open onto sweeping gardens and panoramic views of the Cordillera mountain range.',
      introBodyMobile: 'A refined mountain retreat of pinewood and Benguet stone finishes, shingled gable roofs, and expansive balconies overlooking the Cordillera range.',
    },
    forest: {
      label: 'Forest Wing',
      eyebrow: '(Formerly the Forest Lodge)',
      homeHeading: 'The forest wing',
      description: 'The Forest Wing rises as a five-storey cabin lodge in Baguio, thoughtfully designed for the modern discerning traveler who seeks both a connection with nature and the conveniences of contemporary living. Perfect for families, young professionals, and casual adventurers.',
      shortDescription: 'A five-storey cabin lodge designed for families, young professionals, and adventurers seeking both nature and contemporary comfort.',
      image: '7df4c.png',
      introEyebrow: 'Stay at the forest wing',
      introTitle: 'Contemporary cabin living',
      introBody: 'A five-storey cabin lodge thoughtfully designed for families, young professionals, and adventurers seeking nature and modern comfort.',
      introBodyMobile: 'A five-storey cabin lodge thoughtfully designed for families, young professionals, and adventurers seeking nature and modern comfort.',
    },
  },
  rooms: [
    {
      id: 'room-superior',
      title: 'Superior Room',
      wing: 'garden',
      file: '92517.png',
      meta: 'Garden view · 36 sqm',
      text: 'Warm pinewood interiors with twin or queen bedding, private balcony overlooking the manicured Manor gardens, and classic bath amenities.',
      mobile: 'Warm pinewood interiors with twin or queen bedding and private balcony overlooking Manor gardens.',
      guests: 3,
      originalPrice: '₱9,464',
      price: '₱4,732',
      discount: '50% OFF',
      amenities: roomAmenityIds([['Free wi-fi', 'wifi'], ['Hairdryer', 'hairdryer'], ['Minibar', 'minibar'], ['Telephone', 'telephone']]),
      gallery: ['92517.png', 'a9255.png', '36051.png', '2eb22.png', 'b6a9f.png', '5b416.png'],
      priceValue: 4732,
      originalPriceValue: 9464,
      capacity: 3,
      baseGuests: 2,
      maxAdults: 3,
      maxChildren: 2,
      extraGuestFee: 1200,
      size: '38 sqm',
      bed: 'Queen bed, sofa bed',
      view: 'Garden',
      detailDescription: 'Embrace Baguio’s pine-scented air in an elegant Superior Room, blending cozy mountain charm with John Hay Hotels’ timeless hospitality. Available in forest and garden views.',
    },
    {
      id: 'room-deluxe',
      title: 'Deluxe Room',
      wing: 'garden',
      file: '6fb0d.png',
      meta: 'Garden view · 42 sqm',
      text: 'Wake to sweeping vistas from your balcony in a Deluxe Room, where refined interiors meet the cool mountain air.',
      mobile: 'Refined interiors, balcony views, and the cool mountain air of Camp John Hay.',
      guests: 4,
      originalPrice: '₱11,830',
      price: '₱5,915',
      discount: '50% OFF',
      amenities: roomAmenityIds([['Free wi-fi', 'wifi'], ['Hairdryer', 'hairdryer'], ['In-room safe', 'safe'], ['Minibar', 'minibar'], ['Telephone', 'telephone']]),
      gallery: ['6fb0d.png', 'a9255.png', '36051.png', '2eb22.png', '41f38.png', '597cf.png'],
      priceValue: 5915,
      originalPriceValue: 11830,
      capacity: 4,
      baseGuests: 2,
      maxAdults: 4,
      maxChildren: 2,
      extraGuestFee: 1500,
      size: '42 sqm',
      bed: 'Two double beds',
      view: 'Garden',
      detailDescription: 'Wake to sweeping vistas from your balcony in a Deluxe Room, where refined interiors meet the cool mountain air and the gardens of Camp John Hay.',
    },
    {
      id: 'room-suite',
      title: 'One-bedroom Suite',
      wing: 'garden',
      file: 'b6a9f.png',
      meta: 'Pine forest view · 68 sqm',
      text: 'Separate living and dining parlor, fireplace hearth, king master bedroom, and expansive veranda facing the Cordillera pine canopy.',
      mobile: 'Separate living parlor, fireplace hearth, king bedroom, and expansive veranda facing the pine canopy.',
      guests: 5,
      originalPrice: '₱15,470',
      price: '₱7,735',
      discount: '50% OFF',
      amenities: roomAmenityIds([['Free wi-fi', 'wifi'], ['Hairdryer', 'hairdryer'], ['In-room safe', 'safe'], ['Minibar', 'minibar'], ['Telephone', 'telephone']]),
      gallery: ['b6a9f.png', '92517.png', 'a9255.png', '36051.png', '2eb22.png', '597cf.png'],
      priceValue: 7735,
      originalPriceValue: 15470,
      capacity: 5,
      baseGuests: 2,
      maxAdults: 4,
      maxChildren: 3,
      extraGuestFee: 1500,
      size: '68 sqm',
      bed: 'King bed, sofa bed',
      view: 'Pine forest',
      detailDescription: 'A separate living and dining parlor, fireplace hearth, king master bedroom, and expansive veranda facing the Cordillera pine canopy make this suite a quiet mountain residence.',
    },
    {
      id: 'room-cabin',
      title: 'Deluxe Cabin Room',
      wing: 'forest',
      file: '6fb0d.png',
      meta: 'Pine canopy view · 32 sqm',
      text: 'Cozy timber-accented sanctuary with two double beds, crisp mountain air ventilation, and direct access to The Twist dining.',
      mobile: 'Cozy timber-accented sanctuary with two double beds and direct access to The Twist dining.',
      guests: 4,
      originalPrice: '₱11,830',
      price: '₱5,915',
      discount: '50% OFF',
      amenities: roomAmenityIds([['Free wi-fi', 'wifi'], ['Hairdryer', 'hairdryer'], ['In-room safe', 'safe'], ['Minibar', 'minibar'], ['Telephone', 'telephone']]),
      gallery: ['6fb0d.png', '7df4c.png', 'a9af2.png', 'e3c8f.png', 'a9255.png', '41f38.png'],
      priceValue: 5915,
      originalPriceValue: 11830,
      capacity: 4,
      baseGuests: 2,
      maxAdults: 4,
      maxChildren: 2,
      extraGuestFee: 1200,
      size: '32 sqm',
      bed: 'Two double beds',
      view: 'Pine canopy',
      detailDescription: 'A cozy timber-accented sanctuary with two double beds, crisp mountain air, and direct access to The Twist dining at the Forest Wing.',
    },
    {
      id: 'room-family',
      title: 'Family Suite',
      wing: 'forest',
      file: 'a9af2.png',
      meta: 'Estate view · 54 sqm',
      text: 'Spacious multi-bed layout with lounge seating, kitchenette nook, and pet-friendly estate access for family getaways.',
      mobile: 'Spacious multi-bed layout with lounge seating and pet-friendly estate access.',
      guests: 6,
      originalPrice: '₱15,470',
      price: '₱7,735',
      discount: '50% OFF',
      amenities: roomAmenityIds([['Free wi-fi', 'wifi'], ['Hairdryer', 'hairdryer'], ['In-room safe', 'safe'], ['Minibar', 'minibar'], ['Telephone', 'telephone']]),
      gallery: ['a9af2.png', '6fb0d.png', '7df4c.png', 'e3c8f.png', '41f38.png', 'bf640.png'],
      priceValue: 7735,
      originalPriceValue: 15470,
      capacity: 6,
      baseGuests: 4,
      maxAdults: 6,
      maxChildren: 3,
      extraGuestFee: 1500,
      size: '54 sqm',
      bed: 'Two queen beds, sofa bed',
      view: 'Estate',
      detailDescription: 'A spacious multi-bed layout with lounge seating, a kitchenette nook, and pet-friendly estate access for relaxed family getaways among the pines.',
    },
    {
      id: 'room-premier',
      title: 'Premier Room',
      wing: 'garden',
      file: '36051.png',
      meta: 'Garden view · 40 sqm',
      text: 'A brighter corner room with extra lounging space, garden views, and the calm character of the Manor side.',
      mobile: 'A brighter corner room with extra lounging space and garden views.',
      guests: 3,
      originalPrice: '₱10,500',
      price: '₱5,250',
      discount: '50% OFF',
      amenities: roomAmenityIds([['Free wi-fi', 'wifi'], ['Hairdryer', 'hairdryer'], ['In-room safe', 'safe'], ['Minibar', 'minibar'], ['Telephone', 'telephone']]),
      gallery: ['36051.png', '92517.png', '2eb22.png', 'a9255.png', 'b6a9f.png', '5b416.png'],
      priceValue: 5250,
      originalPriceValue: 10500,
      capacity: 3,
      baseGuests: 2,
      maxAdults: 3,
      maxChildren: 2,
      extraGuestFee: 1200,
      size: '40 sqm',
      bed: 'Queen bed',
      view: 'Garden',
      detailDescription: 'A bright corner room with extra lounging space, garden views, and the calm character of the Garden Wing.',
    },
    {
      id: 'room-ambassador',
      title: 'Ambassador Suite',
      wing: 'forest',
      file: '7df4c.png',
      meta: 'Pine forest view · 86 sqm',
      text: 'A spacious two-bedroom suite with a living area, dining space, and forest-facing windows for longer family stays.',
      mobile: 'A spacious two-bedroom suite with living and dining areas for longer stays.',
      guests: 6,
      originalPrice: '₱22,000',
      price: '₱11,000',
      discount: '50% OFF',
      amenities: roomAmenityIds([['Free wi-fi', 'wifi'], ['Hairdryer', 'hairdryer'], ['In-room safe', 'safe'], ['Minibar', 'minibar'], ['Telephone', 'telephone']]),
      gallery: ['7df4c.png', 'a9af2.png', '6fb0d.png', 'e3c8f.png', '41f38.png', 'bf640.png'],
      priceValue: 11000,
      originalPriceValue: 22000,
      capacity: 6,
      baseGuests: 4,
      maxAdults: 6,
      maxChildren: 3,
      extraGuestFee: 1800,
      size: '86 sqm',
      bed: 'King bed, two double beds',
      view: 'Pine forest',
      detailDescription: 'A spacious two-bedroom suite with a living area, dining space, and forest-facing windows made for longer family stays in the Forest Wing.',
    },
  ],
  dining: [
    {
      id: 'dining-le-chef',
      title: 'Le Chef Restaurant',
      file: '597cf.png',
      wing: 'Garden Wing',
      text: 'The flagship restaurant of culinary pioneer Chef Billy King, bringing together French-Mediterranean cuisine with Filipino, Asian, and international flavors.',
      mobile: 'The flagship restaurant of Chef Billy King blending French-Mediterranean cuisine with Filipino and Asian flavors.',
    },
    {
      id: 'dining-deli',
      title: 'Delicatessen by Le Chef',
      file: 'acc4a.png',
      wing: 'Garden Wing',
      text: 'A grab-and-go corner for freshly baked breads, delicate pastries, and seasonal produce sourced from the Cordillera highlands.',
      mobile: 'Grab-and-go corner for freshly baked breads, pastries, and Cordillera highland produce.',
    },
    {
      id: 'dining-fireplace',
      title: 'Fireplace Lounge',
      file: '5b416.png',
      wing: 'Garden Wing',
      text: 'A warm, wood-panelled lounge made for slow afternoons, evening drinks, and conversation beside the fire.',
      mobile: 'Warm wood-panelled lounge made for slow afternoons and evening drinks beside the fire.',
    },
    {
      id: 'dining-patricks',
      title: 'St. Patrick’s Bar',
      file: '1173a.png',
      wing: 'Garden Wing',
      text: 'A cozy, classic bar for a nightcap, single malts, and curated cocktails after a day on the mountain.',
      mobile: 'A cozy classic bar for a nightcap after a day on the mountain.',
    },
    {
      id: 'dining-twist',
      title: 'The Twist',
      file: 'e3c8f.png',
      wing: 'Forest Wing',
      text: 'The casual, family-friendly dining spot at the Forest Wing serving hearty mountain breakfasts and comfort favorites.',
      mobile: 'Casual, family-friendly dining spot at the Forest Wing serving hearty breakfasts and comfort favorites.',
    },
  ],
  facilities: [
    { id: 'facility-playground', icon: 'park', title: 'Playground', text: 'A safe outdoor play area so the little ones can run free among the pines.', image: '2eb22.png' },
    { id: 'facility-pets', icon: 'pets', title: 'Pet-friendly spaces', text: 'Spaces and kennel club services so four-legged family members can join the trip.', image: '7df4c.png' },
    { id: 'facility-shop', icon: 'storefront', title: 'The Memory Shelf', text: 'Souvenirs and local crafts from Baguio and the Cordillera.', image: 'acc4a.png' },
    { id: 'facility-drivers', icon: 'directions_car', title: 'Drivers’ Cabin', text: 'A comfortable space for the drivers and companions in your party.', image: '5b416.png' },
  ],
  attractions: [
    { id: 'attraction-golf', title: 'John Hay Golf', text: 'Tee off on the historic Camp John Hay golf course, minutes from your room.', image: 'bf640.png' },
    { id: 'attraction-sports', title: 'Sports Pavilion', text: 'Courts and facilities for active days on the estate.', image: '41f38.png' },
  ],
  events: {
    gatherings: [
      { id: 'gather-meetings', title: 'Meetings & conferences', image: '7caef.png' },
      { id: 'gather-setups', title: 'Flexible venue set-ups', image: '9f01f.png' },
      { id: 'gather-family', title: 'Barkada & family', image: '5b416.png' },
      { id: 'gather-retreats', title: 'Corporate retreats', image: '7df4c.png' },
    ],
    steps: [
      { id: 'step-plan', title: 'Tell us the plan', text: 'Share your dates, group size, and event details.' },
      { id: 'step-tailor', title: 'We tailor it', text: 'Our team suggests venues, set-ups, rooms, and menus that fit your group.' },
      { id: 'step-gather', title: 'Gather', text: 'Arrive, meet, celebrate, then unwind among the pines of Camp John Hay.' },
    ],
  },
  gallery: [
    { id: 'gallery-fountain', file: '2eb22.png', title: 'Garden Wing fountain', category: 'Estate', mobile: true },
    { id: 'gallery-garden-exterior', file: '36051.png', title: 'Garden Wing exterior', category: 'Estate', mobile: true },
    { id: 'gallery-forest-dusk', file: '7df4c.png', title: 'Forest Wing at dusk', category: 'Estate', mobile: true },
    { id: 'gallery-le-chef', file: '597cf.png', title: 'Le Chef Restaurant', category: 'Dining', mobile: true },
    { id: 'gallery-deli', file: 'acc4a.png', title: 'Delicatessen by Le Chef', category: 'Dining', mobile: false },
    { id: 'gallery-fireplace', file: '5b416.png', title: 'Fireplace Lounge', category: 'Dining', mobile: false },
    { id: 'gallery-suite', file: 'b6a9f.png', title: 'Garden Wing suite', category: 'Rooms', mobile: true },
    { id: 'gallery-cabin', file: '6fb0d.png', title: 'Forest Wing cabin', category: 'Rooms', mobile: false },
    { id: 'gallery-ballroom', file: '7caef.png', title: 'Events ballroom', category: 'Events', mobile: false },
    { id: 'gallery-sports', file: '41f38.png', title: 'Sports Pavilion', category: 'Facilities', mobile: false },
    { id: 'gallery-golf', file: 'bf640.png', title: 'John Hay Golf', category: 'Facilities', mobile: false },
  ],
  offers: {
    eyebrow: 'Why book with us',
    image: '82a3b.png',
    perks: [
      'Best available rate when you book directly',
      'Book more than one room in a single reservation',
      'Pay half now and half on arrival, or in full',
      'Pets stay free, no pet fee',
      'Add a day tour for family and friends',
      'Friendly help from the resort team, not a call centre',
    ],
    list: [
      {
        id: 'offer-stay-three',
        badge: 'STAY MORE, SAVE MORE',
        title: 'Third night on us',
        description: 'Book two nights at either wing and your third night is complimentary. A quieter, longer mountain escape.',
        image: 'a9255.png',
        ctaLabel: 'Reserve this offer',
        ctaHref: '#reservations',
        active: true,
      },
      {
        id: 'offer-family',
        badge: 'FOR THE WHOLE FAMILY',
        title: 'Family getaway',
        description: 'Bring the family and your pets. Book more than one room in a single reservation and stay together among the pines.',
        image: 'a9af2.png',
        ctaLabel: 'Plan a family stay',
        ctaHref: '#reservations',
        active: true,
      },
      {
        id: 'offer-daytour',
        badge: 'VISIT FOR THE DAY',
        title: 'Camp John Hay day tour',
        description: 'Not staying overnight? Spend the day on the estate with family and friends, with special rates for kids.',
        image: '41f38.png',
        ctaLabel: 'See day tour rates',
        ctaHref: '#daytour',
        active: true,
      },
    ],
  },
  copy: {
    welcome: {
      eyebrow: 'Welcome to John Hay Hotels',
      headingDesktop: 'Pine-scented\nair, quiet luxury',
      headingMobile: 'Pine-scented air, quiet luxury',
      bodyDesktop: 'High in the Cordillera mountains, Baguio City remains the country’s Summer Capital, a destination where pine-scented air, a cool 19°C climate, and lush landscapes invite relaxation and renewal.',
      bodyMobile: 'High in the Cordillera mountains, Baguio City remains the country’s Summer Capital, where pine-scented air and a cool 19°C climate invite relaxation and renewal.',
      extraBody: 'Within the 246-hectare Camp John Hay estate, the iconic John Hay Hotels—formerly known as The Manor and The Forest Lodge—stand as timeless havens of elegance and comfort, now proudly operated by Landco Lifestyle Ventures.',
      image: 'a9255.png',
      primaryLabel: 'Rooms & suites',
      primaryHref: '#garden',
      secondaryLabel: 'Facilities',
      secondaryHref: '#facilities',
    },
    homeRooms: { eyebrow: 'Stay with us', heading: 'Room and suites' },
    roomsPage: {
      eyebrow: 'Room and suites',
      heading: 'Find your room among the pines',
      description: 'From refined Garden Wing retreats to relaxed Forest Wing cabins, every room is designed for quiet comfort in Camp John Hay.',
      gardenLabel: 'Garden Wing rooms',
      forestLabel: 'Forest Wing rooms',
    },
    homeDining: { eyebrow: 'Food & beverage', heading: 'Dine at John Hay' },
    diningPage: { eyebrow: 'Savor Baguio at both wings', heading: 'Culinary destinations' },
    homeCta: {
      eyebrow: 'Camp John Hay, Baguio',
      heading: 'Your mountain escape starts here',
      primaryLabel: 'Book your stay',
      secondaryLabel: 'Contact us',
      secondaryHref: '#contact',
    },
    facilities: {
      eyebrow: 'Facilities',
      headingDesktop: 'Thoughtful spaces for every guest',
      headingMobile: 'Thoughtful spaces',
      description: 'Thoughtful spaces for every member of your journey, from little ones to four-legged companions. Well-behaved pets are welcome at John Hay Hotels at no extra charge.',
      attractionsEyebrow: 'Attractions',
      attractionsHeadingDesktop: '246 hectares on your doorstep',
      attractionsHeadingMobile: 'On your doorstep',
      attractionsDescription: 'Step outside to the Camp John Hay estate: pine forests, trails, golf, and more, all minutes from your room.',
    },
    events: {
      eyebrowDesktop: 'Flexible venues at Camp John Hay',
      eyebrowMobile: 'Flexible venues',
      heading: 'Tailored gatherings',
      stepsEyebrow: 'How it works',
      stepsHeading: 'Planning made simple',
    },
    gallery: { eyebrow: 'Gallery', heading: 'John Hay in pictures' },
    diningCta: {
      eyebrow: 'Private dining',
      heading: 'Planning a group dinner?',
      description: 'Perfect for intimate dinners, family celebrations, or distinguished gatherings.',
      primaryLabel: 'Send an inquiry',
      primarySubject: 'Private dining inquiry',
      secondaryLabel: 'Email us',
    },
    eventsCta: {
      eyebrow: '',
      heading: 'Let’s start planning your event',
      primaryLabel: 'Send an inquiry',
      secondaryLabel: 'Email us',
    },
  },
  promo: {
    enabled: true,
    eyebrow: 'Limited offer',
    title: 'Book 2 nights',
    emphasis: 'get 1 free',
    description: 'Stay two nights and enjoy a complimentary third night.',
    ctaLabel: 'Book this offer',
    image: '7df4c.png',
  },
  roomPage: {
    amenities: [
      { id: 'rap-1', label: 'Free wi-fi', icon: 'wifi' },
      { id: 'rap-2', label: 'Hairdryer', icon: 'hairdryer' },
      { id: 'rap-3', label: 'Minibar', icon: 'minibar' },
      { id: 'rap-4', label: 'Telephone', icon: 'telephone' },
    ],
    features: [
      { id: 'rf-1', title: 'Clean & safe stay', description: 'A well-maintained, hygienic room prepared just for you.', icon: 'shield' },
      { id: 'rf-2', title: 'Thoughtful housekeeping', description: 'Strict cleaning standards across both wings.', icon: 'sparkles' },
      { id: 'rf-3', title: 'Camp John Hay estate', description: 'Pine forests, gardens and trails right outside your door.', icon: 'map' },
      { id: 'rf-4', title: 'Pets stay free', description: 'Bring your pet along, there is no pet fee.', icon: 'paw' },
    ],
    checkInNote: 'Check-in from 2:00 PM. Check-out by 12:00 NN.',
    checkOutNote: 'Early check-in and late check-out are subject to availability.',
  },
  dayTour: {
    adultPrice: 1500,
    childPrice: 750,
    petNote: 'Pets stay free. Bring your companion along at no extra cost.',
    steps: [
      { id: 'dt-step-1', icon: 'event_available', title: 'Pick your date', text: 'Choose the day you want to visit and how many adults and kids are coming.' },
      { id: 'dt-step-2', icon: 'confirmation_number', title: 'Pay securely online', text: 'Pay by card through Paystack. Your date is held while you complete payment.' },
      { id: 'dt-step-3', icon: 'mail', title: 'Get your confirmation', text: 'We verify your payment and email your confirmation.' },
    ],
  },
  payments: {
    fullPaymentEnabled: true,
    halfPaymentEnabled: true,
    holdMinutes: 20,
    paymentNote: 'Choose a payment option and send your payment to the selected bank. Upload your receipt so our team can confirm your booking.',
    banks: [
      { id: 'bank-bdo', name: 'BDO', accountName: 'John Hay Hotels', accountNumber: '0000-0000-0000', instructions: 'Use your full name as the payment reference.', enabled: true },
      { id: 'bank-bpi', name: 'BPI', accountName: 'John Hay Hotels', accountNumber: '0000-0000-0000', instructions: 'Use your full name as the payment reference.', enabled: true },
    ],
  },
};

export function mergeContent<T>(base: T, saved: unknown): T {
  if (Array.isArray(base)) {
    if (!Array.isArray(saved)) return base;
    const baseItems = base as unknown[];
    const savedItems = saved as unknown[];
    const baseById = new Map<string, unknown>();
    for (const item of baseItems) {
      if (item && typeof item === 'object' && !Array.isArray(item) && 'id' in (item as Record<string, unknown>)) {
        const id = String((item as Record<string, unknown>).id);
        if (id) baseById.set(id, item);
      }
    }
    // For object arrays with ids, keep saved items (admin edits/order/deletes)
    // but merge each with its default so new fields exist, and append any new
    // default items that are missing from saved content.
    if (baseById.size > 0) {
      const seen = new Set<string>();
      const merged = savedItems.map(item => {
        if (item && typeof item === 'object' && !Array.isArray(item) && 'id' in (item as Record<string, unknown>)) {
          const id = String((item as Record<string, unknown>).id);
          const baseItem = baseById.get(id);
          if (baseItem) {
            seen.add(id);
            return mergeContent(baseItem, item);
          }
        }
        return item;
      });
      for (const item of baseItems) {
        if (item && typeof item === 'object' && !Array.isArray(item) && 'id' in (item as Record<string, unknown>)) {
          const id = String((item as Record<string, unknown>).id);
          if (id && !seen.has(id)) merged.push(item);
        }
      }
      return merged as T;
    }
    return savedItems as T;
  }
  if (base && typeof base === 'object') {
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return base;
    const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
    for (const key of Object.keys(out)) {
      if (key in (saved as Record<string, unknown>)) {
        out[key] = mergeContent(out[key], (saved as Record<string, unknown>)[key]);
      }
    }
    return out as T;
  }
  return (saved === undefined || saved === null ? base : saved) as T;
}

function loadContent(): SiteContent {
  return cloneContent(defaultContent);
}

export function cloneContent(content: SiteContent): SiteContent {
  return JSON.parse(JSON.stringify(content)) as SiteContent;
}

export const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

export type SaveState = 'saved' | 'saving' | 'error' | 'locked';

type ContentContextValue = {
  content: SiteContent;
  update: (mutate: (draft: SiteContent) => void) => void;
  replace: (next: SiteContent) => void;
  reset: () => void;
  saveState: SaveState;
  saveError: string;
  remote: boolean;
};

const ContentContext = createContext<ContentContextValue | null>(null);
const CONTENT_DOC = ['site', 'content'] as const;

export function ContentProvider({ children }: { children: ReactNode }) {
  const { user, isAdmin } = useAuth();
  const [content, setContent] = useState<SiteContent>(loadContent);
  const [saveState, setSaveState] = useState<SaveState>('saved');
  const [saveError, setSaveError] = useState('');
  const contentRef = useRef(content);
  const dirtyRef = useRef(false);
  const timerRef = useRef<number | undefined>(undefined);
  const seededRef = useRef(false);
  const isAdminRef = useRef(isAdmin);
  const userRef = useRef(user);
  isAdminRef.current = isAdmin;
  userRef.current = user;

  const commit = (next: SiteContent) => {
    contentRef.current = next;
    dirtyRef.current = true;
    setContent(next);

    if (!isFirebaseConfigured || !db) {
      dirtyRef.current = false;
      setSaveState('error');
      setSaveError('Firebase is not configured. Add your Firebase keys to .env.');
      return;
    }

    if (!isAdminRef.current) {
      dirtyRef.current = false;
      setSaveState('locked');
      return;
    }

    setSaveState('saving');
    setSaveError('');
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(async () => {
      try {
        await setDoc(doc(db!, CONTENT_DOC[0], CONTENT_DOC[1]), {
          ...next,
          updatedAt: serverTimestamp(),
          updatedBy: userRef.current?.uid ?? null,
        });
        dirtyRef.current = false;
        setSaveState('saved');
      } catch (error) {
        console.error('Could not save website content', error);
        setSaveState('error');
        setSaveError('We could not save to the cloud. Check your connection and try again.');
      }
    }, 700);
  };

  useEffect(() => {
    if (!isFirebaseConfigured || !db) {
      setSaveState('error');
      setSaveError('Firebase is not configured. Add your Firebase keys to .env.');
      return;
    }

    const unsubscribe = onSnapshot(
      doc(db, CONTENT_DOC[0], CONTENT_DOC[1]),
      snapshot => {
        if (!snapshot.exists()) return;
        if (snapshot.metadata.hasPendingWrites) return;
        if (dirtyRef.current) return;
        const next = mergeContent(defaultContent, snapshot.data());
        contentRef.current = next;
        setContent(next);
        setSaveState('saved');
      },
      error => {
        console.error('Could not load website content', error);
        setSaveState('error');
        setSaveError('We could not load the website content from the cloud. Showing the built-in content instead.');
      },
    );

    return () => {
      unsubscribe();
      window.clearTimeout(timerRef.current);
    };
  }, []);

  // When an admin signs in for the first time, publish the built-in content so
  // the CMS has a real Firestore document to edit.
  useEffect(() => {
    if (!isFirebaseConfigured || !db || !isAdmin || seededRef.current) return;
    seededRef.current = true;
    const reference = doc(db, CONTENT_DOC[0], CONTENT_DOC[1]);
    getDoc(reference)
      .then(snapshot => {
        if (!snapshot.exists()) {
          return setDoc(reference, { ...defaultContent, seededAt: serverTimestamp(), updatedBy: user?.uid ?? null });
        }
        return undefined;
      })
      .catch(error => {
        console.error('Could not seed website content', error);
      });
  }, [isAdmin, user?.uid]);

  const value = useMemo<ContentContextValue>(() => ({
    content,
    update: (mutate) => {
      const draft = cloneContent(contentRef.current);
      mutate(draft);
      commit(draft);
    },
    replace: (next) => commit(next),
    reset: () => commit(cloneContent(defaultContent)),
    saveState,
    saveError,
    remote: isFirebaseConfigured,
  }), [content, saveState, saveError]);

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent() {
  const value = useContext(ContentContext);
  if (!value) throw new Error('useContent must be used within ContentProvider');
  return value;
}

export function useSite() {
  return useContent().content.site;
}

export const amenityIcons: Record<string, string> = {
  wifi: 'wifi',
  hairdryer: 'hairdryer',
  safe: 'safe',
  minibar: 'minibar',
  telephone: 'telephone',
};

export const featureIcons = ['shield', 'sparkles', 'map', 'paw'];

export const galleryCategories = ['Estate', 'Dining', 'Facilities', 'Events', 'Rooms'];
