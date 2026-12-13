import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { HeaderComponent } from '../../../layout/header/header.component';
import { AuthService } from '../../../core/services/auth.service';
import { RouterLink } from '@angular/router';
const API_BASE = ''; // e.g. 'https://localhost:7001'
const FORGOT_URL = '/api/auth/forgot-password'; // <-- change to your real endpoint (expects POST { email })
@Component({
  selector: 'app-forgetpassword',
  imports: [HeaderComponent, ReactiveFormsModule, RouterLink],
  templateUrl: './forgetpassword.component.html',
  styleUrl: './forgetpassword.component.css',
})
export class ForgetpasswordComponent {
  private authService = inject(AuthService);
  private http = inject(HttpClient);
  private fb = inject(FormBuilder);

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });

  loading = signal(false);
  sent = signal(false); // true after the email was sent -> shows the "check your inbox" screen
  error = signal('');

  get emailInvalid() {
    const c = this.form.controls.email;
    return c.invalid && (c.touched || c.dirty);
  }

  async submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.error.set('');
    try {
      await firstValueFrom(this.authService.forgetPassword(this.form.getRawValue().email));
      this.sent.set(true);
    } catch (err: any) {
      const serverMsg = err?.error?.message ?? err?.error?.title;
      this.error.set(
        err?.status === 404
          ? 'We couldn’t find an account with that email.'
          : serverMsg
            ? String(serverMsg)
            : err?.status
              ? 'Something went wrong. Please try again.'
              : 'Cannot reach the server right now.',
      );
    } finally {
      this.loading.set(false);
    }
  }

  /** "Use a different email" on the success screen */
  reset() {
    this.sent.set(false);
    this.error.set('');
  }
}
