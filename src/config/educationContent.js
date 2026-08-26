/**
 * Offline-cached health-education articles.
 * Stored locally (no network) and shown in the user's selected language.
 * English is the base; Hindi translations are provided for the most-read
 * articles and others fall back to English (i18next returnEmptyString:false).
 * Add more languages by extending each article's `lang` object.
 */

export const EDUCATION_ARTICLES = [
  {
    id: 'tb-prevention',
    category: 'prevention',
    emoji: '🫁',
    title: { en: 'Preventing Tuberculosis', hi: 'क्षय रोग (TB) की रोकथाम' },
    body: {
      en: 'TB spreads through the air when a patient coughs. Cover your mouth, ensure good ventilation, complete the full 6-month medicine course if diagnosed, and get screened if you have a cough for 2+ weeks. BCG vaccination protects children.',
      hi: 'TB हवा के जरिए फैलता है जब रोगी खांसता है। मुँह ढकें, हवादार जगह रखें, अगर TB हो तो 6 महीने की दवा पूरी करें, और 2+ सप्ताह खांसी पर जाँच कराएँ। BCG टीका बच्चों की रक्षा करता है।',
    },
  },
  {
    id: 'diabetes-diet',
    category: 'nutrition',
    emoji: '🍚',
    title: { en: 'Diabetes & Diet', hi: 'मधुमेह और आहार' },
    body: {
      en: 'Eat whole grains, vegetables and pulses. Limit white rice, sugar and fried foods. Walk 30 minutes daily and maintain a healthy weight. Avoid tobacco and excess alcohol.',
      hi: 'साबुत अनाज, सब्ज़ियाँ और दाल खाएँ। सफेद चावल, चीनी और तला भोजन कम करें। रोज़ 30 मिनट टहलें और स्वस्थ वज़न रखें। तंबाकू और अधिक शराब से बचें।',
    },
  },
  {
    id: 'anaemia-nutrition',
    category: 'nutrition',
    emoji: '🥬',
    title: { en: 'Beating Anaemia with Food', hi: 'भोजन से एनीमिया पर विजय' },
    body: {
      en: 'Eat iron-rich foods: spinach, jaggery, dates, ragi, eggs, meat. Add lemon (vitamin C) to improve absorption. Cook in iron pots, deworm regularly, and avoid tea/coffee with meals.',
      hi: 'आयरन युक्त भोजन खाएँ: पालक, गुड़, खजूर, रागी, अंडे, मांस। अवशोषण बढ़ाने हेतु नींबू मिलाएँ। लोहे के बर्तन में पकाएँ, नियमित कृमि-मुक्ति कराएँ, और भोजन के साथ चाय/कॉफ़ी न लें।',
    },
  },
  {
    id: 'handwashing',
    category: 'sanitation',
    emoji: '🧼',
    title: { en: 'Handwashing & Sanitation', hi: 'हाथ धोना और स्वच्छता' },
    body: {
      en: 'Wash hands with soap before eating and after the toilet. Use clean drinking water. Keep surroundings clean to prevent diarrhoea, typhoid and infections.',
      hi: 'खाने से पहले और शौच के बाद साबुन से हाथ धोएँ। स्वच्छ पेयजल लें। साफ-सफाई रखें ताकि दस्त, टाइफ़ॉइड और संक्रमण रुकें।',
    },
  },
  {
    id: 'ayushman',
    category: 'schemes',
    emoji: '🏛️',
    title: { en: 'Ayushman Bharat (PMJAY)', hi: 'आयुष्मान भारत (PMJAY)' },
    body: {
      en: 'Provides up to ₹5 lakh per family per year for hospitalisation. Visit your nearest Health & Wellness Centre with your Ayushman card or ration card to avail free treatment.',
      hi: 'प्रति परिवार प्रति वर्ष ₹5 लाख तक का अस्पताल खर्च। नज़दीकी आरोग्य केंद्र पर अपना आयुष्मान या राशन कार्ड दिखाएँ और मुफ़्त इलाज पाएँ।',
    },
  },
  {
    id: 'nikshay',
    category: 'schemes',
    emoji: '💊',
    title: { en: 'Nikshay Poshan Yojana', hi: 'निक्षय पोषण योजना' },
    body: {
      en: 'TB patients receive ₹500/month for nutritional support during treatment. Register at your nearest Primary Health Centre.',
      hi: 'TB रोगियों को इलाज के दौरान पोषण हेतु ₹500/माह मिलते हैं। नज़दीकी प्राथमिक स्वास्थ्य केंद्र पर पंजीकरण कराएँ।',
    },
  },
];

export const CATEGORIES = [
  { key: 'prevention', labelKey: 'education.prevention' },
  { key: 'nutrition', labelKey: 'education.nutrition' },
  { key: 'sanitation', labelKey: 'education.sanitation' },
  { key: 'schemes', labelKey: 'education.schemes' },
];
