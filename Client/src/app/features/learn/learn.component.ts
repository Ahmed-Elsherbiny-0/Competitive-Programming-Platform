import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { HeaderComponent } from '../../layout/header/header.component';
import { FooterComponent } from '../../layout/footer/footer.component';
import { MarkdownComponent } from 'ngx-markdown';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TopicService } from '../../core/services/topic.service';
import { ActivatedRoute } from '@angular/router';
import {
  mapTopic,
  placeholderTopic,
  Topic,
  TopicDto,
  VoteTestDto,
} from '../../shared/models/topic';
import { AuthService } from '../../core/services/auth.service';
import { PracticeService } from '../../core/services/practice.service';
import { mapRoadmap, mapTrack, Roadmap, TrackLevel } from '../../shared/models/practise';
import { firstValueFrom } from 'rxjs';

type Kind = 'lesson' | 'quiz';
type Menu = 'track' | 'topic' | null;
type ViewMode = 'preview' | 'raw';
type VoteState = 'idle' | 'saving' | 'saved' | 'error';

interface Item {
  topicIdx: number;
  kind: Kind;
  testIdx: number;
}

const PASS_PERCENT = 60;
const PAGE_SIZE = 50;
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');

@Component({
  selector: 'app-learn',
  imports: [HeaderComponent, FooterComponent, MarkdownComponent],
  templateUrl: './learn.component.html',
  styleUrl: './learn.component.css',
})
export class LearnComponent {
  private auth = inject(AuthService);
  private topicService = inject(TopicService);
  private practiceService = inject(PracticeService);
  private loadId = 0;

  readonly passPercent = PASS_PERCENT;

  // ----- data from the API -----
  planId = signal<number>(this.auth.currentUser()?.planId ?? 1);
  info = signal<{ title: string; level: TrackLevel } | null>(null);
  tracks = signal<Roadmap[]>([]);
  names = signal<string[]>([]); // get-topics-names-only
  topics = signal<Topic[]>([]); // get-topics (full)
  loading = signal(true);
  switching = signal(false);
  error = signal<string | null>(null);

  // ----- selection -----
  /** what is open right now: one lesson or one test */
  selected = signal<Item>({ topicIdx: 0, kind: 'lesson', testIdx: 0 });
  topicIdx = computed(() => this.selected().topicIdx);
  kind = computed(() => this.selected().kind);
  testIdx = computed(() => this.selected().testIdx);
  menu = signal<Menu>(null);

  // ----- progress -----
  done = signal<Set<string>>(new Set()); // keys: "0:lesson:0" / "0:quiz:1"
  scores = signal<Record<string, number>>({}); // key -> best percent

  // ----- lesson view -----
  mode = signal<ViewMode>('preview');
  copied = signal(false);

  // ----- quiz state -----
  qIdx = signal(0);
  picked = signal<number | null>(null);
  checked = signal(false);
  score = signal(0);
  finished = signal(false);
  /** answers picked in the current test attempt (sent to the API when the test is finished) */
  private chosen: { questionId: number; answerId: number }[] = [];
  voteState = signal<VoteState>('idle');

  // ================== derived ==================
  /** the selected roadmap (from get-all-plans), with the get-plan result as a fallback */
  currentTrack = computed(
    () =>
      this.tracks().find((t) => !!t.id && t.id === this.planId()) ??
      this.tracks().find((t) => t.title === this.info()?.title) ??
      null,
  );
  trackTitle = computed(() => this.currentTrack()?.title ?? this.info()?.title ?? 'Learning plan');
  trackLevel = computed<TrackLevel | null>(
    () => this.currentTrack()?.level ?? this.info()?.level ?? null,
  );

  /** names show up first (fast), then they are replaced by the full topics */
  topicList = computed<Topic[]>(() =>
    this.topics().length ? this.topics() : this.names().map(placeholderTopic),
  );
  topic = computed(() => this.topicList()[this.topicIdx()] ?? null);
  quiz = computed(() =>
    this.kind() === 'quiz' ? (this.topic()?.quizzes[this.testIdx()] ?? null) : null,
  );
  question = computed(() => this.quiz()?.questions[this.qIdx()] ?? null);

  /** ordered list of everything you can open: lesson, its tests, next lesson... */
  items = computed<Item[]>(() =>
    this.topicList().flatMap((t, i) => [
      { topicIdx: i, kind: 'lesson' as Kind, testIdx: 0 },
      ...t.quizzes.map((_, j) => ({ topicIdx: i, kind: 'quiz' as Kind, testIdx: j })),
    ]),
  );
  index = computed(() =>
    this.items().findIndex(
      (i) =>
        i.topicIdx === this.topicIdx() &&
        i.kind === this.kind() &&
        (i.kind === 'lesson' || i.testIdx === this.testIdx()),
    ),
  );
  prevItem = computed(() => this.items()[this.index() - 1] ?? null);
  nextItem = computed(() => this.items()[this.index() + 1] ?? null);

  doneCount = computed(
    () => this.items().filter((i) => this.isDone(i.topicIdx, i.kind, i.testIdx)).length,
  );
  progress = computed(() =>
    this.items().length ? Math.round((this.doneCount() / this.items().length) * 100) : 0,
  );

  // the markdown from the API is used for BOTH the preview and the raw view
  raw = computed(() => (this.topic()?.content ?? '').trim());
  rawLines = computed(() => this.raw().split('\n'));
  fileName = computed(() => `${slug(this.topic()?.title ?? 'topic')}.md`);
  fileSize = computed(() => `${(new Blob([this.raw()]).size / 1024).toFixed(1)} KB`);

  /** questions that have a correct answer (only these count for the score) */
  gradedTotal = computed(() => this.quiz()?.questions.filter((q) => q.graded).length ?? 0);
  quizPercent = computed(() =>
    this.gradedTotal() ? Math.round((this.score() / this.gradedTotal()) * 100) : 100,
  );

  /** text under the picked answer: the API explanation, or a fallback */
  feedback = computed(() => {
    const q = this.question();
    const p = this.picked();
    if (!q || p === null || !this.checked()) return '';
    if (!q.graded)
      return 'Your answer was recorded. No correct answer is set for this question yet.';
    const text =
      q.explanations[p] ?? (p === q.answer ? 'That is correct.' : 'That is not correct.');
    return p === q.answer ? text : `${text} The right answer is "${q.options[q.answer]}".`;
  });

  // ================== loading ==================
  async ngOnInit() {
    await this.load();
    // tracks for the "Change track" menu (not needed to show the lesson)
    try {
      const list = await firstValueFrom(this.practiceService.getAllTracks());
      this.tracks.set((list ?? []).map(mapTrack));
    } catch {
      /* menu will just be empty */
    }
  }

  async load() {
    const id = ++this.loadId;
    const plan = this.planId();

    this.loading.set(true);
    this.error.set(null);
    this.names.set([]);
    this.topics.set([]);
    this.done.set(new Set());
    this.scores.set({});
    this.selected.set({ topicIdx: 0, kind: 'lesson', testIdx: 0 });
    this.resetQuiz();

    // 1) names first -> sidebar appears immediately
    firstValueFrom(this.topicService.getTopicNames(plan))
      .then((n) => id === this.loadId && !this.topics().length && this.names.set(n ?? []))
      .catch(() => {});

    // 2) track title + level for the header
    firstValueFrom(this.practiceService.getMyRoadmap(plan))
      .then((r) => {
        if (id !== this.loadId) return;
        const m = mapRoadmap(r);
        this.info.set({ title: m.title, level: m.level });
      })
      .catch(() => {});

    // 3) full topics (all pages)
    try {
      const first = await firstValueFrom(this.topicService.getTopics(plan, 1, PAGE_SIZE));
      const list = (first.data ?? []).map(mapTopic);
      let page = 1;
      while (list.length < (first.count ?? 0) && page < 20) {
        page++;
        const next = await firstValueFrom(this.topicService.getTopics(plan, page, PAGE_SIZE));
        if (!next.data?.length) break;
        list.push(...next.data.map(mapTopic));
      }
      if (id !== this.loadId) return;
      this.topics.set(list);
      this.done.set(
        new Set(list.flatMap((t, i) => (t.completed ? [this.key(i, 'lesson', 0)] : []))),
      );
    } catch {
      if (id === this.loadId) this.error.set('Could not load the topics.');
    } finally {
      if (id === this.loadId) this.loading.set(false);
    }
  }

  // ================== helpers ==================
  key(topicIdx: number, kind: Kind, testIdx = 0) {
    return `${topicIdx}:${kind}:${kind === 'quiz' ? testIdx : 0}`;
  }
  isDone(topicIdx: number, kind: Kind, testIdx = 0) {
    return this.done().has(this.key(topicIdx, kind, testIdx));
  }
  isCurrent(topicIdx: number, kind: Kind, testIdx = 0) {
    return (
      this.topicIdx() === topicIdx &&
      this.kind() === kind &&
      (kind === 'lesson' || this.testIdx() === testIdx)
    );
  }
  topicFinished(i: number) {
    const t = this.topicList()[i];
    return !!t && this.isDone(i, 'lesson') && t.quizzes.every((_, j) => this.isDone(i, 'quiz', j));
  }
  label(i: Item | null) {
    if (!i) return '';
    const t = this.topicList()[i.topicIdx];
    return i.kind === 'quiz' ? `Test: ${t?.quizzes[i.testIdx]?.title ?? ''}` : (t?.title ?? '');
  }
  isCurrentTrack(t: Roadmap) {
    return t.id ? t.id === this.planId() : t.title === this.info()?.title;
  }

  // ================== actions ==================
  toggleMenu(m: Exclude<Menu, null>) {
    this.menu.update((x) => (x === m ? null : m));
  }

  async switchTrack(t: Roadmap) {
    if (!t.id || this.switching() || t.id === this.planId()) {
      this.menu.set(null);
      return;
    }
    this.switching.set(true);
    try {
      await firstValueFrom(this.practiceService.changeOrAssignRoadmap(t.id));
      this.planId.set(t.id);
      this.info.set({ title: t.title, level: t.level });
      this.menu.set(null);
      await this.load();
    } catch {
      this.error.set('Could not change the track.');
    } finally {
      this.switching.set(false);
    }
  }

  go(topicIdx: number, kind: Kind, testIdx = 0) {
    this.selected.set({ topicIdx, kind, testIdx });
    this.mode.set('preview');
    this.copied.set(false);
    this.resetQuiz();
    this.menu.set(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  step(dir: 1 | -1) {
    const i = this.items()[this.index() + dir];
    if (i) this.go(i.topicIdx, i.kind, i.testIdx);
  }

  /** TODO: call your "complete topic" endpoint here when it exists (state is local for now) */
  toggleRead() {
    const k = this.key(this.topicIdx(), 'lesson');
    this.done.update((s) => {
      const n = new Set(s);
      n.has(k) ? n.delete(k) : n.add(k);
      return n;
    });
  }

  async copyRaw() {
    try {
      await navigator.clipboard.writeText(this.raw());
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 1500);
    } catch {
      /* clipboard not available */
    }
  }

  // ----- quiz -----
  resetQuiz() {
    this.qIdx.set(0);
    this.picked.set(null);
    this.checked.set(false);
    this.score.set(0);
    this.finished.set(false);
    this.chosen = [];
    this.voteState.set('idle');
  }
  pick(i: number) {
    if (!this.checked()) this.picked.set(i);
  }
  check() {
    const q = this.question();
    if (!q || this.picked() === null || this.checked()) return;
    this.checked.set(true);
    if (q.graded && this.picked() === q.answer) this.score.update((s) => s + 1);

    // remember the pick so it can be voted when the test is finished
    const answerId = q.answerIds[this.picked()!];
    if (q.id != null && answerId != null) {
      this.chosen = [
        ...this.chosen.filter((v) => v.questionId !== q.id),
        { questionId: q.id!, answerId },
      ];
    }
  }
  nextQuestion() {
    const total = this.quiz()?.questions.length ?? 0;
    if (this.qIdx() < total - 1) {
      this.qIdx.update((i) => i + 1);
      this.picked.set(null);
      this.checked.set(false);
      return;
    }
    const pct = this.quizPercent();
    const k = this.key(this.topicIdx(), 'quiz', this.testIdx());
    this.finished.set(true);
    this.scores.update((s) => ({ ...s, [k]: Math.max(s[k] ?? 0, pct) }));
    if (pct >= PASS_PERCENT) this.done.update((s) => new Set(s).add(k));
    this.submitVote();
  }

  /** POST { testId, voteAnswers: [{ questionId, answerId }] } -> the answers are saved in the table */
  async submitVote() {
    const quiz = this.quiz();
    const voteAnswers = this.chosen;
    if (!quiz || !voteAnswers.length || this.voteState() === 'saving') return;

    const body: VoteTestDto = { testId: quiz.id, voteAnswers };
    this.voteState.set('saving');
    try {
      await firstValueFrom(this.topicService.voteTest(body));
      this.voteState.set('saved');
    } catch {
      this.voteState.set('error');
    }
  }

  optionClass(i: number) {
    const q = this.question();
    if (!q) return '';
    if (!this.checked() || !q.graded) {
      if (this.checked()) {
        return this.picked() === i
          ? 'border-brand bg-brand/10'
          : 'border-line bg-surface opacity-60';
      }
      return this.picked() === i
        ? 'border-brand bg-brand/10 ring-4 ring-brand/10'
        : 'border-line bg-surface hover:border-brand/60';
    }
    if (i === q.answer) return 'border-green-500 bg-green-500/10';
    if (i === this.picked()) return 'border-red-500 bg-red-500/10';
    return 'border-line bg-surface opacity-60';
  }

  levelBadge(l: TrackLevel) {
    return l === 'Beginner'
      ? 'bg-green-500/15 text-green-600 ring-green-500/30'
      : l === 'Intermediate'
        ? 'bg-amber-500/20 text-amber-600 ring-amber-500/30'
        : 'bg-red-500/15 text-red-500 ring-red-500/30';
  }
  letter(i: number) {
    return String.fromCharCode(65 + i);
  }
}
