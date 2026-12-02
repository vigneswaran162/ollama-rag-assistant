export interface ChatHistoryMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ChatMessage {
  model: string;
  messages: ChatHistoryMessage[];
  stream: boolean;
}

export interface OllamaResponse {
    model:string;
    created_at:any;
    response:any
}