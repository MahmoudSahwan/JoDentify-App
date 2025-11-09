import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

// (الموديلات بتاعة الشات)
export interface GeminiChatRequest {
  prompt: string;
}

export interface GeminiChatResponse {
  responseText: string;
}

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private baseUrl = 'http://localhost:5000/api/chat'; // (ده المسار اللي عملناه في الباك إند)

  constructor(private http: HttpClient) { }

  sendMessage(prompt: string): Observable<GeminiChatResponse> {
    const request: GeminiChatRequest = { prompt: prompt };
    return this.http.post<GeminiChatResponse>(`${this.baseUrl}/send`, request);
  }
}
