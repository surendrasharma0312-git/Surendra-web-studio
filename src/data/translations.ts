import type { Language } from '../types';

export interface Translations {
  nav: {
    home: string;
    about: string;
    projects: string;
    services: string;
    studio: string;
    contact: string;
    startProject: string;
    requestConsultation: string;
  };
  hero: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    primaryCta: string;
    secondaryCta: string;
    positioning: string;
  };
  sections: {
    trustEyebrow: string;
    trustTitle: string;
    servicesEyebrow: string;
    servicesTitle: string;
    servicesSubtitle: string;
    projectsEyebrow: string;
    projectsTitle: string;
    projectsSubtitle: string;
    whyEyebrow: string;
    whyTitle: string;
    processEyebrow: string;
    processTitle: string;
    processSubtitle: string;
    aboutEyebrow: string;
    studioEyebrow: string;
    studioTitle: string;
    studioBody: string;
    faqEyebrow: string;
    faqTitle: string;
    finalCtaTitle: string;
    finalCtaSubtitle: string;
  };
  pricingNotice: string;
  requestCustomQuote: string;
  exploreAllServices: string;
  viewAllProjects: string;
  viewCaseStudy: string;
  bookConsultation: string;
  modal: {
    title: string;
    thankYou: string;
    inquiryBody: string;
    consultationBody: string;
    contactBody: string;
    nextHeading: string;
    step1: string;
    step2: string;
    step3: string;
    consultationStep1: string;
    consultationStep2: string;
    consultationStep3: string;
    backToHome: string;
    closingNote: string;
  };
  footer: {
    tagline: string;
    navigation: string;
    clientActions: string;
    directContact: string;
    trackProject: string;
    adminPortal: string;
    rights: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    nav: {
      home: 'Home',
      about: 'About',
      projects: 'Projects',
      services: 'Services',
      studio: 'Studio',
      contact: 'Contact',
      startProject: 'Start a Project',
      requestConsultation: 'Request Consultation',
    },
    hero: {
      eyebrow: 'SURENDRA WEB STUDIO',
      headline: 'Turning Ideas Into Digital Experiences.',
      subheadline:
        'Modern websites and AI-powered digital solutions designed to help businesses, creators, and individuals build a stronger digital presence.',
      primaryCta: 'Start a Project',
      secondaryCta: 'Explore My Work',
      positioning: 'AI-Powered Digital Creator & Web Solutions Provider',
    },
    sections: {
      trustEyebrow: 'Built on Clarity & Craft',
      trustTitle: 'Thoughtful digital work designed for real-world business value.',
      servicesEyebrow: 'Services',
      servicesTitle: 'Focused digital capabilities tailored to your goals.',
      servicesSubtitle: 'Every project is different. Get a custom quotation based on your requirements.',
      projectsEyebrow: 'Selected Work',
      projectsTitle: 'Real projects crafted for businesses, creatives, and learners.',
      projectsSubtitle:
        'Explore how Surendra Web Studio structures business websites, creative showcases, and web applications.',
      whyEyebrow: 'Why Surendra Web Studio',
      whyTitle: 'Direct collaboration, modern engineering, and transparent scope.',
      processEyebrow: 'Creative Process',
      processTitle: 'Six clear stages from initial idea to handover.',
      processSubtitle:
        'A predictable, request-based workflow designed so you always know what happens next.',
      aboutEyebrow: 'Personal Brand',
      studioEyebrow: 'The Studio',
      studioTitle: 'An independent digital studio built for modern businesses and creators.',
      studioBody:
        'Surendra Web Studio operates on a calm, inbound, request-based model—no pushy sales calls, no fixed cookie-cutter packages. You share what you want to build, we plan the right direction together, and every deliverable is quoted transparently before work starts.',
      faqEyebrow: 'Frequently Asked Questions',
      faqTitle: 'Straightforward answers before you reach out.',
      finalCtaTitle: 'Have a website or digital idea in mind?',
      finalCtaSubtitle:
        'Share your requirements for a custom quotation, or request a consultation slot in IST to discuss your direction.',
    },
    pricingNotice: 'Every project is different. Get a custom quotation based on your requirements.',
    requestCustomQuote: 'Request a Custom Quote',
    exploreAllServices: 'Explore All Services',
    viewAllProjects: 'View All Projects',
    viewCaseStudy: 'View Case Study',
    bookConsultation: 'Request a Consultation',
    modal: {
      title: 'Request Received!',
      thankYou: 'Thank you for choosing Surendra Web Studio.',
      inquiryBody:
        "Your request has been successfully submitted. We'll review your requirements and contact you shortly.",
      consultationBody:
        'Your consultation request has been submitted and is currently awaiting review. Appointments are confirmed only after studio review and approval.',
      contactBody:
        'Your message has been successfully delivered to Surendra Web Studio. We will review it and reply shortly.',
      nextHeading: 'What happens next?',
      step1: "We'll review your request.",
      step2: "We'll contact you to discuss your project.",
      step3: "We'll share a customized proposal.",
      consultationStep1: "We'll review your preferred IST date and time slot.",
      consultationStep2: "We'll confirm availability or suggest an alternative slot.",
      consultationStep3: "We'll discuss your requirements and share next steps.",
      backToHome: 'Back to Home',
      closingNote: "We'll Be In Touch Soon.",
    },
    footer: {
      tagline: 'Ideas into Digital Experiences.',
      navigation: 'Navigation',
      clientActions: 'Work With Us',
      directContact: 'Direct Contact',
      trackProject: 'Client Project Tracker',
      adminPortal: 'Admin Portal',
      rights: 'Surendra Web Studio. Built by Surendra Sharma.',
    },
  },
  hi: {
    nav: {
      home: 'होम',
      about: 'परिचय',
      projects: 'प्रोजेक्ट्स',
      services: 'सेवाएँ',
      studio: 'स्टूडियो',
      contact: 'संपर्क',
      startProject: 'प्रोजेक्ट शुरू करें',
      requestConsultation: 'परामर्श अनुरोध',
    },
    hero: {
      eyebrow: 'सुरेंद्र वेब स्टूडियो',
      headline: 'विचारों को आधुनिक डिजिटल अनुभवों में बदलना।',
      subheadline:
        'व्यवसायों, क्रिएटर्स और व्यक्तियों को एक सशक्त डिजिटल पहचान बनाने में मदद करने के लिए आधुनिक वेबसाइट्स और AI-संचालित डिजिटल समाधान।',
      primaryCta: 'प्रोजेक्ट शुरू करें',
      secondaryCta: 'मेरा काम देखें',
      positioning: 'AI-संचालित डिजिटल क्रिएटर एवं वेब समाधान प्रदाता',
    },
    sections: {
      trustEyebrow: 'स्पष्टता और गुणवत्ता',
      trustTitle: 'वास्तविक व्यावसायिक उपयोगिता के लिए सोच-समझकर बनाया गया डिजिटल कार्य।',
      servicesEyebrow: 'सेवाएँ',
      servicesTitle: 'आपकी आवश्यकताओं के अनुरूप आधुनिक डिजिटल सेवाएँ।',
      servicesSubtitle: 'हर प्रोजेक्ट अलग होता है। अपनी आवश्यकताओं के अनुसार कस्टम कोटेशन प्राप्त करें।',
      projectsEyebrow: 'चयनित प्रोजेक्ट्स',
      projectsTitle: 'व्यवसायों, क्रिएटिव स्टूडियो और विद्यार्थियों के लिए बनाए गए वास्तविक प्रोजेक्ट्स।',
      projectsSubtitle:
        'देखें कि सुरेंद्र वेब स्टूडियो बिज़नेस वेबसाइट्स, क्रिएटिव शोकेस और वेब एप्लिकेशन कैसे तैयार करता है।',
      whyEyebrow: 'सुरेंद्र वेब स्टूडियो क्यों चुनें',
      whyTitle: 'सीधा संवाद, आधुनिक तकनीक और पूरी तरह पारदर्शी प्रक्रिया।',
      processEyebrow: 'कार्य प्रक्रिया',
      processTitle: 'शुरुआती विचार से हैंडओवर तक छह स्पष्ट चरण।',
      processSubtitle: 'एक व्यवस्थित और सरल प्रक्रिया ताकि आपको हर चरण की स्पष्ट जानकारी रहे।',
      aboutEyebrow: 'व्यक्तिगत पहचान',
      studioEyebrow: 'हमारा स्टूडियो',
      studioTitle: 'आधुनिक व्यवसायों और क्रिएटर्स के लिए एक स्वतंत्र डिजिटल स्टूडियो।',
      studioBody:
        'सुरेंद्र वेब स्टूडियो एक शांत और अनुरोध-आधारित मॉडल पर काम करता है—कोई दबाव वाली बिक्री नहीं और कोई तय पैकेज नहीं। आप अपनी आवश्यकता साझा करें, हम साथ मिलकर सही दिशा तय करते हैं और काम शुरू होने से पहले पारदर्शी प्रपोज़ल साझा करते हैं।',
      faqEyebrow: 'सामान्य प्रश्न',
      faqTitle: 'संपर्क करने से पहले सीधे और स्पष्ट उत्तर।',
      finalCtaTitle: 'क्या आपके पास किसी वेबसाइट या डिजिटल प्रोजेक्ट का विचार है?',
      finalCtaSubtitle:
        'कस्टम कोटेशन के लिए अपनी आवश्यकताएँ भेजें, या IST समय के अनुसार परामर्श का अनुरोध करें।',
    },
    pricingNotice: 'हर प्रोजेक्ट अलग होता है। अपनी आवश्यकताओं के अनुसार कस्टम कोटेशन प्राप्त करें।',
    requestCustomQuote: 'कस्टम कोटेशन माँगें',
    exploreAllServices: 'सभी सेवाएँ देखें',
    viewAllProjects: 'सभी प्रोजेक्ट्स देखें',
    viewCaseStudy: 'केस स्टडी देखें',
    bookConsultation: 'परामर्श का अनुरोध करें',
    modal: {
      title: 'अनुरोध प्राप्त हुआ!',
      thankYou: 'सुरेंद्र वेब स्टूडियो को चुनने के लिए धन्यवाद।',
      inquiryBody:
        'आपका अनुरोध सफलतापूर्वक जमा हो गया है। हम आपकी आवश्यकताओं की समीक्षा कर जल्द ही आपसे संपर्क करेंगे।',
      consultationBody:
        'आपका परामर्श अनुरोध प्राप्त हो गया है और समीक्षा के लिए लंबित है। स्टूडियो द्वारा पुष्टि के बाद ही अपॉइंटमेंट पक्का माना जाएगा।',
      contactBody:
        'आपका संदेश सफलतापूर्वक सुरेंद्र वेब स्टूडियो तक पहुँच गया है। हम शीघ्र ही उत्तर देंगे।',
      nextHeading: 'आगे क्या होगा?',
      step1: 'हम आपके अनुरोध की समीक्षा करेंगे।',
      step2: 'हम आपके प्रोजेक्ट पर चर्चा के लिए संपर्क करेंगे।',
      step3: 'हम एक कस्टम प्रपोज़ल साझा करेंगे।',
      consultationStep1: 'हम आपकी चुनी हुई IST तारीख और समय की समीक्षा करेंगे।',
      consultationStep2: 'हम उपलब्धता की पुष्टि करेंगे या उपयुक्त विकल्प सुझाएंगे।',
      consultationStep3: 'हम आपकी आवश्यकताओं पर चर्चा कर अगले चरण तय करेंगे।',
      backToHome: 'होम पर वापस जाएँ',
      closingNote: 'हम जल्द ही आपसे संपर्क करेंगे।',
    },
    footer: {
      tagline: 'विचारों को डिजिटल अनुभवों में बदलना।',
      navigation: 'नेविगेशन',
      clientActions: 'हमारे साथ काम करें',
      directContact: 'सीधा संपर्क',
      trackProject: 'क्लाइंट प्रोजेक्ट ट्रैकर',
      adminPortal: 'एडमिन पोर्टल',
      rights: 'सुरेंद्र वेब स्टूडियो। सुरेंद्र शर्मा द्वारा निर्मित।',
    },
  },
};
