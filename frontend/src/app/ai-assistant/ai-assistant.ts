import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, ElementRef, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
};

@Component({
  selector: 'app-ai-assistant',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ai-assistant.html',
  styleUrls: ['./ai-assistant.scss'],
})
export class AiAssistant {
  @ViewChild('messagesContainer') messagesContainer?: ElementRef<HTMLDivElement>;

  message = '';
  messages: ChatMessage[] = [
    {
      role: 'assistant',
      content: 'Bună! Pune-mi o întrebare despre materia pe care o studiezi.',
    },
  ];
  loading = false;

  constructor(
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {
    if (!localStorage.getItem('teachassist_token')) {
      this.router.navigate(['/login']);
    }
  }

  async sendMessage() {
    const content = this.message.trim();
    if (!content || this.loading) return;

    const token = localStorage.getItem('teachassist_token');
    if (!token) {
      this.router.navigate(['/login']);
      return;
    }

    this.messages.push({ role: 'user', content });
    this.message = '';
    this.loading = true;
    this.cdr.markForCheck();
    this.scrollToBottom();

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 35_000);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          message: content,
          history: this.messages.slice(0, -1),
        }),
        signal: controller.signal,
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.message || 'Asistentul AI nu a putut răspunde.');
      }

      if (!data?.reply) {
        throw new Error('Asistentul AI a returnat un răspuns gol.');
      }

      this.messages.push({
        role: 'assistant',
        content: data.reply,
      });
      this.cdr.markForCheck();
    } catch (error) {
      const message =
        error instanceof DOMException && error.name === 'AbortError'
          ? 'Cererea a expirat. Verifică dacă backend-ul este pornit și reîncearcă.'
          : error instanceof Error
            ? error.message
            : 'A apărut o eroare la comunicarea cu asistentul.';
      this.messages.push({
        role: 'assistant',
        content: message,
      });
      this.cdr.markForCheck();
    } finally {
      clearTimeout(timeout);
      this.loading = false;
      this.cdr.markForCheck();
      this.scrollToBottom();
    }
  }

  clearChat() {
    this.messages = [
      {
        role: 'assistant',
        content: 'Conversația a fost resetată. Cu ce te pot ajuta?',
      },
    ];
    this.cdr.markForCheck();
  }

  private scrollToBottom() {
    queueMicrotask(() => {
      const element = this.messagesContainer?.nativeElement;
      if (element) element.scrollTop = element.scrollHeight;
    });
  }
}
