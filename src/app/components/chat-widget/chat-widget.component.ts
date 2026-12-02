import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { trigger, transition, style, animate } from '@angular/animations';
import { ChatMessage, ChatService } from '../../services/chat.service';

interface UiMessage extends ChatMessage {
  time: Date;
  error?: boolean;
}

@Component({
  selector: 'app-chat-widget',
  templateUrl: './chat-widget.component.html',
  styleUrls: ['./chat-widget.component.scss'],
  animations: [
    trigger('panel', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(24px) scale(.95)' }),
        animate('220ms cubic-bezier(.2,.8,.2,1)', style({ opacity: 1, transform: 'none' }))
      ]),
      transition(':leave', [
        animate('160ms ease-in', style({ opacity: 0, transform: 'translateY(24px) scale(.95)' }))
      ])
    ])
  ]
})
export class ChatWidgetComponent implements OnInit {
  @ViewChild('scroller') scroller?: ElementRef<HTMLDivElement>;

  isOpen = false;
  isMinimized = false;
  online = false;
  typing = false;
  draft = '';
  messages: UiMessage[] = [
    { role: 'assistant', content: 'Hi! I am your local AI assistant. How can I help you today?', time: new Date() }
  ];

  constructor(private chat: ChatService) {}

  ngOnInit(): void {
    this.checkStatus();
  }

  toggle(): void {
    this.isOpen = !this.isOpen;
    this.isMinimized = false;
    if (this.isOpen) {
      this.checkStatus();
      this.scrollDown();
    }
  }

  close(): void {
    this.isOpen = false;
  }

  minimize(): void {
    this.isMinimized = !this.isMinimized;
    if (!this.isMinimized) this.scrollDown();
  }

  onKeydown(e: KeyboardEvent): void {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      this.send();
    }
  }

  send(): void {
    const content = this.draft.trim();
    if (!content || this.typing) return;

    this.messages.push({ role: 'user', content, time: new Date() });
    this.draft = '';
    this.typing = true;
    this.scrollDown();

    // Conversation history sent to the backend (error bubbles are excluded)
    const history = this.messages
      .filter(m => !m.error)
      .map(m => ({ role: m.role, content: m.content }));

    this.chat.chat(history).subscribe({
      next: reply => {
        this.messages.push({ role: 'assistant', content: reply.content, time: new Date() });
        this.typing = false;
        this.online = true;
        this.scrollDown();
      },
      error: (err: HttpErrorResponse) => {
        const text = err.error?.error ||
          'Cannot reach the chat server. Please make sure the backend and Ollama are running.';
        this.messages.push({ role: 'assistant', content: text, time: new Date(), error: true });
        this.typing = false;
        this.online = false;
        this.scrollDown();
      }
    });
  }

  private checkStatus(): void {
    this.chat.isOllamaOnline().subscribe(ok => (this.online = ok));
  }

  private scrollDown(): void {
    setTimeout(() => {
      const el = this.scroller?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    });
  }
}
