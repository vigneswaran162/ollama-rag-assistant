import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, of } from 'rxjs';
import { environment } from '../../environments/environment';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

@Injectable({ providedIn: 'root' })
export class ChatService {
  private readonly api = environment.apiUrl;

  constructor(private http: HttpClient) {}

  chat(messages: ChatMessage[]): Observable<ChatMessage> {
    return this.http
      .post<{ message: ChatMessage }>(`${this.api}/chat`, { messages })
      .pipe(map(res => res.message));
  }

  isOllamaOnline(): Observable<boolean> {
    return this.http.get<{ ollama: boolean }>(`${this.api}/health`).pipe(
      map(res => res.ollama),
      catchError(() => of(false))
    );
  }
}
