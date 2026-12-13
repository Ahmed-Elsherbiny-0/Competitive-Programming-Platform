import { Component, inject, signal } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { ActivatedRoute, RouterLink } from '@angular/router';
type Status = 'loading' | 'success' | 'error';
@Component({
  selector: 'app-verfiy-email',
  imports: [RouterLink],
  templateUrl: './verfiy-email.component.html',
  styleUrl: './verfiy-email.component.css',
})
export class VerfiyEmailComponent {
  private route = inject(ActivatedRoute);
  private authService = inject(AuthService);

  status = signal<Status>('loading');

  ngOnInit() {
    const code = this.route.snapshot.queryParamMap.get('code');
    const userId = this.route.snapshot.queryParamMap.get('userId');

    // the link must contain both values
    if (!code || !userId) {
      this.status.set('error');
      return;
    }

    this.authService.confirmEmail(code, userId).subscribe({
      next: () => this.status.set('success'),
      error: () => this.status.set('error'),
    });
  }
}
