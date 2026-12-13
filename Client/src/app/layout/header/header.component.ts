import { Component, ElementRef, HostListener, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
interface NavLink {
  label: string;
  path: string;
}
@Component({
  selector: 'app-header',
  imports: [RouterLink],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
})
export class HeaderComponent {
  readonly auth = inject(AuthService); // auth.isLoggedIn(), auth.user(), auth.fullName()
  private router = inject(Router);
  private host = inject(ElementRef<HTMLElement>);

  constructor() {
    const saved = localStorage.getItem('theme');
    if (saved) document.documentElement.dataset['theme'] = saved;
  }

  readonly brand = input('AlgoForge');

  /** Mobile menu state */
  readonly open = signal(false);
  /** Avatar dropdown state (desktop) */
  readonly userMenu = signal(false);

  readonly links: NavLink[] = [
    { label: 'Home', path: '/' },
    { label: 'Learn', path: '/learn' },
    { label: 'Practice', path: '/practice' },
    { label: 'Groups', path: '/groups' },
    { label: 'Leaderboard', path: '/leaderboard' },
  ];

  /** First letter of the name, used when the user has no picture */
  initial(): string {
    return (this.auth.currentUser()?.firstName?.[0] ?? '?').toUpperCase();
  }

  toggleMenu(): void {
    this.open.update((v) => !v);
  }
  closeMenu(): void {
    this.open.set(false);
  }
  toggleUserMenu(): void {
    this.userMenu.update((v) => !v);
  }
  closeAll(): void {
    this.open.set(false);
    this.userMenu.set(false);
  }

  logout(): void {
    this.auth.logout();
    this.closeAll();
    this.router.navigateByUrl('/');
  }

  /** Close with the Escape key */
  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closeAll();
  }

  /** Close the avatar dropdown when clicking anywhere outside the header */
  @HostListener('document:click', ['$event'])
  onDocumentClick(e: MouseEvent): void {
    if (!this.host.nativeElement.contains(e.target as Node)) this.userMenu.set(false);
  }

  /** Close automatically if the screen grows to desktop size */
  @HostListener('window:resize')
  onResize(): void {
    if (window.innerWidth >= 1024) this.closeMenu();
  }

  toggleTheme() {
    const r = document.documentElement;
    const dark = r.dataset['theme']
      ? r.dataset['theme'] === 'dark'
      : matchMedia('(prefers-color-scheme:dark)').matches;
    r.dataset['theme'] = dark ? 'light' : 'dark';
    localStorage.setItem('theme', r.dataset['theme']!);
  }
}
