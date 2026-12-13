import { Component, computed, DestroyRef, inject, input, signal } from '@angular/core';
import { LeaderboardResponse } from '../../shared/models/leaderboardparms';
import { LeaderboardService } from '../../core/services/leaderboard.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FooterComponent } from '../../layout/footer/footer.component';
import { HeaderComponent } from '../../layout/header/header.component';
import { AuthService } from '../../core/services/auth.service';
const CARD = [
  'border-amber-400/60 bg-gradient-to-b from-amber-400/20 via-surface to-surface shadow-xl shadow-amber-400/10 sm:pb-8 sm:pt-12',
  'border-slate-300/50 bg-gradient-to-b from-slate-300/15 via-surface to-surface sm:pb-6 sm:pt-9',
  'border-orange-500/50 bg-gradient-to-b from-orange-500/15 via-surface to-surface sm:pb-6 sm:pt-9',
];
const RING = ['ring-amber-400', 'ring-slate-300', 'ring-orange-500'];
const MEDAL = ['🥇', '🥈', '🥉'];

@Component({
  selector: 'app-leaderboard',
  imports: [FooterComponent, HeaderComponent],
  templateUrl: './leaderboard.component.html',
  styleUrl: './leaderboard.component.css',
})
export class LeaderboardComponent {
  private service = inject(LeaderboardService);
  private destroyRef = inject(DestroyRef);
  private auth = inject(AuthService);

  /** how many learners to show */
  limit = signal(20);
  heading = signal('Top learners this week');
  /** username of the signed-in user (his row is highlighted) */
  currentUser = computed<string | null>(() => {
    // TODO: use the real field name of your session
    const x = this.auth.currentSession() as any;
    return x?.userName ?? x?.username ?? x?.user?.userName ?? x?.name ?? null;
  });

  readonly skeleton = [0, 1, 2, 3, 4];

  rows = signal<LeaderboardResponse[]>([]);
  loading = signal(true);
  error = signal(false);

  shown = computed(() => this.rows().slice(0, this.limit()));
  maxXp = computed(() => Math.max(1, ...this.shown().map((u) => u.experience)));

  /** the three champions */
  top3 = computed(() => this.shown().slice(0, 3));
  /** everyone after the top 3 */
  rest = computed(() => this.shown().slice(3));

  readonly card = CARD;
  readonly ring = RING;
  readonly medal = MEDAL;

  constructor() {
    this.load();
  }

  load() {
    this.loading.set(true);
    this.error.set(false);
    this.service
      .getLeaderboard(null)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res: unknown) => {
          this.rows.set(Array.isArray(res) ? (res as LeaderboardResponse[]) : []);
          this.loading.set(false);
        },
        error: () => {
          this.error.set(true);
          this.loading.set(false);
        },
      });
  }

  /** streak is shown only when the backend sends it (streak / currentStreak) */
  streak(u: LeaderboardResponse): number | null {
    const x = u as unknown as { streak?: number; currentStreak?: number };
    return x.streak ?? x.currentStreak ?? null;
  }

  fmt(n: number) {
    return n >= 1e6
      ? (n / 1e6).toFixed(1) + 'M'
      : n >= 1e3
        ? (n / 1e3).toFixed(n >= 1e4 ? 0 : 1) + 'K'
        : String(n);
  }

  /** a stable color per username */
  hue(n: string) {
    return ([...n].reduce((a, c) => a + c.charCodeAt(0), 0) * 9) % 360;
  }

  isMe(u: LeaderboardResponse) {
    const me = this.currentUser();
    return !!me && u.username.toLowerCase() === me.toLowerCase();
  }

  /** width of the xp bar, relative to the first place */
  bar(u: LeaderboardResponse) {
    return Math.max(4, Math.round((u.experience / this.maxXp()) * 100));
  }
}
