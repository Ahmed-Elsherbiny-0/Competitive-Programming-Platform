import {
  Component,
  computed,
  DestroyRef,
  effect,
  HostListener,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { GroupService } from '../../core/services/group.service';
import { catchError, debounceTime, EMPTY, expand, of, reduce, Subject, switchMap, tap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { GroupDto } from '../../shared/models/group';
import { FooterComponent } from '../../layout/footer/footer.component';
import { HeaderComponent } from '../../layout/header/header.component';
import { AuthService } from '../../core/services/auth.service';

type Tab = 'all' | 'mine';
type Membership = 'member' | 'requested' | 'none';

const PAGE_SIZE = 8;
const NAME_MAX = 50;
const DESC_MAX = 300;

// card banner colors (full class names so Tailwind keeps them)
const BANNERS = [
  'from-brand/45 via-brand2/20 to-transparent',
  'from-accent/45 via-brand/15 to-transparent',
  'from-brand2/45 via-accent/15 to-transparent',
  'from-brand/30 via-accent/25 to-brand2/10',
];
@Component({
  selector: 'app-groups',
  imports: [FooterComponent, RouterLink, HeaderComponent],
  templateUrl: './groups.component.html',
  styleUrl: './groups.component.css',
})
export class GroupsComponent {
  private api = inject(GroupService);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  private auth = inject(AuthService);

  readonly skeleton = Array.from({ length: 8 }, (_, i) => i);

  // true when there is a signed-in user (updates by itself on login / logout)
  loggedIn = computed(() => !!this.auth.currentSession());

  // signed in -> start on "My groups", otherwise "All groups"
  tab = signal<Tab>(this.auth.currentSession() ? 'mine' : 'all');
  search = signal('');
  page = signal(1);

  groups = signal<GroupDto[]>([]);
  total = signal(0);
  loading = signal(true);
  error = signal<string | null>(null);
  notice = signal<string | null>(null);
  joining = signal<number | null>(null);
  brokenPhotos = signal<Set<number>>(new Set());

  // ----- my membership (to show Open / Requested / Join) -----
  myIds = signal<Set<number>>(new Set()); // groups I am a member of
  requestedIds = signal<Set<number>>(new Set()); // groups I asked to join (waiting for approval)

  // ----- create group form -----
  readonly nameMax = NAME_MAX;
  readonly descMax = DESC_MAX;
  showCreate = signal(false);
  formName = signal('');
  formDesc = signal('');
  touched = signal(false);
  creating = signal(false);
  createError = signal<string | null>(null);

  nameError = computed(() => {
    const n = this.formName().trim();
    if (!n) return 'Group name is required.';
    if (n.length < 3) return 'Use at least 3 characters.';
    return null;
  });

  private load$ = new Subject<void>();
  private search$ = new Subject<void>();
  private noticeTimer?: ReturnType<typeof setTimeout>;

  totalPages = computed(() => Math.max(1, Math.ceil(this.total() / PAGE_SIZE)));
  /** up to 5 page numbers around the current page */
  pages = computed(() => {
    const t = this.totalPages();
    const start = Math.max(1, Math.min(this.page() - 2, t - 4));
    return Array.from({ length: Math.min(5, t) }, (_, i) => start + i);
  });

  constructor() {
    this.load$
      .pipe(
        tap(() => {
          this.loading.set(true);
          this.error.set(null);
        }),
        switchMap(() =>
          this.api
            .getGroups({
              pageIndex: this.page(),
              pageSize: PAGE_SIZE,
              search: this.search(),
              mine: this.tab() === 'mine',
            })
            .pipe(
              catchError(() => {
                this.error.set('Could not load the groups. Check that the API is running.');
                return of(null);
              }),
            ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((res) => {
        if (res) {
          this.groups.set(res.data ?? []);
          this.total.set(res.count ?? 0);
        }
        this.loading.set(false);
      });

    // wait a little while the user types
    this.search$
      .pipe(debounceTime(350), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.load$.next());

    this.load$.next();

    // when a user is signed in, load which groups I am in / requested
    effect(() => {
      const signedIn = this.loggedIn();
      untracked(() => {
        if (signedIn) this.loadMembership();
      });
    });

    this.destroyRef.onDestroy(() => clearTimeout(this.noticeTimer));
  }

  // ================== membership ==================
  /** loads my group ids (all pages) + the ids I requested to join */
  private loadMembership() {
    if (!this.loggedIn()) return;

    const size = 50;
    const page = (i: number) => this.api.getGroups({ pageIndex: i, pageSize: size, mine: true });
    page(1)
      .pipe(
        expand((r) =>
          r.data.length && r.pageIndex * size < r.count ? page(r.pageIndex + 1) : EMPTY,
        ),
        reduce((ids, r) => {
          (r.data ?? []).forEach((g) => ids.add(g.id));
          return ids;
        }, new Set<number>()),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({ next: (ids) => this.myIds.set(ids), error: () => {} });

    this.api
      .getRequestedIds()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({ next: (ids) => this.requestedIds.set(new Set(ids ?? [])), error: () => {} });
  }

  /** what to show on the card button */
  membership(g: GroupDto): Membership {
    if (this.tab() === 'mine' || (g.isMember ?? this.myIds().has(g.id))) return 'member';
    if (this.requestedIds().has(g.id)) return 'requested';
    return 'none';
  }

  // ================== actions ==================
  setTab(t: Tab) {
    if (t === this.tab()) return;
    this.tab.set(t);
    this.page.set(1);
    this.load$.next();
  }

  onSearch(v: string) {
    this.search.set(v);
    this.page.set(1);
    this.search$.next();
  }

  clearSearch() {
    this.onSearch('');
    this.load$.next();
  }

  goPage(p: number) {
    if (p < 1 || p > this.totalPages() || p === this.page()) return;
    this.page.set(p);
    this.load$.next();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  retry() {
    this.load$.next();
  }

  private showNotice(text: string) {
    this.notice.set(text);
    clearTimeout(this.noticeTimer);
    this.noticeTimer = setTimeout(() => this.notice.set(null), 3500);
  }

  // ----- create group -----
  openCreate() {
    if (!this.loggedIn()) {
      this.router.navigate(['/login']);
      return;
    }
    this.formName.set('');
    this.formDesc.set('');
    this.touched.set(false);
    this.createError.set(null);
    this.showCreate.set(true);
    setTimeout(() => document.getElementById('group-name')?.focus(), 50);
  }

  @HostListener('document:keydown.escape')
  closeCreate() {
    if (!this.creating()) this.showCreate.set(false);
  }

  submitCreate() {
    this.touched.set(true);
    if (this.nameError() || this.creating()) return;
    this.creating.set(true);
    this.createError.set(null);
    this.api
      .createGroup({ name: this.formName().trim(), description: this.formDesc().trim() })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.creating.set(false);
          this.showCreate.set(false);
          this.loadMembership();
          if (res?.id) {
            this.router.navigate(['/groups', res.id]);
          } else {
            // no id returned: show the new group in "My groups"
            this.tab.set('mine');
            this.page.set(1);
            this.load$.next();
          }
        },
        error: (e) => {
          this.creating.set(false);
          this.createError.set(
            e?.status === 401
              ? 'Please sign in to create a group.'
              : (e?.error?.detail ??
                  e?.error?.title ??
                  'Could not create the group. Please try again.'),
          );
        },
      });
  }

  // ----- join request -----
  join(g: GroupDto, ev: Event) {
    ev.preventDefault();
    ev.stopPropagation();
    if (!this.loggedIn()) {
      this.router.navigate(['/login']);
      return;
    }
    if (this.joining() !== null) return;
    this.joining.set(g.id);
    this.api
      .join(g.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.joining.set(null);
          // show "Requested" right away, then confirm with the server
          // (if the group approves automatically, it becomes "Open")
          this.requestedIds.update((s) => new Set(s).add(g.id));
          this.showNotice(`Join request sent to "${g.name}".`);
          this.loadMembership();
        },
        error: (e) => {
          this.joining.set(null);
          this.error.set(
            e?.error?.detail ??
              e?.error?.title ??
              `Could not send the request to "${g.name}". Please try again.`,
          );
        },
      });
  }

  // ================== helpers ==================
  initial(g: GroupDto) {
    return (g.name?.trim()[0] ?? '?').toUpperCase();
  }
  /** small square thumbnail from cloudinary (falls back to the letter avatar) */
  thumb(g: GroupDto) {
    const u = g.photo?.url;
    if (!u || this.brokenPhotos().has(g.id)) return null;
    return u.replace('/upload/', '/upload/c_fill,w_128,h_128,q_auto,f_auto/');
  }
  photoFailed(id: number) {
    this.brokenPhotos.update((s) => new Set(s).add(id));
  }
  banner(g: GroupDto) {
    return BANNERS[g.id % BANNERS.length];
  }
  created(g: GroupDto) {
    const d = new Date(g.createdAt);
    return isNaN(+d)
      ? ''
      : d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  }
  from(page: number) {
    return (page - 1) * PAGE_SIZE + 1;
  }
  to(page: number) {
    return Math.min(page * PAGE_SIZE, this.total());
  }
  members(n: number) {
    return `${n} ${n === 1 ? 'member' : 'members'}`;
  }
}
