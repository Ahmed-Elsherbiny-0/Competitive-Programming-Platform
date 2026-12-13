import { HTTP_INTERCEPTORS, HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { environment } from '../../environment/environment.development';
import { Router } from '@angular/router';
import { User } from '../../shared/models/user';
import { LoginRequest, LoginResponse, RegisterRequest, Session } from '../../shared/models/auth';
import { catchError, finalize, Observable, of, shareReplay, tap, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private refreshSub$: Observable<any> | null = null;
  private httpClient = inject(HttpClient);
  private baseUrl = environment.apiUrl;
  router = inject(Router);
  currentUser = signal<User | null>(null);
  currentSession = signal<Session | null>(null);
  login(data: LoginRequest): Observable<LoginResponse> {
    return this.httpClient
      .post<LoginResponse>(this.baseUrl + 'auth/login', data)
      .pipe(tap((res) => this.saveSession(res)));
  }

  register(data: RegisterRequest) {
    return this.httpClient.post(this.baseUrl + 'auth/register', data, {
      headers: {
        origin: `${environment.apiUrl}/verify-email`,
      },
    });
  }

  forgetPassword(email: string) {
    return this.httpClient.post(this.baseUrl + 'auth/forget-password', { email });
  }

  resendVerification(email: string) {
    return this.httpClient.post(this.baseUrl + 'auth/resend-confirmation-email', { email: email });
  }

  getRefreshToken() {
    let refreshToken = localStorage.getItem('refreshToken');
    if (this.refreshSub$) {
      return this.refreshSub$;
    }
    if (refreshToken) {
      this.refreshSub$ = this.httpClient
        .post<LoginResponse>(this.baseUrl + 'auth/refresh', { refreshToken })
        .pipe(
          tap((x) => {
            this.saveSession(x);
          }),
          catchError((err) => {
            this.logout(true);
            this.clearSession();
            return throwError(() => err);
          }),
          finalize(() => (this.refreshSub$ = null)),
          shareReplay({ bufferSize: 1, refCount: false }),
        );
      return this.refreshSub$;
    }
    return this.logout();
  }
  logout(routeToLogin = false) {
    this.clearSession();
    if (routeToLogin) {
      this.router.navigateByUrl('/login');
    }
    return of(null);
  }
  confirmEmail(code: string, userId: string) {
    return this.httpClient.post(
      this.baseUrl + 'auth/confirm-email',
      {},
      {
        params: { code, userId },
      },
    );
  }

  private saveSession(res: LoginResponse) {
    const session: Session = {
      user: {
        id: res.id,
        email: res.email,
        username: res.username,
        firstName: res.fristName,
        lastName: res.lastName,
        pictureUrl: res.pictureUrl,
        planId: res.planId,
      },
      token: res.token,
      expiresAt: Date.now() + res.expiresIn * 1000,
      refreshToken: res.refreshToken,
      refreshTokenExpiration: res.refreshTokenExpiration,
    };

    localStorage.setItem('refreshToken', session.refreshToken);

    this.currentSession.set(session);
    this.currentUser.set(session.user);
  }
  private clearSession() {
    localStorage.removeItem('refreshToken');
    this.currentUser.set(null);
    this.currentSession.set(null);
  }
}
