export enum Sender {
  User = 'user',
  Bot = 'bot'
}

export interface Message {
  id: string;
  sender: Sender;
  content: string;
  isAudio?: boolean; // If true, content is a placeholder for "Audio sent"
  timestamp: Date;
}

export interface ChatState {
  messages: Message[];
  isLoading: boolean;
  error: string | null;
}

// Helper type for audio recording
export interface AudioData {
  blob: Blob;
  base64: string;
  mimeType: string;
}