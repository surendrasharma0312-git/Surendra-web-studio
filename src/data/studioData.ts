import type { PortfolioProject, ServiceOffering, SiteContentConfig } from '../types';

export const STUDIO_HERO_IMAGE = '/assets/aistudio/IMG_20261203_005457_1e312ee3.png';

export const DEFAULT_SITE_CONTENT: SiteContentConfig = {
  heroHeadline: 'Turning Ideas Into Digital Experiences.',
  heroSubheadline:
    'Modern websites and AI-powered digital solutions designed to help businesses, creators, and individuals build a stronger digital presence.',
  aboutHeading: 'Meet Surendra Sharma',
  aboutParagraph1:
    "I'm Surendra Sharma, a student, technology enthusiast, and digital creator passionate about building modern websites and innovative digital experiences.",
  aboutParagraph2:
    'I enjoy exploring modern technology and AI-powered tools to transform ideas into practical digital solutions. My focus is on creating experiences that combine visual quality, usability, and real-world value.',
  contactEmail: 'ksurendra3098@gmail.com',
  whatsappNumber: '919288484238',
  whatsappEnabled: true,
  socialGithub: '',
  socialLinkedin: '',
  socialInstagram: '',
  socialX: '',
  canonicalDomainConfigured: false,
  notificationEmail: 'ksurendra3098@gmail.com',
  phoneAlertEnabled: true,
  phoneAlertTopic: 'surendra-studio-9288484238',
  defaultLanguage: 'en',
  defaultTheme: 'dark',
};

export const INITIAL_PROJECTS: PortfolioProject[] = [
  {
    id: 'sharma-ji-carpentry-works',
    slug: 'sharma-ji-carpentry-works',
    title: 'Sharma Ji Carpentry Works',
    category: 'Business Website',
    shortDescription:
      'A bilingual business website for a carpentry workshop featuring woodwork services, photo galleries, direct WhatsApp booking, UPI payment info, and interactive map location.',
    detailedOverview:
      'Built to establish a clear, reliable online presence for Sharma Ji Carpentry Works in Barharia, Siwan. Prospective customers can browse doors, wardrobes, modular kitchen, and furniture services in English or Hindi, view work photos, locate the workshop on Google Maps, and submit bookings directly via WhatsApp.',
    challenge:
      'Local craft businesses often rely purely on word-of-mouth without a structured place where customers can view woodwork categories, verify workshop location, and initiate inquiries quickly on mobile phones.',
    solution:
      'Designed a mobile-first bilingual business website with organized woodwork service galleries, direct WhatsApp booking and call actions, UPI QR details, client feedback, and interactive Google Map directions.',
    deliverables: [
      'Bilingual Business Website (EN / HI)',
      'Work Gallery & Service Breakdown',
      'Direct WhatsApp Booking Flow',
      'Interactive Google Maps & UPI Integration',
    ],
    imageUrl: '/assets/aistudio/IMG_20261202_224758_64979ae3.jpg',
    galleryImages: [
      {
        url: '/assets/aistudio/IMG_20261202_224758_64979ae3.jpg',
        caption: 'Homepage Hero & Woodwork Services Grid',
        captionHi: 'होमपेज हीरो और वुडवर्क सेवाएँ',
      },
      {
        url: '/assets/aistudio/IMG_20261202_224856_68c799df.jpg',
        caption: 'Book a Service Form & UPI QR Payment',
        captionHi: 'ऑनलाइन सर्विस बुकिंग फ़ॉर्म और UPI QR भुगतान',
      },
      {
        url: '/assets/aistudio/IMG_20261202_224944_7ed7a55c.jpg',
        caption: 'Client Reviews, Feedback Form & Contact Info',
        captionHi: 'ग्राहक समीक्षाएँ, फ़ीडबैक फ़ॉर्म और संपर्क जानकारी',
      },
      {
        url: '/assets/aistudio/IMG_20261202_225017_0389d8dc.jpg',
        caption: 'Contact Details & Interactive Workshop Map',
        captionHi: 'संपर्क विवरण और इंटरैक्टिव वर्कशॉप मैप',
      },
    ],
    liveUrl: 'https://sharma-ji-carpentry-work.ai.studio/',
    liveUrlVerified: true,
    featured: true,
    published: true,
    displayOrder: 1,
  },
  {
    id: 'sainik-canteen-barharia',
    slug: 'sainik-canteen-barharia',
    title: 'Sainik Canteen Barharia',
    category: 'E-Commerce Web Application',
    shortDescription:
      'A local e-commerce web application delivering daily groceries, personal care, home essentials, and electronics with transparent pricing, GPS delivery selection, voice search, and AI parchi scanning.',
    detailedOverview:
      'An end-to-end local online storefront created for Sainik Canteen Barharia (Siwan, Bihar). Customers can browse categorized daily essentials, pick delivery locations via GPS or saved addresses, use voice search or AI-powered grocery list (parchi) scanning, inspect featured products in 3D, and place Cash on Delivery orders smoothly on mobile.',
    challenge:
      'Neighborhood stores need an approachable, fast mobile ordering experience that feels effortless for everyday families—supporting Hindi product names, local delivery radius checks, and quick list-based ordering.',
    solution:
      'Engineered a modern e-commerce web application combining transparent savings displays, shopping cart and order flows, voice search, AI Smart Basket and parchi scanner tools, and clear local delivery controls.',
    deliverables: [
      'Full E-Commerce Storefront & Cart',
      'Voice Search & AI Grocery Parchi Scanner',
      'GPS / Saved Address Local Delivery Flow',
      'Bilingual Product Catalog & 3D Views',
    ],
    imageUrl: '/assets/aistudio/IMG_20261202_233904_1510f1d5.jpg',
    galleryImages: [
      {
        url: '/assets/aistudio/IMG_20261202_233904_1510f1d5.jpg',
        caption: 'Homepage Storefront, Voice Search, Scan Parchi & Featured Products',
        captionHi: 'होमपेज स्टोरफ्रंट, वॉइस सर्च, पर्ची स्कैनर और प्रमुख उत्पाद',
      },
      {
        url: '/assets/aistudio/IMG_20261202_233927_896ff23f.jpg',
        caption: 'All Categories — Grocery, Personal Care, Home & Electronics',
        captionHi: 'सभी कैटेगरी — किराना, पर्सनल केयर, होम और इलेक्ट्रॉनिक्स',
      },
      {
        url: '/assets/aistudio/IMG_20261202_233938_cf259aeb.jpg',
        caption: 'My Orders & Live GPS Order Tracking',
        captionHi: 'मेरे ऑर्डर्स और लाइव GPS ऑर्डर ट्रैकिंग',
      },
      {
        url: '/assets/aistudio/IMG_20261202_233950_1e2e3ff8.jpg',
        caption: 'Customer Profile, Saved Addresses & Account Security',
        captionHi: 'कस्टमर प्रोफ़ाइल, सेव्ड एड्रेस और अकाउंट सुरक्षा',
      },
      {
        url: '/assets/aistudio/IMG_20261202_234027_17c621ae.jpg',
        caption: 'Customer Spending Trends Analytics & Excel/CSV Export',
        captionHi: 'कस्टमर खर्च एनालिटिक्स और एक्सेल/CSV एक्सपोर्ट',
      },
      {
        url: '/assets/aistudio/IMG_20261202_234006_93b138c4.jpg',
        caption: 'Owner Super Admin Dashboard & Live Order Management',
        captionHi: 'ओनर सुपर एडमिन डैशबोर्ड और लाइव ऑर्डर मैनेजमेंट',
      },
      {
        url: '/assets/aistudio/IMG_20261202_234043_3029c324.jpg',
        caption: 'Delivery Partner App, COD Collection & Google Maps Navigation',
        captionHi: 'डिलीवरी पार्टनर ऐप, COD कलेक्शन और गूगल मैप्स नेविगेशन',
      },
    ],
    liveUrl: 'https://sainik-canteen-barharia.ai.studio/',
    liveUrlVerified: true,
    featured: true,
    published: true,
    displayOrder: 2,
  },
  {
    id: 'vikash-sharma-production',
    slug: 'vikash-sharma-production',
    title: 'Vikash Sharma Production',
    category: 'Photography & Creative Business',
    shortDescription:
      'A bilingual wedding photography and cinematography studio website showcasing portfolio work, services, and direct booking inquiries across Gopalganj & Siwan.',
    detailedOverview:
      'An editorial showcase crafted for Vikash Sharma Production, presenting wedding photography, cinematography, portfolio highlights, and service offerings in English and Hindi so couples and families can explore work quality and book directly.',
    challenge:
      'Creative production studios need a presentation that reflects visual craft while making it straightforward for wedding and commercial clients to explore service categories and reach out immediately.',
    solution:
      'Structured a refined dark-toned portfolio website with bilingual switching, organized service and portfolio sections, fast mobile rendering, and direct booking and call touchpoints.',
    deliverables: [
      'Bilingual Creative Studio Website',
      'Photography & Cinematography Showcase',
      'Wedding Portfolio Presentation',
      'Direct Booking & Call Actions',
    ],
    imageUrl: '/assets/aistudio/IMG_20261203_003727_9917fafe.jpg',
    galleryImages: [
      {
        url: '/assets/aistudio/IMG_20261203_003727_9917fafe.jpg',
        caption: 'Your Moments. Our Story. — Studio Cover Showcase',
        captionHi: 'योर मोमेंट्स. आवर स्टोरी. — स्टूडियो कवर शोकेस',
      },
      {
        url: '/assets/aistudio/IMG_20261202_235226_d5960a70.jpg',
        caption: 'Homepage Hero & Bilingual Booking Header',
        captionHi: 'होमपेज हीरो और बुकिंग हेडर',
      },
      {
        url: '/assets/aistudio/IMG_20261202_235306_31dba87c.jpg',
        caption: 'Full-Screen Cinematic Hero Showcase',
        captionHi: 'फुल-स्क्रीन सिनेमैटिक हीरो शोकेस',
      },
      {
        url: '/assets/aistudio/IMG_20261202_235328_34528701.jpg',
        caption: 'About the Studio, Drone & 4K Highlights',
        captionHi: 'स्टूडियो परिचय, ड्रोन और 4K मुख्य विशेषताएँ',
      },
      {
        url: '/assets/aistudio/IMG_20261202_235352_c306cb4f.jpg',
        caption: 'Wedding Photography, Cinematography & 11 Services',
        captionHi: 'वेडिंग फ़ोटोग्राफ़ी, सिनेमैटोग्राफ़ी और 11 सेवाएँ',
      },
      {
        url: '/assets/aistudio/IMG_20261202_235409_03edbea4.jpg',
        caption: 'Filterable Portfolio Gallery & Video Showcase',
        captionHi: 'पोर्टफ़ोलियो गैलरी और वीडियो शोकेस',
      },
      {
        url: '/assets/aistudio/IMG_20261202_235429_7aa82721.jpg',
        caption: 'Request a Booking Form & Direct WhatsApp Inquiry',
        captionHi: 'ऑनलाइन बुकिंग फ़ॉर्म और व्हाट्सऐप संपर्क',
      },
      {
        url: '/assets/aistudio/IMG_20261202_235445_af6218df.jpg',
        caption: 'Custom Packages, Gopalganj & Siwan Service Map',
        captionHi: 'कस्टम पैकेज, गोपालगंज और सीवान सर्विस मैप',
      },
      {
        url: '/assets/aistudio/IMG_20261202_235507_61a183a0.jpg',
        caption: 'Client Reviews, Contact Details & Studio Footer',
        captionHi: 'ग्राहक समीक्षाएँ, संपर्क विवरण और फ़ुटर',
      },
    ],
    liveUrl: 'https://surendrasharma0312-git.github.io/Vikash-Sharma-production/',
    liveUrlVerified: true,
    featured: true,
    published: true,
    displayOrder: 3,
  },
  {
    id: 'rebel-test',
    slug: 'rebel-test',
    title: 'Rebel Test',
    category: 'Educational Web Application',
    shortDescription:
      'A spoken English vocabulary MCQ trainer and test series web application featuring timed randomized quizzes, verb forms, and structured grammar practice.',
    detailedOverview:
      'An interactive educational web application built for students practicing spoken English vocabulary through the Rebel Test Series. Learners can pick from organized test sets, complete randomized MCQ quizzes with a 20-second per-question timer, and track learning progress in a focused mobile-ready interface.',
    challenge:
      'Students preparing for vocabulary and spoken English assessments need quick, distraction-free timed practice flows that work reliably across everyday smartphones.',
    solution:
      'Built a fast, structured vocabulary learning web app featuring randomized timed MCQ assessments, test series navigation, grammar modules, and immediate practice feedback.',
    deliverables: [
      'Timed Randomized MCQ Test Engine',
      'Vocabulary & Test Series Modules',
      'Grammar & Verb Practice Flows',
      'Mobile-Friendly Student Web App',
    ],
    imageUrl: '/assets/aistudio/Screenshot_2026_1203_002104_03efb97f.png',
    galleryImages: [
      {
        url: '/assets/aistudio/Screenshot_2026_1203_002104_03efb97f.png',
        caption: 'Homepage Hero & Rebel Test Series Overview',
        captionHi: 'होमपेज हीरो और रेबेल टेस्ट सीरीज़',
      },
      {
        url: '/assets/aistudio/Screenshot_2026_1203_002136_7a800fed.png',
        caption: 'Study Modules & Custom PDF Vocabulary Importer',
        captionHi: 'स्टडी मॉड्यूल्स और कस्टम PDF वोकैबुलरी अपलोड',
      },
      {
        url: '/assets/aistudio/Screenshot_2026_1203_002321_088c7471.png',
        caption: 'Rebel Test Series — 18 Structured Vocabulary Tests',
        captionHi: 'रेबेल टेस्ट सीरीज़ — 18 व्यवस्थित वोकैबुलरी टेस्ट',
      },
      {
        url: '/assets/aistudio/Screenshot_2026_1203_002216_c809ecb4.png',
        caption: 'Weekly Class Leaderboard & Module Filters',
        captionHi: 'साप्ताहिक क्लास लीडरबोर्ड और फ़िल्टर',
      },
      {
        url: '/assets/aistudio/Screenshot_2026_1203_002233_20599f7a.png',
        caption: 'All-Time Leaderboard Rankings & Speed Scores',
        captionHi: 'ऑल-टाइम लीडरबोर्ड रैंकिंग और स्पीड स्कोर',
      },
      {
        url: '/assets/aistudio/Screenshot_2026_1203_002256_3c931fe6.png',
        caption: 'User Profile, Dark Mode, Sound & Admin Settings',
        captionHi: 'यूज़र प्रोफ़ाइल, डार्क मोड, साउंड और सेटिंग्स',
      },
      {
        url: '/assets/aistudio/Screenshot_2026_1203_002345_96072f72.png',
        caption: 'New Test Push Notifications Center',
        captionHi: 'नए टेस्ट नोटिफ़िकेशन सेंटर',
      },
    ],
    liveUrl: 'https://surendrasharma0312-git.github.io/Rebel-Test/',
    liveUrlVerified: true,
    featured: true,
    published: true,
    displayOrder: 4,
  },
];

export const SERVICES: ServiceOffering[] = [
  {
    id: 'business-websites',
    number: '01',
    title: 'Premium Business Websites',
    titleHi: 'प्रीमियम बिज़नेस वेबसाइट्स',
    projectType: 'Business Website',
    shortDescription:
      'Structured, credible websites designed to present your business clearly, build visitor trust, and convert interest into direct inquiries.',
    shortDescriptionHi:
      'आपके व्यवसाय को स्पष्ट रूप से प्रस्तुत करने, विश्वास बनाने और विज़िटर्स को सीधे प्रोजेक्ट पूछताछ में बदलने के लिए आधुनिक वेबसाइट्स।',
    problemsSolved: [
      'Outdated or missing online identity that makes prospective clients hesitate',
      'Confusing service pages that fail to guide visitors toward contacting you',
      'Poor mobile layouts that lose customers browsing on smartphones',
    ],
    included: [
      'Custom visual layout aligned with your brand',
      'Mobile-first responsive design',
      'Structured service pages and inquiry forms',
      'Foundational SEO and metadata setup',
    ],
    features: [
      'WhatsApp & email inquiry integration',
      'Location and business detail presentation',
      'Fast page loads and clean semantic structure',
    ],
    suitableFor: ['Small businesses', 'Local shops', 'Service providers', 'Growing organizations'],
  },
  {
    id: 'personal-portfolios',
    number: '02',
    title: 'Personal Portfolio Websites',
    titleHi: 'पर्सनल पोर्टफोलियो वेबसाइट्स',
    projectType: 'Portfolio Website',
    shortDescription:
      'Distinctive personal websites that present your craft, projects, and story with editorial clarity instead of a generic template.',
    shortDescriptionHi:
      'आपके काम, प्रोजेक्ट्स और व्यक्तिगत पहचान को पेशेवर और आकर्षक अंदाज़ में दिखाने वाली पोर्टफोलियो वेबसाइट्स।',
    problemsSolved: [
      'Work scattered across social links without a unified professional home',
      'Generic templates that look identical to everyone else in your field',
      'No clear way for clients or collaborators to review case studies and reach out',
    ],
    included: [
      'Editorial bio and personal positioning layout',
      'Curated project gallery and case study pages',
      'Direct contact and booking inquiry integration',
      'Social and external link curation',
    ],
    features: [
      'Clean typography and focused visual hierarchy',
      'Easy-to-update project entries',
      'Shareable link ready for profiles and pitches',
    ],
    suitableFor: ['Photographers', 'Content creators', 'Personal brands', 'Independent professionals'],
  },
  {
    id: 'landing-pages',
    number: '03',
    title: 'Landing Page Development',
    titleHi: 'लैंडिंग पेज डेवलपमेंट',
    projectType: 'Landing Page',
    shortDescription:
      'Focused single-page websites engineered around one clear offer, product launch, or campaign goal with frictionless lead capture.',
    shortDescriptionHi:
      'किसी विशेष उत्पाद, लॉन्च या ऑफर के लिए केंद्रित और स्पष्ट लैंडिंग पेज जो सीधे परिणाम और पूछताछ लाएं।',
    problemsSolved: [
      'Visitors leaving because messaging is unclear or buried under clutter',
      'Slow campaign pages that lose mobile traffic before loading',
      'Weak calls to action that fail to capture genuine leads',
    ],
    included: [
      'Conversion-oriented section architecture',
      'Clear value proposition and objection-handling FAQs',
      'Validated inquiry or waitlist capture form',
      'Social share preview (Open Graph) setup',
    ],
    features: [
      'Focused reading flow with purposeful CTAs',
      'Lightweight assets for fast mobile rendering',
      'Clean analytics-ready page structure',
    ],
    suitableFor: ['Startups', 'Product launches', 'Local promotions', 'Creators & events'],
  },
  {
    id: 'web-applications',
    number: '04',
    title: 'Web Application Development',
    titleHi: 'वेब एप्लिकेशन डेवलपमेंट',
    projectType: 'Web Application',
    shortDescription:
      'Interactive browser-based tools, client portals, learning platforms, and operational dashboards tailored to real workflows.',
    shortDescriptionHi:
      'वास्तविक आवश्यकताओं के लिए इंटरैक्टिव वेब टूल्स, पोर्टल्स, लर्निंग प्लेटफॉर्म और कस्टम डैशबोर्ड्स।',
    problemsSolved: [
      'Manual spreadsheets and disconnected tools slowing down everyday work',
      'Off-the-shelf software that does not match your specific process',
      'Clunky interfaces that users struggle to navigate on mobile or desktop',
    ],
    included: [
      'Interactive frontend architecture in React & TypeScript',
      'Structured database persistence and authentication where required',
      'Role-aware access workflows and form validation',
      'Responsive dashboards and user-friendly states',
    ],
    features: [
      'Real-time data workflows and secure rules',
      'Clean error, empty, and loading state handling',
      'Modular codebase built for future growth',
    ],
    suitableFor: ['Educational projects', 'Startups', 'Internal business tools', 'Digital platforms'],
  },
  {
    id: 'ai-powered-experiences',
    number: '05',
    title: 'AI-Powered Digital Experiences',
    titleHi: 'AI-संचालित डिजिटल अनुभव',
    projectType: 'AI-Powered Digital Solution',
    shortDescription:
      'Practical digital solutions combining modern web craftsmanship with AI-assisted workflows to create smarter, faster user experiences.',
    shortDescriptionHi:
      'आधुनिक वेब तकनीक और AI-आधारित वर्कफ़्लो को जोड़कर स्मार्ट और उपयोगी डिजिटल समाधान।',
    problemsSolved: [
      'Unclear how to integrate AI practically without adding gimmicks',
      'Slow manual content or workflow steps that modern tools can streamline',
      'Need for rapid prototyping from concept to usable digital product',
    ],
    included: [
      'Requirement discovery around practical AI use cases',
      'Clean web interface built for everyday usability',
      'API integration architecture with secure key handling',
      'Clear documentation of third-party API costs when applicable',
    ],
    features: [
      'Human-centered UX without unnecessary complexity',
      'Transparent cost and scope planning',
      'Reliable fallback and error states',
    ],
    suitableFor: ['Startups', 'Creators', 'Educators', 'Forward-looking businesses'],
  },
  {
    id: 'modern-ui-ux',
    number: '06',
    title: 'Modern UI/UX Design',
    titleHi: 'मॉडर्न UI/UX डिज़ाइन',
    projectType: 'Other',
    shortDescription:
      'Thoughtful interface design systems, layout restructuring, and usability improvements focused on clarity, contrast, and visual polish.',
    shortDescriptionHi:
      'स्पष्टता, पठनीयता और आधुनिक सौंदर्य के साथ इंटरफ़ेस डिज़ाइन सिस्टम और यूज़र एक्सपीरियंस सुधार।',
    problemsSolved: [
      'Interfaces that feel cluttered, dated, or difficult to navigate',
      'Inconsistent typography, spacing, and button behavior across pages',
      'Poor accessibility and readability on smaller screens',
    ],
    included: [
      'Cohesive color, typography, and component system',
      'User journey mapping and information hierarchy',
      'Responsive desktop and mobile layout design',
      'Accessible contrast and keyboard-friendly patterns',
    ],
    features: [
      'Dark and light theme design discipline',
      'Intentional micro-interactions',
      'Design-to-code fidelity',
    ],
    suitableFor: ['Existing websites', 'Web applications', 'Personal brands', 'Growing startups'],
  },
];

export const WHY_CHOOSE_ITEMS = [
  {
    title: 'Modern & Premium Visual Approach',
    titleHi: 'आधुनिक और प्रीमियम विज़ुअल दृष्टिकोण',
    description:
      'Every layout is composed with deliberate typography, balanced spacing, and restrained color hierarchy so your brand looks credible from the first second.',
    descriptionHi:
      'हर लेआउट को संतुलित टाइपोग्राफी, साफ स्पेसिंग और सटीक रंग संयोजन के साथ तैयार किया जाता है ताकि आपका ब्रांड पहली नज़र में विश्वसनीय दिखे।',
  },
  {
    title: 'AI-Powered Development Workflows',
    titleHi: 'AI-संचालित आधुनिक डेवलपमेंट वर्कफ़्लो',
    description:
      'Modern tools and structured AI-assisted workflows accelerate iteration while keeping every detail reviewed for quality, security, and practical usability.',
    descriptionHi:
      'आधुनिक तकनीक और AI-सहायक वर्कफ़्लो की मदद से विचारों को तेज़ी और उच्च गुणवत्ता के साथ वास्तविक डिजिटल उत्पाद में बदला जाता है।',
  },
  {
    title: 'Built Around Your Project Requirements',
    titleHi: 'आपकी आवश्यकताओं के अनुसार कस्टम समाधान',
    description:
      'No rigid packages or unnecessary bloat. Scope, features, and pricing are tailored strictly to what your business or idea actually needs.',
    descriptionHi:
      'कोई तय या अनावश्यक पैकेज नहीं—हर प्रोजेक्ट का स्कोप, फ़ीचर और कोटेशन आपकी वास्तविक ज़रूरत के आधार पर तय किया जाता है।',
  },
  {
    title: 'Responsive Across Every Screen',
    titleHi: 'हर डिवाइस पर सहज अनुभव',
    description:
      'Engineered mobile-first so visitors on budget Android phones, tablets, laptops, and large desktops all get fast, readable, tap-friendly layouts.',
    descriptionHi:
      'मोबाइल-फ़र्स्ट दृष्टिकोण से डिज़ाइन किया गया ताकि बजट स्मार्टफोन से लेकर बड़े डेस्कटॉप स्क्रीन तक हर जगह तेज़ और साफ़ अनुभव मिले।',
  },
  {
    title: 'Focus on Usability & Clarity',
    titleHi: 'उपयोगिता और स्पष्टता पर ध्यान',
    description:
      'Clean navigation, clear calls to action, and logical structure help visitors understand your offering and take the next step without friction.',
    descriptionHi:
      'सरल नेविगेशन और स्पष्ट जानकारी विज़िटर्स को आपकी सेवाओं को समझने और बिना किसी उलझन के संपर्क करने में मदद करती है।',
  },
  {
    title: 'Direct Communication & Attention to Detail',
    titleHi: 'सीधा संवाद और बारीकियों पर ध्यान',
    description:
      'You work directly with Surendra Sharma from initial discovery through handover—clear updates, transparent quotations, and zero middlemen.',
    descriptionHi:
      'शुरुआती चर्चा से लेकर प्रोजेक्ट हैंडओवर तक आप सीधे सुरेंद्र शर्मा के साथ संवाद करते हैं—पारदर्शी प्रक्रिया और हर विवरण पर पूरा ध्यान।',
  },
];

export const PROCESS_STAGES = [
  {
    step: '01',
    name: 'Discovery',
    nameHi: 'डिस्कवरी (खोज)',
    summary: "Understand the client's goals and requirements.",
    summaryHi: 'क्लाइंट के लक्ष्यों और आवश्यकताओं को गहराई से समझना।',
    expectation:
      'We discuss your business, target audience, desired pages or features, references, and timeline so both sides share a clear vision.',
    expectationHi:
      'हम आपके व्यवसाय, लक्षित दर्शकों, आवश्यक सुविधाओं और समय-सीमा पर चर्चा करते हैं ताकि एक स्पष्ट दिशा तय हो सके।',
  },
  {
    step: '02',
    name: 'Planning',
    nameHi: 'प्लानिंग (योजना)',
    summary: 'Define scope, features, and project direction.',
    summaryHi: 'स्कोप, फ़ीचर्स और प्रोजेक्ट की रूपरेखा तय करना।',
    expectation:
      'You receive a transparent custom proposal outlining deliverables, timeline, cost breakdown, and any external domain or hosting considerations.',
    expectationHi:
      'आपको डिलीवरेबल्स, समय-सीमा और पारदर्शी लागत विवरण के साथ एक कस्टम प्रपोज़ल मिलता है।',
  },
  {
    step: '03',
    name: 'Design',
    nameHi: 'डिज़ाइन',
    summary: 'Establish the visual identity and user experience.',
    summaryHi: 'विज़ुअल पहचान और यूज़र एक्सपीरियंस तैयार करना।',
    expectation:
      'Layout structure, typography, color direction, and key page flows are aligned before full build-out so visual expectations are clear early.',
    expectationHi:
      'पूर्ण डेवलपमेंट से पहले लेआउट, रंग, टाइपोग्राफी और मुख्य पेज संरचना को आपके साथ स्वीकृत किया जाता है।',
  },
  {
    step: '04',
    name: 'Development',
    nameHi: 'डेवलपमेंट (विकास)',
    summary: 'Build the website or digital solution.',
    summaryHi: 'वेबसाइट या डिजिटल समाधान का निर्माण।',
    expectation:
      'Pages, interactive forms, backend integrations where needed, and SEO foundations are implemented cleanly with progress updates along the way.',
    expectationHi:
      'सभी पेज, इंटरैक्टिव फ़ॉर्म, आवश्यक बैकएंड और SEO संरचना का स्वच्छ और आधुनिक निर्माण किया जाता है।',
  },
  {
    step: '05',
    name: 'Testing',
    nameHi: 'टेस्टिंग (परीक्षण)',
    summary: 'Check functionality, responsiveness, and quality.',
    summaryHi: 'कार्यक्षमता, रेस्पॉन्सिवनेस और गुणवत्ता की जांच।',
    expectation:
      'Forms, navigation, mobile responsiveness, accessibility, and edge cases are verified across screen sizes and refined based on agreed feedback.',
    expectationHi:
      'मोबाइल व डेस्कटॉप पर सभी फ़ॉर्म, नेविगेशन और प्रदर्शन की जांच कर आवश्यक सुधार किए जाते हैं।',
  },
  {
    step: '06',
    name: 'Delivery',
    nameHi: 'डिलीवरी (हैंडओवर)',
    summary: 'Complete the project and agreed handover.',
    summaryHi: 'प्रोजेक्ट पूरा करना और तय हैंडओवर।',
    expectation:
      'Your finished project is launched or handed over per the approved proposal, along with guidance on managing updates and next steps.',
    expectationHi:
      'स्वीकृत प्रपोज़ल के अनुसार आपका प्रोजेक्ट लॉन्च या हैंडओवर किया जाता है और आगे के उपयोग का मार्गदर्शन दिया जाता है।',
  },
];

export const FAQ_ITEMS = [
  {
    question: 'What types of websites do you create?',
    questionHi: 'आप किस प्रकार की वेबसाइट्स बनाते हैं?',
    answer:
      'Surendra Web Studio creates business websites, personal portfolio websites, focused landing pages, interactive web applications, AI-powered digital experiences, and modern UI/UX redesigns for individuals, creators, local businesses, startups, and educational initiatives.',
    answerHi:
      'सुरेंद्र वेब स्टूडियो बिज़नेस वेबसाइट्स, पर्सनल पोर्टफोलियो, लैंडिंग पेज, इंटरैक्टिव वेब एप्लिकेशन, AI-संचालित डिजिटल अनुभव और मॉडर्न UI/UX डिज़ाइन तैयार करता है।',
  },
  {
    question: 'How can I start a project?',
    questionHi: 'मैं अपना प्रोजेक्ट कैसे शुरू कर सकता हूँ?',
    answer:
      'Click "Start a Project" and submit your requirements using the inquiry form—no account registration is required. We review every request personally, reach out to discuss your goals, and prepare a custom proposal before any work begins.',
    answerHi:
      '"प्रोजेक्ट शुरू करें" पर क्लिक करें और पूछताछ फ़ॉर्म में अपनी आवश्यकताएँ साझा करें—इसके लिए किसी अकाउंट की आवश्यकता नहीं है। हम आपके अनुरोध की समीक्षा कर आपसे संपर्क करेंगे।',
  },
  {
    question: 'How is the project price decided?',
    questionHi: 'प्रोजेक्ट की कीमत कैसे तय होती है?',
    answer:
      'Every project is different, so we do not use fixed public pricing packages. Pricing is quoted transparently based on your exact scope, number of pages or features, integrations, and timeline—and external expenses like domain, hosting, or third-party APIs are always separated clearly.',
    answerHi:
      'हर प्रोजेक्ट अलग होता है, इसलिए हम तय पैकेज के बजाय आपके स्कोप, फ़ीचर्स और आवश्यकताओं के अनुसार पारदर्शी कस्टम कोटेशन देते हैं।',
  },
  {
    question: 'Do you create custom websites?',
    questionHi: 'क्या आप कस्टम वेबसाइट्स बनाते हैं?',
    answer:
      'Yes. Every website is designed and structured around your brand identity, content, and business objectives rather than forcing your business into a one-size-fits-all template.',
    answerHi:
      'हाँ। हर वेबसाइट आपके ब्रांड, सामग्री और व्यावसायिक लक्ष्यों के अनुसार कस्टम रूप से डिज़ाइन और विकसित की जाती है।',
  },
  {
    question: 'How long does a project take?',
    questionHi: 'एक प्रोजेक्ट पूरा होने में कितना समय लगता है?',
    answer:
      'Timelines depend on the complexity of the project, required features, and how quickly content and feedback are finalized. A realistic, stage-by-stage timeline is shared in your custom proposal before starting.',
    answerHi:
      'समय-सीमा प्रोजेक्ट की जटिलता, सुविधाओं और फीडबैक पर निर्भर करती है। काम शुरू करने से पहले आपके कस्टम प्रपोज़ल में स्पष्ट समय-सीमा साझा की जाती है।',
  },
  {
    question: 'Can I request changes?',
    questionHi: 'क्या मैं प्रोजेक्ट में बदलाव का अनुरोध कर सकता हूँ?',
    answer:
      'Yes. Revision rounds are built into the design and testing stages so you can review progress and refine details. Exact revision terms are clearly documented in every project proposal.',
    answerHi:
      'हाँ। डिज़ाइन और टेस्टिंग चरणों में रिवीज़न शामिल होते हैं और इनकी स्पष्ट शर्तें हर प्रपोज़ल में लिखी होती हैं।',
  },
  {
    question: 'Do you provide domain and hosting assistance?',
    questionHi: 'क्या आप डोमेन और होस्टिंग में सहायता देते हैं?',
    answer:
      'Yes, we guide you through selecting and connecting your domain and hosting setup. Domain registration, renewal, and hosting provider fees remain transparent and directly under your ownership unless otherwise agreed in writing.',
    answerHi:
      'हाँ, हम डोमेन और होस्टिंग चुनने व सेटअप करने में पूरा मार्गदर्शन देते हैं। डोमेन व होस्टिंग की लागत पारदर्शी रहती है और स्वामित्व आपके पास रहता है।',
  },
  {
    question: 'How does the consultation process work?',
    questionHi: 'परामर्श (कंसल्टेशन) प्रक्रिया कैसे काम करती है?',
    answer:
      'You can submit a consultation request with your preferred date and time slot in India Standard Time (IST). Submitting creates a request for review—not an automatic confirmation. Once reviewed, we confirm the slot or propose an alternative time that works for both sides.',
    answerHi:
      'आप भारतीय मानक समय (IST) में अपनी पसंदीदा तारीख और समय के साथ परामर्श अनुरोध भेज सकते हैं। समीक्षा के बाद हम स्लॉट की पुष्टि करते हैं या उपयुक्त नया समय सुझाते हैं।',
  },
  {
    question: 'How can I contact Surendra Web Studio?',
    questionHi: 'मैं सुरेंद्र वेब स्टूडियो से कैसे संपर्क कर सकता हूँ?',
    answer:
      'You can message on WhatsApp (+91 92884 84238), email ksurendra3098@gmail.com directly, use the Contact page form, submit a Project Inquiry, or request an IST Consultation slot anytime.',
    answerHi:
      'आप सीधे WhatsApp (+91 92884 84238) या ksurendra3098@gmail.com पर संपर्क कर सकते हैं, कॉन्टैक्ट फ़ॉर्म भर सकते हैं, या प्रोजेक्ट पूछताछ / परामर्श अनुरोध भेज सकते हैं।',
  },
];

export const TARGET_AUDIENCES = [
  'Small businesses',
  'Startups',
  'Local shops',
  'Photographers',
  'Content creators',
  'Personal brands',
  'Educational projects',
  'Independent organizations',
];
