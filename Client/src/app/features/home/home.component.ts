import { HttpClient } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { firstValueFrom, timeout } from 'rxjs';
import { LeaderboardService } from '../../core/services/leaderboard.service';
import { LeaderboardResponse } from '../../shared/models/leaderboardparms';
import { HeaderComponent } from '../../layout/header/header.component';
import { FooterComponent } from '../../layout/footer/footer.component';

const API_BASE = ''; // e.g. 'https://localhost:7001'
const EP = {
  stats: '/api/stats',
  roadmaps: '/api/roadmaps',
  leaderboard: '/api/leaderboard',
  testimonials: '/api/testimonials',
  newsletter: '/api/newsletter',
};

const MOCK = {
  stats: { learners: 48210, problems: 2140, roadmaps: 3 },
  roadmaps: [
    {
      id: 1,
      title: 'Programming Foundations',
      description: 'Loops, arrays, strings and your first algorithms.',
      level: 'Beginner',
      steps: 18,
      learners: 12400,
      progress: 0,
    },
    {
      id: 2,
      title: 'Data Structures Essentials',
      description: 'Stacks, queues, trees, heaps and hash maps.',
      level: 'Intermediate',
      steps: 26,
      learners: 8900,
      progress: 0,
    },
    {
      id: 3,
      title: 'Dynamic Programming Mastery',
      description: 'From memoization to state design and optimization.',
      level: 'Advanced',
      steps: 32,
      learners: 5100,
      progress: 0,
    },
  ],
  leaderboard: [
    { username: 'sara_cp', experience: 12840, problemSolved: 987 },
    { username: 'nilo.dev', experience: 11920, problemSolved: 910 },
    { username: 'kenji88', experience: 10760, problemSolved: 884 },
    { username: 'algo_ali', experience: 9980, problemSolved: 845 },
    { username: 'mona.k', experience: 9210, problemSolved: 801 },
  ],
  testimonials: [
    {
      name: 'Yara M.',
      role: 'CS student',
      text: 'The roadmaps removed all the guesswork. I finally knew what to practice each day.',
    },
    {
      name: 'Omar H.',
      role: 'Junior developer',
      text: 'The hints are perfect. They make me think instead of just giving the answer away.',
    },
  ],
};

@Component({
  selector: 'app-home',
  imports: [HeaderComponent, FooterComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent implements OnInit {
  private http = inject(HttpClient);

  stats = signal<{ label: string; value: string }[]>([]);
  testimonials = signal<any[]>([]);
  nlMsg = signal('');
  private leaderboardService = inject(LeaderboardService);

  readonly features = [
    [
      '📚',
      'Curated problem bank',
      'Thousands of problems sorted by topic and difficulty, so you always know what to tackle next.',
    ],
    [
      '🧭',
      'Guided roadmaps',
      'Structured paths from your first loop to advanced algorithms, one focused step at a time.',
    ],
    [
      '💡',
      'AI-powered hints',
      'Stuck? Get a nudge in the right direction without the answer being handed to you.',
    ],
    [
      '📈',
      'Progress analytics',
      'Streaks, topic strength and rating trends that turn practice into visible growth.',
    ],
    [
      '⚔️',
      'Head-to-head duels',
      'Challenge a friend to a friendly race on the same problem and learn from each other.',
    ],
    [
      '🤝',
      'Friendly community',
      'Discuss solutions, share approaches and learn alongside people with the same goals.',
    ],
  ];
  readonly steps = [
    ['Pick your path', 'Choose a roadmap that matches your level and goals.'],
    [
      'Practice with support',
      'Solve problems, use hints when you need them and review explanations.',
    ],
    ['Track your growth', 'Watch your streak, skills and rating improve week after week.'],
  ];
  readonly faqs = [
    [
      'Is AlgoForge free?',
      'Yes. Core features, including problems, roadmaps and progress tracking, are free to use.',
    ],
    [
      'I’m a complete beginner. Where do I start?',
      'Pick a Beginner roadmap. It introduces each topic gently and builds up one step at a time.',
    ],
    [
      'Will the AI hints give me the solution?',
      'No. Hints nudge your thinking in layers, so you still do the solving and actually learn.',
    ],
    [
      'Which programming languages can I use?',
      'You can solve problems in the most popular languages, and you can switch whenever you like.',
    ],
  ];

  async ngOnInit() {
    const s: any = (await firstValueFrom(this.leaderboardService.getStatistics())) ?? MOCK.stats;
    const items: [string, number][] = [
      ['Learners', s.usersCounter],
      ['Problems', s.problemsCounter],
      ['Roadmaps', 3],
    ];
    this.animate(items);

    const t: any = await this.get(EP.testimonials);
    this.testimonials.set((Array.isArray(t) ? t : MOCK.testimonials).slice(0, 3));
  }

  private async get(path: string) {
    try {
      const res = await firstValueFrom(this.http.get(API_BASE + path).pipe(timeout(4000)));
      return res;
    } catch {
      return null;
    }
  }

  fmt(n: number) {
    return n >= 1e6
      ? (n / 1e6).toFixed(1) + 'M'
      : n >= 1e3
        ? (n / 1e3).toFixed(n >= 1e4 ? 0 : 1) + 'K'
        : String(n);
  }

  private animate(items: [string, number][]) {
    const t0 = performance.now();
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / 1200),
        e = 1 - Math.pow(1 - p, 3);
      this.stats.set(
        items.map(([label, v]) => ({
          label,
          value: this.fmt(Math.round(v * e)) + (p === 1 ? '+' : ''),
        })),
      );
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  hue(n: string) {
    return ([...n].reduce((a, c) => a + c.charCodeAt(0), 0) * 9) % 360;
  }

  async subscribe(e: Event, input: HTMLInputElement) {
    e.preventDefault();
    this.nlMsg.set('Subscribing…');
    try {
      await firstValueFrom(this.http.post(API_BASE + EP.newsletter, { email: input.value }));
      this.nlMsg.set('You’re in! Check your inbox. ✓');
      input.value = '';
    } catch (err: any) {
      this.nlMsg.set(
        err?.status === 409
          ? 'You’re already subscribed.'
          : err?.status
            ? 'Something went wrong. Try again.'
            : 'Demo mode: backend not connected yet.',
      );
    }
  }
}
