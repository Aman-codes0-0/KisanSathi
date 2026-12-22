import { useState, useEffect, useRef, useCallback } from 'react';
import toast from 'react-hot-toast';

export type VoiceState = 'idle' | 'listening' | 'processing' | 'speaking';

interface UseVoiceOptions {
  language?: string;
  onTranscript?: (text: string) => void;
}

/**
 * Strip markdown symbols (asterisks, hashes, backticks), emojis, and symbols
 * so SpeechSynthesis does not read "tarankan" or symbol names aloud.
 */
function sanitizeForSpeech(raw: string): string {
  return raw
    .replace(/[*_`~#>]+/g, ' ')
    .replace(/₹\s*(\d+)/g, '$1 रुपये ')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}]/gu, ' ')
    .replace(/\n+/g, '। ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Pick the most natural Hindi/Indian voice available in the browser.
 * Prefers Edge Neural/Natural voices or Google Hindi over robotic SAPI voices.
 */
function pickBestHindiVoice(voices: SpeechSynthesisVoice[], lang: string): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  const langPrefix = lang.toLowerCase().split('-')[0];
  const matching = voices.filter((v) => v.lang.toLowerCase().startsWith(langPrefix));
  const pool = matching.length ? matching : voices.filter((v) => v.lang.toLowerCase().includes('in'));

  const preferredKeywords = ['natural', 'swara', 'madhur', 'google हिन्दी', 'google hindi', 'online', 'neural'];
  for (const kw of preferredKeywords) {
    const found = pool.find((v) => v.name.toLowerCase().includes(kw));
    if (found) return found;
  }
  return pool[0] || null;
}

export function useVoice({ language = 'hi-IN', onTranscript }: UseVoiceOptions = {}) {
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [transcript, setTranscript] = useState<string>('');
  const [isSupported, setIsSupported] = useState<boolean>(true);
  const recognitionRef = useRef<any>(null);
  const onTranscriptRef = useRef<((text: string) => void) | undefined>(onTranscript);

  useEffect(() => {
    onTranscriptRef.current = onTranscript;
  }, [onTranscript]);

  // Preload browser speech voices (Chrome/Edge populate getVoices asynchronously)
  useEffect(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.getVoices();
    }
  }, []);

  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setIsSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = language;

    recognition.onstart = () => {
      setVoiceState('listening');
    };

    recognition.onresult = (event: any) => {
      const text = event.results?.[0]?.[0]?.transcript?.trim() || '';
      if (!text) {
        setVoiceState('idle');
        return;
      }
      setTranscript(text);
      setVoiceState('processing');
      if (onTranscriptRef.current) {
        onTranscriptRef.current(text);
      }
      setTimeout(() => setVoiceState('idle'), 800);
    };

    recognition.onerror = (event: any) => {
      const err = event?.error;
      if (err === 'not-allowed' || err === 'service-not-allowed') {
        toast.error('माइक की अनुमति दें (Microphone permission denied)।');
      } else if (err === 'no-speech') {
        toast.error('आवाज़ सुनाई नहीं दी, कृपया दोबारा बोलें।');
      } else if (err !== 'aborted') {
        toast.error('वॉयस इनपुट में समस्या आई। कृपया लिखकर पूछें।');
      }
      setVoiceState('idle');
    };

    recognition.onend = () => {
      setVoiceState((prev) => (prev === 'listening' ? 'idle' : prev));
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, [language]);

  const startListening = useCallback(() => {
    if (!isSupported || !recognitionRef.current) {
      toast.error('इस ब्राउज़र में वॉयस सर्च उपलब्ध नहीं है। Chrome उपयोग करें।');
      return;
    }
    if (voiceState === 'idle') {
      try {
        setTranscript('');
        recognitionRef.current.start();
      } catch (err) {
        setVoiceState('idle');
      }
    }
  }, [isSupported, voiceState]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current && voiceState === 'listening') {
      recognitionRef.current.stop();
    }
  }, [voiceState]);

  const speakText = useCallback(
    (text: string) => {
      if (!window.speechSynthesis || !text) return;
      const cleanText = sanitizeForSpeech(text);
      if (!cleanText) return;

      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(cleanText);
      const voices = window.speechSynthesis.getVoices();
      const bestVoice = pickBestHindiVoice(voices, language);
      if (bestVoice) {
        utterance.voice = bestVoice;
      }
      utterance.lang = language;
      utterance.rate = 0.98;
      utterance.pitch = 1.02;

      utterance.onstart = () => setVoiceState('speaking');
      utterance.onend = () => setVoiceState('idle');
      utterance.onerror = () => setVoiceState('idle');

      window.speechSynthesis.speak(utterance);
    },
    [language]
  );

  const stopSpeaking = useCallback(() => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setVoiceState('idle');
    }
  }, []);

  return {
    voiceState,
    transcript,
    isSupported,
    startListening,
    stopListening,
    speakText,
    stopSpeaking,
  };
}
