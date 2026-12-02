import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, of } from 'rxjs';
import { environment } from '../../environments/environment';
import { ChatHistoryMessage, ChatMessage, OllamaResponse } from '../chat.model';


@Injectable({ providedIn: 'root' })
export class ChatService {
  private readonly api = environment.apiUrl;

  constructor(private http: HttpClient) {}


chat(messages: ChatHistoryMessage[]): Observable<OllamaResponse> {

  const request = {
    model: 'deepseek-r1:7b',
    prompt: messages.map(m => m.content).join('\n'),
    stream: false
  };

  return this.http.post<OllamaResponse>(
    `${this.api}/generate`,
    request
  );
}

 

  isOllamaOnline(): Observable<boolean> {
    return this.http.get<{ ollama: boolean }>(`${this.api}/tags`).pipe(
      map(res => res.ollama),
      catchError(() => of(false))
    );
  }
}
