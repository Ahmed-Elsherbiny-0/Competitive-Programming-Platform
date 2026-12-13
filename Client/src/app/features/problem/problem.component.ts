import {
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ProblemService } from '../../core/services/problem.service';
import { FooterComponent } from '../../layout/footer/footer.component';
import { HeaderComponent } from '../../layout/header/header.component';
import { MarkdownComponent } from 'ngx-markdown';
import { closeBrackets } from '@codemirror/autocomplete';
import { Compartment, EditorState } from '@codemirror/state';
import { EditorView, keymap, lineNumbers, highlightActiveLine } from '@codemirror/view';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import {
  HighlightStyle,
  indentUnit,
  syntaxHighlighting,
  bracketMatching,
} from '@codemirror/language';
import { cpp } from '@codemirror/lang-cpp';
import { python } from '@codemirror/lang-python';
import { java } from '@codemirror/lang-java';
import { tags as t } from '@lezer/highlight';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  DIFFICULTIES,
  LangKey,
  LANGUAGES,
  ProblemDto,
  STARTER,
  SubmissionDto,
  VERDICTS,
} from '../../shared/models/problemdetails';
type LeftTab = 'description' | 'submissions';
type MobileTab = 'problem' | 'code';

// editor look: only CSS variables, so light + dark themes work automatically
const editorTheme = EditorView.theme({
  '&': { height: '100%', backgroundColor: 'transparent', color: 'var(--tx)', fontSize: '13.5px' },
  '.cm-scroller': {
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
    lineHeight: '1.65',
  },
  '.cm-content': { caretColor: 'var(--pr)', padding: '12px 0' },
  '.cm-gutters': { backgroundColor: 'transparent', color: 'var(--mu)', border: 'none' },
  '.cm-activeLine': { backgroundColor: 'color-mix(in srgb, var(--pr) 7%, transparent)' },
  '.cm-activeLineGutter': { backgroundColor: 'transparent', color: 'var(--tx)' },
  '&.cm-focused': { outline: 'none' },
  '&.cm-focused .cm-cursor': { borderLeftColor: 'var(--pr)' },
  '.cm-selectionBackground, &.cm-focused .cm-selectionBackground, ::selection': {
    backgroundColor: 'color-mix(in srgb, var(--pr) 28%, transparent) !important',
  },
});
const editorHighlight = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.modifier], color: 'var(--pr)', fontWeight: '600' },
  { tag: [t.string, t.character], color: 'var(--ac)' },
  { tag: [t.number, t.bool, t.null], color: 'var(--pr2)' },
  { tag: [t.comment, t.lineComment, t.blockComment], color: 'var(--mu)', fontStyle: 'italic' },
  { tag: [t.typeName, t.className], color: 'var(--pr2)' },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: 'var(--ac)' },
  { tag: [t.processingInstruction, t.meta], color: 'var(--mu)' },
]);

const langExt = (k: LangKey) => (k === 'cpp' ? cpp() : k === 'python' ? python() : java());

@Component({
  selector: 'app-problem',
  imports: [FooterComponent, HeaderComponent, MarkdownComponent],
  templateUrl: './problem.component.html',
  styleUrl: './problem.component.css',
})
export class ProblemComponent {
  private api = inject(ProblemService);
  private route = inject(ActivatedRoute);
  private destroyRef = inject(DestroyRef);

  readonly languages = LANGUAGES;
  readonly verdicts = VERDICTS;
  myIds = signal<Set<number>>(new Set());
  // ----- data -----
  problemId = signal(Number(this.route.snapshot.paramMap.get('id')) || 1);
  /** group from the url: /problem/6?groupId=1  (undefined = no group) */
  groupId = signal<number | undefined>(this.readGroupId());
  problem = signal<ProblemDto | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);

  // ----- layout -----
  leftTab = signal<LeftTab>('description');
  mobileTab = signal<MobileTab>('problem');

  // ----- editor -----
  langKey = signal<LangKey>('cpp');
  langMenu = signal(false);
  code = signal(STARTER.cpp);
  private editorHost = viewChild<ElementRef<HTMLDivElement>>('editorHost');
  private view?: EditorView;
  private langCompartment = new Compartment();

  // ----- submissions -----
  submitting = signal(false);
  result = signal<SubmissionDto | null>(null);
  copiedId = signal<number | null>(null);

  // ----- derived -----
  language = computed(() => LANGUAGES.find((l) => l.key === this.langKey()) ?? LANGUAGES[0]);
  difficulty = computed(() => DIFFICULTIES[this.problem()?.difficulty ?? 0] ?? null);
  /** my submissions come inside the problem json (newest first) */
  history = computed(() =>
    [...(this.problem()?.submissions ?? [])].sort(
      (a, b) => +this.date(b.createdAt) - +this.date(a.createdAt),
    ),
  );
  /** only sample test cases are shown to the user */
  samples = computed(() =>
    (this.problem()?.testCases ?? [])
      .filter((c) => c.isSample)
      .sort((a, b) => a.sortOrder - b.sortOrder),
  );
  hiddenCount = computed(() => (this.problem()?.testCases ?? []).filter((c) => !c.isSample).length);
  constraintLines = computed(() =>
    (this.problem()?.constraints ?? '')
      .split(/\r?\n|\\n/)
      .map((s) => s.trim())
      .filter(Boolean),
  );
  resultVerdict = computed(() => {
    const r = this.result();
    return r
      ? (VERDICTS[r.verdict] ?? { label: `Verdict ${r.verdict}`, tone: 'bad' as const })
      : null;
  });
  accepted = computed(
    () => this.history().filter((s) => VERDICTS[s.verdict]?.label === 'Accepted').length,
  );

  constructor() {
    this.loadProblem();

    // create the editor once its host element exists
    effect(() => {
      const host = this.editorHost()?.nativeElement;
      if (host && !this.view) this.createEditor(host);
    });
    this.destroyRef.onDestroy(() => this.view?.destroy());
  }

  // ================== loading ==================
  private readGroupId() {
    const n = Number(this.route.snapshot.queryParamMap.get('groupId'));
    return Number.isInteger(n) && n > 0 ? n : undefined;
  }

  loadProblem() {
    this.loading.set(true);
    this.error.set(null);
    this.api
      .getProblem(this.problemId())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (p) => {
          this.problem.set(p);
          this.loading.set(false);
          this.restoreDraft();
        },
        error: (e) => {
          this.error.set(
            e?.status === 404
              ? 'Problem not found.'
              : 'Could not load the problem. Is the API running?',
          );
          this.loading.set(false);
        },
      });
  }

  /** reloads the problem quietly so the Submissions tab shows the newest submission */
  refreshHistory() {
    this.api
      .getProblem(this.problemId())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({ next: (p) => this.problem.set(p), error: () => {} });
  }

  // ================== editor ==================
  private createEditor(host: HTMLDivElement) {
    this.view = new EditorView({
      parent: host,
      state: EditorState.create({
        doc: this.code(),
        extensions: [
          lineNumbers(),
          highlightActiveLine(),
          history(),
          bracketMatching(),
          closeBrackets(),
          indentUnit.of('    '),
          keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
          editorTheme,
          syntaxHighlighting(editorHighlight),
          this.langCompartment.of(langExt(this.langKey())),
          EditorView.updateListener.of((u) => {
            if (!u.docChanged) return;
            const v = u.state.doc.toString();
            this.code.set(v);
            this.saveDraft(v);
          }),
        ],
      }),
    });
  }

  private setDoc(text: string) {
    if (!this.view) return;
    this.view.dispatch({ changes: { from: 0, to: this.view.state.doc.length, insert: text } });
  }

  private draftKey(k: LangKey = this.langKey()) {
    return `algoforge:draft:${this.problemId()}:${k}`;
  }
  private saveDraft(v: string) {
    try {
      localStorage.setItem(this.draftKey(), v);
    } catch {
      /* storage not available */
    }
  }
  private restoreDraft() {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(this.draftKey());
    } catch {
      /* storage not available */
    }
    const text = saved ?? STARTER[this.langKey()];
    this.code.set(text);
    this.setDoc(text);
  }

  chooseLang(k: LangKey) {
    this.langMenu.set(false);
    if (k === this.langKey()) return;
    this.langKey.set(k);
    this.view?.dispatch({ effects: this.langCompartment.reconfigure(langExt(k)) });
    this.restoreDraft();
  }

  resetCode() {
    const text = STARTER[this.langKey()];
    this.code.set(text);
    this.setDoc(text);
    this.saveDraft(text);
  }

  // ================== submit ==================
  submit() {
    if (this.submitting() || !this.code().trim()) return;
    this.submitting.set(true);
    this.result.set(null);
    this.mobileTab.set('code');

    this.api
      .submit({
        problemId: this.problemId(),
        language: this.language().id,
        sourceCode: this.code(),
        ...(this.groupId() ? { groupId: this.groupId() } : {}),
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ id }) => {
          // the API only returns the id: show "judging" and ask for the verdict
          this.result.set({
            id,
            problemId: this.problemId(),
            language: this.language().id,
            verdict: 1,
            timeMs: null,
            memoryKb: null,
            failedTestCaseOrder: null,
            compilerOutput: null,
            createdAt: new Date().toISOString(),
          });
          this.api
            .waitForVerdict(id)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
              next: (u) => this.result.set(u),
              error: () => this.finishSubmit(),
              complete: () => this.finishSubmit(),
            });
        },
        error: () => {
          this.submitting.set(false);
          this.result.set({
            id: 0,
            problemId: this.problemId(),
            language: this.language().id,
            verdict: 6,
            timeMs: null,
            memoryKb: null,
            failedTestCaseOrder: null,
            compilerOutput:
              'Could not reach the server. Check that the API is running and you are signed in.',
            createdAt: new Date().toISOString(),
          });
        },
      });
  }

  private finishSubmit() {
    this.submitting.set(false);
    this.refreshHistory();
  }

  openSubmission(s: SubmissionDto) {
    this.result.set(s);
    this.mobileTab.set('code');
  }

  /** puts the code of an old submission back into the editor */
  loadCode(s: SubmissionDto) {
    if (!s.sourceCode) return;
    const lang = LANGUAGES.find((l) => l.id === s.language);
    if (lang && lang.key !== this.langKey()) {
      this.langKey.set(lang.key);
      this.view?.dispatch({ effects: this.langCompartment.reconfigure(langExt(lang.key)) });
    }
    this.code.set(s.sourceCode);
    this.setDoc(s.sourceCode);
    this.saveDraft(s.sourceCode);
    this.mobileTab.set('code');
  }

  async copy(text: string, id: number) {
    try {
      await navigator.clipboard.writeText(text);
      this.copiedId.set(id);
      setTimeout(() => this.copiedId.set(null), 1200);
    } catch {
      /* clipboard not available */
    }
  }

  // ================== helpers ==================
  /** the API sends UTC times without a "Z" */
  private date(s: string) {
    return new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(s) ? s : s + 'Z');
  }
  ago(s: string) {
    const sec = Math.max(0, Math.round((Date.now() - +this.date(s)) / 1000));
    if (sec < 60) return 'just now';
    if (sec < 3600) return `${Math.floor(sec / 60)} min ago`;
    if (sec < 86400) return `${Math.floor(sec / 3600)} h ago`;
    return `${Math.floor(sec / 86400)} d ago`;
  }
  verdictOf(n: number) {
    return VERDICTS[n] ?? { label: `Verdict ${n}`, tone: 'bad' as const };
  }
  langLabel(id: number) {
    return LANGUAGES.find((l) => l.id === id)?.label ?? `Lang ${id}`;
  }
  show(s: string) {
    return s.replace(/\\n/g, '\n').replace(/\n$/, '');
  }
  mb(kb: number | null) {
    return kb == null ? '-' : kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;
  }
  toneClass(tone: 'pending' | 'ok' | 'bad') {
    return tone === 'ok'
      ? 'bg-green-500/15 text-green-500 ring-green-500/30'
      : tone === 'pending'
        ? 'bg-amber-500/15 text-amber-500 ring-amber-500/30'
        : 'bg-red-500/15 text-red-500 ring-red-500/30';
  }
}
