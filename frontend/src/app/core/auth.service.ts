import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, map, tap } from 'rxjs';
import { API_BASE_URL } from './api-config';
import { AuthState, LoginResponse, Role } from './models';

interface LoginPayload {
  email: string;
  password: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly storageKey = 'thp.auth';
  private readonly authStateSubject = new BehaviorSubject<AuthState | null>(this.readState());

  readonly authState$ = this.authStateSubject.asObservable();

  constructor(private readonly http: HttpClient) {}

  login(payload: LoginPayload): Observable<AuthState> {
    return this.http.post<LoginResponse>(`${API_BASE_URL}/api/auth/login`, payload).pipe(
      map((response) => ({ ...response })),
      tap((state) => this.setState(state))
    );
  }

  logout(): void {
    this.clearState();
  }

  getToken(): string | null {
    return this.authStateSubject.value?.token ?? null;
  }

  getRole(): Role | null {
    return this.authStateSubject.value?.role ?? null;
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  private setState(state: AuthState): void {
    localStorage.setItem(this.storageKey, JSON.stringify(state));
    this.authStateSubject.next(state);
  }

  private clearState(): void {
    localStorage.removeItem(this.storageKey);
    this.authStateSubject.next(null);
  }

  private readState(): AuthState | null {
    const raw = localStorage.getItem(this.storageKey);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as AuthState;
    } catch {
      localStorage.removeItem(this.storageKey);
      return null;
    }
  }
}
