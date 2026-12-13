import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
  ɵInternalFormsSharedModule,
} from '@angular/forms';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { HeaderComponent } from '../../../layout/header/header.component';
import { AuthService } from '../../../core/services/auth.service';
import { RegisterRequest } from '../../../shared/models/auth';
const API_BASE = ''; // e.g. 'https://localhost:7001'
const REGISTER_URL = '/api/auth/register'; // <-- change to your real endpoint
@Component({
  selector: 'app-register',
  imports: [HeaderComponent, ɵInternalFormsSharedModule, ReactiveFormsModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
})
export class RegisterComponent {
  private authService = inject(AuthService);
  private http = inject(HttpClient);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  form = this.fb.nonNullable.group({
    firstName: ['', [Validators.required, Validators.minLength(2)]],
    lastName: ['', [Validators.required, Validators.minLength(2)]],
    username: [
      '',
      [Validators.required, Validators.minLength(3), Validators.pattern(/^[A-Za-z0-9_.]+$/)],
    ],
    email: ['', [Validators.required, Validators.email]],
    password: [
      '',
      [
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/),
      ],
    ],
  });

  showPassword = signal(false);
  loading = signal(false);
  error = signal('');

  invalid(name: 'firstName' | 'lastName' | 'username' | 'email' | 'password') {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || c.dirty);
  }

  /** Live checklist under the password field */
  rules() {
    const p = this.form.controls.password.value;
    return [
      ['8+ characters', p.length >= 8],
      ['Uppercase letter', /[A-Z]/.test(p)],
      ['Lowercase letter', /[a-z]/.test(p)],
      ['Number', /\d/.test(p)],
      ['Symbol (e.g. @)', /[^A-Za-z0-9]/.test(p)],
    ] as [string, boolean][];
  }

  async submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.error.set('');
    const v = this.form.getRawValue();

    // Body keys match your Postman request exactly (note: "Username" with capital U)
    const body: RegisterRequest = {
      email: v.email,
      password: v.password,
      firstName: v.firstName,
      lastName: v.lastName,
      username: v.username,
    };

    try {
      let email = v.email;
      await firstValueFrom(this.authService.register(body));
      this.router.navigateByUrl('/checkemail', {
        state: { fromRegister: true, email: this.form.value.email },
      });
    } catch (err: any) {
      const serverMsg = err?.error?.message ?? err?.error?.title;
      this.error.set(
        err?.status === 409
          ? 'This email or username is already taken.'
          : serverMsg
            ? String(serverMsg)
            : err?.status
              ? 'Something went wrong. Please check your details.'
              : 'Cannot reach the server right now.',
      );
    } finally {
      this.loading.set(false);
    }
  }
}
