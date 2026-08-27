// Browser speech synthesis and recognition utility for low-literacy artisan accessibility

export function speakText(text: string, lang: 'hi' | 'en' = 'hi') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    console.warn('Speech synthesis not supported in this browser');
    return;
  }

  // Cancel any ongoing utterance
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 0.92; // Slightly slower for clear rural artisan comprehension
  utterance.pitch = 1.0;
  
  if (lang === 'hi') {
    utterance.lang = 'hi-IN';
  } else {
    utterance.lang = 'en-IN';
  }

  // Attempt to select an Indian English or Hindi voice if available
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    const matchingVoice = voices.find(v => 
      lang === 'hi' ? v.lang.includes('hi') || v.name.includes('Hindi') : v.lang.includes('en-IN') || v.lang.includes('en_IN')
    );
    if (matchingVoice) {
      utterance.voice = matchingVoice;
    }
  }

  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
