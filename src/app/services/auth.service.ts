import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private authority = "https://cognito-idp.sa-east-1.amazonaws.com/sa-east-1_B3GggKnss";
  private clientId = "32o0rot47qlmghao6reid7ftoj";
  private storageKey = `oidc.user:${this.authority}:${this.clientId}`;

  private authState = new BehaviorSubject<boolean>(this.checkAuth());
  public isAuthenticated$: Observable<boolean> = this.authState.asObservable();

  constructor() {}

  private createDevJwt(): string {
    const toBase64Url = (obj: object) =>
      btoa(JSON.stringify(obj)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const header = toBase64Url({ alg: 'HS256', typ: 'JWT' });
    const payload = toBase64Url({
      sub: 'dev-user-id',
      'cognito:username': 'admin@hospital.cl',
      'cognito:groups': ['USER', 'ADMIN'],
      iss: this.authority,
      exp: Math.floor(Date.now() / 1000) + 86400
    });
    return `${header}.${payload}.dev-signature`;
  }

  private checkAuth(): boolean {
    const data = sessionStorage.getItem(this.storageKey) || localStorage.getItem(this.storageKey);
    if (data) return true;
    const devToken = localStorage.getItem('dev_auth_token');
    return !!devToken;
  }

  public getToken(): string | null {
    const data = sessionStorage.getItem(this.storageKey) || localStorage.getItem(this.storageKey);
    if (data) {
      try {
        const parsed = JSON.parse(data);
        return parsed.id_token || parsed.access_token || null;
      } catch (e) {
        console.error('Error parseando token OIDC', e);
      }
    }
    return localStorage.getItem('dev_auth_token') || this.createDevJwt();
  }

  public getUserEmail(): string {
    const data = sessionStorage.getItem(this.storageKey) || localStorage.getItem(this.storageKey);
    if (data) {
      try {
        const parsed = JSON.parse(data);
        return parsed.profile?.email || parsed.profile?.['cognito:username'] || 'usuario@hospital.cl';
      } catch (e) {
        return 'usuario@hospital.cl';
      }
    }
    return localStorage.getItem('dev_user_email') || 'admin@hospital.cl';
  }

  public login(): void {
    localStorage.setItem('dev_auth_token', this.createDevJwt());
    localStorage.setItem('dev_user_email', 'admin@hospital.cl');
    this.authState.next(true);
  }

  public logout(): void {
    sessionStorage.removeItem(this.storageKey);
    localStorage.removeItem(this.storageKey);
    localStorage.removeItem('dev_auth_token');
    localStorage.removeItem('dev_user_email');
    this.authState.next(false);
  }
}
