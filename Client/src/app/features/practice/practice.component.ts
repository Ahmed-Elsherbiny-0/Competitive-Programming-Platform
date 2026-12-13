import { Component, computed, Inject, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { HeaderComponent } from '../../layout/header/header.component';
import {
  Difficulty,
  mapProblemsPage,
  Problem,
  ProblemQuery,
  ProblemStatus,
} from '../../shared/models/problem';
import {
  mapRoadmap,
  mapTrack,
  Roadmap,
  RoadmapProblem,
  RoadmapTopic,
  TrackLevel,
} from '../../shared/models/practise';
import { PracticeService } from '../../core/services/practice.service';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../shared/models/user';
import { FooterComponent } from '../../layout/footer/footer.component';

const PAGE_SIZE = 10;
/** the plan the user is enrolled in (replace with the real enrolled plan id from your backend) */

type Tab = 'roadmap' | 'tracks' | 'problems';

@Component({
  selector: 'app-practice',
  imports: [RouterLink, HeaderComponent, FooterComponent],
  templateUrl: './practice.component.html',
  styleUrl: './practice.component.css',
})
export class PracticeComponent implements OnInit {
  private authService = inject(AuthService);
  user: User | null = this.authService.currentUser();
  private practiceService = inject(PracticeService);
  private searchTimer?: ReturnType<typeof setTimeout>;
  private reqId = 0;

  live = signal(false);
  error = signal<string | null>(null);

  // ================== data access ==================
  private async fetchMyRoadmap(): Promise<Roadmap> {
    return mapRoadmap(
      await firstValueFrom(this.practiceService.getMyRoadmap(this.user?.planId ?? 1)),
    );
  }

  private async fetchTracks(): Promise<Roadmap[]> {
    const list = await firstValueFrom(this.practiceService.getAllTracks());
    return (list ?? []).map(mapTrack);
  }

  private async fetchProblems(q: ProblemQuery) {
    return mapProblemsPage(await firstValueFrom(this.practiceService.getProblems(q)));
  }

  readonly streak = 14;
  readonly weeklyGoal = 10;

  // ================== state ==================
  readonly tabs: { id: Tab; icon: string; title: string; desc: string }[] = [
    { id: 'roadmap', icon: '🧭', title: 'Your Roadmap', desc: 'Continue where you left off' },
    { id: 'tracks', icon: '🚀', title: 'Other Tracks', desc: 'More paths to explore' },
    { id: 'problems', icon: '📚', title: 'Problem Set', desc: 'Browse every problem' },
  ];
  readonly difficulties: ('All' | Difficulty)[] = ['All', 'Easy', 'Medium', 'Hard'];

  tab = signal<Tab>('roadmap');
  loading = signal(true);
  busy = signal(false);

  // ----- roadmaps -----
  /** the roadmap the user is enrolled in */
  myRoadmap = signal<Roadmap | null>(null);
  /** every track from the API (includes the enrolled one) */
  tracks = signal<Roadmap[]>([]);
  /** a track the user opened from "Other Tracks" (shown in the Roadmap tab) */
  viewing = signal<Roadmap | null>(null);

  roadmap = computed(() => this.viewing() ?? this.myRoadmap());

  private isMine(t: Roadmap) {
    const mine = this.myRoadmap();
    if (!mine) return false;
    if (t.id && mine.id) return t.id === mine.id;
    return t.title.trim().toLowerCase() === mine.title.trim().toLowerCase();
  }

  /** all tracks EXCEPT the one the user is enrolled in */
  otherTracks = computed(() => this.tracks().filter((t) => !this.isMine(t)));

  groups = computed(() =>
    (['Beginner', 'Intermediate', 'Advanced'] as TrackLevel[])
      .map((name) => ({ name, list: this.otherTracks().filter((r) => r.level === name) }))
      .filter((g) => g.list.length),
  );

  stats(r: Roadmap | null) {
    const all = (r?.topics ?? []).flatMap((t) => t.problems);
    const solved = all.filter((p) => p.solved).length;
    return {
      total: all.length,
      solved,
      pct: all.length ? Math.round((solved / all.length) * 100) : 0,
      next: all.find((p) => !p.solved) ?? null,
    };
  }
  roadmapStats = computed(() => this.stats(this.roadmap()));
  goalPct = computed(() =>
    Math.min(100, Math.round((this.roadmapStats().solved / this.weeklyGoal) * 100)),
  );

  currentTopicId = computed(
    () => this.roadmap()?.topics?.find((t) => t.problems.length > 0 && !this.done(t))?.id ?? null,
  );
  done(t: RoadmapTopic) {
    return t.problems.length > 0 && t.problems.every((p) => p.solved);
  }
  topicSolved(t: RoadmapTopic) {
    return t.problems.filter((p) => p.solved).length;
  }
  topicPct(t: RoadmapTopic) {
    return t.problems.length ? (this.topicSolved(t) / t.problems.length) * 100 : 0;
  }

  // expanded topics: "roadmapId-topicId"
  open = signal<Set<string>>(new Set());
  key(r: Roadmap, t: RoadmapTopic) {
    return `${r.id}-${t.id}`;
  }
  toggle(k: string) {
    this.open.update((s) => {
      const n = new Set(s);
      n.has(k) ? n.delete(k) : n.add(k);
      return n;
    });
  }
  private openCurrent() {
    const r = this.roadmap();
    const t = r?.topics?.find((x) => x.id === this.currentTopicId()) ?? r?.topics?.[0];
    this.open.set(r && t ? new Set([this.key(r, t)]) : new Set());
  }

  /** open a track from "Other Tracks": loads its full details, then shows it in the Roadmap tab */
  async openTrack(tr: Roadmap) {
    if (!tr.id) return; // needs an id from the backend to load details
    this.busy.set(true);
    try {
      const full = mapRoadmap(await firstValueFrom(this.practiceService.getMyRoadmap(tr.id)));
      this.viewing.set(this.isMine(full) ? null : full);
      this.openCurrent();
      this.tab.set('roadmap');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      this.error.set('Could not load this track');
    } finally {
      this.busy.set(false);
    }
  }
  /** back to the enrolled roadmap */
  backToMine() {
    this.viewing.set(null);
    this.openCurrent();
  }

  // ----- problem set -----
  problems = signal<Problem[]>([]);
  total = signal(0);
  search = signal('');
  difficulty = signal<'All' | Difficulty>('All');
  status = signal<'All' | ProblemStatus>('All');
  page = signal(1);
  totalPages = computed(() => Math.max(1, Math.ceil(this.total() / PAGE_SIZE)));
  pages = computed(() => Array.from({ length: this.totalPages() }, (_, i) => i + 1));
  readonly statusFilters: ['All' | ProblemStatus, string][] = [
    ['All', 'All'],
    ['solved', 'Accepted'],
    ['attempted', 'Attempted'],
    ['todo', 'Not started'],
  ];

  async ngOnInit() {
    const [mine, all] = await Promise.allSettled([this.fetchMyRoadmap(), this.fetchTracks()]);
    if (mine.status === 'fulfilled') {
      this.myRoadmap.set(mine.value);
      this.live.set(true);
      this.openCurrent();
    } else {
      this.error.set('Could not load roadmap');
    }
    if (all.status === 'fulfilled') {
      this.tracks.set(all.value);
      this.live.set(true);
    }
    await this.loadProblems();
    this.loading.set(false);
  }

  async loadProblems() {
    const id = ++this.reqId;
    this.busy.set(true);
    try {
      const res = await this.fetchProblems({
        search: this.search(),
        difficulty: this.difficulty(),
        status: this.status(),
        page: this.page(),
        pageSize: PAGE_SIZE,
      });
      if (id !== this.reqId) return;
      this.problems.set(res.items);
      this.total.set(res.total);
      this.live.set(true);
    } catch {
      if (id === this.reqId) {
        this.problems.set([]);
        this.total.set(0);
      }
    } finally {
      if (id === this.reqId) this.busy.set(false);
    }
  }

  async switchRoadmap(tr: Roadmap) {
    if (!tr.id || this.busy()) return;
    this.busy.set(true);
    try {
      await firstValueFrom(this.practiceService.changeOrAssignRoadmap(tr.id));
      const mine = mapRoadmap(await firstValueFrom(this.practiceService.getMyRoadmap(tr.id)));
      this.myRoadmap.set(mine);
      this.openCurrent();
      this.tab.set('roadmap');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      this.error.set('Could not change roadmap');
    } finally {
      this.busy.set(false);
    }
  }

  onSearch(e: Event) {
    this.search.set((e.target as HTMLInputElement).value);
    this.page.set(1);
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => this.loadProblems(), 300);
  }
  setDifficulty(d: 'All' | Difficulty) {
    this.difficulty.set(d);
    this.page.set(1);
    this.loadProblems();
  }
  setStatus(s: 'All' | ProblemStatus) {
    this.status.set(s);
    this.page.set(1);
    this.loadProblems();
  }
  goTo(p: number) {
    this.page.set(Math.min(Math.max(1, p), this.totalPages()));
    this.loadProblems();
  }

  // ================== looks ==================
  plural(n: number, word: string) {
    return `${n} ${word}${n === 1 ? '' : 's'}`;
  }

  ui(s: ProblemStatus) {
    return s === 'solved'
      ? {
          label: 'Accepted',
          chip: 'bg-green-500/15 text-green-600',
          action: 'Review',
          icon: '✓',
          btn: 'border-2 border-green-600/50 text-green-600 hover:bg-green-500/10',
          row: 'border-l-green-500',
        }
      : s === 'attempted'
        ? {
            label: 'Attempted',
            chip: 'bg-amber-500/20 text-amber-600',
            action: 'Continue',
            icon: '◐',
            btn: 'border-2 border-accent bg-accent text-[#1b2a30] hover:-translate-y-0.5',
            row: 'border-l-accent',
          }
        : {
            label: 'Not started',
            chip: 'bg-surface2 text-muted',
            action: 'Solve Now',
            icon: '',
            btn: 'border-2 border-brand bg-brand text-bg hover:-translate-y-0.5',
            row: 'border-l-transparent',
          };
  }
  statusOf(p: RoadmapProblem): ProblemStatus {
    return p.solved ? 'solved' : 'todo';
  }
  diffBadge(d: Difficulty) {
    return d === 'Easy'
      ? 'bg-green-500/15 text-green-600'
      : d === 'Medium'
        ? 'bg-amber-500/20 text-amber-600'
        : 'bg-red-500/15 text-red-500';
  }
  levelBadge(l: TrackLevel) {
    return l === 'Beginner'
      ? 'bg-green-500/15 text-green-600 ring-green-500/30'
      : l === 'Intermediate'
        ? 'bg-amber-500/20 text-amber-600 ring-amber-500/30'
        : 'bg-red-500/15 text-red-500 ring-red-500/30';
  }
  banner(l: TrackLevel) {
    return l === 'Beginner'
      ? 'from-green-500/30 to-green-500/5'
      : l === 'Intermediate'
        ? 'from-accent/40 to-accent/5'
        : 'from-brand/35 to-brand2/10';
  }
  emoji(l: TrackLevel) {
    return l === 'Beginner' ? '🌱' : l === 'Intermediate' ? '⚡' : '🔥';
  }
}
