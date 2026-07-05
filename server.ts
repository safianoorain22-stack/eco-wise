import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

// Load environment variables from .env
dotenv.config();

// Fallback to load .env.example if key is not defined in process.env
if (!process.env.GEMINI_API_KEY) {
  dotenv.config({ path: path.join(process.cwd(), ".env.example") });
}

const LOCALIZED_FALLBACKS: Record<string, {
  offTopic: string;
  compost: string;
  plastic: string;
  electronics: string;
  general: string;
}> = {
  en: {
    offTopic: "⚠️ Error: This question is not related to waste management. Please ask a question related to recycling, composting, or upcycling.",
    compost: "🌱 Composting Tip: For perfect composting, maintain a 3:1 ratio of Carbon-rich 'Browns' (dried leaves, cardboard, sawdust) to Nitrogen-rich 'Greens' (food scraps, coffee grounds, green leaves). Keep it moist but not wet, and turn it every 2 weeks to aerate the heap.",
    plastic: "♻️ Plastic Recycling: Only certain plastics are easily recyclable. Check the resin code on the bottom: plastics #1 (PET - soda bottles) and #2 (HDPE - milk jugs) are accepted almost everywhere. Plastics #3 (PVC), #4 (LDPE), #5 (PP), #6 (PS), and #7 (Other) usually require specialized facilities.",
    electronics: "🔌 Electronic Waste (E-waste): E-waste like old smartphones, chargers, and batteries contains hazardous chemicals such as lead, cadmium, and lithium. Never dispose of them in general trash. Please drop them off at a local certified e-waste recycler or request a pickup on our Pickup page.",
    general: "♻️ General Waste Sorting: Keeping materials separated at the source is the key to circular recycling. Ensure paper and cardboard are clean and dry, wash food containers before placing them in the recycling bin, and keep organic waste separate for composting."
  },
  hi: {
    offTopic: "⚠️ त्रुटि: यह प्रश्न कचरा प्रबंधन से संबंधित नहीं है। कृपया रीसाइक्लिंग, खाद बनाने या कचरा प्रबंधन से संबंधित प्रश्न पूछें।",
    compost: "🌱 खाद बनाने की सलाह: सही खाद के लिए, कार्बन युक्त 'सूखे कचरे' (सूखे पत्ते, गत्ता, बुरादा) और नाइट्रोजन युक्त 'गीले कचरे' (फलों/सब्जियों के छिलके, बची चाय पत्ती) का 3:1 का अनुपात बनाए रखें। इसे नम रखें और हवा के संचार के लिए हर 2 सप्ताह में पलटें।",
    plastic: "♻️ प्लास्टिक रीसाइक्लिंग: केवल कुछ प्लास्टिक ही आसानी से पुनर्चक्रित किए जा सकते हैं। नीचे दिए गए कोड को देखें: #1 (PET - पानी की बोतलें) और #2 (HDPE) लगभग हर जगह स्वीकार किए जाते हैं। #3 (PVC) और #6 (PS) जैसे प्लास्टिक हानिकारक होते हैं और इन्हें विशेष केंद्रों में भेजना चाहिए।",
    electronics: "🔌 इलेक्ट्रॉनिक कचरा (ई-कचरा): पुराने फोन, चार्जर और बैटरियों में सीसा, कैडमियम और लिथियम जैसे खतरनाक रसायन होते हैं। इन्हें कभी भी सामान्य कचरे में न फेंकें। स्थानीय प्रमाणित ई-कचरा संग्रह केंद्र में जमा करें या हमारे पिकअप विकल्प का उपयोग करें।",
    general: "♻️ कचरा छँटाई: रीसाइक्लिंग को सफल बनाने के लिए कचरे को स्रोत पर ही अलग करना महत्वपूर्ण है। सुनिश्चित करें कि कागज और कार्डबोर्ड साफ और सूखे हों, रीसाइक्लिंग डिब्बे में डालने से पहले डिब्बों को धो लें, और जैविक कचरे को अलग रखें।"
  },
  te: {
    offTopic: "⚠️ నన్ను క్షమించండి, ఎకోవైజ్ సర్క్యులర్ వేస్ట్ కోచ్‌గా నా నైపుణ్యం కేవలం వ్యర్థాల నిర్వహణ, రీసైక్లింగ్, కంపోస్టింగ్, మరియు పర్యావరణ స్థిరత్వానికి మాత్రమే పరిమితం చేయబడింది. దయచేసి వీటికి సంబంధించిన ప్రశ్నలు అడగండి!",
    compost: "🌱 కంపోస్టింగ్ చిట్కా: ఉత్తమ కంపోస్ట్ కోసం, కార్బన్ అధికంగా ఉండే 'ఎండిన ఆకులు, కార్డ్‌బోర్డ్' మరియు నైట్రోజన్ అధికంగా ఉండే 'ఆహార వ్యర్థాలు, కాఫీ పొడి' ని 3:1 నిష్పత్తిలో కలపండి. తేమగా ఉంచండి మరియు గాలి ఆడేలా ప్రతి 2 వారాలకు ఒకసారి తిరగేయండి.",
    plastic: "♻️ ప్లాస్టిక్ రీసైక్లింగ్: కొన్ని రకాల ప్లాస్టిక్‌లు మాత్రమే సులభంగా రీసైకిల్ అవుతాయి. ప్లాస్టిక్ కింద ఉండే రీసైక్లింగ్ కోడ్‌ని చూడండి: #1 (PET - వాటర్ బాటిల్స్) మరియు #2 (HDPE) అన్ని చోట్ల రీసైకిల్ అవుతాయి. మిగతా వాటిని ప్రత్యేక రీసైక్లింగ్ కేంద్రాలకు పంపాలి.",
    electronics: "🔌 ఎలక్ట్రానిక్ వ్యర్థాలు (ఈ-వేస్ట్): పాత మొబైల్స్, ఛార్జర్లు, బ్యాటరీలలో సీసం, కాడ్మియం, లిథియం వంటి ప్రమాదకర రసాయనాలు ఉంటాయి. వీటిని సాధారణ చెత్తలో వేయకండి. స్థానిక సర్టిఫైడ్ ఈ-వేస్ట్ రీసైక్లర్‌కు ఇవ్వండి లేదా మా పికప్ సేవను ఉపయోగించండి.",
    general: "♻️ వ్యర్థాల వర్గీకరణ: ప్లాస్టిక్, కాగితం మరియు తడి చెత్తను విడివిడిగా ఉంచడం వల్ల రీసైక్లింగ్ సులభమవుతుంది. రీసైక్లింగ్ బిన్‌లో వేసే ముందు ఆహార డబ్బాలను శుభ్రంగా కడగండి."
  },
  ta: {
    offTopic: "⚠️ பிழை: இந்தக் கேள்வி கழிவு மேலாண்மைடன் தொடர்புடையது அல்ல. தயவுசெய்து மறுசுழற்சி, உரம் தயாரிப்பு அல்லது கழிவு மேலாண்மை தொடர்பான கேள்வியைக் கேளுங்கள்.",
    compost: "🌱 உரம் தயாரிப்பு: சிறந்த உரத்திற்கு, காய்ந்த இலைகள், அட்டைப் பெட்டி (கார்பன்) மற்றும் உணவு கழிவுகள் (நைட்ரஜன்) ஆகியவற்றை 3:1 என்ற விகிதத்தில் கலக்கவும். மிதமான ஈரப்பதத்துடன் வைத்திருங்கள் மற்றும் காற்றோட்டத்திற்காக 2 வாரங்களுக்கு ஒருமுறை கிளறி விடுங்கள்.",
    plastic: "♻️ பிளாஸ்டிக் மறுசுழற்சி: சில பிளாஸ்டிக்குகள் மட்டுமே எளிதில் மறுசுழற்சி செய்யப்படுகின்றன. அடிப்பகுதியில் உள்ள குறியீட்டைப் பார்க்கவும்: #1 (PET) மற்றும் #2 (HDPE) ஆகியவை பரவலาก ứng மறுசுழற்சி செய்யப்படுகின்றன. பிற பிளாஸ்டிக்குகளை சிறப்பு மையங்களில் ஒப்படைக்க வேண்டும்.",
    electronics: "🔌 மின்னணுக் கழிவுகள் (E-waste): பழைய போன்கள், சார்ஜர்கள் மற்றும் பேட்டரிகளில் ஈயம் மற்றும் லித்தியம் போன்ற அபாயகரமான பொருட்கள் உள்ளன. இவற்றை சாதாரண குப்பையில் போடாமல், சான்றளிக்கப்பட்ட மின்னணு கழிவு மையங்களில் ஒப்படைக்கவும்.",
    general: "♻️ பொது குப்பை பிரிப்பு: கழிவுகளை அவற்றின் மூலத்திலேயே பிரிப்பது மறுசுழற்சிக்கு மிக முக்கியம். காகிதம் மற்றும் அட்டைகளை சுத்தமாகவும் உலர்ந்ததாகவும் வைத்திருங்கள், உணவுப் பாத்திரங்களை மறுசுழற்சி தொட்டியில் போடும் முன் கழுவவும்."
  },
  kn: {
    offTopic: "⚠️ ದೋಷ: ಈ ಪ್ರಶ್ನೆಯು ತ್ಯಾಜ್ಯ ನಿರ್ವಹಣೆಗೆ ಸಂಬಂಧಿಸಿದ್ದಲ್ಲ. ದಯವಿಟ್ಟು ಮರುಬಳಕೆ, ಕಾಂಪೋಸ್ಟ್ ಅಥವಾ ತ್ಯಾಜ್ಯ ನಿರ್ವಹಣೆಗೆ ಸಂಬಂಧಿಸಿದ ಪ್ರಶ್ನೆಯನ್ನು ಕೇಳಿ.",
    compost: "🌱 ಕಾಂಪೋಸ್ಟ್ ಸಲಹೆ: ಅತ್ಯುತ್ತಮ ಕಾಂಪೋಸ್ಟ್‌ಗಾಗಿ ಒಣಗಿದ ಎಲೆಗಳು ಮತ್ತು ಕಾರ್ಡ್‌ಬೋರ್ಡ್ (ಕಾರ್ಬನ್) ಹಾಗೂ ಆಹಾರದ ತ್ಯಾಜ್ಯವನ್ನು (ಸಾರಜನಕ) 3:1 ಅನುಪಾತದಲ್ಲಿ ಮಿಶ್ರಣ ಮಾಡಿ. ಮಿಶ್ರಣವನ್ನು ತೇವವಾಗಿರಿಸಿ ಮತ್ತು 2 ವಾರಕ್ಕೊಮ್ಮೆ ಕೈಯಾಡಿಸಿ.",
    plastic: "♻️ ಪ್ಲಾಸ್ಟಿಕ್ ಮರುಬಳಕೆ: ಕೆಲವು ಪ್ಲಾಸ್ಟಿಕ್‌ಗಳನ್ನು ಮಾತ್ರ ಸುಲಭವಾಗಿ ಮರುಬಳಕೆ ಮಾಡಬಹುದು. ಕೆಳಭಾಗದಲ್ಲಿರುವ ಕೋಡ್ ನೋಡಿ: #1 (PET - ವಾಟರ್ ಬಾಟಲಿಗಳು) ಮತ್ತು #2 (HDPE) ಮರುಬಳಕೆಗೆ ಯೋಗ್ಯವಾಗಿವೆ. ಇನ್ನುಳಿದವುಗಳನ್ನು ವಿಶೇಷ ಕೇಂದ್ರಗಳಿಗೆ ತಲುಪಿಸಿ.",
    electronics: "🔌 ಇ-ತ್ಯಾಜ್ಯ (E-waste): ಹಳೆಯ ಫೋನ್‌ಗಳು, ಚಾರ್ಜರ್‌ಗಳು ಮತ್ತು ಬ್ಯಾಟರಿಗಳಲ್ಲಿ ಸೀಸ ಹಾಗೂ ಲಿಥಿಯಂನಂತಹ ಅಪಾಯಕಾರಿ ರಾಸಾಯನಿಕಗಳಿರುತ್ತವೆ. ಇವುಗಳನ್ನು ಕಸದ ಬುಟ್ಟಿಗೆ ಹಾಕದೆ, ಪ್ರಮಾಣೀಕೃತ ಇ-ತ್ಯಾಜ್ಯ ಸಂಗ್ರಹಕರಿಗೆ ನೀಡಿ.",
    general: "♻️ ಕಸ ವಿಂಗಡಣೆ: ಕಸವನ್ನು ವಿಂಗಡಿಸುವುದು ಮರುಬಳಕೆಯನ್ನು ಸುಲಭಗೊಳಿಸುತ್ತದೆ. ಕಾಗದ ಮತ್ತು ಕಾರ್ಡ್‌ಬೋರ್ಡ್‌ಗಳನ್ನು ಒಣದಾಗಿರಿಸಿ, ಮರುಬಳಕೆ ಡಬ್ಬಿಗೆ ಹಾಕುವ ಮೊದಲು ಪ್ಲಾಸ್ಟಿಕ್ ಬಾಟಲಿಗಳನ್ನು ತೊಳೆದುಕೊಳ್ಳಿ."
  },
  ml: {
    offTopic: "⚠️ പിശക്: ഈ ചോദ്യം മാലിന്യ സംസ്കരണവുമായി ബന്ധപ്പെട്ടതല്ല. ദയവായി റീസൈക്ലിംഗ്, കമ്പോസ്റ്റിംഗ് അല്ലെങ്കിൽ മാലിന്യ സംസ്കരണവുമായി ബന്ധപ്പെട്ട ഒരു ചോദ്യം ചോദിക്കുക.",
    compost: "🌱 കമ്പോസ്റ്റിംഗ് ടിപ്പ്: മികച്ച കമ്പോസ്റ്റിനായി ഉണങ്ങിയ ഇലകൾ, പേപ്പർ (കാർബൺ) എന്നിവയും ജൈവ മാലിന്യങ്ങളും (നൈട്രജൻ) 3:1 അനുപാതത്തിൽ ചേർക്കുക. ഈർപ്പം നിലനിർത്തുകയും രണ്ടാഴ്ചയിലൊരിക്കൽ ഇളക്കി കൊടുക്കുകയും ചെയ്യുക.",
    plastic: "♻️ പ്ലാസ്റ്റിക് പുനരുപയോഗം: ചില പ്ലാസ്റ്റിക്കുകൾ മാത്രമേ എളുപ്പത്തിൽ റീസൈക്കിൾ ചെയ്യാൻ കഴിയൂ. അടിഭാഗത്തെ കോഡ് പരിശോധിക്കുക: #1 (PET), #2 (HDPE) എന്നിവ മിക്കയിടത്തും സ്വീകരിക്കുന്നു. മറ്റുള്ളവ പ്രത്യേക കേന്ദ്രങ്ങളിൽ നൽകുക.",
    electronics: "🔌 ഇ-മാലിന്യങ്ങൾ (E-waste): പഴയ ഫോണുകൾ, ചാർജറുകൾ, ബാറ്ററികൾ എന്നിവയിൽ ഈയം, ലിഥിയം തുടങ്ങിയ അപകടകരമായ രാസവസ്തുക്കളുണ്ട്. ഇവ സാധാരണ കുപ്പത്തൊട്ടിയിൽ ഇടാതെ ഇ-മാലിന്യ ശേഖരണ കേന്ദ്രങ്ങളിൽ എത്തിക്കുക.",
    general: "♻️ മാലിന്യ വർഗ്ഗീകരണം: മാലിന്യങ്ങൾ ഉറവിടത്തിൽ തന്നെ തരംതിരിക്കുന്നത് പുനരുപയോഗം എളുപ്പമാക്കുന്നു. പേപ്പറും കാർഡ്ബോർഡും ഈർപ്പമില്ലാതെ സൂക്ഷിക്കുക, പാത്രങ്ങൾ കഴുകിയ ശേഷം റീസൈക്കിൾ ബിന്നിലേക്ക് മാറ്റുക."
  },
  fr: {
    offTopic: "⚠️ Erreur: Cette question n'est pas liée à la gestion des déchets. Veuillez poser une question sur le recyclage, le compostage ou la gestion des déchets.",
    compost: "🌱 Conseil Compost: Maintenez un ratio de 3:1 de matières brunes (feuilles mortes, carton) riches en carbone pour 1 part de matières vertes (restes de cuisine, marc de café) riches en azote. Remuez toutes les 2 semaines.",
    plastic: "♻️ Recyclage du Plastique: Seuls certains plastiques sont faciles à recycler. Les codes de résine #1 (PET) et #2 (HDPE) sont acceptés presque partout. Les autres nécessitent des filières spécifiques.",
    electronics: "🔌 Déchets Électroniques: Les téléphones, chargeurs et piles contiennent des métaux lourds (plomb, lithium, cadmium). Ne les jetez jamais à la poubelle. Déposez-les dans un point de collecte certifié.",
    general: "♻️ Tri des Déchets: Séparer les déchets à la source est la clé. Veillez à ce que le papier et le carton soient propres et secs, et rincez les emballages avant de les mettre au recyclage."
  },
  es: {
    offTopic: "⚠️ Error: Esta pregunta no está relacionada con la gestión de residuos. Por favor, haz una pregunta relacionada con el reciclaje, compostaje o gestión de residuos.",
    compost: "🌱 Consejo de Compostaje: Mantén una proporción de 3:1 de 'marrones' (hojas secas, cartón) ricos en carbono por cada parte de 'verdes' (restos de comida, posos de café) ricos en nitrógeno. Remueve cada 2 semanas.",
    plastic: "♻️ Reciclaje de Plástico: Solo algunos plásticos se reciclan fácilmente. Los códigos de resina #1 (PET) y #2 (HDPE) se aceptan en casi todas partes. Los otros requieren centros especializados.",
    electronics: "🔌 Residuos Electrónicos: Los teléfonos, cargadores y baterías contienen metales pesados como plomo y litio. Nunca los tires a la basura general. Llévalos a un punto de recogida autorizado.",
    general: "♻️ Separación de Residuos: Separar los materiales en el origen es la clave del reciclaje. Asegúrate de que el papel y cartón estén secos, y enjuaga los envases antes de reciclarlos."
  }
};

const LOCALIZED_SCAN_FALLBACKS: Record<string, any[]> = {
  en: [
    {
      itemName: "Aluminium Beverage Can",
      category: "Metal Waste",
      material: "Aluminium 3004 alloy",
      confidence: 95,
      bestAction: "recycle",
      co2Saved: 0.18,
      points: 40,
      why: "[Live API Quota Exceeded • Local Fallback Scan] Recycling aluminium saves 95% of the energy required to make new aluminium from raw bauxite ore, significantly reducing greenhouse emissions.",
      steps: [
        "Rinse out any residual liquid from the can.",
        "Slightly crush the can to conserve space in your recycling bin.",
        "Place it inside the designated metal or dry recyclables bin."
      ]
    },
    {
      itemName: "Plastic Soda Bottle",
      category: "Plastic Waste",
      material: "Polyethylene Terephthalate (PET-1)",
      confidence: 92,
      bestAction: "recycle",
      co2Saved: 0.08,
      points: 30,
      why: "[Live API Quota Exceeded • Local Fallback Scan] PET plastic is highly recyclable and can be spun into polyester fibers for clothing or remade into new clean food containers.",
      steps: [
        "Empty any remaining water.",
        "Crush the bottle and screw the cap back on (caps are recyclable too!).",
        "Place it in the plastics/dry recyclables bin."
      ]
    },
    {
      itemName: "Organic Banana Peel",
      category: "Food / Organic Waste",
      material: "Organic biomass (potassium-rich cellulose)",
      confidence: 97,
      bestAction: "compost",
      co2Saved: 0.12,
      points: 25,
      why: "[Live API Quota Exceeded • Local Fallback Scan] Composting organic matter prevents anaerobic decomposition in landfills, which releases methane—a greenhouse gas 25x more potent than CO2.",
      steps: [
        "Remove any plastic stickers or labels from the peel.",
        "Toss the banana peel directly into your organic composting bin or backyard pile.",
        "Cover with dry leaves or cardboard to balance moisture."
      ]
    }
  ],
  hi: [
    {
      itemName: "एल्यूमिनियम पेय कैन",
      category: "धातु कचरा (Metal Waste)",
      material: "एल्यूमिनियम 3004 मिश्र धातु",
      confidence: 95,
      bestAction: "recycle",
      co2Saved: 0.18,
      points: 40,
      why: "[लाइव एपीआई कोटा पूर्ण • स्थानीय बैकअप स्कैन] एल्यूमीनियम के पुनर्चक्रण से नई धातु बनाने के लिए आवश्यक ऊर्जा का 95% बचता है, जिससे ग्रीनहाउस गैस उत्सर्जन में भारी कमी आती है।",
      steps: [
        "कैन से बचे हुए तरल पदार्थ को धो लें।",
        "रीसाइक्लिंग बिन में जगह बचाने के लिए कैन को थोड़ा कुचल दें।",
        "इसे निर्दिष्ट धातु या सूखे रीसाइक्लिंग बिन में रखें।"
      ]
    },
    {
      itemName: "प्लास्टिक सोडा बोतल",
      category: "प्लास्टिक कचरा (Plastic Waste)",
      material: "पॉलीइथाइलीन टेरेफ्थेलेट (PET-1)",
      confidence: 92,
      bestAction: "recycle",
      co2Saved: 0.08,
      points: 30,
      why: "[लाइव एपीआई कोटा पूर्ण • स्थानीय बैकअप स्कैन] पीईटी प्लास्टिक अत्यधिक रीसाइक्लिंग योग्य है और इसे कपड़ों के लिए पॉलिएस्टर फाइबर में काता जा सकता है या नए स्वच्छ खाद्य कंटेनरों में बदला जा सकता है।",
      steps: [
        "बचा हुआ पानी या सोडा खाली करें।",
        "बोतल को दबाकर पिचका दें और ढक्कन वापस लगा दें (ढक्कन भी रीसाइकिल करने योग्य हैं)।",
        "इसे प्लास्टिक/सूखे कचरे के डिब्बे में डालें।"
      ]
    },
    {
      itemName: "केले का जैविक छिलका",
      category: "खाद्य और जैविक कचरा (Food / Organic Waste)",
      material: "जैविक बायोमास (पोटेशियम युक्त सेल्यूलोज)",
      confidence: 97,
      bestAction: "compost",
      co2Saved: 0.12,
      points: 25,
      why: "[लाइव एपीआई कोटा पूर्ण • स्थानीय बैकअप स्कैन] जैविक कचरे से खाद बनाने से लैंडफिल में हानिकारक मीथेन गैस उत्पन्न नहीं होती, जो CO2 की तुलना में पर्यावरण को 25 गुना अधिक नुकसान पहुंचाती है।",
      steps: [
        "छिलके से किसी भी प्लास्टिक स्टिकर या लेबल को हटा दें।",
        "केले के छिलके को सीधे अपने जैविक खाद के डिब्बे या बगीचे के गड्ढे में डालें।",
        "नमी को संतुलित करने के लिए सूखी पत्तियों या गत्ते से ढक दें।"
      ]
    }
  ],
  te: [
    {
      itemName: "అల్యూమినియం పానీయం క్యాన్",
      category: "మెటల్ వ్యర్థాలు (Metal Waste)",
      material: "అల్యూమినియం 3004 మిశ్రమం",
      confidence: 95,
      bestAction: "recycle",
      co2Saved: 0.18,
      points: 40,
      why: "[లైవ్ API పరిమితి ముగిసింది • లోకల్ స్కాన్] అల్యూమినియంను రీసైకిల్ చేయడం వల్ల కొత్త అల్యూమినియం తయారీకి అవసరమైన శక్తిలో 95% ఆదా అవుతుంది, ఇది పర్యావరణ కాలుష్యాన్ని బాగా తగ్గిస్తుంది.",
      steps: [
        "క్యాన్ నుండి మిగిలిపోయిన ద్రవాన్ని పూర్తిగా కడగాలి.",
        "స్థలాన్ని ఆదా చేయడానికి క్యాన్‌ను కొద్దిగా నొక్కండి (చిదమండి).",
        "దీనిని లోహాలు లేదా పొడి రీసైక్లింగ్ డబ్బాలో వేయండి."
      ]
    },
    {
      itemName: "ప్లాస్టిక్ సోడా బాటిల్",
      category: "ప్లాస్టిక్ వ్యర్థాలు (Plastic Waste)",
      material: "పాలిథిలిన్ టెరెఫ్తాలేట్ (PET-1)",
      confidence: 92,
      bestAction: "recycle",
      co2Saved: 0.08,
      points: 30,
      why: "[లైవ్ API పరిమితి ముగిసింది • లోకల్ స్కాన్] PET ప్లాస్టిక్ అధికంగా రీసైకిల్ చేయదగినది, దీనితో బట్టల కోసం పాలిస్టర్ దారాలను తయారు చేయవచ్చు.",
      steps: [
        "మిగిలిన నీటిని ఖాళీ చేయండి.",
        "బాటిల్‌ను నలిపేసి క్యాప్ మళ్లీ బిగించండి (క్యాప్స్ కూడా రీసైకిల్ అవుతాయి).",
        "ప్లాస్టిక్/పొడి రీసైక్లింగ్ డబ్బాలో వేయండి."
      ]
    },
    {
      itemName: "అరటి తొక్క (ఆర్గానిక్)",
      category: "ఆహార వ్యర్థాలు (Food / Organic Waste)",
      material: "సేంద్రీయ బయోమాస్ (పొటాషియం సమృద్ధిగా ఉన్న సెల్యులోజ్)",
      confidence: 97,
      bestAction: "compost",
      co2Saved: 0.12,
      points: 25,
      why: "[లైవ్ API పరిమితి ముగిసింది • లోకల్ స్కాన్] అరటి తొక్కలను కంపోస్ట్ చేయడం వల్ల ల్యాండ్‌ఫిల్‌లలో గ్రీన్‌హౌస్ వాయువైన मीథేన్ ఉత్పత్తి కాకుండా నిరోధించవచ్చు.",
      steps: [
        "తొక్కపై ఉన్న ప్లాస్టిక్ స్టిక్కర్లను తొలగించండి.",
        "అరటి తొక్కను నేరుగా మీ సేంద్రీయ కంపోస్ట్ డబ్బా లేదా తోటలో వేయండి.",
        "తేమను సమతుల్యం చేయడానికి ఎండిన ఆకులతో కప్పండి."
      ]
    }
  ],
  ta: [
    {
      itemName: "அலுமினிய பான கேன்",
      category: "உலோகக் கழிவு (Metal Waste)",
      material: "அலுமினியம் 3004 கலவை",
      confidence: 95,
      bestAction: "recycle",
      co2Saved: 0.18,
      points: 40,
      why: "[அதிவேக வரம்பு • உள்ளூர் ஸ்கேன்] அலுமினியத்தை மறுசுழற்சி செய்வது புதிய அலுமினியத்தை தயாரிப்பதற்கான ஆற்றலில் 95% ஐ சேமிக்கிறது, ಇದು பசுமை இல்ல வாயு உமிழ்வைக் குறைக்கிறது.",
      steps: [
        "கேனில் உள்ள எஞ்சிய திரவத்தை கழுவவும்.",
        "இடத்தை சேமிக்க கேனை சிறிது நசுக்கவும்.",
        "இதனை உலோகக் குப்பைத் தொட்டியில் போடவும்."
      ]
    },
    {
      itemName: "பிளாஸ்டிக் சோடா பாட்டில்",
      category: "பிளாஸ்டிக் கழிவு (Plastic Waste)",
      material: "பாலியெதிலீன் டெரெப்தாலேட் (PET-1)",
      confidence: 92,
      bestAction: "recycle",
      co2Saved: 0.08,
      points: 30,
      why: "[அதிவேக வரம்பு • உள்ளூர் ஸ்கேன்] பிஇடி பிளாஸ்டிக் மிகவும் மறுசுழற்சி செய்யக்கூடியது மற்றும் உடைகளுக்கான பாலியஸ்டர் நூலாக மாற்றப்படலாம்.",
      steps: [
        "பாட்டிலில் உள்ள எஞ்சிய நீரை வெளியேற்றவும்.",
        "பாட்டிலை நசுக்கி மூடியை மீண்டும் போடவும் (மூடிகளும் மறுசுழற்சி செய்யக்கூடியவை).",
        "இதனை பிளாஸ்டிக் மறுசுழற்சி தொட்டியில் போடவும்."
      ]
    },
    {
      itemName: "காய்கறி/வாழைப்பழத் தோல் (இயற்கை)",
      category: "உணவूक் கழிவு (Food / Organic Waste)",
      material: "கரிம பயோമാஸ் (பொட்டாசியம் நிறைந்த செல்லுலோஸ்)",
      confidence: 97,
      bestAction: "compost",
      co2Saved: 0.12,
      points: 25,
      why: "[அதிவேக வரம்பு • உள்ளூர் ஸ்கேன்] கரிம கழிவுகளை உரமாக மாற்றுவது குப்பை கிடங்குகளில் இருந்து வெளியேறும் மீத்தேன் வாயுவைத் தடுக்கிறது.",
      steps: [
        "தோலில் ஒட்டப்பட்டுள்ள பிளாஸ்டிக் ஸ்டிக்கர்களை அகற்றவும்.",
        "வாழைப்பழத் தோலை நேரடியாக உரத்தொட்டியில் போடவும்.",
        "ஈரப்பதத்தை சமப்படுத்த காய்ந்த இலைகளால் மூடவும்."
      ]
    }
  ],
  kn: [
    {
      itemName: "ಅಲ್ಯೂಮಿನಿಯಂ ಪಾನೀಯ ಕ್ಯಾನ್",
      category: "ಲೋಹದ ತ್ಯಾಜ್ಯ (Metal Waste)",
      material: "ಅಲ್ಯೂಮಿನಿಯಂ 3004 ಮಿಶ್ರಲೋಹ",
      confidence: 95,
      bestAction: "recycle",
      co2Saved: 0.18,
      points: 40,
      why: "[ಲೈವ್ ಕೋಟಾ ಮೀರಿದೆ • ಸ್ಥಳೀಯ ಸ್ಕ್ಯಾನ್] ಅಲ್ಯೂಮಿನಿಯಂ ಅನ್ನು ಮರುಬಳಕೆ ಮಾಡುವುದರಿಂದ ಶೇ.95 ರಷ್ಟು ಶಕ್ತಿ ಉಳಿತಾಯವಾಗುತ್ತದೆ ಮತ್ತು ಪರಿಸರ ಮಾಲಿನ್ಯ ಗಣನೀಯವಾಗಿ ಕಡಿಮೆಯಾಗುತ್ತದೆ.",
      steps: [
        "ಕ್ಯಾನ್‌ನಿಂದ ಉಳಿದ ದ್ರವವನ್ನು ತೊಳೆದು ಸ್ವಚ್ಛಗೊಳಿಸಿ.",
        "ಜಾಗ ಉಳಿಸಲು ಕ್ಯಾನ್ ಅನ್ನು ಸ್ವಲ್ಪ ಜಜ್ಜಿ.",
        "ಇದನ್ನು ಲೋಹದ ತ್ಯಾಜ್ಯ ಸಂಗ್ರಹಕದಲ್ಲಿ ಹಾಕಿ."
      ]
    },
    {
      itemName: "ಪ್ಲಾಸ್ಟಿಕ್ ಸೋಡಾ ಬಾಟಲಿ",
      category: "ಪ್ಲಾಸ್ಟಿಕ್ ತ್ಯಾಜ್ಯ (Plastic Waste)",
      material: "ಪಾಲಿಥಿಲಿನ್ ಟೆರೆಫ್ತಾಲೇಟ್ (PET-1)",
      confidence: 92,
      bestAction: "recycle",
      co2Saved: 0.08,
      points: 30,
      why: "[ಲೈವ್ ಕೋಟಾ ಮೀರಿದೆ • ಸ್ಥಳೀಯ ಸ್ಕ್ಯಾನ್] PET ಪ್ಲಾಸ್ಟಿಕ್ ಸುಲಭವಾಗಿ ಮರುಬಳಕೆಯಾಗಬಹುದು ಮತ್ತು ಇದನ್ನು ಬಟ್ಟೆ ತಯಾರಿಸಲು ಬೇಕಾಗುವ ನೂಲಾಗಿ ಬಳಸಬಹುದು.",
      steps: [
        "ಬಾಟಲಿಯನ್ನು ಸಂಪೂರ್ಣ ಖಾಲಿ ಮಾಡಿ.",
        "ಬಾಟಲಿಯನ್ನು ಹಿಸುಕಿ ಮುಚ್ಚಳವನ್ನು ಮತ್ತೆ ಹಾಕಿ (ಮುಚ್ಚಳಗಳೂ ಮರುಬಳಕೆಯಾಗುತ್ತವೆ).",
        "ಪ್ಲಾಸ್ಟಿಕ್ ಕಸದ ಬುಟ್ಟಿಯಲ್ಲಿ ಹಾಕಿ."
      ]
    },
    {
      itemName: "ಅರಳೆ ಹಣ್ಣಿನ ಸಿಪ್ಪೆ (ಸಾವಯವ)",
      category: "ಆಹಾರ ತ್ಯಾಜ್ಯ (Food / Organic Waste)",
      material: "ಸಾವಯವ ಬಯೋಮಾಸ್ (ಪೊಟ್ಯಾಸಿಯಮ್ ಭರಿತ ಸೆಲ್ಯುಲೋಸ್)",
      confidence: 97,
      bestAction: "compost",
      co2Saved: 0.12,
      points: 25,
      why: "[ಲೈವ್ ಕೋಟಾ ಮೀರಿದೆ • ಸ್ಥಳೀಯ ಸ್ಕ್ಯಾನ್] ಸಾವಯವ ತ್ಯಾಜ್ಯದಿಂದ ಗೊಬ್ಬರ ತಯಾರಿಸುವುದರಿಂದ ಭೂಮಿಯಲ್ಲಿ ಬಿಡುಗಡೆಯಾಗುವ ಅಪಾಯಕಾರಿ ಮೀಥೇನ್ ಅನಿಲವನ್ನು ತಡೆಯಬಹುದು.",
      steps: [
        "ಸಿಪ್ಪೆಯ ಮೇಲಿರುವ ಪ್ಲಾಸ್ಟಿಕ್ ಸ್ಟಿಕ್ಕರ್‌ಗಳನ್ನು ತೆಗೆಯಿರಿ.",
        "ಸಿಪ್ಪೆಯನ್ನು ನೇರವಾಗಿ ಗೊಬ್ಬರದ ಹೊಂಡಕ್ಕೆ ಹಾಕಿ.",
        "ಒಣಗಿದ ಎಲೆಗಳಿಂದ ಮುಚ್ಚಿ."
      ]
    }
  ],
  ml: [
    {
      itemName: "അലുമിനിയം ഡ്രിങ്ക് കാൻ",
      category: "മെറ്റൽ വേസ്റ്റ് (Metal Waste)",
      material: "അലുമിനിയം 3004 അലോയ്",
      confidence: 95,
      bestAction: "recycle",
      co2Saved: 0.18,
      points: 40,
      why: "[പരിധി കഴിഞ്ഞു • ലോക്കൽ സ്കാൻ] അലുമിനിയം റീസൈക്കിൾ ചെയ്യുന്നത് പുതിയ അലുമിനിയം ഉണ്ടാക്കാൻ വേണ്ട ഊർജ്ജത്തിന്റെ 95% ലാഭിക്കുന്നു, പരിസ്ഥിതി മലിനീകരണം കുറക്കുന്നു.",
      steps: [
        "കാനിലുള്ള ദ്രാവകം കഴുകി വൃത്തിയാക്കുക.",
        "സ്ഥലം ലാഭിക്കാൻ കാൻ ചെറുതായി അമർത്തുക.",
        "നിശ്ചിത മെറ്റൽ ബിന്നിൽ നിക്ഷേപിക്കുക."
      ]
    },
    {
      itemName: "പ്ലാസ്റ്റിക് സോഡാ കുപ്പി",
      category: "പ്ലാസ്റ്റിക് വേസ്റ്റ് (Plastic Waste)",
      material: "പോളിത്തിലീൻ ടെറഫ്താലേറ്റ് (PET-1)",
      confidence: 92,
      bestAction: "recycle",
      co2Saved: 0.08,
      points: 30,
      why: "[പരിധി കഴിഞ്ഞു • ലോക്കൽ സ്കാൻ] PET പ്ലാസ്റ്റിക് റീസൈക്കിൾ ചെയ്ത് വസ്ത്രങ്ങൾ ഉണ്ടാക്കാനുള്ള പോളിസ്റ്റർ നൂലാക്കി മാറ്റാൻ സാധിക്കും.",
      steps: [
        "കുപ്പിയിലെ വെള്ളം പൂർണ്ണമായി കളയുക.",
        "കുപ്പി അമർത്തി അടപ്പ് വീണ്ടും ഇടുക (അടപ്പും റീസൈക്കിൾ ചെയ്യാം).",
        "പ്ലാസ്റ്റിക് റീസൈക്ലിംഗ് ബിന്നിലേക്ക് മാറ്റുക."
      ]
    },
    {
      itemName: "ജൈവ വാഴപ്പഴ തൊലി",
      category: "ഭക്ഷണ വേസ്റ്റ് (Food / Organic Waste)",
      material: "ജൈവ ബയോമാസ് (പൊട്ടാസ്യം അടങ്ങിയ സെല്ലുലോസ്)",
      confidence: 97,
      bestAction: "compost",
      co2Saved: 0.12,
      points: 25,
      why: "[പരിധി കഴിഞ്ഞു • ലോക്കൽ സ്കാൻ] ജൈവമാലിന്യങ്ങളിൽ നിന്ന് കമ്പോസ്റ്റ് ഉണ്ടാക്കുന്നത് മീഥേൻ വാതകം പുറത്തുവിടുന്നത് തടയാൻ സഹായിക്കുന്നു.",
      steps: [
        "തൊലിയിലെ പ്ലാസ്റ്റിക് സ്റ്റിക്കറുകൾ മാറ്റുക.",
        "നേരിട്ട് കമ്പോസ്റ്റ് ബിന്നിലോ വളക്കുഴിയിലോ നിക്ഷേപിക്കുക.",
        "ഉണങ്ങിയ ഇലകൾ കൊണ്ട് മൂടുക."
      ]
    }
  ],
  fr: [
    {
      itemName: "Cannette de boisson en aluminium",
      category: "Déchets métalliques (Metal Waste)",
      material: "Alliage d'aluminium 3004",
      confidence: 95,
      bestAction: "recycle",
      co2Saved: 0.18,
      points: 40,
      why: "[Quota API atteint • Scan de secours local] Recycler l'aluminium permet d'économiser 95% de l'énergie nécessaire à la production de nouvel aluminium.",
      steps: [
        "Rincez tout liquide résiduel de la canette.",
        "Écrasez légèrement la canette pour économiser de l'espace.",
        "Placez-la dans le bac de recyclage des métaux."
      ]
    },
    {
      itemName: "Bouteille de soda en plastique",
      category: "Déchets plastiques (Plastic Waste)",
      material: "Polyéthylène téréphtalate (PET-1)",
      confidence: 92,
      bestAction: "recycle",
      co2Saved: 0.08,
      points: 30,
      why: "[Quota API atteint • Scan de secours local] Le plastique PET est hautement recyclable et peut être transformé en fibres de polyester pour les vêtements.",
      steps: [
        "Visez l'eau ou le soda restant.",
        "Écrasez la bouteille et remettez le bouchon (les bouchons sont également recyclables).",
        "Mettez-la dans le bac de recyclage des plastiques."
      ]
    },
    {
      itemName: "Peau de banane biologique",
      category: "Déchets organiques (Food / Organic Waste)",
      material: "Biomasse organique (cellulose riche en potassium)",
      confidence: 97,
      bestAction: "compost",
      co2Saved: 0.12,
      points: 25,
      why: "[Quota API atteint • Scan de secours local] Le compostage des matières organiques empêche leur décomposition anaérobie et évite la libération de méthane.",
      steps: [
        "Retirez tous les autocollants en plastique de la peau.",
        "Jetez-la directement dans votre composteur ou bac à compost.",
        "Recouvrez de feuilles sèches pour équilibrer l'humidité."
      ]
    }
  ],
  es: [
    {
      itemName: "Lata de bebida de aluminio",
      category: "Residuo metálico (Metal Waste)",
      material: "Aleación de aluminio 3004",
      confidence: 95,
      bestAction: "recycle",
      co2Saved: 0.18,
      points: 40,
      why: "[Límite de API alcanzado • Escaneo de respaldo local] El reciclaje de aluminio ahorra el 95% de la energía necesaria para fabricar aluminio nuevo.",
      steps: [
        "Enjuague cualquier residuo líquido de la lata.",
        "Aplaste ligeramente la lata para ahorrar espacio en el contenedor.",
        "Colóquela en el contenedor de reciclaje de metales."
      ]
    },
    {
      itemName: "Botella de refresco de plástico",
      category: "Residuo plástico (Plastic Waste)",
      material: "Tereftalato de polietileno (PET-1)",
      confidence: 92,
      bestAction: "recycle",
      co2Saved: 0.08,
      points: 30,
      why: "[Límite de API alcanzado • Escaneo de respaldo local] El plástico PET es altamente reciclable y se puede hilar en fibras de poliéster para ropa.",
      steps: [
        "Vacíe el agua o refresco restante.",
        "Aplaste la botella y vuelva a enroscar el tapón (los tapones también se reciclan).",
        "Colóquela en el contenedor de reciclaje de plásticos."
      ]
    },
    {
      itemName: "Cáscara de plátano orgánica",
      category: "Residuo orgánico (Food / Organic Waste)",
      material: "Biomasa orgánica (celulosa rica en potasio)",
      confidence: 97,
      bestAction: "compost",
      co2Saved: 0.12,
      points: 25,
      why: "[Límite de API alcanzado • Escaneo de respaldo local] El compostaje evita la degradación anaeróbica en vertederos, que produce gas metano de efecto invernadero.",
      steps: [
        "Retire cualquier pegatina o etiqueta de plástico de la cáscara.",
        "Eche la cáscara de plátano directamente en su compostadora o pila de compost.",
        "Cubra con hojas secas para equilibrar la humedad."
      ]
    }
  ]
};

function getFallbackTopic(message: string, targetLang: string): 'offTopic' | 'compost' | 'plastic' | 'electronics' | 'general' {
  const msg = message.toLowerCase();

  // Off-topic check: topics completely detached from ecology/materials/compost/waste
  const isAboutCodingOrMathOrGeneral = (
    msg.includes("javascript") || msg.includes("python") || msg.includes("react") || msg.includes("code") ||
    msg.includes("programming") || msg.includes("function") || msg.includes("matrix") || msg.includes("integral") ||
    msg.includes("derivative") || msg.includes("algebra") || msg.includes("calculus") || msg.includes("equation") ||
    msg.includes("solve") || msg.includes("history") || msg.includes("recipe") || msg.includes("joke") ||
    msg.includes("movie") || msg.includes("song") || msg.includes("actor") || msg.includes("politics")
  );

  const containsWasteKeywords = (
    msg.includes("waste") || msg.includes("trash") || msg.includes("garbage") || msg.includes("recycle") ||
    msg.includes("compost") || msg.includes("upcycle") || msg.includes("repair") || msg.includes("plastic") ||
    msg.includes("paper") || msg.includes("bottle") || msg.includes("aluminum") || msg.includes("can") ||
    msg.includes("metal") || msg.includes("electronic") || msg.includes("glass") || msg.includes("cardboard") ||
    msg.includes("food") || msg.includes("organic") || msg.includes("segregat") || msg.includes("dispos") ||
    msg.includes("dump") || msg.includes("bin") || msg.includes("clean") || msg.includes("green") ||
    msg.includes("environ") || msg.includes("sustain") || msg.includes("eco") || msg.includes("karma") ||
    msg.includes("points") || msg.includes("xp") || msg.includes("citrus") || msg.includes("pvc") ||
    msg.includes("denim") || msg.includes("cotton") || msg.includes("battery") || msg.includes("batteries") ||
    msg.includes("phone") || msg.includes("tv") || msg.includes("laptop") || msg.includes("wire") ||
    msg.includes("cord") || msg.includes("cloth") || msg.includes("shirt") || msg.includes("bag") ||
    msg.includes("box") || msg.includes("cup") || msg.includes("mug") || msg.includes("plate") ||
    msg.includes("peel") || msg.includes("residue") || msg.includes("leftover") || msg.includes("e-waste") ||
    msg.includes("soil") || msg.includes("biodegrad") || msg.includes("banana") || msg.includes("apple") ||
    msg.includes("leaf") || msg.includes("leaves") || msg.includes("composting") || msg.includes("recycling") ||
    msg.includes("disposal") || msg.includes("bylaws") || msg.includes("reus") || msg.includes("compo") ||
    // Hindi keywords
    msg.includes("कचरा") || msg.includes("खाद") || msg.includes("रीसाइक्लिंग") || msg.includes("प्लास्टिक") ||
    msg.includes("बोतल") || msg.includes("इलेक्ट्रॉनिक") || msg.includes("सफाई") || msg.includes("पर्यावरण") ||
    msg.includes("रीसाइकल") || msg.includes("सब्जी") || msg.includes("छिलका") || msg.includes("गत्ता") ||
    // Telugu keywords
    msg.includes("చెత్త") || msg.includes("కంపోస్ట్") || msg.includes("రీసైక్లింగ్") || msg.includes("ప్లాస్టిక్") ||
    msg.includes("బాటిల్") || msg.includes("పర్యావరణం") || msg.includes("ఎలక్ట్రానిక్") || msg.includes("ఆకులు") ||
    // Tamil keywords
    msg.includes("குப்பை") || msg.includes("மறுசுழற்சி") || msg.includes("உரம்") || msg.includes("பிளாஸ்டிக்") ||
    msg.includes("பாட்டில்") || msg.includes("சுற்றுச்சூழல்") || msg.includes("மின்சார") || msg.includes("இலை") ||
    // Kannada keywords
    msg.includes("ಕಸ") || msg.includes("ಮರುಬಳಕೆ") || msg.includes("ಕಾಂಪೋಸ್ಟ್") || msg.includes("ಪ್ಲಾಸ್ಟಿಕ್") ||
    msg.includes("ಬಾಟಲಿ") || msg.includes("ಪರಿಸರ") || msg.includes("ಎಲೆಕ್ಟ್ರಾನಿಕ್") ||
    // Malayalam keywords
    msg.includes("മാലിന്യം") || msg.includes("റീസൈക്ലിംഗ്") || msg.includes("കമ്പോസ്റ്റ്") || msg.includes("പ്ലാസ്റ്റിക്") ||
    msg.includes("കുപ്പി") || msg.includes("പരിസ്ഥിതി") || msg.includes("ഇലക്ട്രോണിക്") ||
    // French keywords
    msg.includes("déchet") || msg.includes("recyclage") || msg.includes("compost") || msg.includes("plastique") ||
    msg.includes("bouteille") || msg.includes("environnement") || msg.includes("électronique") || msg.includes("poubelle") ||
    // Spanish keywords
    msg.includes("basura") || msg.includes("reciclaje") || msg.includes("compost") || msg.includes("plástico") ||
    msg.includes("botella") || msg.includes("medio ambiente") || msg.includes("electrónico") || msg.includes("residu")
  );

  if (isAboutCodingOrMathOrGeneral || !containsWasteKeywords) {
    return 'offTopic';
  }

  // Composting
  if (msg.includes("compost") || msg.includes("organic") || msg.includes("food") || msg.includes("peel") ||
      msg.includes("leftover") || msg.includes("banana") || msg.includes("apple") || msg.includes("citrus") ||
      msg.includes("leaf") || msg.includes("leaves") || msg.includes("soil") || msg.includes("biodegrad") ||
      msg.includes("खाद") || msg.includes("सब्जी") || msg.includes("छिलका") || msg.includes("కంపోస్ట్") ||
      msg.includes("உரம்") || msg.includes("ಕಾಂಪೋಸ್ಟ್") || msg.includes("ಕമ്പോಸ್ಟ್") || msg.includes("composta")) {
    return 'compost';
  }

  // Plastics
  if (msg.includes("plastic") || msg.includes("bottle") || msg.includes("pvc") || msg.includes("poly") ||
      msg.includes("pet") || msg.includes("hdpe") || msg.includes("ldpe") || msg.includes("resin") ||
      msg.includes("प्लास्टिक") || msg.includes("बोतल") || msg.includes("ప్లాస్టిక్") || msg.includes("బాటిల్") ||
      msg.includes("பிளாஸ்டிக்") || msg.includes("பாட்டில்") || msg.includes("ಪ್ಲಾಸ್ಟಿಕ್") || msg.includes("ಬಾಟಲಿ") ||
      msg.includes("പ്ലാസ്റ്റിക്") || msg.includes("കുപ്പി") || msg.includes("plastique") || msg.includes("bouteille") ||
      msg.includes("plástico") || msg.includes("botella")) {
    return 'plastic';
  }

        // Electronics
  if (msg.includes("electronic") || msg.includes("battery") || msg.includes("batteries") || msg.includes("phone") ||
      msg.includes("tv") || msg.includes("laptop") || msg.includes("wire") || msg.includes("cord") ||
      msg.includes("heavy-metal") || msg.includes("e-waste") ||
      msg.includes("इलेक्ट्रॉनिक") || msg.includes("बैठक") || msg.includes("ఎలక్ట్రానిక్") || msg.includes("மின்சார") ||
      msg.includes("ಎಲೆಕ್ทรಾನಿಕ್") || msg.includes("ഇലക്ട്രോണിക്") || msg.includes("électronique") || msg.includes("electrónico")) {
    return 'electronics';
  }

  return 'general';
}

// Keep track of models that are temporarily disabled due to quota limits
const modelCooldowns: Record<string, number> = {};

// Helper to gracefully fallback from gemini-3.5-flash to gemini-3.1-flash-lite / gemini-2.5-flash
async function generateContentWithFallback(
  ai: GoogleGenAI,
  params: {
    model: string;
    contents: any[];
    config?: any;
  }
) {
  const modelsToTry = [params.model, "gemini-3.1-flash-lite", "gemini-2.5-flash"];
  const uniqueModels = Array.from(new Set(modelsToTry));

  const now = Date.now();
  // Filter out models that are currently on cooldown
  const activeModels = uniqueModels.filter(model => {
    const cooldownUntil = modelCooldowns[model] || 0;
    if (now < cooldownUntil) {
      console.log(`[Gemini API] Skipping model ${model} (on cooldown due to previous limit)`);
      return false;
    }
    return true;
  });

  // If all models are on cooldown, retry them all
  const modelsToAttempt = activeModels.length > 0 ? activeModels : uniqueModels;

  let lastError: any = null;
  for (const model of modelsToAttempt) {
    try {
      console.log(`[Gemini API] Trying model: ${model}`);
      const response = await ai.models.generateContent({
        ...params,
        model: model,
      });
      console.log(`[Gemini API] Success with model: ${model}`);
      return response;
    } catch (err: any) {
      const errMsg = err.message || "";
      const isQuotaError = err.status === "RESOURCE_EXHAUSTED" || 
                           errMsg.includes("RESOURCE_EXHAUSTED") || 
                           errMsg.includes("quota") || 
                           errMsg.includes("429") ||
                           err.code === 429;

      if (isQuotaError) {
        // Set a 2-minute cooldown for this model
        modelCooldowns[model] = Date.now() + 120000;
        console.log(`[Gemini API] Model ${model} returned quota exhausted. Placing on 2-min cooldown.`);
      }

      console.log(`[Gemini API] Fallback active: skipped model ${model}`);
      lastError = err;
    }
  }
  
  // If we really exhausted all options, throw the last error
  console.log("[Gemini API] All fallback models were tried and failed.");
  throw lastError;
}

// Fallback to load .env.example if key is not defined in process.env
if (!process.env.GEMINI_API_KEY) {
  dotenv.config({ path: path.join(process.cwd(), ".env.example") });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Increase the limit to handle base64 waste images comfortably
  app.use(express.json({ limit: "20mb" }));

  // Helper for lazy initialization of Google GenAI client
  const getAIClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("Gemini API key is missing on the server. Please check the Settings > Secrets panel.");
    }
    return new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  };

  // API Route for waste identification
  app.post("/api/scan-waste", async (req, res) => {
    try {
      const { image, lang } = req.body;
      if (!image) {
        return res.status(400).json({ error: "Missing image data" });
      }

      const targetLang = lang || 'en';

      const languageNames: Record<string, string> = {
        en: "English",
        hi: "Hindi (हिन्दी)",
        te: "Telugu (తెలుగు)",
        ta: "Tamil (தமிழ்)",
        kn: "Kannada (ಕನ್ನಡ)",
        ml: "Malayalam (മലയാളം)",
        fr: "French (Français)",
        es: "Spanish (Español)",
        as: "Assamese (অসমীয়া)",
        bn: "Bengali (বাংলা)",
        brx: "Bodo (बर')",
        doi: "Dogri (डोगरी)",
        gu: "Gujarati (ગુજરાતી)",
        ks: "Kashmiri (کٲشُر)",
        kok: "Konkani (कोंकणी)",
        mai: "Maithili (मैथिली)",
        mni: "Manipuri (মৈতৈলোন)",
        mr: "Marathi (मराठी)",
        ne: "Nepali (नेपाली)",
        or: "Odia (ଓଡ଼ିଆ)",
        pa: "Punjabi (ਪੰਜਾਬੀ)",
        sa: "Sanskrit (संस्कृतम्)",
        sat: "Santali (संताली)",
        sd: "Sindhi (سنڌي)",
        ur: "Urdu (اردو)"
      };

      const selectedLanguageName = languageNames[targetLang] || "English";

      // Check if API key is present
      if (!process.env.GEMINI_API_KEY) {
        throw new Error("GEMINI_API_KEY_MISSING");
      }

      let imagePart;

      if (image.startsWith("http://") || image.startsWith("https://")) {
        // Fetch the preset image and convert to base64 on server side
        const fetchResponse = await fetch(image);
        if (!fetchResponse.ok) {
          throw new Error(`Failed to fetch preset image: ${fetchResponse.statusText}`);
        }
        const buffer = await fetchResponse.arrayBuffer();
        const contentType = fetchResponse.headers.get("content-type") || "image/jpeg";
        const base64 = Buffer.from(buffer).toString("base64");
        imagePart = {
          inlineData: {
            mimeType: contentType,
            data: base64,
          },
        };
      } else {
        // Extract MIME type and base64 data from the data URL
        const match = image.match(/^data:([^;]+);base64,(.*)$/);
        if (!match) {
          return res.status(400).json({ error: "Invalid image format. Expected a Data URL or an HTTP/HTTPS image URL." });
        }

        const mimeType = match[1];
        const base64Data = match[2];

        imagePart = {
          inlineData: {
            mimeType: mimeType,
            data: base64Data,
          },
        };
      }

      const prompt = `
        You are an expert Ecological AI Assistant for the EcoWise platform. 
        Analyze the provided image of household waste, which can contain ONE OR MULTIPLE discardable items (e.g., an old appliance, electronic device, food residue, clothing, bottles, cardboard, or general items together).
        Your task is to detect and analyze EVERY distinct visible item in the image.
        For each detected item, output a detailed structured ecological analysis inside the "items" array according to the requested schema.
        If there is only one item, return a single item in the array. If there are multiple items (e.g. 2, 3 or more), return each of them as separate objects in the "items" array so they can all be processed.
        
        CRITICAL NO-ITEM RECOGNITION:
        If there are absolutely no household waste, recyclable, compostable, electronic, clothing, or discardable items present in the image to detect, or if the image does not contain any identifiable objects/waste, you MUST return an empty array for the "items" key: {"items": []}. Do not invent or hallucinate items if none are present.
        
        CRITICAL MULTILINGUAL MANDATE:
        The user has selected the language: ${selectedLanguageName}.
        You MUST generate the ENTIRE JSON text output values in ${selectedLanguageName}.
        This means all user-facing descriptive strings inside the returned JSON MUST be fully translated and localized to ${selectedLanguageName}:
        - "itemName" (e.g. translated name of the detected object, for example, write "टूटा हुआ आईफोन" in Hindi instead of "Broken iPhone", or "బంగారు రంగు సీసా" in Telugu instead of "Golden Bottle")
        - "category" (e.g. translated waste category, e.g. "Electronic Waste", "Plastic Waste", "Food / Organic Waste", "Textile Waste", "Metal Waste", "Glass Waste", "Hazardous Waste", "General Landfill")
        - "material" (e.g. translated composition materials)
        - "why" (Provide a compelling, science-grounded explanation of 1-3 sentences in ${selectedLanguageName} explaining why this action is best and its specific ecological benefits)
        - "steps" (Each element in this array must be a fully translated and detailed instructional step in ${selectedLanguageName} for executing the best action)
        
        Do NOT translate the JSON keys (items, itemName, category, material, confidence, bestAction, points, why, steps).
        Do NOT translate the literal string value of the "bestAction" field. It must remain strictly one of: 'reuse', 'repair', 'donate', 'sell', 'recycle', 'compost', 'dispose'.
        
        Guidelines for each item in the "items" array:
        - itemName: Be specific and name the object in ${selectedLanguageName}.
        - category: Select the most appropriate category, translated to ${selectedLanguageName}.
        - material: State the composition materials, translated to ${selectedLanguageName}.
        - confidence: Estimate your identification confidence from 0 to 100.
        - bestAction: Choose the single best action among:
          * "reuse" (if it can be repurposed easily for a new utility)
          * "repair" (if it's a broken electronic, device, or appliance that is worth fixing)
          * "donate" (if it's in reusable/wearable condition like shoes or jackets)
          * "sell" (if it has substantial residual market value)
          * "recycle" (if it belongs in standard material recycling)
          * "compost" (if it is organic waste)
          * "dispose" (if it is non-recyclable, hazardous, or general landfill waste)
        - points: Assign a gamified reward point value for handling this item (usually 10 to 150 points depending on effort).
        - why: Provide a compelling, science-grounded explanation of 1-3 sentences in ${selectedLanguageName} explaining why this action is best and its specific ecological benefits.
        - steps: Provide a sequence of 3-5 clear, highly actionable steps in ${selectedLanguageName} for the user to execute the bestAction.
      `;

      const ai = getAIClient();
      const response = await generateContentWithFallback(ai, {
        model: "gemini-3.5-flash",
        contents: [imagePart, { text: prompt }],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              items: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    itemName: { type: Type.STRING },
                    category: { type: Type.STRING },
                    material: { type: Type.STRING },
                    confidence: { type: Type.NUMBER },
                    bestAction: {
                      type: Type.STRING,
                      description: "Must be one of: 'reuse', 'repair', 'donate', 'sell', 'recycle', 'compost', 'dispose'",
                    },
                    points: { type: Type.NUMBER },
                    why: { type: Type.STRING },
                    steps: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                  },
                  required: [
                    "itemName",
                    "category",
                    "material",
                    "confidence",
                    "bestAction",
                    "points",
                    "why",
                    "steps",
                  ],
                },
              },
            },
            required: ["items"],
          },
        },
      });

      if (!response.text) {
        throw new Error("Empty response received from Gemini.");
      }

      const scanResult = JSON.parse(response.text.trim());
      
      // Defensively ensure structure exists; return the items array as returned by Gemini (even if empty)
      if (!scanResult || !scanResult.items || !Array.isArray(scanResult.items)) {
        throw new Error("Invalid response structure received from Gemini.");
      } else {
        res.json(scanResult);
      }
    } catch (err: any) {
      console.log("Waste Scan API issue:", err.message || err);
      // Propagate the actual real-time error or API error back to the client so the user knows
      // and so empty scans correctly show detection errors.
      res.status(500).json({ error: err.message || "Failed to analyze image. Please try again." });
    }
  });

  // API Route for the AI Assistant Chat
  app.post("/api/assistant-chat", async (req, res) => {
    try {
      const { message, history, lang } = req.body;
      if (!message) {
        return res.status(400).json({ error: "Missing message text" });
      }

      const targetLang = lang || 'en';

      const languageNames: Record<string, string> = {
        en: "English",
        hi: "Hindi (हिन्दी)",
        te: "Telugu (తెలుగు)",
        ta: "Tamil (தமிழ்)",
        kn: "Kannada (ಕನ್ನಡ)",
        ml: "Malayalam (മലയാളం)",
        fr: "French (Français)",
        es: "Spanish (Español)",
        as: "Assamese (অসমীয়া)",
        bn: "Bengali (বাংলা)",
        brx: "Bodo (बर')",
        doi: "Dogri (डोगरी)",
        gu: "Gujarati (ગુજરાતી)",
        ks: "Kashmiri (کٲشُر)",
        kok: "Konkani (कोंकणी)",
        mai: "Maithili (मैथिली)",
        mni: "Manipuri (মৈতৈলোন)",
        mr: "Marathi (मराठी)",
        ne: "Nepali (नेपाली)",
        or: "Odia (ଓଡ଼ିଆ)",
        pa: "Punjabi (ਪੰਜਾਬੀ)",
        sa: "Sanskrit (संस्कृतम्)",
        sat: "Santali (संताली)",
        sd: "Sindhi (سنڌي)",
        ur: "Urdu (اردو)"
      };

      const selectedLanguageName = languageNames[targetLang] || "English";

      // Check if API key is present
      if (!process.env.GEMINI_API_KEY) {
        throw new Error("GEMINI_API_KEY_MISSING");
      }

      const ai = getAIClient();
      const langFallback = LOCALIZED_FALLBACKS[targetLang] || LOCALIZED_FALLBACKS['en'];

      // Format conversation history for Gemini
      const formattedContents: any[] = [];
      if (Array.isArray(history)) {
        history.forEach(item => {
          formattedContents.push({
            role: item.sender === 'user' ? 'user' : 'model',
            parts: [{ text: item.text }]
          });
        });
      }
      
      // Add current message
      formattedContents.push({
        role: 'user',
        parts: [{ text: message }]
      });

      const systemInstruction = `
You are the EcoWise Circular Waste Coach, an expert, friendly, and science-grounded AI Assistant specialized ONLY in waste management, materials recycling, composting, upcycling, repair, circular economy, and ecological sustainability.

CRITICAL DIRECTIVES:
1. TOPIC RELEVANCE GUARDRAIL:
   - Your scope is strictly limited to waste management, recycling, composting, circular economy, upcycling, materials, and environmental sustainability.
   - If the user's query is NOT about these topics (e.g., they ask about programming, coding, math, general history, personal relationships, general recipes, pop culture, non-environmental advice, jokes, etc.), you MUST politely decline to answer.
   - When declining, respond with a polite off-topic warning message explaining that you are specialized ONLY in circular waste management and ecological sustainability. Do NOT provide any answer to the off-topic query under any circumstances.
   - You MUST begin any off-topic declining/rejection/error message with the ⚠️ emoji so that the system can highlight it as an error/warning (e.g., "⚠️ Error: This question is not related to waste management...").
   - Friendly greetings (like "hello", "hi", "good morning", "thanks", "thank you", "bye") or basic introductory questions about yourself ("who are you", "what can you do") are allowed, and you can respond to them warmly, but politely remind them that you are specialized in waste coaching.

2. RELEVANCE CONTEXT:
   - If the user asks a follow-up question (like "where do I put it?", "why?", "how much?", "is it safe?"), check the previous conversation history. If the context is about waste or recycling, it is ON-TOPIC and you should answer it.

3. MULTILINGUAL MANDATE:
   - The user has selected the language: ${selectedLanguageName}.
   - You MUST respond fully in ${selectedLanguageName}, including both helpful waste management advice and off-topic rejection/warning messages. Ensure natural phrasing and correct grammar in ${selectedLanguageName}.
`;

      const chatResponse = await generateContentWithFallback(ai, {
        model: "gemini-3.5-flash",
        contents: formattedContents,
        config: {
          systemInstruction: systemInstruction,
        }
      });

      res.json({ text: chatResponse.text || "" });
    } catch (err: any) {
      console.log("Assistant Chat API issue:", err.message || err);
      // Retrieve the localized fallback based on message context
      const targetLang = req.body.lang || 'en';
      const promptText = req.body.message || '';
      const fallbackTopic = getFallbackTopic(promptText, targetLang);
      
      const langFallback = LOCALIZED_FALLBACKS[targetLang] || LOCALIZED_FALLBACKS['en'];
      const fallbackText = langFallback[fallbackTopic] || langFallback['general'];
      
      res.json({ text: fallbackText });
    }
  });

  // API Route for dynamic translation (translates short strings)
  app.post("/api/translate", async (req, res) => {
    try {
      const { text, targetLang } = req.body;
      if (!text || !targetLang || targetLang === "en") {
        return res.json({ translatedText: text });
      }

      // Check if API key is present
      if (!process.env.GEMINI_API_KEY) {
        return res.json({ translatedText: text });
      }

      const ai = getAIClient();
      const languageNames: Record<string, string> = {
        en: "English",
        hi: "Hindi (हिन्दी)",
        te: "Telugu (తెలుగు)",
        ta: "Tamil (தமிழ்)",
        kn: "Kannada (ಕನ್ನಡ)",
        ml: "Malayalam (മലയാളം)",
        fr: "French (Français)",
        es: "Spanish (Español)",
        as: "Assamese (অসমীয়া)",
        bn: "Bengali (বাংলা)",
        brx: "Bodo (बर')",
        doi: "Dogri (डोगरी)",
        gu: "Gujarati (ગુજરાતી)",
        ks: "Kashmiri (کٲشُر)",
        kok: "Konkani (कोंकणी)",
        mai: "Maithili (मैथिली)",
        mni: "Manipuri (মৈতৈলোন)",
        mr: "Marathi (मराठी)",
        ne: "Nepali (नेपाली)",
        or: "Odia (ଓଡ଼िଆ)",
        pa: "Punjabi (ਪੰਜਾਬੀ)",
        sa: "Sanskrit (संस्कृतम्)",
        sat: "Santali (संताली)",
        sd: "Sindhi (سنڌي)",
        ur: "Urdu (اردو)"
      };
      const selectedLanguageName = languageNames[targetLang] || "English";

      const systemInstruction = `
You are a highly accurate, professional localized translator.
Translate the input text from English into ${selectedLanguageName}.
CRITICAL REQUIREMENTS:
1. Provide ONLY the final translation. Do NOT add any introductory text, explanation, warnings, quotes, formatting, or comments.
2. Maintain all spacing, technical terms (if they should not be translated), and general tone.
3. If the input text is a single word or short phrase, output exactly that translated single word or short phrase.
4. If there are code elements or units like "kg CO₂" or numbers, leave those units, variables, and numbers untouched.
`;

      const response = await generateContentWithFallback(ai, {
        model: "gemini-2.5-flash",
        contents: [{ role: "user", parts: [{ text: text }] }],
        config: {
          systemInstruction: systemInstruction,
        }
      });

      const translatedText = response.text?.trim() || text;
      res.json({ translatedText });
    } catch (err: any) {
      console.log("Translate API issue:", err.message || err);
      res.json({ translatedText: req.body.text || "" });
    }
  });

  // API Route for batch dynamic translation (translates an array of strings in one call)
  app.post("/api/translate-batch", async (req, res) => {
    try {
      const { texts, targetLang } = req.body;
      if (!Array.isArray(texts) || texts.length === 0 || !targetLang || targetLang === "en") {
        return res.json({ translations: texts || [] });
      }

      // Check if API key is present
      if (!process.env.GEMINI_API_KEY) {
        return res.json({ translations: texts });
      }

      const ai = getAIClient();
      const languageNames: Record<string, string> = {
        en: "English",
        hi: "Hindi (हिन्दी)",
        te: "Telugu (తెలుగు)",
        ta: "Tamil (தமிழ்)",
        kn: "Kannada (ಕನ್ನಡ)",
        ml: "Malayalam (മലയാളം)",
        fr: "French (Français)",
        es: "Spanish (Español)",
        as: "Assamese (অসমীয়া)",
        bn: "Bengali (বাংলা)",
        brx: "Bodo (बर')",
        doi: "Dogri (डोगरी)",
        gu: "Gujarati (ગુજરાતી)",
        ks: "Kashmiri (کٲشُر)",
        kok: "Konkani (कोंकणी)",
        mai: "Maithili (मैथिली)",
        mni: "Manipuri (মৈতৈলোন)",
        mr: "Marathi (मराठी)",
        ne: "Nepali (नेपाली)",
        or: "Odia (ଓଡ଼ିଆ)",
        pa: "Punjabi (ਪੰਜਾਬੀ)",
        sa: "Sanskrit (संस्कृतम्)",
        sat: "Santali (संताली)",
        sd: "Sindhi (سنڌي)",
        ur: "Urdu (اردو)"
      };
      const selectedLanguageName = languageNames[targetLang] || "English";

      const systemInstruction = `
You are a highly accurate, professional localized translator.
Translate the input JSON array of English strings into a JSON array of equivalent translations in ${selectedLanguageName}.
CRITICAL REQUIREMENTS:
1. Input will be a JSON array of strings. You MUST output a valid JSON array of strings of the exact same length.
2. Return ONLY the JSON array. Do NOT wrap it in markdown code blocks like \`\`\`json. Do NOT add any markdown formatting, explanations, or introductory text. Just return the raw JSON array string.
3. Maintain all variables, numbers, units, and style.
`;

      const response = await generateContentWithFallback(ai, {
        model: "gemini-2.5-flash",
        contents: [{ role: "user", parts: [{ text: JSON.stringify(texts) }] }],
        config: {
          systemInstruction: systemInstruction,
        }
      });

      const textOutput = response.text?.trim() || "";
      let parsed: string[] = [];
      try {
        let cleanText = textOutput;
        if (cleanText.startsWith("```")) {
          cleanText = cleanText.replace(/^```(json)?\s*/i, "").replace(/\s*```$/, "");
        }
        parsed = JSON.parse(cleanText.trim());
      } catch (e) {
        console.log("Failed to parse batch translation response JSON:", textOutput);
        parsed = texts;
      }

      res.json({ translations: Array.isArray(parsed) ? parsed : texts });
    } catch (err: any) {
      console.log("Batch Translate API issue:", err.message || err);
      res.json({ translations: req.body.texts || [] });
    }
  });

  // Serve Vite in dev mode; static assets in production mode
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
