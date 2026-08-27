import { ArtisanProfile, BuyerProfile, Product, Inquiry, Order, SystemNotification } from './types';

export const INITIAL_ARTISANS: ArtisanProfile[] = [
  {
    id: 'artisan-01',
    name: 'Ram Lal Baghel',
    phone: '+91 98261 44520',
    email: 'ramlal.bastar@karigarai.com',
    role: 'artisan',
    language: 'hi',
    location: 'Kondagaon, Bastar District',
    state: 'Chhattisgarh',
    district: 'Bastar',
    profileImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    createdAt: '2025-01-15T10:00:00Z',
    craftType: 'Dhokra Metal Craft (Bell Metal)',
    category: 'Metalcraft',
    experienceYears: 24,
    organization: 'Bastar Tribal Artisans Cooperative (SHG)',
    clusterLocation: 'Kondagaon Craft Cluster',
    verificationStatus: 'verified',
    pehnchaanId: 'PEHCHAN-CG-BST-2024-8842',
    bankDetails: {
      accountHolder: 'Ram Lal Baghel',
      accountNumber: '91802004551234',
      ifsc: 'SBIN0001244',
      bankName: 'State Bank of India, Kondagaon',
      upiId: 'ramlal.baghel@sbi'
    },
    totalProductsCount: 14,
    totalSalesValue: 142800,
    rating: 4.9,
    bioHindi: '24 वर्षों से पारंपरिक ढोकरा धातु कला में सिद्धहस्त। जनजातीय रूपांकनों और प्राचीन खोई-मोम ढलाई तकनीक के विशेषज्ञ।',
    bioEnglish: 'Master craftsman in traditional Bastar Dhokra lost-wax brass casting for 24 years with national handicraft recognition.'
  },
  {
    id: 'artisan-02',
    name: 'Sunita Devi',
    phone: '+91 94312 88711',
    email: 'sunitadevi.madhubani@karigarai.com',
    role: 'artisan',
    language: 'hi',
    location: 'Ranti Village, Madhubani',
    state: 'Bihar',
    district: 'Madhubani',
    profileImage: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&auto=format&fit=crop&q=80',
    createdAt: '2025-02-01T09:30:00Z',
    craftType: 'Mithila / Madhubani Painting & Textiles',
    category: 'Textiles',
    experienceYears: 18,
    organization: 'Kalyani Gramin Mahila SHG',
    clusterLocation: 'Jitwarpur Artisan Cluster',
    verificationStatus: 'verified',
    pehnchaanId: 'PEHCHAN-BR-MDB-2024-5109',
    bankDetails: {
      accountHolder: 'Sunita Devi',
      accountNumber: '44210988123401',
      ifsc: 'PUNB0231900',
      bankName: 'Punjab National Bank, Madhubani',
      upiId: 'sunitadevi@pnb'
    },
    totalProductsCount: 9,
    totalSalesValue: 98400,
    rating: 4.8,
    bioHindi: 'मिथिला लोक कला और प्राकृतिक रंगों से हाथ से चित्रित टसर सिल्क और घरेलू सजावट वस्त्र।',
    bioEnglish: 'Specialist in GI-tagged Madhubani artwork on pure tussar silk, handloom linen, and natural pigment canvas.'
  },
  {
    id: 'artisan-03',
    name: 'Rameshwar Acharya',
    phone: '+91 97410 33209',
    email: 'ramesh.channapatna@karigarai.com',
    role: 'artisan',
    language: 'en',
    location: 'Channapatna Town, Ramanagara',
    state: 'Karnataka',
    district: 'Ramanagara',
    profileImage: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80',
    createdAt: '2025-01-20T11:00:00Z',
    craftType: 'Channapatna Lacquer Woodcraft & Toys',
    category: 'Woodcraft',
    experienceYears: 15,
    organization: 'Toy Town Artisan Producer Society',
    clusterLocation: 'Channapatna Craft Park',
    verificationStatus: 'verified',
    pehnchaanId: 'PEHCHAN-KA-CPN-2024-3991',
    bankDetails: {
      accountHolder: 'Rameshwar Acharya',
      accountNumber: '08451010049218',
      ifsc: 'CNRB0000845',
      bankName: 'Canara Bank, Channapatna',
      upiId: 'ramesh.woodcraft@okhdfcbank'
    },
    totalProductsCount: 18,
    totalSalesValue: 215000,
    rating: 4.9,
    bioHindi: 'सुरक्षित वनस्पति रंगों से लेपित पारंपरिक चन्नापटना लकड़ी के खिलौने और नक्काशीदार सजावटी सामान।',
    bioEnglish: 'Eco-friendly IVORY-wood lathe crafted toys with 100% natural vegetable dyes. Child-safe and GI protected.'
  }
];

export const INITIAL_BUYERS: BuyerProfile[] = [
  {
    id: 'buyer-01',
    name: 'Vikramaditya Mehta',
    phone: '+91 98200 91823',
    email: 'procurement@fabindia-lifestyle.com',
    role: 'buyer',
    language: 'en',
    location: 'Okhla Industrial Area, New Delhi',
    state: 'Delhi',
    district: 'South Delhi',
    profileImage: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&auto=format&fit=crop&q=80',
    createdAt: '2025-01-10T08:00:00Z',
    organization: 'IndieRoots Retail & Export Ventures',
    businessType: 'Wholesaler',
    gstin: '07AAACI1928K1Z4',
    verificationStatus: 'verified',
    totalOrdersPlaced: 24,
    totalPurchaseValue: 840000
  },
  {
    id: 'buyer-02',
    name: 'Ananya Singhania',
    phone: '+91 98112 33499',
    email: 'ananya.s@heritagehotels.in',
    role: 'buyer',
    language: 'en',
    location: 'Nariman Point, Mumbai',
    state: 'Maharashtra',
    district: 'Mumbai City',
    profileImage: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80',
    createdAt: '2025-01-25T14:15:00Z',
    organization: 'Royal Haveli Boutique Hospitality Group',
    businessType: 'Hospitality',
    gstin: '27AABCR8810P1ZU',
    verificationStatus: 'verified',
    totalOrdersPlaced: 8,
    totalPurchaseValue: 395000
  }
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-01',
    artisanId: 'artisan-01',
    artisanName: 'Ram Lal Baghel',
    artisanPhone: '+91 98261 44520',
    artisanLocation: 'Kondagaon, Bastar, Chhattisgarh',
    artisanState: 'Chhattisgarh',
    craftCluster: 'Bastar Dhokra Cluster',
    name: 'Handcrafted Bastar Dhokra Brass Tribal Musician Figurine',
    hindiName: 'हस्तनिर्मित बस्तर ढोकरा पीतल जनजातीय वादक मूर्ति',
    shortDescription: 'Ancient lost-wax bell metal figurine depicting a traditional tribal folk musician playing the dholak.',
    hindiShortDescription: 'पारंपरिक खोई-मोम तकनीक से बनी ढोलक बजाते जनजातीय लोक संगीतकार की पीतल मूर्ति।',
    description: 'This authentic Bastar Dhokra figurine is meticulously sculpted using centuries-old lost-wax bell metal casting (GI-tagged craft of Bastar). Each piece is an individual unique artwork hand-moulded with natural beeswax, clay, and recycled bell-metal alloy.',
    hindiDescription: 'यह प्रामाणिक बस्तर ढोकरा मूर्ति सदियों पुरानी खोई-मोम घंटी-धातु ढलाई पद्धति से तैयार की गई है। प्राकृतिक मधुमक्खी मोम, चिकनी मिट्टी और पीतल के अनूठे मेल से बनी यह कलाकृति बस्तर की लोक विरासत को दर्शाती है।',
    category: 'Metalcraft',
    subcategory: 'Figurines & Sculptures',
    materials: ['Bell Metal (Brass & Bronze Alloy)', 'Natural Beeswax Mould', 'Bastar Riverbed Clay'],
    dimensions: '8.5" H x 4.0" W x 3.5" D',
    weight: '780 grams',
    productionTime: '4 days per piece',
    handmadeStatus: true,
    originalImage: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800&auto=format&fit=crop&q=80',
    enhancedImage: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800&auto=format&fit=crop&q=80',
    selectedBackground: 'studio_white',
    imageGallery: [
      'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=800&auto=format&fit=crop&q=80'
    ],
    price: 1850,
    suggestedPrice: 1850,
    suggestedPriceRange: {
      min: 1700,
      max: 2100,
      confidence: 'High',
      rationale: 'Derived from 4 days lost-wax casting cycle, 780g premium brass alloy cost (₹420), 16 skilled artisan hours (₹880), GI heritage value factor and current urban B2B handicraft benchmark.',
      costBreakdown: {
        rawMaterialCost: 420,
        laborHours: 16,
        laborHourlyRate: 55,
        craftPremium: 350,
        platformBenchmark: 1950
      }
    },
    quantity: 48,
    reservedQuantity: 12,
    soldQuantity: 94,
    minBulkOrderQuantity: 15,
    bulkDiscountPercentage: 12,
    lowStockThreshold: 10,
    status: 'published',
    tags: ['Bastar Craft', 'Dhokra Metal', 'Tribal Art', 'Brass Decor', 'GI Tagged', 'Handmade India'],
    seoKeywords: ['dhokra brass figurine', 'bastar tribal craft', 'lost wax bell metal', 'indian handicraft wholesale'],
    viewsCount: 1420,
    inquiriesCount: 18,
    createdAt: '2025-01-18T12:00:00Z',
    updatedAt: '2025-02-15T10:30:00Z'
  },
  {
    id: 'prod-02',
    artisanId: 'artisan-02',
    artisanName: 'Sunita Devi',
    artisanPhone: '+91 94312 88711',
    artisanLocation: 'Ranti, Madhubani, Bihar',
    artisanState: 'Bihar',
    craftCluster: 'Madhubani Painting Cluster',
    name: 'Handpainted Madhubani Mithila Tree of Life Pure Tussar Silk Dupatta',
    hindiName: 'हस्तनिर्मित मधुबनी मिथिला जीवन वृक्ष शुद्ध टसर सिल्क दुपट्टा',
    shortDescription: 'Pure handwoven Bhagalpuri Tussar silk stole handpainted with natural plant dyes depicting the iconic Tree of Life.',
    hindiShortDescription: 'शुद्ध टसर सिल्क पर प्राकृतिक वनस्पति रंगों और निब-कलम से चित्रित पारंपरिक "जीवन का वृक्ष" दुपट्टा।',
    description: 'Masterfully handpainted by rural women artisans using fine bamboo nibs and natural extracts of indigo, turmeric, and lampblack. Features intricate Kachni (line work) and Bharni (color filling) depicting birds, fish, and the blossoming tree.',
    hindiDescription: 'मिथिला की पारंपरिक कचनी और भरनी शैली में बाँस की तीलियों और प्राकृतिक रंगों (नील, हल्दी, हरसिंगार) से सुसज्जित। यह वस्त्र भारतीय संस्कृति और प्रकृति के संतुलन का प्रतीक है।',
    category: 'Textiles',
    subcategory: 'Dupattas & Stoles',
    materials: ['100% Pure Bhagalpur Tussar Silk', 'Natural Botanical Pigments', 'Handspun Zari Border'],
    dimensions: '2.5 meters length x 36 inches width',
    weight: '190 grams',
    productionTime: '7 days of hand-detailing',
    handmadeStatus: true,
    originalImage: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&auto=format&fit=crop&q=80',
    enhancedImage: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&auto=format&fit=crop&q=80',
    selectedBackground: 'minimal_lifestyle',
    imageGallery: [
      'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&auto=format&fit=crop&q=80'
    ],
    price: 3400,
    suggestedPrice: 3400,
    suggestedPriceRange: {
      min: 3200,
      max: 3800,
      confidence: 'High',
      rationale: 'Raw Bhagalpuri silk base (₹1,200), 28 hours intricate freehand nib work (₹1,400), non-toxic natural dye processing (₹300), and luxury boutique demand metrics.',
      costBreakdown: {
        rawMaterialCost: 1500,
        laborHours: 28,
        laborHourlyRate: 50,
        craftPremium: 500,
        platformBenchmark: 3650
      }
    },
    quantity: 26,
    reservedQuantity: 6,
    soldQuantity: 52,
    minBulkOrderQuantity: 10,
    bulkDiscountPercentage: 15,
    lowStockThreshold: 5,
    status: 'published',
    tags: ['Madhubani Silk', 'Tussar Dupatta', 'Tree of Life', 'Mithila Art', 'Natural Dyes', 'Handloom'],
    seoKeywords: ['madhubani silk stole', 'handpainted tussar dupatta', 'mithila art scarf', 'ethnic bulk buy'],
    viewsCount: 2180,
    inquiriesCount: 24,
    createdAt: '2025-02-05T09:00:00Z',
    updatedAt: '2025-02-20T16:00:00Z'
  },
  {
    id: 'prod-03',
    artisanId: 'artisan-03',
    artisanName: 'Rameshwar Acharya',
    artisanPhone: '+91 97410 33209',
    artisanLocation: 'Channapatna, Ramanagara, Karnataka',
    artisanState: 'Karnataka',
    craftCluster: 'Channapatna Toy Cluster',
    name: 'Channapatna Eco-Friendly Organic Wooden Stacking Toy Set',
    hindiName: 'चन्नापटना पर्यावरण-अनुकूल जैविक लकड़ी स्टैकिंग खिलौना सेट',
    shortDescription: 'Child-safe non-toxic Wrightia Tinctoria wood stacking educational toy hand-turned on traditional lathe.',
    hindiShortDescription: '100% सुरक्षित वनस्पति रंगों से बना बच्चों का पारंपरिक लकड़ी का रिंग स्टैकर खिलौना।',
    description: 'Crafted from sustainable Aale Mara (Ivory Wood) and polished with natural shellac and vegetable dyes (turmeric for yellow, kumkum for red, indigo for blue). Smooth splinter-free finish designed for early childhood cognitive development.',
    hindiDescription: 'पारंपरिक खराद पर घुमावदार तकनीक से तैयार, पर्यावरण अनुकूल वनस्पति रंगों से रंगा हुआ सुरक्षित और टिकाऊ खिलौना।',
    category: 'Woodcraft',
    subcategory: 'Educational Toys',
    materials: ['Sustainable Ivory Wood (Wrightia Tinctoria)', 'Organic Vegetable Dyes', 'Natural Shellac Polish'],
    dimensions: '8" Height x 4.5" Base Diameter',
    weight: '450 grams',
    productionTime: '1 day',
    handmadeStatus: true,
    originalImage: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=800&auto=format&fit=crop&q=80',
    enhancedImage: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=800&auto=format&fit=crop&q=80',
    selectedBackground: 'warm_ambient',
    imageGallery: [
      'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=800&auto=format&fit=crop&q=80'
    ],
    price: 680,
    suggestedPrice: 650,
    suggestedPriceRange: {
      min: 600,
      max: 750,
      confidence: 'High',
      rationale: 'Seasoned ivory wood block (₹180), 4 hours lathe turn & natural dye waxing (₹260), child-safety testing compliance margin and export retail benchmarks.',
      costBreakdown: {
        rawMaterialCost: 220,
        laborHours: 4,
        laborHourlyRate: 65,
        craftPremium: 170,
        platformBenchmark: 720
      }
    },
    quantity: 120,
    reservedQuantity: 30,
    soldQuantity: 340,
    minBulkOrderQuantity: 50,
    bulkDiscountPercentage: 20,
    lowStockThreshold: 25,
    status: 'published',
    tags: ['Channapatna Toys', 'Wooden Montessori', 'Organic Toys', 'GI Certified', 'Non-Toxic', 'Karnataka Craft'],
    seoKeywords: ['channapatna wooden toy', 'organic baby stacker', 'indian traditional wooden toy wholesale'],
    viewsCount: 3100,
    inquiriesCount: 42,
    createdAt: '2025-01-22T14:30:00Z',
    updatedAt: '2025-02-18T11:20:00Z'
  },
  {
    id: 'prod-04',
    artisanId: 'artisan-01',
    artisanName: 'Ram Lal Baghel',
    artisanPhone: '+91 98261 44520',
    artisanLocation: 'Kondagaon, Bastar, Chhattisgarh',
    artisanState: 'Chhattisgarh',
    craftCluster: 'Bastar Dhokra Cluster',
    name: 'Bastar Tribal Handcrafted Brass Nandi Bull Oil Lamp (Diya)',
    hindiName: 'बस्तर जनजातीय हस्तनिर्मित पीतल नंदी दीप (दीया)',
    shortDescription: 'Traditional ritual brass oil lamp featuring the sacred Nandi bull with bell accents and ornate filigree handle.',
    hindiShortDescription: 'पवित्र नंदी बैल और घंटी के रूपांकनों से सुसज्जित ढोकरा पीतल का पारंपरिक तेल का दीपक।',
    description: 'An auspicious tribal centerpiece crafted using Bastar bell-metal technique. Deep oil reservoir holds up to 8 hours of flame, accented with rustic tribal etchings and hanging jingling bell beads.',
    hindiDescription: 'शुभ अवसरों और घर की सजावट हेतु पारंपरिक पीतल का दीपक। सदियों पुरानी आदिवासी ढलाई कला की बेजोड़ मिसाल।',
    category: 'Metalcraft',
    subcategory: 'Lamps & Home Decor',
    materials: ['Bell Metal Brass', 'Natural Wax Wire Details'],
    dimensions: '7.0" L x 5.0" H x 3.5" W',
    weight: '620 grams',
    productionTime: '3 days',
    handmadeStatus: true,
    originalImage: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=800&auto=format&fit=crop&q=80',
    enhancedImage: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=800&auto=format&fit=crop&q=80',
    selectedBackground: 'studio_white',
    imageGallery: [
      'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=800&auto=format&fit=crop&q=80'
    ],
    price: 1450,
    suggestedPrice: 1420,
    suggestedPriceRange: {
      min: 1300,
      max: 1600,
      confidence: 'High',
      rationale: 'Brass raw ingot melt (₹320), 12 hours wire work and kiln firing (₹660), finish buffer and festive gifting demand.',
      costBreakdown: {
        rawMaterialCost: 320,
        laborHours: 12,
        laborHourlyRate: 55,
        craftPremium: 440,
        platformBenchmark: 1550
      }
    },
    quantity: 35,
    reservedQuantity: 5,
    soldQuantity: 88,
    minBulkOrderQuantity: 20,
    bulkDiscountPercentage: 10,
    lowStockThreshold: 8,
    status: 'published',
    tags: ['Bastar Brass', 'Diya Lamp', 'Nandi Decor', 'Festive Gifting', 'Bell Metal'],
    seoKeywords: ['brass nandi lamp', 'dhokra diya bulk', 'tribal brass oil lamp'],
    viewsCount: 1890,
    inquiriesCount: 15,
    createdAt: '2025-02-01T10:00:00Z',
    updatedAt: '2025-02-22T15:00:00Z'
  },
  {
    id: 'prod-05',
    artisanId: 'artisan-02',
    artisanName: 'Sunita Devi',
    artisanPhone: '+91 94312 88711',
    artisanLocation: 'Ranti, Madhubani, Bihar',
    artisanState: 'Bihar',
    craftCluster: 'Madhubani Painting Cluster',
    name: 'Terracotta Handpainted Mithila Sun God Wall Accent Plate',
    hindiName: 'टेराकोटा हस्त-चित्रित मिथिला सूर्य देव दीवार सजावट प्लेट',
    shortDescription: 'Kiln-fired terracotta plate handpainted with traditional Madhubani Surya motif with protective lacquer coat.',
    hindiShortDescription: 'मिट्टी की थाली पर जलरोधक रंगों से सुसज्जित शुभ मिथिला सूर्य देवता का हस्तचित्रण।',
    description: 'Symbolizing vitality and prosperity, this 10-inch terracotta plate brings positive energy to urban interiors. Equipped with a sturdy brass hanging hook at the back.',
    hindiDescription: 'ऊर्जा और समृद्धि का प्रतीक पारंपरिक सूर्य भगवान का हस्तनिर्मित चित्र। लिविंग रूम और कार्यालयों के लिए उत्तम।',
    category: 'Pottery',
    subcategory: 'Wall Decor',
    materials: ['Terracotta Natural Red Clay', 'Acrylic & Botanical Pigment', 'Protective Matte Sealant'],
    dimensions: '10.5" Diameter x 1.2" Depth',
    weight: '580 grams',
    productionTime: '2 days',
    handmadeStatus: true,
    originalImage: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=800&auto=format&fit=crop&q=80',
    enhancedImage: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=800&auto=format&fit=crop&q=80',
    selectedBackground: 'minimal_lifestyle',
    imageGallery: [
      'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=800&auto=format&fit=crop&q=80'
    ],
    price: 950,
    suggestedPrice: 920,
    suggestedPriceRange: {
      min: 850,
      max: 1050,
      confidence: 'High',
      rationale: 'Terracotta plate base & kiln firing (₹140), 8 hours hand-lining and coating (₹440), craft premium (₹340).',
      costBreakdown: {
        rawMaterialCost: 140,
        laborHours: 8,
        laborHourlyRate: 55,
        craftPremium: 340,
        platformBenchmark: 990
      }
    },
    quantity: 40,
    reservedQuantity: 8,
    soldQuantity: 110,
    minBulkOrderQuantity: 25,
    bulkDiscountPercentage: 18,
    lowStockThreshold: 10,
    status: 'published',
    tags: ['Terracotta Plate', 'Madhubani Sun', 'Wall Hanging', 'Handmade Pottery', 'Mithila Decor'],
    seoKeywords: ['madhubani wall plate', 'terracotta sun art', 'ethnic wall hanging bulk'],
    viewsCount: 1650,
    inquiriesCount: 19,
    createdAt: '2025-02-10T11:00:00Z',
    updatedAt: '2025-02-23T12:00:00Z'
  }
];

export const INITIAL_INQUIRIES: Inquiry[] = [
  {
    id: 'inq-101',
    productId: 'prod-01',
    productName: 'Handcrafted Bastar Dhokra Brass Tribal Musician Figurine',
    productHindiName: 'हस्तनिर्मित बस्तर ढोकरा पीतल जनजातीय वादक मूर्ति',
    productImage: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800&auto=format&fit=crop&q=80',
    productCategory: 'Metalcraft',
    buyerId: 'buyer-01',
    buyerName: 'Vikramaditya Mehta',
    buyerOrg: 'IndieRoots Retail & Export Ventures',
    buyerPhone: '+91 98200 91823',
    buyerEmail: 'procurement@fabindia-lifestyle.com',
    buyerType: 'Wholesaler',
    artisanId: 'artisan-01',
    artisanName: 'Ram Lal Baghel',
    artisanLocation: 'Kondagaon, Bastar, Chhattisgarh',
    quantity: 150,
    targetPrice: 1550,
    requiredByDate: '2026-09-30',
    deliveryLocation: 'New Delhi Central Warehouse',
    message: 'We are curating a national tribal art exhibition in Delhi and Tokyo. We require 150 units of the musician figurine with custom wooden plinth mounting. Please confirm production feasibility and best wholesale rate.',
    status: 'quoted',
    quotation: {
      unitPrice: 1600,
      totalAmount: 240000,
      estimatedDeliveryDays: 28,
      artisanNotes: 'Namaste Vikramaditya ji. Our SHG can produce 150 authenticated pieces with seasoned teakwood plinth and GI certification tag in 28 days. Quoted ₹1,600/unit.',
      quotedAt: '2025-02-21T14:30:00Z'
    },
    createdAt: '2025-02-20T10:00:00Z',
    updatedAt: '2025-02-21T14:30:00Z'
  },
  {
    id: 'inq-102',
    productId: 'prod-03',
    productName: 'Channapatna Eco-Friendly Organic Wooden Stacking Toy Set',
    productHindiName: 'चन्नापटना पर्यावरण-अनुकूल जैविक लकड़ी स्टैकिंग खिलौना सेट',
    productImage: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=800&auto=format&fit=crop&q=80',
    productCategory: 'Woodcraft',
    buyerId: 'buyer-02',
    buyerName: 'Ananya Singhania',
    buyerOrg: 'Royal Haveli Boutique Hospitality Group',
    buyerPhone: '+91 98112 33499',
    buyerEmail: 'ananya.s@heritagehotels.in',
    buyerType: 'Hospitality',
    artisanId: 'artisan-03',
    artisanName: 'Rameshwar Acharya',
    artisanLocation: 'Channapatna, Ramanagara, Karnataka',
    quantity: 80,
    targetPrice: 580,
    requiredByDate: '2026-09-15',
    deliveryLocation: 'Jaipur & Udaipur Resort Properties',
    message: 'We need 80 toy sets for our hotel kids activity club and welcome gift baskets for families. Looking for custom color accents in royal blue and turmeric yellow.',
    status: 'pending',
    createdAt: '2025-02-24T09:15:00Z',
    updatedAt: '2025-02-24T09:15:00Z'
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord-501',
    orderNumber: 'KRG-2025-0982',
    inquiryId: 'inq-101',
    buyerId: 'buyer-01',
    buyerName: 'Vikramaditya Mehta',
    buyerOrg: 'IndieRoots Retail & Export Ventures',
    buyerPhone: '+91 98200 91823',
    artisanId: 'artisan-01',
    artisanName: 'Ram Lal Baghel',
    artisanLocation: 'Kondagaon, Bastar, Chhattisgarh',
    items: [
      {
        productId: 'prod-01',
        productName: 'Handcrafted Bastar Dhokra Brass Tribal Musician Figurine',
        productHindiName: 'हस्तनिर्मित बस्तर ढोकरा पीतल जनजातीय वादक मूर्ति',
        productImage: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800&auto=format&fit=crop&q=80',
        quantity: 50,
        unitPrice: 1650,
        totalPrice: 82500
      }
    ],
    totalAmount: 82500,
    shippingAddress: 'Plot 44, Okhla Industrial Area Phase-III, New Delhi - 110020',
    deliveryCity: 'New Delhi',
    status: 'processing',
    paymentStatus: 'advance_received',
    expectedDeliveryDate: '2026-09-10',
    trackingNumber: 'IND-POST-BST-994182',
    timeline: [
      {
        status: 'new',
        timestamp: '2025-02-18T10:00:00Z',
        note: 'Order initiated from accepted quotation.'
      },
      {
        status: 'accepted',
        timestamp: '2025-02-18T11:30:00Z',
        note: 'Artisan Ram Lal confirmed batch production.'
      },
      {
        status: 'processing',
        timestamp: '2025-02-19T09:00:00Z',
        note: 'Beeswax moulds poured and kiln casting in progress in Kondagaon cluster.'
      }
    ],
    createdAt: '2025-02-18T10:00:00Z',
    updatedAt: '2025-02-19T09:00:00Z'
  }
];

export const INITIAL_NOTIFICATIONS: SystemNotification[] = [
  {
    id: 'notif-1',
    recipientId: 'artisan-01',
    role: 'artisan',
    title: 'New Bulk B2B Inquiry Received',
    titleHindi: 'नया थोक खरीदार अनुरोध प्राप्त हुआ',
    message: 'IndieRoots Retail requested a quotation for 150 units of Dhokra Musician Figurine.',
    messageHindi: 'इंडिरूट्स रिटेल ने 150 ढोकरा मूर्तियों के लिए कोटेशन मांगा है।',
    type: 'inquiry',
    isRead: false,
    createdAt: '2025-02-24T08:00:00Z'
  },
  {
    id: 'notif-2',
    recipientId: 'artisan-01',
    role: 'artisan',
    title: 'Platform Cluster Verification Verified',
    titleHindi: 'प्लेटफ़ॉर्म द्वारा कारीगर प्रमाणन स्वीकृत',
    message: 'Your Pehchan ID PEHCHAN-CG-BST-2024-8842 has been verified by the Platform.',
    messageHindi: 'प्लेटफ़ॉर्म द्वारा आपका पहचान पत्र सत्यापित कर दिया गया है।',
    type: 'system',
    isRead: true,
    createdAt: '2025-02-20T10:00:00Z'
  }
];

export const CRAFT_CATEGORIES = [
  { id: 'Textiles', name: 'Textiles & Handloom', hindiName: 'वस्त्र एवं हथकरघा', icon: 'Scissors', count: 420 },
  { id: 'Metalcraft', name: 'Metalcraft & Dhokra', hindiName: 'धातु शिल्प एवं ढोकरा', icon: 'Shield', count: 280 },
  { id: 'Woodcraft', name: 'Woodcraft & Carving', hindiName: 'काष्ठ कला एवं नक्काशी', icon: 'Hammer', count: 310 },
  { id: 'Pottery', name: 'Terracotta & Pottery', hindiName: 'टेराकोटा एवं मिट्टी के बर्तन', icon: 'Coffee', count: 195 },
  { id: 'Bamboo', name: 'Bamboo & Cane Craft', hindiName: 'बाँस एवं बेंत शिल्प', icon: 'Layers', count: 240 },
  { id: 'Jewellery', name: 'Handcrafted Jewellery', hindiName: 'हस्तनिर्मित आभूषण', icon: 'Sparkles', count: 160 },
  { id: 'Home Decor', name: 'Home & Folk Decor', hindiName: 'घरेलू एवं लोक सज्जा', icon: 'Home', count: 350 },
  { id: 'Leathercraft', name: 'Leathercraft & Juttis', hindiName: 'चर्म शिल्प एवं मोजरी', icon: 'Briefcase', count: 110 }
];

export const SAMPLE_VOICE_PROMPTS = [
  {
    title: 'बाँस की टोकरी (Bamboo Basket)',
    lang: 'Hindi',
    transcript: 'यह हमारे असम के कारीगरों द्वारा हाथ से बनाई गई प्राकृतिक बाँस की बड़ी टोकरी है। इसे बनाने में दो दिन का समय लगता है। इसका आकार 14 इंच व्यास और 8 इंच गहरा है। यह फल, सब्जियां रखने और उपहार देने के लिए बहुत मजबूत है।',
    materials: ['प्राकृतिक असम बाँस', 'सूती धागा'],
    category: 'Bamboo',
    priceEstimate: 550,
    imageUrl: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=800&auto=format&fit=crop&q=80'
  },
  {
    title: 'ब्लू पॉटरी फूलदान (Jaipur Blue Pottery)',
    lang: 'Hindi',
    transcript: 'यह जयपुर की पारंपरिक ब्लू पॉटरी का फूलदान है। इसमें क्वार्ट्ज पत्थर का चूर्ण और प्राकृतिक कोबाल्ट ऑक्साइड रंग का इस्तेमाल किया गया है। ऊंचाई 12 इंच है। इसे बनाने में तीन दिन लगते हैं।',
    materials: ['क्वार्ट्ज पाउडर', 'मुल्तानी मिट्टी', 'कोबाल्ट नीला रंग'],
    category: 'Pottery',
    priceEstimate: 1250,
    imageUrl: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=800&auto=format&fit=crop&q=80'
  },
  {
    title: 'सैंडलवुड हाथी नक्काशी (Sandalwood Elephant)',
    lang: 'English / Hinglish',
    transcript: 'This is a handcrafted natural red cedar / sandalwood elephant sculpture with detailed jali filigree work. Height is 6 inches, handcrafted by master artisan over 5 days of fine chisel work.',
    materials: ['Aromatic Cedar / Sandalwood', 'Natural Beeswax finish'],
    category: 'Woodcraft',
    priceEstimate: 2200,
    imageUrl: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=800&auto=format&fit=crop&q=80'
  }
];

export const INITIAL_ADMIN_METRICS: any = {
  totalArtisans: 28450,
  activeArtisans: 19820,
  totalProducts: 64200,
  publishedProducts: 58940,
  totalBuyers: 3410,
  totalInquiries: 8920,
  completedOrders: 5410,
  totalSalesValue: 184200000,
  avgCatalogCreationTimeMinutes: 1.8,
  aiGenerationSuccessRate: 96.4,
  aiPricingAdoptionRate: 92.1,
  activeClusters: 64
};

export const NATIONAL_MINISTRY_STATS = {
  totalArtisans: 28450,
  activeArtisansMonth: 19820,
  registeredProducts: 64200,
  publishedProducts: 58940,
  totalBuyers: 3410,
  totalInquiries: 8920,
  completedOrders: 5410,
  totalGrossMerchandiseValueRupees: 184200000, // ₹18.42 Crores
  avgListingCreationTimeMinutes: 1.8,
  aiCatalogSuccessRate: 96.4,
  aiPricingAdoptionRate: 92.1,
  bilingualHindiEnglishGeneratedPercentage: 98.8,
  topClusters: [
    { name: 'Bastar Tribal Metal Cluster', state: 'Chhattisgarh', artisans: 3420, salesLakhs: 412, growthPct: '+24%' },
    { name: 'Madhubani Mithila Craft Cluster', state: 'Bihar', artisans: 4190, salesLakhs: 580, growthPct: '+31%' },
    { name: 'Channapatna Lacquerware Park', state: 'Karnataka', artisans: 2150, salesLakhs: 390, growthPct: '+18%' },
    { name: 'Jaipur Blue Pottery & Block Print', state: 'Rajasthan', artisans: 5120, salesLakhs: 720, growthPct: '+28%' },
    { name: 'Varanasi Zari Weavers Guild', state: 'Uttar Pradesh', artisans: 6820, salesLakhs: 940, growthPct: '+35%' },
    { name: 'Bishnupur Terracotta Hub', state: 'West Bengal', artisans: 2310, salesLakhs: 290, growthPct: '+15%' }
  ],
  stateAdoption: [
    { state: 'Uttar Pradesh', count: 7200, share: 25.3 },
    { state: 'Bihar', count: 4800, share: 16.9 },
    { state: 'Rajasthan', count: 4600, share: 16.2 },
    { state: 'Chhattisgarh', count: 3500, share: 12.3 },
    { state: 'Karnataka', count: 2800, share: 9.8 },
    { state: 'West Bengal', count: 2600, share: 9.1 },
    { state: 'Others (Odisha, MP, Assam)', count: 2950, share: 10.4 }
  ]
};
