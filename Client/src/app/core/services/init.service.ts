import { inject, Injectable } from '@angular/core';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root',
})
export class InitService {
  private authService = inject(AuthService);
  init() {
    return this.authService.getRefreshToken();
  }
}
