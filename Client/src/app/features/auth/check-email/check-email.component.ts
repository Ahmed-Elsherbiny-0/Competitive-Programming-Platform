import { Component, computed, inject, signal } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { ActivatedRoute, Router, RouterLink, RouterOutlet } from '@angular/router';
import { HeaderComponent } from '../../../layout/header/header.component';

const COOLDOWN_SECONDS = 60;

// Quick "open inbox" links for common providers
const MAIL_PROVIDERS: Record<string, { name: string; url: string }> = {
  'gmail.com': { name: 'Gmail', url: 'https://mail.google.com' },
  'googlemail.com': { name: 'Gmail', url: 'https://mail.google.com' },
  'outlook.com': { name: 'Outlook', url: 'https://outlook.live.com/mail' },
  'hotmail.com': { name: 'Outlook', url: 'https://outlook.live.com/mail' },
  'live.com': { name: 'Outlook', url: 'https://outlook.live.com/mail' },
  'yahoo.com': { name: 'Yahoo Mail', url: 'https://mail.yahoo.com' },
  'icloud.com': { name: 'iCloud Mail', url: 'https://www.icloud.com/mail' },
  'proton.me': { name: 'Proton Mail', url: 'https://mail.proton.me' },
  'protonmail.com': { name: 'Proton Mail', url: 'https://mail.proton.me' },
};
@Component({
  selector: 'app-check-email',
  imports: [HeaderComponent, RouterLink],
  templateUrl: './check-email.component.html',
  styleUrl: './check-email.component.css',
})
export class CheckEmailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);

  /** Email comes from ?email=... or router state set by the register page. */
  readonly email = signal<string>(
    this.route.snapshot.queryParamMap.get('email') ??
      (this.router.currentNavigation()?.extras.state?.['email'] as string) ??
      (history.state?.['email'] as string) ??
      '',
  );

  readonly loading = signal(false);
  readonly error = signal('');
  readonly resent = signal(false);
  readonly cooldown = signal(COOLDOWN_SECONDS); // register just sent one, so start locked

  private readonly provider = computed(() => {
    const domain = this.email().split('@')[1]?.toLowerCase();
    return domain ? MAIL_PROVIDERS[domain] : undefined;
  });
  readonly mailUrl = computed(() => this.provider()?.url ?? '');
  readonly mailName = computed(() => this.provider()?.name ?? 'your inbox');

  private timer?: ReturnType<typeof setInterval>;

  constructor() {
    this.startCooldown();
  }

  resend(): void {
    if (this.loading() || this.cooldown() > 0 || !this.email()) return;

    this.loading.set(true);
    this.error.set('');
    this.resent.set(false);

    this.auth.resendVerification(this.email()).subscribe({
      next: () => {
        this.loading.set(false);
        this.resent.set(true);
        this.startCooldown();
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.message ?? 'Could not send the email. Try again in a moment.');
      },
    });
  }

  private startCooldown(): void {
    clearInterval(this.timer);
    this.cooldown.set(COOLDOWN_SECONDS);
    this.timer = setInterval(() => {
      this.cooldown.update((s) => Math.max(0, s - 1));
      if (this.cooldown() === 0) clearInterval(this.timer);
    }, 1000);
  }

  ngOnDestroy(): void {
    clearInterval(this.timer);
  }
}
