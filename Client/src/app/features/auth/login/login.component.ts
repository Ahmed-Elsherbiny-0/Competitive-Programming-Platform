import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, Validators, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { HeaderComponent } from '../../../layout/header/header.component';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, HeaderComponent, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  authService = inject(AuthService);
  private http = inject(HttpClient);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  showPassword = signal(false);
  loading = signal(false);
  error = signal('');

  // helpers so the HTML can show errors only after the user touched a field
  invalid(name: 'email' | 'password') {
    const c = this.form.controls[name];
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
      let data = this.form.getRawValue();
      await firstValueFrom(this.authService.login(data));
      this.router.navigateByUrl('/');
    } catch (err: any) {
      this.error.set(
        err?.status === 401
          ? 'Wrong email or password.'
          : err?.status === 403
            ? 'Email is not confirmed'
            : err?.status
              ? 'Something went wrong. Please try again.'
              : 'Cannot reach the server right now.',
      );
    } finally {
      this.loading.set(false);
    }
  }
}
