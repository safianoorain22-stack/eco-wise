import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Upload, Camera, FileText, CheckCircle2, RefreshCw, AlertCircle, Sparkles, Trash2, ArrowRight } from 'lucide-react';
import { Card, Button, Badge, SkeletonLoader } from '../UI';
import { Language } from '../../types';

interface ScanResult {
  itemName: string;
  category: string;
  material: string;
  confidence: number;
  bestAction: 'reuse' | 'repair' | 'donate' | 'sell' | 'recycle' | 'compost' | 'dispose';
  points: number;
  why: string;
  steps: string[];
}

// Preset scan suggestions for immediate demo interaction
const MOCK_RESULTS: ScanResult[] = [
  {
    itemName: 'Damaged iPhone 11',
    category: 'Electronic Waste',
    material: 'Aluminium, Lithium-Cobalt, Silicates',
    confidence: 96.8,
    bestAction: 'repair',
    points: 120,
    why: 'The silicon chips and rare earth materials carry substantial carbon weight. Repairing the shattered glass prevents severe landfill toxic leaching and prolongs cell lifecycle.',
    steps: [
      'Back up device data and wipe files securely.',
      'Check local community repair shops for high-grade glass replacements.',
      'Alternatively, sell to certified refurbishers on the EcoWise Marketplace.',
      'If irremediable, discard only via certified hazardous electronic recyclers.'
    ]
  },
  {
    itemName: 'Plastic Water Bottle',
    category: 'Plastic Waste',
    material: 'Polyethylene Terephthalate (PET-1)',
    confidence: 99.4,
    bestAction: 'recycle',
    points: 15,
    why: 'PET-1 is 100% recyclable, but requires segregation to avoid downgrading the polymer quality during remelting.',
    steps: [
      'Empty any residual liquid and rinse container briefly.',
      'Remove the colored polypropylene cap (recycle separately).',
      'Compress bottle flatly to save shipping bin volume.',
      'Place in your local yellow-colored plastic recycling receptacle.'
    ]
  },
  {
    itemName: 'Woolen Winter Coat',
    category: 'Textile Waste',
    material: '100% Organo Wool Fibers',
    confidence: 92.1,
    bestAction: 'donate',
    points: 80,
    why: 'Natural wool is bio-durable. Passing this to shelter donation schemes keeps premium thermal apparel in rotation, conserving cotton and water resources.',
    steps: [
      'Examine for any tears or split button holes.',
      'Dry clean or machine-wash thoroughly.',
      'Attach a friendly size label on the front.',
      'Drop off at the nearest EcoWise Donation Dropzone.'
    ]
  },
  {
    itemName: 'Spent Coffee Grounds',
    category: 'Food / Organic Waste',
    material: 'Cellulose, Nitrogenous compounds',
    confidence: 98.7,
    bestAction: 'compost',
    points: 20,
    why: 'Coffee grounds release methane when compressed in oxygen-deprived landfills. Composting returns rich nitrogen soil-conditioners back to garden substrates.',
    steps: [
      'Collect in a moisture-ventilated bin.',
      'Mix with brown carbon agents (e.g. crushed leaves, paper).',
      'Ensure ambient air circulation for aerobic digestion.',
      'Use directly on garden soil as organic mineral nutrient.'
    ]
  }
];

const scannerTranslations: Record<string, Record<string, string>> = {
  en: {
    scanTitle: "Multi-Spectral AI Scan",
    scanSubtitle: "Upload or drag a material photo in the left panel. The EcoWise neural engine will analyze polymer structures, organic components, and recycling potential instantly.",
    deepDiagnostics: "Deep Diagnostics",
    waitingInput: "Waiting for Scan Input",
    capturePhoto: "Capture Photo",
    cancel: "Cancel",
    accessCamera: "Access Live Camera",
    orDragDrop: "or drag & drop your waste material photo here",
    supportFormats: "Supports PNG, JPEG, WEBP up to 10MB",
    tryPreset: "Or try instant demo scans of common items:",
    discardImage: "Discard Image",
    segmentingPolymers: "Segmenting Polymers...",
    measuringDensity: "Measuring density & material weights",
    circularAssessment: "Circular Assessment",
    match: "Match",
    materialAssessment: "AI Material Assessment",
    co2Prevented: "Carbon Dioxide Prevented",
    karmaReward: "Green Karma XP Reward",
    recommendedSteps: "Recommended Handling Steps",
    performLog: "Perform & Log Item",
    scanNew: "Scan New",
    itemLogged: "Item Logged! +{points} XP Added",
    cameraError: "Camera Error:",
    noItemsDetected: "No items detected in the image. Please try another image.",
    brokenPhone: "Mock Broken iPhone",
    plasticBottle: "Mock Plastic Bottle",
    winterCoat: "Mock Winter Coat",
    coffeeGrounds: "Mock Coffee Grounds",
    initializingCamera: "Initializing camera stream...",
    dragBrowse: "Drag & drop or browse",
    dragDesc: "Supports household waste, e-waste, organic compost items, clothes, metal or hazardous plastics.",
    multiDensity: "Multi-spectral density",
    action_reuse: "Reuse / Upcycle",
    action_repair: "Repair & Restore",
    action_donate: "Donate Item",
    action_sell: "Sell Marketplace",
    action_recycle: "Recycle Receptacle",
    action_compost: "Compost Bin",
    action_dispose: "Eco Disposal"
  },
  hi: {
    scanTitle: "मल्टी-स्पेक्ट्रल एआई स्कैन",
    scanSubtitle: "बाएं पैनल में सामग्री का फोटो अपलोड करें या खींचें। इकोवाइज़ न्यूरल इंजन तुरंत पॉलिमर संरचनाओं, जैविक घटकों और रीसाइक्लिंग क्षमता का विश्लेषण करेगा।",
    deepDiagnostics: "गहन निदान",
    waitingInput: "स्कैन इनपुट की प्रतीक्षा की जा रही है",
    capturePhoto: "फोटो कैप्चर करें",
    cancel: "रद्द करें",
    accessCamera: "लाइव कैमरा खोलें",
    orDragDrop: "या अपने कचरे की फोटो को यहाँ खींचकर छोड़ें",
    supportFormats: "PNG, JPEG, WEBP का समर्थन करता है (अधिकतम 10MB)",
    tryPreset: "या आम वस्तुओं के त्वरित डेमो स्कैन का प्रयास करें:",
    discardImage: "छवि हटाएँ",
    segmentingPolymers: "पॉलिमर का विभाजन किया जा रहा है...",
    measuringDensity: "घनत्व और सामग्री के वजन का मापन",
    circularAssessment: "सर्कुलर मूल्यांकन",
    match: "मैच",
    materialAssessment: "एआई सामग्री मूल्यांकन",
    co2Prevented: "रोकी गई कार्बन डाइऑक्साइड",
    karmaReward: "ग्रीन कर्मा एक्सपी पुरस्कार",
    recommendedSteps: "अनुशंसित हैंडलिंग चरण",
    performLog: "निष्पादित करें और लॉग करें",
    scanNew: "नया स्कैन करें",
    itemLogged: "आइटम लॉग किया गया! +{points} एक्सपी जोड़े गए",
    cameraError: "कैमरा त्रुटि:",
    noItemsDetected: "छवि में कोई वस्तु नहीं मिली। कृपया दूसरी छवि आज़माएँ।",
    brokenPhone: "टूटा हुआ आईफोन",
    plasticBottle: "प्लास्टिक की बोतल",
    winterCoat: "सर्दियों का कोट",
    coffeeGrounds: "कॉफी वेस्ट",
    initializingCamera: "कैमरा स्ट्रीम शुरू की जा रही है...",
    dragBrowse: "खींचे और छोड़ें या ब्राउज़ करें",
    dragDesc: "घरेलू कचरा, ई-कचरा, जैविक खाद, कपड़े, धातु या खतरनाक प्लास्टिक का समर्थन करता है।",
    multiDensity: "मल्टी-स्पेक्ट्रल घनत्व",
    action_reuse: "पुन: उपयोग / अपसाइकल",
    action_repair: "मरम्मत और पुनर्स्थापना",
    action_donate: "सामग्री दान करें",
    action_sell: "मार्केटप्लेस पर बेचें",
    action_recycle: "रीसाइक्लिंग बिन",
    action_compost: "खाद बिन",
    action_dispose: "पर्यावरण अनुकूल निपटान"
  },
  te: {
    scanTitle: "మల్టీ-స్పెక్ట్రల్ AI స్కాన్",
    scanSubtitle: "ఎడమ ప్యానెల్‌లో వ్యర్థాల ఫోటోను అప్‌లోడ్ చేయండి లేదా లాగండి. ఎకోవైస్ న్యూరల్ ఇంజిన్ పాలిమర్ నిర్మాణాలు, సేంద్రీయ భాగాలు మరియు రీసైక్లింగ్ సామర్థ్యాన్ని తక్షణమే విశ్లేషిస్తుంది.",
    deepDiagnostics: "సమగ్ర విశ్లేషణ",
    waitingInput: "స్కాన్ ఇన్పుట్ కోసం వేచి ఉంది",
    capturePhoto: "ఫోటో తీయండి",
    cancel: "రద్దు చేయి",
    accessCamera: "लाइव కెమెరాను ఆన్ చేయి",
    orDragDrop: "లేదా మీ వ్యర్థాల ఫోటోను ఇక్కడ డ్రాగ్ చేసి డ్రాప్ చేయండి",
    supportFormats: "PNG, JPEG, WEBP మద్దతు ఇస్తుంది (గరిష్టంగా 10MB)",
    tryPreset: "లేదా సాధారణ వస్తువుల తక్షణ డెమో స్కాన్ ప్రయత్నించండి:",
    discardImage: "చిత్రాన్ని తొలగించు",
    segmentingPolymers: "పాలిమర్ల వర్గీకరణ జరుగుతోంది...",
    measuringDensity: "సాంద్రత & పదార్థాల బరువు కొలవడం",
    circularAssessment: "సర్క్యులర్ మూల్యాంకనం",
    match: "సరిపోలిక",
    materialAssessment: "AI పదార్థాల మూల్యాంకనం",
    co2Prevented: "నివారించబడిన కార్బన్ డయాక్సైడ్",
    karmaReward: "గ్రీన్ కర్మ XP రివార్డ్",
    recommendedSteps: "సిఫార్సు చేయబడిన నిర్వహణ దశలు",
    performLog: "పని చేసి లాగ్ చేయి",
    scanNew: "కొత్తగా స్కాన్ చేయి",
    itemLogged: "వస్తువు లాగ్ చేయబడింది! +{points} XP జోడించబడింది",
    cameraError: "కెమెరా లోపం:",
    noItemsDetected: "చిత్రంలో ఎటువంటి వస్తువులు గుర్తించబడలేదు. దయచేసి మరొక చిత్రాన్ని ప్రయత్నించండి.",
    brokenPhone: "పగిలిన ఐఫోన్",
    plasticBottle: "ప్లాస్టిక్ సీసా",
    winterCoat: "శీతాకాలపు కోటు",
    coffeeGrounds: "కాఫీ వ్యర్థాలు",
    initializingCamera: "కెమెరా స్ట్రీమ్ ప్రారంభమవుతోంది...",
    dragBrowse: "డ్రాగ్ & డ్రాప్ లేదా బ్రౌజ్ చేయండి",
    dragDesc: "గృహ వ్యర్థాలు, ఇ-వ్యర్థాలు, సేంద్రీయ కంపోస్ట్ వస్తువులు, బట్టలు, లోహం లేదా ప్రమాదకరమైన ప్లాస్టిక్‌లకు మద్దతు ఇస్తుంది.",
    multiDensity: "మల్టీ-స్పెక్ట్రల్ సాంద్రత",
    action_reuse: "తిరిగి ఉపయోగించు",
    action_repair: "మరమ్మత్తు చేయి",
    action_donate: "దానం చేయి",
    action_sell: "మార్కెట్‌లో విక్రయించు",
    action_recycle: "రీసైక్లింగ్ చేయి",
    action_compost: "కంపోస్ట్ చేయి",
    action_dispose: "సురక్షిత పారవేత"
  },
  ta: {
    scanTitle: "மல்டி-ஸ்பெக்ட்ரல் AI ஸ்கேன்",
    scanSubtitle: "இடது பேனலில் கழிவுப் பொருளின் புகைப்படத்தைப் பதிவேற்றவும் அல்லது இழுக்கவும். ஈகோவைஸ் நியூரல் என்ஜின் பாலிமர் கட்டமைப்புகள், கரிம கூறுகள் மற்றும் மறுசுழற்சி திறனை உடனடியாக பகுப்பாய்வு செய்யும்.",
    deepDiagnostics: "ஆழமான பகுப்பாய்வு",
    waitingInput: "ஸ்கேன் உள்ளீட்டிற்காக காத்திருக்கிறது",
    capturePhoto: "புகைப்படம் எடு",
    cancel: "ரத்து செய்",
    accessCamera: "கேமராவை இயக்கு",
    orDragDrop: "அல்லது உங்கள் கழிவு புகைப்படத்தை இங்கே இழுத்து விடவும்",
    supportFormats: "PNG, JPEG, WEBP ஆதரிக்கப்படுகிறது (அதிகபட்சம் 10MB)",
    tryPreset: "அல்லது பொதுவான பொருட்களின் டெமோ ஸ்கேன் செய்க:",
    discardImage: "படத்தை நிராகரி",
    segmentingPolymers: "பாலிமர்களைப் பிரித்தல்...",
    measuringDensity: "அடர்த்தி மற்றும் பொருட்களின் எடையை அளவிடுதல்",
    circularAssessment: "வட்ட மதிப்பீடு",
    match: "பொருத்தம்",
    materialAssessment: "AI பொருள் மதிப்பீடு",
    co2Prevented: "தடுக்கப்பட்ட கார்பன் டை ஆக்சைடு",
    karmaReward: "கிரீன் கர்மா எக்ஸ்பி வெகுமதி",
    recommendedSteps: "பரிந்துரைக்கப்பட்ட கையாளுதல் படிகள்",
    performLog: "செயல்படுத்தி பதிவு செய்",
    scanNew: "புதிய ஸ்கேன்",
    itemLogged: "பொருள் பதிவு செய்யப்பட்டது! +{points} எக்ஸ்பி சேர்க்கப்பட்டது",
    cameraError: "கேமரா பிழை:",
    noItemsDetected: "படத்தில் எந்தப் பொருளும் கண்டறியப்படவில்லை. தயவுசெய்து வேறு படத்தை முயற்சிக்கவும்.",
    brokenPhone: "உடைந்த ஐபோன்",
    plasticBottle: "பிளாஸ்டிக் பாட்டில்",
    winterCoat: "குளிர்கால கோட்",
    coffeeGrounds: "காபி கழிவு",
    initializingCamera: "கேமரா ஸ்ட்ரீம் தொடங்குகிறது...",
    dragBrowse: "இழுத்து விடவும் அல்லது தேடவும்",
    dragDesc: "வீட்டுக் கழிவுகள், மின்-கழிவுகள், உரம் தயாரிக்கும் பொருட்கள், ஆடைகள் போன்றவற்றை ஆதரிக்கிறது.",
    multiDensity: "மல்டி-ஸ்பெக்ட்ரல் அடர்த்தி",
    action_reuse: "மறுபயன்பாடு",
    action_repair: "பழுதுபார்த்தல்",
    action_donate: "தானம் செய்",
    action_sell: "விற்பனை செய்",
    action_recycle: "மறுசுழற்சி செய்",
    action_compost: "உரமாக்கு",
    action_dispose: "பாதுகாப்பான அகற்றல்"
  },
  fr: {
    scanTitle: "Scanner AI Multi-Spectral",
    scanSubtitle: "Téléchargez ou glissez la photo d'un déchet dans le panneau de gauche. Le moteur neuronal EcoWise analysera instantanément la structure des polymères, les composants organiques et le potentiel de recyclage.",
    deepDiagnostics: "Diagnostic Approfondi",
    waitingInput: "En attente d'une image",
    capturePhoto: "Prendre une Photo",
    cancel: "Annuler",
    accessCamera: "Activer la Caméra",
    orDragDrop: "ou glissez-deposez la photo de votre dechet ici",
    supportFormats: "Prend en charge PNG, JPEG, WEBP jusqu'a 10 Mo",
    tryPreset: "Ou essayez un scan demo instantane d'objets courants :",
    discardImage: "Supprimer l'Image",
    segmentingPolymers: "Segmentation des Polymeres...",
    measuringDensity: "Mesure de la densite et du poids des materiaux",
    circularAssessment: "Evaluation Circulaire",
    match: "Correspondance",
    materialAssessment: "Evaluation AI du Materiau",
    co2Prevented: "Methane / CO2 Evite",
    karmaReward: "Recompense Green Karma XP",
    recommendedSteps: "Etapes de Traitement Recommandees",
    performLog: "Realiser & Enregistrer",
    scanNew: "Nouveau Scan",
    itemLogged: "Objet Enregistre ! +{points} XP Ajoutes",
    cameraError: "Erreur de Camera :",
    noItemsDetected: "Aucun objet detecte dans l'image. Veuillez essayer une autre image.",
    brokenPhone: "Demo iPhone Casse",
    plasticBottle: "Demo Bouteille Plastique",
    winterCoat: "Demo Manteau d'Hiver",
    coffeeGrounds: "Demo Marc de Cafe",
    initializingCamera: "Initialisation du flux camera...",
    dragBrowse: "Glisser-deposer ou parcourir",
    dragDesc: "Prend en charge les dechets menagers, electroniques, compostables, les vetements, le metal ou les plastiques dangereux.",
    multiDensity: "Densite multi-spectrale",
    action_reuse: "Reutiliser / Recycler",
    action_repair: "Reparer & Restaurer",
    action_donate: "Donner l'Objet",
    action_sell: "Vendre sur le Marche",
    action_recycle: "Bac de Recyclage",
    action_compost: "Bac a Compost",
    action_dispose: "Elimination Eco"
  },
  es: {
    scanTitle: "Escáner AI Multiespectral",
    scanSubtitle: "Sube o arrastra la foto de un residuo en el panel izquierdo. El motor neuronal EcoWise analizará instantáneamente las estructuras de polímeros, componentes orgánicos y potencial de reciclaje.",
    deepDiagnostics: "Diagnóstico Profundo",
    waitingInput: "Esperando Entrada de Escaneo",
    capturePhoto: "Capturar Foto",
    cancel: "Cancelar",
    accessCamera: "Acceder a Cámara en Vivo",
    orDragDrop: "o arrastra y suelta la foto de tu residuo aquí",
    supportFormats: "Soporta PNG, JPEG, WEBP hasta 10MB",
    tryPreset: "O prueba escaneos de demostración instantáneos de artículos comunes:",
    discardImage: "Descartar Imagen",
    segmentingPolymers: "Segmentando Polímeros...",
    measuringDensity: "Midiendo densidad y pesos de materiales",
    circularAssessment: "Evaluación Circular",
    match: "Coincidencia",
    materialAssessment: "Evaluación de Materiales de IA",
    co2Prevented: "Dióxido de Carbono Evitado",
    karmaReward: "Recompensa de Green Karma XP",
    recommendedSteps: "Pasos de Manejo Recomendados",
    performLog: "Realizar y Registrar Artículo",
    scanNew: "Escanear Nuevo",
    itemLogged: "¡Artículo Registrado! +{points} XP Añadidos",
    cameraError: "Error de Cámara:",
    noItemsDetected: "No se detectaron objetos en la imagen. Intente con otra imagen.",
    brokenPhone: "Demo iPhone Roto",
    plasticBottle: "Demo Botella de Plástico",
    winterCoat: "Demo Abrigo de Invierno",
    coffeeGrounds: "Demo Restos de Café",
    initializingCamera: "Inicializando flujo de cámara...",
    dragBrowse: "Arrastra y suelta o busca",
    dragDesc: "Soporta residuos domésticos, e-waste, abono orgánico, ropa, metal o plásticos peligrosos.",
    multiDensity: "Densidad multiespectral",
    action_reuse: "Reutilizar / Rediseñar",
    action_repair: "Reparar y Restaurar",
    action_donate: "Donar Artículo",
    action_sell: "Vender en Mercado",
    action_recycle: "Contenedor de Reciclaje",
    action_compost: "Contenedor de Compost",
    action_dispose: "Disposición Ecológica"
  },
  kn: {
    scanTitle: "ಮಲ್ಟಿ-ಸ್ಪೆಕ್ಟ್ರಲ್ AI ಸ್ಕ್ಯಾನ್",
    scanSubtitle: "ಎಡ ಪ್ಯಾನೆಲ್‌ನಲ್ಲಿ ತ್ಯಾಜ್ಯದ ಫೋಟೋವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಅಥವಾ ಎಳೆಯಿರಿ. ಎಕೋವೈಸ್ ನ್ಯೂರಲ್ ಇಂಜಿನ್ ಪಾಲಿಮರ್ ರಚನೆಗಳು, ಸಾವಯವ ಘಟಕಗಳು ಮತ್ತು ಮರುಬಳಕೆಯ ಸಾಮರ್ಥ್ಯವನ್ನು ತಕ್ಷಣವೇ ವಿಶ್ಲೇಷಿಸುತ್ತದೆ.",
    deepDiagnostics: "ಆಳವಾದ ವಿಶ್ಲೇಷಣೆ",
    waitingInput: "ಸ್ಕ್ಯಾನ್ ಇನ್‌ಪುಟ್‌ಗಾಗಿ ಕಾಯಲಾಗುತ್ತಿದೆ",
    capturePhoto: "ಫೋಟೋ ತೆಗೆಯಿರಿ",
    cancel: "ರದ್ದುಗೊಳಿಸಿ",
    accessCamera: "ಕ್ಯಾಮೆರಾ ಸಕ್ರಿಯಗೊಳಿಸಿ",
    orDragDrop: "ಅಥವಾ ನಿಮ್ಮ ತ್ಯಾಜ್ಯದ ಫೋಟೋವನ್ನು ಇಲ್ಲಿಗೆ ಎಳೆದು ಬಿಡಿ",
    supportFormats: "PNG, JPEG, WEBP ಬೆಂಬಲಿಸುತ್ತದೆ (ಗರಿಷ್ಠ 10MB)",
    tryPreset: "ಅಥವಾ ಸಾಮಾನ್ಯ ವಸ್ತುಗಳ ಡೆಮೊ ಸ್ಕ್ಯಾನ್ ಅನ್ನು ಪ್ರಯತ್ನಿಸಿ:",
    discardImage: "ಚಿತ್ರವನ್ನು ತೆಗೆದುಹಾಕಿ",
    segmentingPolymers: "ಪಾಲಿಮರ್‌ಗಳ ವರ್ಗೀಕರಣ ನಡೆಯುತ್ತಿದೆ...",
    measuringDensity: "ಸಾಂದ್ರತೆ ಮತ್ತು ವಸ್ತುಗಳ ತೂಕ ಮಾಪನ",
    circularAssessment: "ವೃತ್ತಾಕಾರದ ಮೌಲ್ಯಮಾಪನ",
    match: "ಹೊಂದಾಣಿಕೆ",
    materialAssessment: "AI ವಸ್ತು ಮೌಲ್ಯಮಾಪನ",
    co2Prevented: "ತಡೆಯಲಾದ ಕಾರ್ಬನ್ ಡೈಆಕ್ಸೈಡ್",
    karmaReward: "ಗ್ರೀನ್ ಕರ್ಮ XP ಪ್ರತಿಫಲ",
    recommendedSteps: "ಶಿಫಾರಸು ಮಾಡಿದ ಹಂತಗಳು",
    performLog: "ಕೆಲಸ ಮಾಡಿ ಲಾಗ್ ಮಾಡಿ",
    scanNew: "ಹೊಸದಾಗಿ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ",
    itemLogged: "ವಸ್ತು ಲಾಗ್ ಮಾಡಲಾಗಿದೆ! +{points} XP ಸೇರಿಸಲಾಗಿದೆ",
    cameraError: "ಕ್ಯಾಮೆರಾ ದೋಷ:",
    noItemsDetected: "ಚಿತ್ರದಲ್ಲಿ ಯಾವುದೇ ವಸ್ತುಗಳು ಪತ್ತೆಯಾಗಿಲ್ಲ. ದಯವಿಟ್ಟು ಬೇರೆ ಚಿತ್ರವನ್ನು ಪ್ರಯತ್ನಿಸಿ.",
    brokenPhone: "ಒಡೆದ ಐಫೋನ್",
    plasticBottle: "ಪ್ಲಾಸ್ಟಿಕ್ ಬಾಟಲಿ",
    winterCoat: "ಚಳಿಗಾಲದ ಕೋಟು",
    coffeeGrounds: "ಕಾಫಿ ಪುಡಿ ತ್ಯಾಜ್ಯ",
    initializingCamera: "ಕ್ಯಾಮೆರಾ ಸ್ಟ್ರೀಮ್ ಪ್ರಾರಂಭಿಸಲಾಗುತ್ತಿದೆ...",
    dragBrowse: "ಎಳೆಯಿರಿ ಮತ್ತು ಬಿಡಿ ಅಥವಾ ಬ್ರೌಸ್ ಮಾಡಿ",
    dragDesc: "ಮನೆಯ ಕಸ, ಇ-ತ್ಯಾಜ್ಯ, ಸಾವಯವ ಗೊಬ್ಬರ ವಸ್ತುಗಳು, ಬಟ್ಟೆ, ಲೋಹವನ್ನು ಬೆಂಬಲಿಸುತ್ತದೆ.",
    multiDensity: "ಮಲ್ಟಿ-ಸ್ಪೆಕ್ಟ್ರಲ್ ಸಾಂದ್ರತೆ",
    action_reuse: "ಮರುಬಳಕೆ",
    action_repair: "ದುರಸ್ತಿ ಮಾಡಿ",
    action_donate: "ದಾನ ಮಾಡಿ",
    action_sell: "ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಮಾರಿ",
    action_recycle: "ಮರುಸಂಸ್ಕರಣೆ ಮಾಡಿ",
    action_compost: "ಗೊಬ್ಬರ ಮಾಡಿ",
    action_dispose: "ಪರಿಸರ ವಿಲೇವಾರಿ"
  },
  ml: {
    scanTitle: "മൾട്ടി-സ്പെക്ട്രൽ AI സ്കാൻ",
    scanSubtitle: "ഇടത് പാനലിൽ മാലിന്യത്തിന്റെ ചിത്രം അപ്‌ലോഡ് ചെയ്യുകയോ വലിച്ചിടുകയോ ചെയ്യുക. എക്കോവൈസ് ന്യൂറൽ എഞ്ചിൻ പോളിമർ ഘടനകളും റീസൈക്ലിംഗ് സാധ്യതകളും തൽക്ഷണം വിശകലനം ചെയ്യും.",
    deepDiagnostics: "ആഴത്തിലുള്ള വിശകലനം",
    waitingInput: "സ്കാൻ ഇൻപുട്ടിനായി കാത്തിരിക്കുന്നു",
    capturePhoto: "ചിത്രമെടുക്കുക",
    cancel: "റദ്ദാക്കുക",
    accessCamera: "ക്യാമറ ഓൺ ചെയ്യുക",
    orDragDrop: "അല്ലെങ്കിൽ നിങ്ങളുടെ മാലിന്യ ചിത്രം ഇവിടെ വലിച്ചിടുക",
    supportFormats: "PNG, JPEG, WEBP പിന്തുണയ്ക്കുന്നു (പരമാവധി 10MB)",
    tryPreset: "അല്ലെങ്കിൽ സാധാരണ സാധനങ്ങളുടെ തൽക്ഷണ ഡെമോ സ്കാൻ പരീക്ഷിക്കുക:",
    discardImage: "ചിത്രം ഒഴിവാക്കുക",
    segmentingPolymers: "പോളിമറുകൾ തരംതിരിക്കുന്നു...",
    measuringDensity: "സാന്ദ്രതയും പദാർത്ഥത്തിന്റെ ഭാരവും അളക്കുന്നു",
    circularAssessment: "സർക്കുലർ വിലയിരുത്തൽ",
    match: "പൊരുത്തം",
    materialAssessment: "AI മെറ്റീരിയൽ വിലയിരുത്തൽ",
    co2Prevented: "തടഞ്ഞ കാർബൺ ഡൈ ഓക്സൈഡ്",
    karmaReward: "ഗ്രീൻ കർമ്മ എക്സ്പി റിവാർഡ്",
    recommendedSteps: "ശുപാർശ ചെയ്യുന്ന കൈകാര്യം ചെയ്യൽ ഘട്ടങ്ങൾ",
    performLog: "പ്രവർത്തിച്ച് രേഖപ്പെടുത്തുക",
    scanNew: "പുതിയ സ്കാൻ ചെയ്യുക",
    itemLogged: "വസ്തു രേഖപ്പെടുത്തി! +{points} എക്സ്പി ചേർത്തു",
    cameraError: "ക്യാമറ തകരാർ:",
    noItemsDetected: "ചിത്രത്തിൽ വസ്‌തുക്കളൊന്നും കണ്ടെത്താനായില്ല. ദയവായി മറ്റൊരു ചിത്രം ശ്രമിക്കുക.",
    brokenPhone: "തകർന്ന ഐഫോൺ",
    plasticBottle: "പ്ലാസ്റ്റിക് കുപ്പി",
    winterCoat: "ശീതകാല കോട്ട്",
    coffeeGrounds: "കാപ്പി അവശിഷ്ടം",
    initializingCamera: "ക്യാമറ സജ്ജമാക്കുന്നു...",
    dragBrowse: "വലിച്ചിടുക അല്ലെങ്കിൽ ബ്രൗസ് ചെയ്യുക",
    dragDesc: "ഗാർഹിക മാലിന്യങ്ങൾ, ഇ-മാലിന്യങ്ങൾ, ജൈവവള വസ്തുക്കൾ, വസ്ത്രങ്ങൾ എന്നിവയെ പിന്തുണയ്ക്കുന്നു.",
    multiDensity: "മൾട്ടി-സ്പെക്ട്രൽ സാന്ദ്രത",
    action_reuse: "പുനരുപയോഗിക്കുക",
    action_repair: "അറ്റകുറ്റപ്പണി നടത്തുക",
    action_donate: "സംഭാവന ചെയ്യുക",
    action_sell: "വിൽക്കുക",
    action_recycle: "റീസൈക്കിൾ ചെയ്യുക",
    action_compost: "വളമാക്കുക",
    action_dispose: "സുരക്ഷിതമായി കളയുക"
  }
};

export const WasteScanner: React.FC<{ lang?: Language; t?: (key: string) => string }> = ({ lang = 'en' }) => {
  const [image, setImage] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [results, setResults] = useState<ScanResult[] | null>(null);
  const [activeItemIdx, setActiveItemIdx] = useState<number>(0);
  const [claimedIndices, setClaimedIndices] = useState<Record<number, boolean>>({});
  
  // Track scanned images and logged item names to prevent double scans
  const [lastScannedImage, setLastScannedImage] = useState<string | null>(null);
  const [loggedItemNames, setLoggedItemNames] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('eco_logged_items');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  
  // Camera specific states and refs
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => {
      // Clean up the stream when the component unmounts
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const st = (key: string): string => {
    return scannerTranslations[lang]?.[key] || scannerTranslations['en']?.[key] || key;
  };

  const startCamera = async () => {
    setCameraActive(true);
    setCameraLoading(true);
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      streamRef.current = stream;
    } catch (err: any) {
      console.error("Camera access error:", err);
      let errorMsg = "Failed to access camera. Please make sure you have granted permission.";
      if (err.name === 'NotAllowedError') {
        errorMsg = "Camera access denied. Please enable camera permissions in your browser settings.";
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        errorMsg = "No camera hardware was found on this device.";
      }
      setCameraError(errorMsg);
      setCameraActive(false);
    } finally {
      setCameraLoading(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
    setCameraLoading(false);
  };

  const capturePhoto = () => {
    if (scanning) return;
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setImage(dataUrl);
        stopCamera();
        performActualScan(dataUrl);
      }
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = (file: File) => {
    if (scanning) return;
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        const base64Str = reader.result as string;
        setImage(base64Str);
        performActualScan(base64Str);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const resizeImage = (base64Str: string, maxWidth = 800, maxHeight = 800): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = base64Str;
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxWidth || height > maxHeight) {
          if (width > height) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.8));
        } else {
          resolve(base64Str);
        }
      };
      img.onerror = () => {
        resolve(base64Str);
      };
    });
  };

  const performActualScan = async (imageData: string) => {
    if (lastScannedImage === imageData && results) {
      setCameraError("This item/image has already been scanned. Please scan a different item.");
      return;
    }

    setScanning(true);
    setResults(null);
    setActiveItemIdx(0);
    setClaimedIndices({});
    setCameraError(null);
    
    try {
      const optimizedImage = await resizeImage(imageData);

      const response = await fetch('/api/scan-waste', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ image: optimizedImage, lang }),
      });
      
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Server returned error status ${response.status}`);
      }
      
      const data = await response.json();
      let detectedItems: ScanResult[] = [];
      if (data && Array.isArray(data.items)) {
        detectedItems = data.items;
      } else if (Array.isArray(data)) {
        detectedItems = data;
      } else if (data && typeof data === 'object') {
        detectedItems = [data as ScanResult];
      }

      if (detectedItems.length === 0) {
        throw new Error(st('noItemsDetected') || "No items detected in the image. Please try another image.");
      }

      const allLoggedBefore = detectedItems.length > 0 && detectedItems.every(item => loggedItemNames.includes(item.itemName));
      if (allLoggedBefore) {
        throw new Error("This item has already been scanned and logged. Please scan a different item to earn more XP!");
      }

      setResults(detectedItems);
      setLastScannedImage(imageData);
    } catch (err: any) {
      console.log("Waste scanning alert:", err?.message || err);
      setCameraError(err.message || "Failed to analyze image. Please try again.");
    } finally {
      setScanning(false);
    }
  };

  const handleReset = () => {
    stopCamera();
    setImage(null);
    setResults(null);
    setActiveItemIdx(0);
    setClaimedIndices({});
    setCameraError(null);
  };

  const handleClaimPoints = (idx: number) => {
    if (!results) return;
    const item = results[idx];
    if (item) {
      const nextLogged = [...loggedItemNames, item.itemName];
      setLoggedItemNames(nextLogged);
      try {
        localStorage.setItem('eco_logged_items', JSON.stringify(nextLogged));
      } catch {}

      try {
        const currentXP = Number(localStorage.getItem('eco_user_xp') || '2240');
        const nextXP = currentXP + item.points;
        localStorage.setItem('eco_user_xp', String(nextXP));
        window.dispatchEvent(new Event('storage'));
      } catch {}
    }
    setClaimedIndices(prev => ({ ...prev, [idx]: true }));
  };

  const handleClaimAll = () => {
    if (!results) return;
    const nextClaimed: Record<number, boolean> = {};
    const nextLogged = [...loggedItemNames];
    let pointsToAdd = 0;

    results.forEach((item, idx) => {
      nextClaimed[idx] = true;
      if (!loggedItemNames.includes(item.itemName)) {
        nextLogged.push(item.itemName);
        pointsToAdd += item.points;
      }
    });

    setLoggedItemNames(nextLogged);
    try {
      localStorage.setItem('eco_logged_items', JSON.stringify(nextLogged));
    } catch {}

    if (pointsToAdd > 0) {
      try {
        const currentXP = Number(localStorage.getItem('eco_user_xp') || '2240');
        const nextXP = currentXP + pointsToAdd;
        localStorage.setItem('eco_user_xp', String(nextXP));
        window.dispatchEvent(new Event('storage'));
      } catch {}
    }

    setClaimedIndices(nextClaimed);
  };

  const getActionTheme = (action: string) => {
    const maps = {
      reuse: { label: st('action_reuse'), bg: 'bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-400 border border-teal-200 dark:border-teal-900/30' },
      repair: { label: st('action_repair'), bg: 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-900/30' },
      donate: { label: st('action_donate'), bg: 'bg-green-50 dark:bg-green-950/40 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-900/30' },
      sell: { label: st('action_sell'), bg: 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-900/30' },
      recycle: { label: st('action_recycle'), bg: 'bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-400 border border-sky-200 dark:border-sky-900/30' },
      compost: { label: st('action_compost'), bg: 'bg-green-50 dark:bg-green-950/40 text-green-800 dark:text-green-400 border border-green-200 dark:border-green-900/30' },
      dispose: { label: st('action_dispose'), bg: 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-400 border border-slate-200 dark:border-slate-800' }
    };
    return maps[action as keyof typeof maps] || { label: 'Neutral', bg: 'bg-slate-100 text-slate-700 border-slate-200' };
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-6xl mx-auto text-gray-900 dark:text-gray-100">
      
      {/* Upload Zone & Interactive Demo Controls */}
      <div className="lg:col-span-6 space-y-6 text-left">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white">{st('scanTitle')}</h3>
        
        {/* Main Upload Box */}
        <Card 
          hoverEffect={false}
          className={`relative border-2 border-dashed transition-all duration-300 flex flex-col items-center justify-center min-h-[340px] px-6 text-center bg-white dark:bg-slate-900
            ${dragActive ? 'border-green-600 bg-green-50/20' : 'border-gray-200 dark:border-slate-800'}
            ${image || cameraActive ? 'p-2.5' : 'py-12'}`}
        >
          {cameraError && (
            <div className="absolute top-3 left-3 right-3 p-3 bg-red-50 dark:bg-red-950/20 text-red-600 border border-red-200 dark:border-red-900/30 rounded-lg text-xs flex items-start gap-2 text-left z-20">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <strong className="font-semibold">
                  {cameraError.toLowerCase().includes("camera") || 
                   cameraError.toLowerCase().includes("permission") || 
                   cameraError.toLowerCase().includes("hardware") || 
                   cameraError.toLowerCase().includes("device") 
                    ? st('cameraError') 
                    : (lang === 'fr' ? "Erreur d'analyse :" : lang === 'es' ? "Error de análisis :" : "Scan Error:")
                  }
                </strong> {cameraError}
              </div>
              <button 
                type="button" 
                onClick={(e) => { e.stopPropagation(); setCameraError(null); }}
                className="ml-auto text-red-500 hover:text-red-700 font-bold cursor-pointer font-sans"
              >
                ×
              </button>
            </div>
          )}

          {image ? (
            <div className="relative w-full h-full rounded-lg overflow-hidden group">
              <img src={image} alt="Waste preview" className="w-full h-64 object-cover rounded" />
              
              {/* Discard Overlay */}
              <div className="absolute inset-0 bg-black/45 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Button variant="danger" size="sm" icon={<Trash2 className="w-4 h-4" />} onClick={handleReset}>
                  {st('discardImage')}
                </Button>
              </div>

              {scanning && (
                <div className="absolute inset-0 bg-slate-900/90 flex flex-col items-center justify-center text-white text-center">
                  <div className="relative flex items-center justify-center mb-4">
                    <div className="w-12 h-12 bg-green-600/10 rounded-full flex items-center justify-center border border-green-600/30">
                      <RefreshCw className="w-6 h-6 text-green-400 animate-spin" />
                    </div>
                  </div>
                  <p className="text-sm font-bold uppercase tracking-wider text-green-400">{st('segmentingPolymers')}</p>
                  <p className="text-xs text-gray-400 mt-1.5 font-mono">{st('measuringDensity')}</p>
                </div>
              )}
            </div>
          ) : cameraActive ? (
            <div className="relative w-full h-full rounded-lg overflow-hidden">
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                className="w-full h-64 object-cover rounded bg-slate-950"
              />
              
              {/* Camera Controls Overlay */}
              <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-3 px-4 z-10">
                <Button 
                  type="button"
                  variant="primary" 
                  size="sm" 
                  icon={<Camera className="w-4 h-4" />} 
                  onClick={capturePhoto}
                  className="shadow-sm bg-[#3E7BB8] hover:bg-emerald-900 text-white rounded"
                >
                  {st('capturePhoto')}
                </Button>
                <Button 
                  type="button"
                  variant="outline" 
                  size="sm" 
                  onClick={stopCamera}
                  className="bg-white hover:bg-gray-50 text-gray-800 border-gray-200 shadow-sm"
                >
                  {st('cancel')}
                </Button>
              </div>

              {cameraLoading && (
                <div className="absolute inset-0 bg-slate-955/80 flex flex-col items-center justify-center text-white text-center">
                  <RefreshCw className="w-6 h-6 text-green-400 animate-spin mb-2" />
                  <p className="text-xs font-semibold tracking-wider font-mono">{st('initializingCamera')}</p>
                </div>
              )}
            </div>
          ) : (
            <div 
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="w-full h-full cursor-pointer group"
            >
              <input 
                ref={fileInputRef}
                type="file" 
                accept="image/*" 
                className="hidden" 
                onChange={handleFileChange}
              />
              
              <div className="mx-auto w-12 h-12 bg-green-50 dark:bg-green-955/30 text-green-600 dark:text-green-400 flex items-center justify-center rounded-lg mb-4">
                <Upload className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-gray-900 dark:text-gray-200">
                {st('dragBrowse')}
              </h4>
              <p className="text-xs text-gray-500 mt-1.5 max-w-sm mx-auto leading-relaxed">
                {st('dragDesc')}
              </p>
              
              <div className="flex flex-col sm:flex-row justify-center items-center gap-3 mt-6">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    startCamera();
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-[#3E7BB8] hover:bg-emerald-900 px-4 py-2 rounded transition duration-150 shadow-sm cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  {st('accessCamera')}
                </button>
                <span className="inline-flex items-center gap-1.5 text-xs text-gray-500 border border-gray-200 dark:border-slate-800 px-2.5 py-1 rounded">
                  <FileText className="w-3.5 h-3.5" /> {st('multiDensity')}
                </span>
              </div>
            </div>
          )}
        </Card>

        {/* Preset quick test blocks */}
        {!image && !cameraActive && (
          <div className="space-y-3">
            <h5 className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider pl-1">{st('tryPreset')}</h5>
            <div className="grid grid-cols-2 gap-3">
              <button 
                type="button"
                onClick={() => {
                  const url = 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=400&q=80';
                  setImage(url);
                  performActualScan(url);
                }}
                className="text-left px-4 py-3.5 text-xs font-semibold bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded transition duration-150 flex items-center justify-between cursor-pointer hover:border-green-600/30 hover:bg-green-50/10 dark:hover:bg-slate-800/20"
              >
                <span className="text-gray-800 dark:text-gray-200">📱 {st('brokenPhone')}</span>
                <ArrowRight className="w-3.5 h-3.5 text-gray-400 shrink-0" />
              </button>
              <button 
                type="button"
                onClick={() => {
                  const url = 'https://images.unsplash.com/photo-1605647540924-852290f6b0d5?auto=format&fit=crop&w=400&q=80';
                  setImage(url);
                  performActualScan(url);
                }}
                className="text-left px-4 py-3.5 text-xs font-semibold bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded transition duration-150 flex items-center justify-between cursor-pointer hover:border-green-600/30 hover:bg-green-50/10 dark:hover:bg-slate-800/20"
              >
                <span className="text-gray-800 dark:text-gray-200">🍼 {st('plasticBottle')}</span>
                <ArrowRight className="w-3.5 h-3.5 text-gray-400 shrink-0" />
              </button>
              <button 
                type="button"
                onClick={() => {
                  const url = 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=400&q=80';
                  setImage(url);
                  performActualScan(url);
                }}
                className="text-left px-4 py-3.5 text-xs font-semibold bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded transition duration-150 flex items-center justify-between cursor-pointer hover:border-green-600/30 hover:bg-green-50/10 dark:hover:bg-slate-800/20"
              >
                <span className="text-gray-800 dark:text-gray-200">🧥 {st('winterCoat')}</span>
                <ArrowRight className="w-3.5 h-3.5 text-gray-400 shrink-0" />
              </button>
              <button 
                type="button"
                onClick={() => {
                  const url = 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=400&q=80';
                  setImage(url);
                  performActualScan(url);
                }}
                className="text-left px-4 py-3.5 text-xs font-semibold bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded transition duration-150 flex items-center justify-between cursor-pointer hover:border-green-600/30 hover:bg-green-50/10 dark:hover:bg-slate-800/20"
              >
                <span className="text-gray-800 dark:text-gray-200">☕ {st('coffeeGrounds')}</span>
                <ArrowRight className="w-3.5 h-3.5 text-gray-400 shrink-0" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Analysis Reports & Actions Column */}
      <div className="lg:col-span-6 text-left">
        <AnimatePresence mode="wait">
          {scanning ? (
            <motion.div 
              key="loading"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">{st('deepDiagnostics')}</h3>
              <Card hoverEffect={false} className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800">
                <div className="space-y-4">
                  <div className="flex gap-4 items-center">
                    <SkeletonLoader variant="circle" />
                    <div className="space-y-2 flex-1">
                      <SkeletonLoader className="w-1/2 h-5" />
                      <SkeletonLoader className="w-1/3 h-3" />
                    </div>
                  </div>
                  <hr className="border-gray-100 dark:border-slate-800" />
                  <SkeletonLoader className="h-6 w-full" />
                  <SkeletonLoader className="h-4 w-4/5" />
                  <SkeletonLoader className="h-4 w-5/6" />
                  <div className="pt-4 space-y-2">
                    <SkeletonLoader variant="list" />
                    <SkeletonLoader variant="list" />
                  </div>
                </div>
              </Card>
            </motion.div>
          ) : results ? (
            <motion.div 
              key="results"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-4"
            >
              {/* Header Title with Multi-Scan Info */}
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white font-display">
                    {results.length > 1 ? `${results.length} Items Detected` : st('circularAssessment')}
                  </h3>
                  {results.length > 1 && (
                    <p className="text-xs text-slate-500 font-semibold">Select an item below to view diagnostics</p>
                  )}
                </div>
                <Badge variant="success">
                  <span className="flex items-center gap-1 font-mono font-bold text-eco-600 dark:text-eco-400">
                    {results[activeItemIdx]?.confidence}% {st('match')}
                  </span>
                </Badge>
              </div>

              {/* Tabs for Multiple Items */}
              {results.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1.5 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800 max-w-full">
                  {results.map((item, idx) => {
                    const isClaimed = claimedIndices[idx];
                    const isActive = activeItemIdx === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveItemIdx(idx)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer border flex items-center gap-1.5 shrink-0 ${
                          isActive 
                            ? 'bg-eco-600 text-white border-eco-600 shadow-md shadow-eco-600/10'
                            : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-900 hover:bg-slate-50 dark:hover:bg-slate-900'
                        }`}
                      >
                        {isClaimed ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-eco-500 shrink-0" />
                        ) : (
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700 shrink-0" />
                        )}
                        <span>{item.itemName}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Active Item Card */}
              {results[activeItemIdx] && (() => {
                const item = results[activeItemIdx];
                const isClaimed = claimedIndices[activeItemIdx];
                return (
                  <Card hoverEffect={false} className="border-l-4 border-l-eco-600">
                    <div className="space-y-4">
                      
                      {/* Header Title details */}
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h4 className="text-lg font-bold text-slate-900 dark:text-white font-display leading-tight">{item.itemName}</h4>
                          <p className="text-xs text-slate-500 font-semibold mt-0.5">{item.category} • <span className="text-slate-400 font-normal">{item.material}</span></p>
                        </div>
                        <span className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold uppercase tracking-wider border shrink-0 ${getActionTheme(item.bestAction).bg}`}>
                          {getActionTheme(item.bestAction).label}
                        </span>
                      </div>

                      <hr className="border-slate-100 dark:border-slate-900" />

                      {/* Why this decision? */}
                      <div>
                        <h5 className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{st('materialAssessment')}</h5>
                        <p className="text-sm text-slate-650 dark:text-slate-350 mt-1.5 leading-relaxed">
                          {item.why}
                        </p>
                      </div>

                      {/* Impact estimation details */}
                      <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-850 text-center">
                        <div>
                          <span className="text-xs text-slate-500 dark:text-slate-400 block">{st('karmaReward')}</span>
                          <strong className="text-xl font-extrabold text-amber-500 font-mono">+{item.points} XP</strong>
                        </div>
                      </div>

                      {/* Checkbox Segment Steps */}
                      <div>
                        <h5 className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">{st('recommendedSteps')}</h5>
                        <ul className="space-y-2">
                          {item.steps.map((step, idx) => (
                            <li key={idx} className="flex gap-2.5 items-start text-xs text-slate-650 dark:text-slate-400">
                              <span className="w-5 h-5 bg-eco-50 dark:bg-eco-950/40 border border-eco-100/50 dark:border-eco-900/40 text-eco-600 dark:text-eco-400 flex items-center justify-center rounded-full shrink-0 font-bold font-mono text-[10px]">
                                {idx + 1}
                              </span>
                              <span className="leading-relaxed">{step}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Process Actions Claim */}
                      <div className="pt-3 flex flex-col gap-2.5">
                        <div className="flex gap-3">
                          {isClaimed ? (
                            <motion.div 
                              initial={{ scale: 0.95, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              className="w-full flex items-center gap-2 justify-center bg-eco-50 text-eco-700 dark:bg-eco-950/35 dark:text-eco-400 py-3 rounded-xl font-bold text-sm border border-eco-100/20"
                            >
                              <CheckCircle2 className="w-5 h-5 text-eco-500" />
                              <span>{st('itemLogged').replace('{points}', String(item.points))}</span>
                            </motion.div>
                          ) : (
                            <Button 
                              variant="primary" 
                              className="flex-1"
                              icon={<Sparkles className="w-4 h-4" />}
                              onClick={() => handleClaimPoints(activeItemIdx)}
                            >
                              {st('performLog')}
                            </Button>
                          )}
                        </div>

                        {/* Multi-claim options if there are multiple unclaimed items */}
                        {results.length > 1 && (
                          <div className="flex gap-2 mt-1 pt-2 border-t border-slate-100 dark:border-slate-900 justify-between items-center text-xs">
                            <span className="text-slate-500">
                              {Object.keys(claimedIndices).length} / {results.length} logged
                            </span>
                            {Object.keys(claimedIndices).length < results.length && (
                              <button
                                type="button"
                                onClick={handleClaimAll}
                                className="text-eco-600 dark:text-eco-400 hover:underline font-bold"
                              >
                                Log all remaining items
                              </button>
                            )}
                          </div>
                        )}

                        <div className="flex gap-3 pt-2">
                          <Button 
                            variant="outline" 
                            className="w-full"
                            icon={<RefreshCw className="w-4 h-4" />}
                            onClick={handleReset}
                          >
                            {st('scanNew')}
                          </Button>
                        </div>
                      </div>

                    </div>
                  </Card>
                );
              })()}
            </motion.div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-slate-100/30 dark:bg-slate-900/10 rounded-3xl border border-slate-200 dark:border-slate-800/60 min-h-[400px]">
              <div className="p-4 bg-eco-50 dark:bg-eco-955/20 text-eco-600 dark:text-eco-400 rounded-2xl mb-4">
                <Sparkles className="w-8 h-8" />
              </div>
              <h4 className="text-base font-bold text-slate-800 dark:text-slate-200 font-display">{st('waitingInput')}</h4>
              <p className="text-xs text-slate-500 mt-2 max-w-sm leading-relaxed">
                {st('scanSubtitle')}
              </p>
            </div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
};
