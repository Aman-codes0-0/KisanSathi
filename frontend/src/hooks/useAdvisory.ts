import { useState, useCallback, useEffect } from 'react';
import { askAdvisory, getAdvisoryTopics, AdvisoryTopic } from '../services/advisoryService';
import { useSettingsStore } from '../store/settingsStore';

export interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  time: string;
}

const INITIAL_MESSAGE: ChatMessage = {
  id: 'init-1',
  sender: 'ai',
  text: 'नमस्ते किसान भाई! 🙏 मैं आपका किसान साथी हूँ। बुवाई, खाद, सिंचाई, कीट-रोग या मौसम से जुड़ा कोई भी सवाल पूछें।',
  time: new Date().toLocaleTimeString('hi-IN', { hour: '2-digit', minute: '2-digit' }),
};

export function useAdvisory() {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [topics, setTopics] = useState<AdvisoryTopic[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const language = useSettingsStore((s) => s.language);

  useEffect(() => {
    getAdvisoryTopics()
      .then((t) => setTopics(t))
      .catch(() => {});
  }, []);

  const sendMessage = useCallback(
    async (questionText: string): Promise<string | null> => {
      if (!questionText.trim()) return null;

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        sender: 'user',
        text: questionText,
        time: new Date().toLocaleTimeString('hi-IN', { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, userMsg]);
      setIsLoading(true);

      try {
        const resp = await askAdvisory(questionText, language);
        const answerText = resp.answer || 'माफ़ करें, उत्तर प्राप्त नहीं हो सका।';
        const aiMsg: ChatMessage = {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: answerText,
          time: new Date().toLocaleTimeString('hi-IN', { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, aiMsg]);
        return answerText;
      } catch (err: any) {
        const errMsg: ChatMessage = {
          id: `err-${Date.now()}`,
          sender: 'ai',
          text: 'नेटवर्क में समस्या है। कृपया कुछ देर बाद पुनः पूछें।',
          time: new Date().toLocaleTimeString('hi-IN', { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, errMsg]);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [language]
  );

  return {
    messages,
    topics,
    isLoading,
    sendMessage,
  };
}

