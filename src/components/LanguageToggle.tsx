'use client';
import { useState } from 'react';

type Lang = 'fr' | 'ar' | 'en';

export const TRANSLATIONS: Record<Lang, Record<string, string>> = {
  fr: {
    // Navbar
    nav_services: 'Services',
    nav_how_it_works: 'Comment ça marche',
    nav_features: 'Fonctionnalités',
    nav_contact: 'Contact',
    nav_calculator: '🧮 Calculateur',
    nav_pricing: '💳 Tarification',
    nav_track: '📍 Suivi',
    nav_sign_in: 'Se connecter',
    nav_get_started: 'Commencer',

    // Hero
    hero_badge: 'Le #1 réseau B2B de livraison en Algérie',
    hero_title_line1: 'Livrez plus.',
    hero_title_line2: 'Faites confiance davantage.',
    hero_title_line3: 'Grandissez plus.',
    hero_sub: 'Fret-DZ connecte les entreprises algériennes avec des solutions de livraison B2B rapides, fiables et entièrement traçables. D\'Alger à Tamanrasset — nous livrons à temps, à chaque fois.',
    hero_btn_start: 'Commencer l\'expédition',
    hero_btn_track: '📍 Suivre une expédition',
    hero_trust_insured: '🛡️ Entièrement assuré',
    hero_trust_tracking: '📍 Suivi en direct',
    hero_trust_manager: '🤝 Gestionnaire de compte dédié',

    // Ticker
    ticker_pickup: '🚚 RAMASSAGE SAME-DAY DISPONIBLE',
    ticker_delivery: '📦 LIVRAISON PORTE-À-PORTE',
    ticker_tracking: '📍 SUIVI GPS EN DIRECT',
    ticker_insured: '🛡️ EXPÉDITIONS ENTIÈREMENT ASSURÉES',
    ticker_support: '🤝 SUPPORT B2B DÉDIÉ',

    // Stats
    stats_avg_time: 'Temps moyen de livraison',
    stats_wilayas: 'Wilayas couverts',
    stats_on_time: 'Taux de ponctualité',
    stats_clients: 'Clients Commerciaux',

    // Services section
    services_label: 'NOS SERVICES',
    services_title: 'Tout ce dont votre entreprise a besoin pour expédier intelligemment',
    services_sub: 'Des parcelles express au fret en vrac — Fret-DZ a une solution personnalisée pour chaque scénario de livraison B2B.',
    
    // Service items
    service_express_title: 'Livraison express B2B',
    service_express_desc: 'Options de livraison same-day et next-day pour les expéditions commerciales urgentes en Algérie.',
    service_express_tag: 'Plus populaire',
    service_bulk_title: 'Commerce de gros et en vrac',
    service_bulk_desc: 'Expéditions de grand volume gérées avec précision — palettes, caisses et marchandises surdimensionnées.',
    service_intercity_title: 'Logistique inter-villes',
    service_intercity_desc: 'Itinéraires programmés fiables entre les 58 wilayas. Cohérent, traçable et à l\'heure.',
    service_lastmile_title: 'Livraison du dernier kilomètre',
    service_lastmile_desc: 'Livraison du dernier kilomètre professionnelle à la porte de vos clients. Propre, de marque et professionnel.',
    service_insured_title: 'Expéditions assurées',
    service_insured_desc: 'Chaque livraison est entièrement assurée. Vos biens sont protégés du ramassage à la livraison finale.',
    service_support_title: 'Support 24/7',
    service_support_desc: 'Gestionnaires de comptes dédiés et support 24h/24 pour tous vos besoins de livraison.',
    service_learn_more: 'En savoir plus',

    // How it works
    how_label: 'COMMENT ÇA MARCHE',
    how_title: '4 étapes simples pour une',
    how_title_stress_free: 'livraison sans stress',
    how_sub: 'Notre processus rationalisé garantit que vos marchandises se déplacent rapidement et en toute sécurité de A à B — à chaque fois.',
    
    how_step1_title: 'Demander un ramassage',
    how_step1_desc: 'Soumettez votre demande de livraison via notre plateforme, téléphone ou gestionnaire de compte dédié. Nous nous chargeons du reste.',
    how_step2_title: 'Nous ramassons vos marchandises',
    how_step2_desc: 'Notre conducteur arrive à votre emplacement à l\'heure. Les marchandises sont vérifiées, emballées si nécessaire et chargées en toute sécurité.',
    how_step3_title: 'Suivi en temps réel',
    how_step3_desc: 'Obtenez des mises à jour GPS en direct à chaque étape. Vous et votre client savez exactement où se trouve l\'expédition à tout moment.',
    how_step4_title: 'Livré et confirmé',
    how_step4_desc: 'Nous livrons à la porte de votre client et envoyons une confirmation instantanée avec la preuve de livraison.',

    // Features
    features_label: 'POURQUOI FRET-DZ',
    features_title: 'Construit pour l\'entreprise.',
    features_title_trusted: 'Faites confiance à des milliers.',
    features_sub: 'Nous ne sommes pas simplement une entreprise de livraison — nous sommes une extension de votre chaîne d\'approvisionnement. Tout ce que nous faisons est conçu en pensant à la croissance de votre entreprise.',
    
    features_testimonial_text: '«Depuis notre passage à Fret-DZ, nos plaintes concernant les livraisons ont baissé de 80%. Son équipe est professionnelle et le système de suivi rend nos clients heureux.»',
    features_testimonial_name: 'Karim Benali',
    features_testimonial_role: 'PDG, TechDistrib SPA — Alger',

    features_tracking: 'Suivi GPS en temps réel',
    features_tracking_desc: 'Surveillez vos expéditions en direct du ramassage à la livraison. Partagez les liens de suivi directement avec vos clients pour une transparence totale.',
    features_manager: 'Gestionnaire de compte dédié',
    features_manager_desc: 'Chaque entreprise obtient un point de contact personnel. Un appel, une personne — plus de transmission d\'appel.',
    features_insurance: 'Couverture d\'assurance complète',
    features_insurance_desc: 'Toutes les expéditions sont assurées. En cas rare de dommage ou de perte, nous gérons tout rapidement et professionnellement.',
    features_dashboard: 'Tableau de bord professionnel',
    features_dashboard_desc: 'Gérez toutes vos livraisons à partir d\'un seul tableau de bord épuré. Téléchargez des rapports, suivez les dépenses et surveillez les performances.',
    features_scheduling: 'Planification flexible du ramassage',
    features_scheduling_desc: 'Programmez les ramassages selon vos préférences — matin, après-midi ou express. Nous travaillons selon vos horaires commerciaux.',
    features_discounts: 'Remises sur volume',
    features_discounts_desc: 'Plus vous expédiez, plus vous économisez. Plans de tarification personnalisés conçus pour les opérations B2B à haut volume.',

    // Testimonials
    testimonials_label: 'HISTOIRES DE CLIENTS',
    testimonials_title: 'Entreprises qui font confiance à Fret-DZ chaque jour',
    testimonial_1_name: 'Amira Hadj',
    testimonial_1_role: 'Directrice des opérations, MediSupply DZ',
    testimonial_1_city: 'Oran',
    testimonial_1_text: 'Fret-DZ a complètement transformé notre réseau de distribution. La livraison à l\'heure est passée de 70% à 98% au premier mois. Absolument révolutionnaire pour notre entreprise de fournitures médicales.',
    testimonial_2_name: 'Youssef Chérif',
    testimonial_2_role: 'Fondateur, Atlas Electronics',
    testimonial_2_city: 'Constantine',
    testimonial_2_text: 'Le suivi en temps réel est un gros atout. Mes clients adorent savoir exactement quand leurs commandes arrivent. Fret-DZ nous a rendus plus professionnels en tant que marque.',
    testimonial_3_name: 'Nadia Boumediene',
    testimonial_3_role: 'Gestionnaire de la chaîne d\'approvisionnement, FoodExpo SPA',
    testimonial_3_city: 'Alger',
    testimonial_3_text: 'Nous expédions des produits périssables à travers 12 wilayas chaque semaine. Fret-DZ ne nous a jamais déçus. Leur engagement envers la fiabilité est inégalé en Algérie.',

    // Contact/Quote
    contact_label: 'OBTENIR UN DEVIS',
    contact_title: 'Prêt à transformer votre logistique?',
    contact_sub: 'Remplissez ce formulaire et notre équipe vous contactera dans les 2 heures pour discuter de vos besoins d\'expédition spécifiques.',
    contact_form_name: 'Votre nom',
    contact_form_company: 'Nom de l\'entreprise',
    contact_form_email: 'Adresse e-mail',
    contact_form_phone: 'Numéro de téléphone',
    contact_form_wilayas: 'Wilayas que vous desservez',
    contact_form_message: 'Message ou détails spécifiques',
    contact_form_button: 'Demander un devis',
    contact_form_success: '✅ Devis reçu! Nous vous recontacterons bientôt.',
    contact_form_error: 'Quelque chose s\'est mal passé. Veuillez réessayer ou nous appeler directement.',

    // Footer
    footer_tagline: 'Fret-DZ — Votre partenaire B2B de confiance',
  },
  
  en: {
    // Navbar
    nav_services: 'Services',
    nav_how_it_works: 'How It Works',
    nav_features: 'Features',
    nav_contact: 'Contact',
    nav_calculator: '🧮 Calculator',
    nav_pricing: '💳 Pricing',
    nav_track: '📍 Track',
    nav_sign_in: 'Sign In',
    nav_get_started: 'Get Started',

    // Hero
    hero_badge: 'Algeria\'s #1 B2B Delivery Network',
    hero_title_line1: 'Deliver More.',
    hero_title_line2: 'Trust More.',
    hero_title_line3: 'Grow More.',
    hero_sub: 'Fret-DZ connects Algerian businesses with fast, reliable, and fully trackable B2B delivery solutions. From Algiers to Tamanrasset — we deliver on time, every time.',
    hero_btn_start: 'Start Shipping Today',
    hero_btn_track: '📍 Track a Shipment',
    hero_trust_insured: '🛡️ Fully Insured',
    hero_trust_tracking: '📍 Live Tracking',
    hero_trust_manager: '🤝 Dedicated Account Manager',

    // Ticker
    ticker_pickup: '🚚 SAME-DAY PICKUP AVAILABLE',
    ticker_delivery: '📦 DOOR-TO-DOOR DELIVERY',
    ticker_tracking: '📍 REAL-TIME GPS TRACKING',
    ticker_insured: '🛡️ FULLY INSURED SHIPMENTS',
    ticker_support: '🤝 DEDICATED B2B SUPPORT',

    // Stats
    stats_avg_time: 'Average Delivery Time',
    stats_wilayas: 'Wilayas Covered',
    stats_on_time: 'On-Time Rate',
    stats_clients: 'Business Clients',

    // Services section
    services_label: 'OUR SERVICES',
    services_title: 'Everything Your Business Needs to Ship Smart',
    services_sub: 'From express parcels to bulk freight — Fret-DZ has a tailored solution for every B2B delivery scenario.',
    
    // Service items
    service_express_title: 'Express B2B Delivery',
    service_express_desc: 'Same-day and next-day delivery options for urgent business shipments across Algeria.',
    service_express_tag: 'Most Popular',
    service_bulk_title: 'Bulk & Wholesale',
    service_bulk_desc: 'Large-volume shipments managed with precision — pallets, crates, and oversized cargo.',
    service_intercity_title: 'Inter-City Logistics',
    service_intercity_desc: 'Reliable scheduled routes between all 58 wilayas. Consistent, trackable, and on time.',
    service_lastmile_title: 'Last-Mile Delivery',
    service_lastmile_desc: 'Professional last-mile delivery to your clients\' doors. Clean, branded, and professional.',
    service_insured_title: 'Insured Shipments',
    service_insured_desc: 'Every delivery is fully insured. Your goods are protected from pickup to final delivery.',
    service_support_title: '24/7 Support',
    service_support_desc: 'Dedicated account managers and round-the-clock support for all your delivery needs.',
    service_learn_more: 'Learn more',

    // How it works
    how_label: 'HOW IT WORKS',
    how_title: '4 Simple Steps to',
    how_title_stress_free: 'Stress-Free Delivery',
    how_sub: 'Our streamlined process ensures your goods move fast and safely from A to B — every time.',
    
    how_step1_title: 'Request a Pickup',
    how_step1_desc: 'Submit your delivery request via our platform, phone, or dedicated account manager. We handle the rest.',
    how_step2_title: 'We Pick Up Your Goods',
    how_step2_desc: 'Our driver arrives at your location on time. Goods are verified, packaged if needed, and loaded securely.',
    how_step3_title: 'Track in Real Time',
    how_step3_desc: 'Get live GPS updates at every stage. You and your client know exactly where the shipment is at all times.',
    how_step4_title: 'Delivered & Confirmed',
    how_step4_desc: 'We deliver to your client\'s door and send instant confirmation with proof of delivery.',

    // Features
    features_label: 'WHY FRET-DZ',
    features_title: 'Built for Business.',
    features_title_trusted: 'Trusted by Thousands.',
    features_sub: 'We\'re not just a delivery company — we\'re an extension of your supply chain. Everything we do is designed with your business growth in mind.',
    
    features_testimonial_text: '"Since switching to Fret-DZ, our delivery complaints dropped by 80%. Their team is professional and the tracking system keeps our clients happy."',
    features_testimonial_name: 'Karim Benali',
    features_testimonial_role: 'CEO, TechDistrib SPA — Algiers',

    features_tracking: 'Real-Time GPS Tracking',
    features_tracking_desc: 'Monitor your shipments live from pickup to delivery. Share tracking links directly with your clients for full transparency.',
    features_manager: 'Dedicated Account Manager',
    features_manager_desc: 'Every business gets a personal point of contact. One call, one person — no more being passed around call centers.',
    features_insurance: 'Full Insurance Coverage',
    features_insurance_desc: 'All shipments are insured. In the rare event of damage or loss, we handle everything quickly and professionally.',
    features_dashboard: 'Business Dashboard',
    features_dashboard_desc: 'Manage all your deliveries from one sleek dashboard. Download reports, track spending, and monitor performance.',
    features_scheduling: 'Flexible Pickup Scheduling',
    features_scheduling_desc: 'Schedule pickups at your convenience — morning, afternoon, or express. We work around your business hours.',
    features_discounts: 'Volume Discounts',
    features_discounts_desc: 'The more you ship, the more you save. Custom pricing plans designed for high-volume B2B operations.',

    // Testimonials
    testimonials_label: 'CLIENT STORIES',
    testimonials_title: 'Businesses That Trust Fret-DZ Every Day',
    testimonial_1_name: 'Amira Hadj',
    testimonial_1_role: 'Operations Director, MediSupply DZ',
    testimonial_1_city: 'Oran',
    testimonial_1_text: 'Fret-DZ completely transformed our distribution network. On-time delivery went from 70% to 98% in the first month. Absolutely game-changing for our medical supplies business.',
    testimonial_2_name: 'Youssef Chérif',
    testimonial_2_role: 'Founder, Atlas Electronics',
    testimonial_2_city: 'Constantine',
    testimonial_2_text: 'The real-time tracking is a huge win. My clients love knowing exactly when their orders arrive. Fret-DZ made us look more professional as a brand.',
    testimonial_3_name: 'Nadia Boumediene',
    testimonial_3_role: 'Supply Chain Manager, FoodExpo SPA',
    testimonial_3_city: 'Algiers',
    testimonial_3_text: 'We ship perishables across 12 wilayas every week. Fret-DZ has never let us down. Their commitment to reliability is unmatched in Algeria.',

    // Contact/Quote
    contact_label: 'GET A QUOTE',
    contact_title: 'Ready to Transform Your Logistics?',
    contact_sub: 'Fill out this form and our team will reach out within 2 hours to discuss your specific shipping needs.',
    contact_form_name: 'Your Name',
    contact_form_company: 'Company Name',
    contact_form_email: 'Email Address',
    contact_form_phone: 'Phone Number',
    contact_form_wilayas: 'Wilayas You Serve',
    contact_form_message: 'Message or Specific Details',
    contact_form_button: 'Request a Quote',
    contact_form_success: '✅ Quote received! We\'ll be in touch soon.',
    contact_form_error: 'Something went wrong. Please try again or call us directly.',

    // Footer
    footer_tagline: 'Fret-DZ — Your Trusted B2B Delivery Partner',
  },
  
  ar: {
    // Navbar
    nav_services: 'الخدمات',
    nav_how_it_works: 'كيف يعمل',
    nav_features: 'المميزات',
    nav_contact: 'اتصل بنا',
    nav_calculator: '🧮 الحاسبة',
    nav_pricing: '💳 الأسعار',
    nav_track: '📍 تتبع',
    nav_sign_in: 'تسجيل الدخول',
    nav_get_started: 'ابدأ الآن',

    // Hero
    hero_badge: 'شبكة #1 لتوصيل B2B في الجزائر',
    hero_title_line1: 'سلم أكثر.',
    hero_title_line2: 'ثق أكثر.',
    hero_title_line3: 'نمو أكثر.',
    hero_sub: 'يربط Fret-DZ الشركات الجزائرية بحلول توصيل B2B سريعة وموثوقة وقابلة للتتبع بالكامل. من الجزائر إلى تمنراست — نحن نسلم في الوقت المحدد في كل مرة.',
    hero_btn_start: 'ابدأ الشحن اليوم',
    hero_btn_track: '📍 تتبع شحنة',
    hero_trust_insured: '🛡️ مؤمن بالكامل',
    hero_trust_tracking: '📍 تتبع مباشر',
    hero_trust_manager: '🤝 مدير حساب مخصص',

    // Ticker
    ticker_pickup: '🚚 الالتقاط في نفس اليوم متاح',
    ticker_delivery: '📦 التوصيل من الباب إلى الباب',
    ticker_tracking: '📍 تتبع GPS في الوقت الفعلي',
    ticker_insured: '🛡️ الشحنات مؤمنة بالكامل',
    ticker_support: '🤝 دعم B2B مخصص',

    // Stats
    stats_avg_time: 'متوسط وقت التسليم',
    stats_wilayas: 'الولايات المغطاة',
    stats_on_time: 'معدل الالتزام بالموعد',
    stats_clients: 'عملاء الأعمال',

    // Services section
    services_label: 'خدماتنا',
    services_title: 'كل ما تحتاجه شركتك للشحن الذكي',
    services_sub: 'من الطرود السريعة إلى الشحن بالجملة — يوفر Fret-DZ حلاً مخصصاً لكل سيناريو توصيل B2B.',
    
    // Service items
    service_express_title: 'التوصيل السريع B2B',
    service_express_desc: 'خيارات التوصيل في نفس اليوم والغد للشحنات التجارية العاجلة عبر الجزائر.',
    service_express_tag: 'الأكثر شعبية',
    service_bulk_title: 'البيع بالجملة والبيع بالجملة',
    service_bulk_desc: 'شحنات كبيرة الحجم تُدار بدقة — صناديق، صناديق وشحنات كبيرة الحجم.',
    service_intercity_title: 'الخدمات اللوجستية بين المدن',
    service_intercity_desc: 'طرق مجدولة موثوقة بين جميع الولايات الـ 58. متسقة وقابلة للتتبع وفي الوقت المناسب.',
    service_lastmile_title: 'توصيل المسافة الأخيرة',
    service_lastmile_desc: 'توصيل احترافي للمسافة الأخيرة إلى أبواب عملائك. نظيف وموسوم واحترافي.',
    service_insured_title: 'الشحنات المؤمنة',
    service_insured_desc: 'كل توصيل مؤمن بالكامل. تُحمى بضاعتك من الالتقاط إلى التسليم النهائي.',
    service_support_title: 'الدعم 24/7',
    service_support_desc: 'مديرو حسابات مخصصون ودعم على مدار الساعة لجميع احتياجات التوصيل الخاصة بك.',
    service_learn_more: 'تعرف على المزيد',

    // How it works
    how_label: 'كيف يعمل',
    how_title: '4 خطوات بسيطة',
    how_title_stress_free: 'التوصيل خالي من الإجهاد',
    how_sub: 'تضمن عمليتنا المبسطة أن تتحرك بضاعتك بسرعة وأمان من A إلى B — في كل مرة.',
    
    how_step1_title: 'طلب التقاط',
    how_step1_desc: 'قدم طلب التوصيل الخاص بك عبر منصتنا أو الهاتف أو مدير الحساب المخصص. نحن نتعامل مع الباقي.',
    how_step2_title: 'نحن نلتقط بضاعتك',
    how_step2_desc: 'يصل سائقنا إلى موقعك في الوقت المناسب. يتم التحقق من البضائع وتعبئتها إذا لزم الأمر وتحميلها بأمان.',
    how_step3_title: 'تتبع في الوقت الفعلي',
    how_step3_desc: 'احصل على تحديثات GPS المباشرة في كل مرحلة. أنت وعميلك تعرفان بالضبط أين توجد الشحنة في جميع الأوقات.',
    how_step4_title: 'تم التوصيل والتأكيد',
    how_step4_desc: 'نسلم إلى باب عميلك وننسل تأكيداً فورياً مع إثبات التسليم.',

    // Features
    features_label: 'لماذا Fret-DZ',
    features_title: 'مبني للعمل.',
    features_title_trusted: 'موثوق به من قبل آلاف.',
    features_sub: 'نحن لسنا مجرد شركة توصيل — نحن امتداد لسلسلة التوريد الخاصة بك. كل ما نفعله مصمم مع مراعاة نمو عملك.',
    
    features_testimonial_text: '«منذ الانتقال إلى Fret-DZ، انخفضت شكاوانا بشأن التوصيل بنسبة 80٪. فريقهم احترافي وتنبيهات التتبع تحافظ على عملائنا سعداء.»',
    features_testimonial_name: 'كريم بن علي',
    features_testimonial_role: 'الرئيس التنفيذي، TechDistrib SPA — الجزائر',

    features_tracking: 'تتبع GPS في الوقت الفعلي',
    features_tracking_desc: 'راقب شحناتك مباشرة من الالتقاط إلى التسليم. شارك روابط التتبع مباشرة مع عملائك للحصول على شفافية كاملة.',
    features_manager: 'مدير حساب مخصص',
    features_manager_desc: 'تحصل كل عملية على نقطة اتصال شخصية. اتصال واحد وشخص واحد — لا مزيد من نقل المكالمات.',
    features_insurance: 'تغطية تأمين كاملة',
    features_insurance_desc: 'جميع الشحنات مؤمنة. في الحالات النادرة للأضرار أو الفقدان، نتعامل مع كل شيء بسرعة واحترافية.',
    features_dashboard: 'لوحة تحكم الأعمال',
    features_dashboard_desc: 'إدارة جميع عمليات التوصيل من لوحة تحكم واحدة أنيقة. قم بتنزيل التقارير وتتبع النفقات ومراقبة الأداء.',
    features_scheduling: 'جدولة التقاط مرنة',
    features_scheduling_desc: 'جدولة الالتقاط حسب راحتك — صباح أو بعد الظهر أو سريع. نحن نعمل حول ساعات عملك.',
    features_discounts: 'خصومات الحجم',
    features_discounts_desc: 'كلما زاد الشحن لديك، كلما وفرت أكثر. خطط تسعير مخصصة مصممة لعمليات B2B عالية الحجم.',

    // Testimonials
    testimonials_label: 'قصص العملاء',
    testimonials_title: 'الشركات التي تثق بـ Fret-DZ كل يوم',
    testimonial_1_name: 'أميرة حاج',
    testimonial_1_role: 'مديرة العمليات، MediSupply DZ',
    testimonial_1_city: 'وهران',
    testimonial_1_text: 'غيّرت Fret-DZ شبكة التوزيع الخاصة بنا بالكامل. ارتفع التوصيل في الوقت المناسب من 70٪ إلى 98٪ في الشهر الأول. رائع تماماً لعمل إمدادات الأجهزة الطبية.',
    testimonial_2_name: 'يوسف الشريف',
    testimonial_2_role: 'المؤسس، Atlas Electronics',
    testimonial_2_city: 'قسنطينة',
    testimonial_2_text: 'التتبع في الوقت الفعلي كان فوزاً كبيراً. يحب عملائي معرفة بالضبط متى تصل طلباتهم. جعل Fret-DZ علامتنا التجارية تبدو أكثر احترافية.',
    testimonial_3_name: 'نادية بومدين',
    testimonial_3_role: 'مدير سلسلة التوريد، FoodExpo SPA',
    testimonial_3_city: 'الجزائر',
    testimonial_3_text: 'نحن نشحن المنتجات القابلة للتلف عبر 12 ولاية كل أسبوع. Fret-DZ لم تخيب آمالنا أبداً. التزامهم بالموثوقية لا مثيل له في الجزائر.',

    // Contact/Quote
    contact_label: 'احصل على عرض سعر',
    contact_title: 'هل أنت مستعد لتحويل الخدمات اللوجستية الخاصة بك؟',
    contact_sub: 'ملء هذا النموذج وسيتواصل فريقنا معك في غضون ساعتين لمناقشة احتياجات الشحن المحددة الخاصة بك.',
    contact_form_name: 'اسمك',
    contact_form_company: 'اسم الشركة',
    contact_form_email: 'عنوان البريد الإلكتروني',
    contact_form_phone: 'رقم الهاتف',
    contact_form_wilayas: 'الولايات التي تخدمها',
    contact_form_message: 'الرسالة أو التفاصيل المحددة',
    contact_form_button: 'طلب عرض سعر',
    contact_form_success: '✅ تم استقبال العرض! سنتصل بك قريباً.',
    contact_form_error: 'حدث خطأ ما. يرجى المحاولة مرة أخرى أو الاتصال بنا مباشرة.',

    // Footer
    footer_tagline: 'Fret-DZ — شريكك الموثوق به في توصيل B2B',
  },
};

// Singleton for language state across components
let _currentLang: Lang = 'fr';
const _listeners: ((lang: Lang) => void)[] = [];

export function setLanguage(lang: Lang) {
  _currentLang = lang;
  localStorage.setItem('fdz-lang', lang);
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.lang = lang;
  _listeners.forEach(l => l(lang));
}

export function useLanguage() {
  const [lang, setLang] = useState<Lang>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('fdz-lang') as Lang;
      if (saved) { _currentLang = saved; return saved; }
    }
    return _currentLang;
  });

  useState(() => {
    const listener = (l: Lang) => setLang(l);
    _listeners.push(listener);
    return () => {
      const i = _listeners.indexOf(listener);
      if (i > -1) _listeners.splice(i, 1);
    };
  });

  const t = (key: string) => TRANSLATIONS[lang][key] ?? key;
  return { lang, setLanguage, t };
}

interface LanguageToggleProps {
  style?: React.CSSProperties;
}

export default function LanguageToggle({ style }: LanguageToggleProps) {
  const { lang } = useLanguage();
  const [open, setOpen] = useState(false);

  const LANGS: { code: Lang; label: string; flag: string }[] = [
    { code: 'fr', label: 'Français', flag: '🇫🇷' },
    { code: 'en', label: 'English', flag: '🇬🇧' },
    { code: 'ar', label: 'العربية', flag: '🇩🇿' },
  ];

  const current = LANGS.find(l => l.code === lang) ?? LANGS[0];

  return (
    <div style={{ position: 'relative', ...style }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          display: 'flex', alignItems: 'center', gap: '6px',
          background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)',
          borderRadius: '50px', padding: '7px 14px', color: 'white',
          fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.85rem',
          cursor: 'pointer', transition: 'all 0.2s',
        }}
        onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.14)')}
        onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.08)')}
      >
        <span>{current.flag}</span>
        <span>{current.code.toUpperCase()}</span>
        <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" style={{ opacity: 0.6, transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
          <path d="M6 9l6 6 6-6"/>
        </svg>
      </button>

      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 8px)', right: 0,
          background: '#0A1628', border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: '14px', overflow: 'hidden', minWidth: '140px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.5)', zIndex: 1000,
        }}>
          {LANGS.map(l => (
            <button key={l.code} onClick={() => { setLanguage(l.code); setOpen(false); }}
              style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: '10px',
                padding: '11px 16px', background: lang === l.code ? 'rgba(249,115,22,0.12)' : 'transparent',
                border: 'none', color: lang === l.code ? '#F97316' : 'rgba(255,255,255,0.7)',
                fontFamily: 'Outfit, sans-serif', fontWeight: lang === l.code ? 700 : 500,
                fontSize: '0.88rem', cursor: 'pointer', textAlign: 'left', transition: 'background 0.15s',
              }}
              onMouseEnter={e => { if (lang !== l.code) (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.05)'; }}
              onMouseLeave={e => { if (lang !== l.code) (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
            >
              <span style={{ fontSize: '1.1rem' }}>{l.flag}</span>
              <span>{l.label}</span>
              {lang === l.code && <span style={{ marginLeft: 'auto', fontSize: '0.75rem' }}>✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
