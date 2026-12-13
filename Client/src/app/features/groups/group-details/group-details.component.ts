import { Component, computed, DestroyRef, HostListener, inject, signal } from '@angular/core';
import { GroupService } from '../../../core/services/group.service';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { catchError, debounceTime, EMPTY, expand, forkJoin, of, reduce, Subject } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  GROUP_ADMIN_ROLE,
  GROUP_DIFFICULTIES,
  GROUP_STATUS,
  GroupDto,
  GroupMemberDto,
  GroupProblemDto,
  GroupSubmissionDto,
  JoinRequestDto,
  PhotoDto,
  PickerProblemDto,
} from '../../../shared/models/group';
import { FooterComponent } from '../../../layout/footer/footer.component';
import { HeaderComponent } from '../../../layout/header/header.component';

type Tab = 'problems' | 'members' | 'submissions' | 'requests';
type Modal = 'problem' | 'member' | null;

const SUB_PAGE_SIZE = 8;
const PICK_PAGE_SIZE = 20;
@Component({
  selector: 'app-group-details',
  imports: [RouterLink, FooterComponent, HeaderComponent],
  templateUrl: './group-details.component.html',
  styleUrl: './group-details.component.css',
})
export class GroupDetailsComponent {
  private api = inject(GroupService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  private auth = inject(AuthService);

  readonly skeleton = [0, 1, 2, 3];
  readonly statuses = GROUP_STATUS;

  id = signal(Number(this.route.snapshot.paramMap.get('id')) || 0);
  loggedIn = computed(() => !!this.auth.currentSession());
  /** TODO: use the real field name of your session (userId / id / sub ...) */
  private myUserId = computed<string | null>(() => {
    const s = this.auth.currentSession() as any;
    return s?.userId ?? s?.user?.id ?? s?.id ?? s?.sub ?? null;
  });

  // ----- group -----
  group = signal<GroupDto | null>(null);
  loadingGroup = signal(true);
  groupError = signal<string | null>(null);
  brokenPhotos = signal<Set<string>>(new Set());

  // ----- my membership -----
  checked = signal(false); // finished checking if I am a member
  myIds = signal<Set<number>>(new Set());
  requestedIds = signal<Set<number>>(new Set());
  joining = signal(false);
  membership = computed<'member' | 'requested' | 'none'>(() =>
    this.myIds().has(this.id())
      ? 'member'
      : this.requestedIds().has(this.id())
        ? 'requested'
        : 'none',
  );
  isMember = computed(() => this.membership() === 'member');

  // ----- member data -----
  tab = signal<Tab>('problems');
  problems = signal<GroupProblemDto[]>([]);
  problemsLoading = signal(false);
  problemsError = signal(false);
  members = signal<GroupMemberDto[]>([]);
  membersLoading = signal(false);
  membersError = signal(false);

  me = computed(() => this.members().find((m) => m.userId === this.myUserId()) ?? null);
  isAdmin = computed(() => this.me()?.role === GROUP_ADMIN_ROLE);
  percent = computed(() => {
    const total = this.problems().length;
    const solved = this.me()?.countProblemSolved ?? 0;
    return total ? Math.min(100, Math.round((solved / total) * 100)) : 0;
  });
  leaderboard = computed(() =>
    [...this.members()].sort(
      (a, b) =>
        b.countProblemSolved - a.countProblemSolved ||
        +this.date(a.joinedAt) - +this.date(b.joinedAt),
    ),
  );

  // ----- submissions -----
  subs = signal<GroupSubmissionDto[]>([]);
  subsTotal = signal(0);
  subsPage = signal(1);
  subsLoading = signal(false);
  subsError = signal(false);
  private subsLoaded = false;
  private subsReq = 0;
  subsPages = computed(() => Math.max(1, Math.ceil(this.subsTotal() / SUB_PAGE_SIZE)));

  // ----- join requests (admin) -----
  requests = signal<JoinRequestDto[]>([]);
  requestsLoading = signal(false);
  requestsError = signal(false);
  busyUser = signal<string | null>(null);
  private requestsLoaded = false;

  // ----- modals -----
  modal = signal<Modal>(null);
  saving = signal(false);
  modalError = signal<string | null>(null);
  userName = signal('');

  // ----- problem picker (Add problem) -----
  pickQuery = signal('');
  pickItems = signal<PickerProblemDto[]>([]);
  pickTotal = signal(0);
  pickPage = signal(0);
  pickLoading = signal(false);
  pickError = signal(false);
  selected = signal<Set<number>>(new Set());
  private pickReq = 0;
  private pickSearch$ = new Subject<void>();
  notice = signal<string | null>(null);
  private noticeTimer?: ReturnType<typeof setTimeout>;

  /** problems already in the group (shown as "Added" in the picker) */
  existingIds = computed(() => new Set(this.problems().map((p) => p.id)));
  selectedCount = computed(() => this.selected().size);
  pickHasMore = computed(() => this.pickItems().length < this.pickTotal());

  constructor() {
    this.loadGroup();
    this.loadMembership();
    // wait a little while the user types in the picker
    this.pickSearch$
      .pipe(debounceTime(300), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.loadPicker(true));
    this.destroyRef.onDestroy(() => clearTimeout(this.noticeTimer));
  }

  // ================== loading ==================
  loadGroup() {
    this.loadingGroup.set(true);
    this.groupError.set(null);
    this.api
      .getGroup(this.id())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (g) => {
          this.group.set(g);
          this.loadingGroup.set(false);
        },
        error: (e) => {
          this.groupError.set(
            e?.status === 404
              ? 'Group not found.'
              : 'Could not load the group. Is the API running?',
          );
          this.loadingGroup.set(false);
        },
      });
  }

  /** am I a member? did I already ask to join? */
  loadMembership() {
    if (!this.loggedIn()) {
      this.checked.set(true);
      return;
    }
    const size = 50;
    const page = (i: number) => this.api.getGroups({ pageIndex: i, pageSize: size, mine: true });
    const mine$ = page(1).pipe(
      expand((r) =>
        r.data.length && r.pageIndex * size < r.count ? page(r.pageIndex + 1) : EMPTY,
      ),
      reduce((s, r) => {
        (r.data ?? []).forEach((g) => s.add(g.id));
        return s;
      }, new Set<number>()),
      catchError(() => of(new Set<number>())),
    );
    const requested$ = this.api.getRequestedIds().pipe(catchError(() => of([] as number[])));

    forkJoin({ mine: mine$, req: requested$ })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ mine, req }) => {
        this.myIds.set(mine);
        this.requestedIds.set(new Set(req));
        this.checked.set(true);
        if (mine.has(this.id())) this.loadMemberData();
      });
  }

  private loadMemberData() {
    this.loadProblems();
    this.loadMembers();
  }

  loadProblems() {
    this.problemsLoading.set(true);
    this.problemsError.set(false);
    this.api
      .getProblems(this.id())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (p) => {
          this.problems.set(p ?? []);
          this.problemsLoading.set(false);
        },
        error: () => {
          this.problemsError.set(true);
          this.problemsLoading.set(false);
        },
      });
  }

  loadMembers() {
    this.membersLoading.set(true);
    this.membersError.set(false);
    this.api
      .getMembers(this.id())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (m) => {
          this.members.set(m ?? []);
          this.membersLoading.set(false);
        },
        error: () => {
          this.membersError.set(true);
          this.membersLoading.set(false);
        },
      });
  }

  loadSubs(page = this.subsPage()) {
    const req = ++this.subsReq; // ignore old answers
    this.subsLoaded = true;
    this.subsLoading.set(true);
    this.subsError.set(false);
    this.api
      .getSubmissions(this.id(), page, SUB_PAGE_SIZE)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (r) => {
          if (req !== this.subsReq) return;
          this.subs.set(r.data ?? []);
          this.subsTotal.set(r.count ?? 0);
          this.subsPage.set(page);
          this.subsLoading.set(false);
        },
        error: () => {
          if (req !== this.subsReq) return;
          this.subsError.set(true);
          this.subsLoading.set(false);
        },
      });
  }

  loadRequests() {
    this.requestsLoaded = true;
    this.requestsLoading.set(true);
    this.requestsError.set(false);
    this.api
      .getRequests(this.id())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (r) => {
          this.requests.set(r ?? []);
          this.requestsLoading.set(false);
        },
        error: () => {
          this.requestsError.set(true);
          this.requestsLoading.set(false);
        },
      });
  }

  // ================== actions ==================
  setTab(t: Tab) {
    this.tab.set(t);
    if (t === 'submissions' && !this.subsLoaded) this.loadSubs(1);
    if (t === 'requests' && !this.requestsLoaded) this.loadRequests();
  }

  goSubsPage(p: number) {
    if (p < 1 || p > this.subsPages() || p === this.subsPage()) return;
    this.loadSubs(p);
  }

  join() {
    if (!this.loggedIn()) {
      this.router.navigate(['/login']);
      return;
    }
    if (this.joining()) return;
    this.joining.set(true);
    this.api
      .join(this.id())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.joining.set(false);
          this.requestedIds.update((s) => new Set(s).add(this.id()));
          this.showNotice('Join request sent. You will get access once an admin approves it.');
          this.loadMembership(); // becomes "member" if the group approves automatically
        },
        error: (e) => {
          this.joining.set(false);
          this.showNotice(
            e?.error?.detail ?? e?.error?.title ?? 'Could not send the request. Please try again.',
          );
        },
      });
  }

  approve(r: JoinRequestDto) {
    this.runRequest(
      r,
      this.api.approveRequest(this.id(), r.userId),
      `${r.userName} was approved.`,
      true,
    );
  }
  reject(r: JoinRequestDto) {
    this.runRequest(
      r,
      this.api.rejectRequest(this.id(), r.userId),
      `Request from ${r.userName} was rejected.`,
      false,
    );
  }
  private runRequest(
    r: JoinRequestDto,
    call: ReturnType<GroupService['rejectRequest']>,
    msg: string,
    reload: boolean,
  ) {
    if (this.busyUser()) return;
    this.busyUser.set(r.userId);
    call.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.busyUser.set(null);
        this.requests.update((l) => l.filter((x) => x.userId !== r.userId));
        this.showNotice(msg);
        if (reload) {
          this.loadMembers();
          this.loadGroup();
        }
      },
      error: (e) => {
        this.busyUser.set(null);
        this.showNotice(
          e?.error?.detail ?? e?.error?.title ?? 'Something went wrong. Please try again.',
        );
      },
    });
  }

  // ----- modals -----
  openModal(m: Exclude<Modal, null>) {
    this.userName.set('');
    this.modalError.set(null);
    this.modal.set(m);
    if (m === 'problem') this.resetPicker();
    setTimeout(
      () => document.getElementById(m === 'problem' ? 'problem-search' : 'member-name')?.focus(),
      50,
    );
  }

  @HostListener('document:keydown.escape')
  closeModal() {
    if (!this.saving()) this.modal.set(null);
  }

  // ----- problem picker -----
  private resetPicker() {
    this.pickQuery.set('');
    this.pickItems.set([]);
    this.pickTotal.set(0);
    this.pickPage.set(0);
    this.selected.set(new Set());
    this.loadPicker(true);
  }

  onPickSearch(v: string) {
    this.pickQuery.set(v);
    this.pickSearch$.next();
  }

  loadPicker(reset: boolean) {
    const page = reset ? 1 : this.pickPage() + 1;
    const req = ++this.pickReq; // ignore old answers
    this.pickLoading.set(true);
    this.pickError.set(false);
    this.api
      .searchProblems(this.pickQuery(), page, PICK_PAGE_SIZE)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (r) => {
          if (req !== this.pickReq) return;
          const data = r.data ?? [];
          this.pickItems.update((l) => (reset ? data : [...l, ...data]));
          this.pickTotal.set(r.count ?? 0);
          this.pickPage.set(page);
          this.pickLoading.set(false);
        },
        error: () => {
          if (req !== this.pickReq) return;
          this.pickError.set(true);
          this.pickLoading.set(false);
        },
      });
  }

  togglePick(id: number) {
    if (this.existingIds().has(id)) return;
    this.selected.update((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  }

  clearPicks() {
    this.selected.set(new Set());
  }

  submitProblems() {
    if (this.saving()) return;
    const ids = Array.from(this.selected());
    if (!ids.length) {
      this.modalError.set('Select at least one problem.');
      return;
    }
    this.save(this.api.addProblems({ groupId: this.id(), problemIds: ids }), () => {
      this.showNotice(`${ids.length} problem${ids.length === 1 ? '' : 's'} added to the group.`);
      this.loadProblems();
    });
  }

  submitMember() {
    const name = this.userName().trim();
    if (this.saving()) return;
    if (!name) {
      this.modalError.set('Enter a username.');
      return;
    }
    this.save(this.api.addMember({ groupId: this.id(), userName: name }), () => {
      this.showNotice(`${name} was added to the group.`);
      this.loadMembers();
      this.loadGroup();
    });
  }

  private save(call: ReturnType<GroupService['addMember']>, done: () => void) {
    this.saving.set(true);
    this.modalError.set(null);
    call.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.saving.set(false);
        this.modal.set(null);
        done();
      },
      error: (e) => {
        this.saving.set(false);
        this.modalError.set(
          e?.status === 403
            ? 'Only the group admin can do this.'
            : (e?.error?.detail ?? e?.error?.title ?? 'Something went wrong. Please try again.'),
        );
      },
    });
  }

  private showNotice(text: string) {
    this.notice.set(text);
    clearTimeout(this.noticeTimer);
    this.noticeTimer = setTimeout(() => this.notice.set(null), 4000);
  }

  // ================== helpers ==================
  /** the API sends UTC times without a "Z" */
  private date(s: string) {
    return new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(s) ? s : s + 'Z');
  }
  day(s: string) {
    const d = this.date(s);
    return isNaN(+d)
      ? ''
      : d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  }
  dayTime(s: string) {
    const d = this.date(s);
    return isNaN(+d)
      ? ''
      : d.toLocaleString(undefined, {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        });
  }
  initial(name: string | null | undefined) {
    return (name?.trim()[0] ?? '?').toUpperCase();
  }
  /** small cropped cloudinary thumbnail, null if there is no photo or it failed */
  thumb(photo: PhotoDto | null | undefined, size = 96) {
    const u = photo?.url;
    if (!u || this.brokenPhotos().has(u)) return null;
    return u.replace('/upload/', `/upload/c_fill,w_${size},h_${size},q_auto,f_auto/`);
  }
  photoFailed(photo: PhotoDto | null | undefined) {
    const u = photo?.url;
    if (u) this.brokenPhotos.update((s) => new Set(s).add(u));
  }
  diff(n: number) {
    return (
      GROUP_DIFFICULTIES[n] ?? { label: `Level ${n}`, cls: 'bg-surface2 text-muted ring-line' }
    );
  }
  status(n: number) {
    return GROUP_STATUS[n] ?? { label: `Status ${n}`, tone: 'bad' as const };
  }
  toneClass(tone: 'ok' | 'bad' | 'pending') {
    return tone === 'ok'
      ? 'bg-green-500/15 text-green-500 ring-green-500/30'
      : tone === 'pending'
        ? 'bg-amber-500/15 text-amber-500 ring-amber-500/30'
        : 'bg-red-500/15 text-red-500 ring-red-500/30';
  }
  isAdminRole(m: GroupMemberDto) {
    return m.role === GROUP_ADMIN_ROLE;
  }
  members_(n: number) {
    return `${n} ${n === 1 ? 'member' : 'members'}`;
  }
}
