import { api } from './api';

export interface AdvisoryTopic {
  id: string;
  label: string;
  query: string;
}

export interface AskAdvisoryResponse {
  question: string;
  answer: string;
  language: string;
  source: string;
  audio_base64?: string | null;
}

export interface ChatHistoryItem {
  id: number;
  question: string;
  answer: string;
  language: string;
  created_at: string;
}

export const askAdvisory = async (
  question: string,
  language = 'hindi',
  audioBase64?: string,
  withAudioResponse = false
): Promise<AskAdvisoryResponse> => {
  const response = await api.post<AskAdvisoryResponse>('/advisory/ask', {
    question,
    language,
    audio_base64: audioBase64,
    with_audio_response: withAudioResponse,
  });
  return response.data;
};

export const getAdvisoryTopics = async (): Promise<AdvisoryTopic[]> => {
  const response = await api.get<AdvisoryTopic[]>('/advisory/topics');
  return response.data;
};

export const getAdvisoryHistory = async (limit = 20): Promise<ChatHistoryItem[]> => {
  const response = await api.get<ChatHistoryItem[]>('/advisory/history', {
    params: { limit },
  });
  return response.data;
};
