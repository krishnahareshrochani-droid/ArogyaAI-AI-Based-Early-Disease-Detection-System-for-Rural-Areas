/**
 * Voice input service (react-native-voice).
 * Lets low-literacy users SPEAK their answers in their regional language.
 * Maps the detected utterance to a structured value for yes/no, numbers,
 * and slider-style responses.
 */
import Voice from 'react-native-voice';

let listeners = null;

export function isVoiceAvailable() {
  return typeof Voice !== 'undefined' && Voice && typeof Voice.start === 'function';
}

/**
 * Start listening in the given BCP-47 locale (e.g. 'hi-IN', 'ta-IN').
 * @param {string} locale
 * @param {(text:string)=>void} onResult
 * @param {(err:string)=>void} onError
 */
export function startListening(locale, onResult, onError) {
  if (!isVoiceAvailable()) {
    onError && onError('notAvailable');
    return;
  }
  stopListening();
  listeners = { onResult, onError };
  Voice.onSpeechResults = (e) => {
    const text = e?.value?.[0] || '';
    listeners?.onResult && listeners.onResult(text);
  };
  Voice.onSpeechError = (e) => {
    listeners?.onError && listeners.onError(e?.error?.message || 'error');
  };
  Voice.start(locale).catch((err) => {
    onError && onError(err?.message || 'error');
  });
}

export function stopListening() {
  if (!isVoiceAvailable()) return;
  try {
    Voice.stop();
    Voice.removeAllListeners('onSpeechResults');
    Voice.removeAllListeners('onSpeechError');
  } catch (e) {
    /* noop */
  }
  listeners = null;
}

/**
 * Interpret a spoken utterance into a structured answer.
 * Supports: yes/no, numbers, and simple slider words.
 */
export function parseSpokenAnswer(text) {
  if (!text) return { type: 'unknown', value: null };
  const t = text.toLowerCase();

  if (/(yes|haan|हाँ|হ্যাঁ|అవును|होय|ஆம்|હા|ಹೌದು|അതെ|ହଁ|ਹਾਂ|true|correct)/i.test(t)) {
    return { type: 'boolean', value: true };
  }
  if (/(no|nahi|नहीं|না|కాదు|नाही|இல்லை|ના|ಇಲ್ಲ|ഇല്ല|ନାଁ|ਨਹੀਂ|false)/i.test(t)) {
    return { type: 'boolean', value: false };
  }

  const numMatch = t.match(/\d+(\.\d+)?/);
  if (numMatch) {
    return { type: 'number', value: parseFloat(numMatch[0]) };
  }

  if (/(low|kam|कम|कमी|குறை|తక్కువ|കുറഞ്ഞ|ਘੱਟ)/i.test(t)) {
    return { type: 'scale', value: 2 };
  }
  if (/(high|zyada|ज़्यादा|বেশি|ఎక్కువ|जास्त|அதிக|વધુ|ಹೆಚ್ಚು|കൂടുതൽ|ଅଧିକ|ਵੱਧ)/i.test(t)) {
    return { type: 'scale', value: 8 };
  }
  if (/(medium|madhyam|मध्यम|মাঝারি|మధ్యమ|मध्यम|நடுத்தர|મધ્યમ|ಮಧ್ಯಮ|ഇടത്തരം|ମଧ୍ୟମ|ਮੱਧਮ)/i.test(t)) {
    return { type: 'scale', value: 5 };
  }
  return { type: 'text', value: text };
}

export default { isVoiceAvailable, startListening, stopListening, parseSpokenAnswer };
