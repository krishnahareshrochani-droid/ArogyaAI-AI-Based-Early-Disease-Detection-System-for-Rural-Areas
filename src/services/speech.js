/**
 * Text-to-speech output (expo-speech).
 * Reads results, recommendations and instructions aloud in the user's selected
 * language so illiterate / low-literacy users can hear guidance.
 */
import * as Speech from 'expo-speech';

// Map app locale codes to BCP-47 language tags understood by the TTS engine.
const LOCALE_TO_TTS = {
  en: 'en-IN',
  hi: 'hi-IN',
  bn: 'bn-IN',
  te: 'te-IN',
  mr: 'mr-IN',
  ta: 'ta-IN',
  gu: 'gu-IN',
  kn: 'kn-IN',
  ml: 'ml-IN',
  or: 'or-IN',
  pa: 'pa-IN',
};

let speaking = false;

export function speak(text, locale = 'en', opts = {}) {
  if (!text || typeof Speech?.speak !== 'function') return;
  const language = LOCALE_TO_TTS[locale] || 'en-IN';
  speaking = true;
  Speech.speak(text, {
    language,
    pitch: opts.pitch || 1.0,
    rate: opts.rate || 0.95, // slightly slower for clarity
    onDone: () => {
      speaking = false;
      opts.onDone && opts.onDone();
    },
    onError: () => {
      speaking = false;
    },
  });
}

export function stopSpeaking() {
  try {
    Speech.stop();
  } catch (e) {
    /* noop */
  }
  speaking = false;
}

export function isSpeaking() {
  return speaking;
}

export default { speak, stopSpeaking, isSpeaking };
