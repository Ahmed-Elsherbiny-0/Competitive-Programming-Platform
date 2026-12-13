import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';

interface FooterLink {
  label: string;
  path: string;
}
interface FooterGroup {
  title: string;
  links: FooterLink[];
}
interface Social {
  name: string;
  url: string;
  path: string;
}
@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css',
})
export class FooterComponent {
  readonly brand = input('AlgoForge');
  readonly tagline = input(
    'Free problem-solving training with guided roadmaps, smart hints and progress you can see.',
  );
  readonly apiOnline = input(true);

  readonly year = new Date().getFullYear();

  readonly groups: FooterGroup[] = [
    {
      title: 'Platform',
      links: [
        { label: 'Problems', path: '/problems' },
        { label: 'Roadmaps', path: '/roadmaps' },
        { label: 'Leaderboard', path: '/leaderboard' },
        { label: 'Duels', path: '/duels' },
      ],
    },
    {
      title: 'Resources',
      links: [
        { label: 'Blog', path: '/blog' },
        { label: 'Guides', path: '/guides' },
        { label: 'Community', path: '/community' },
        { label: 'FAQ', path: '/faq' },
      ],
    },
    {
      title: 'Company',
      links: [
        { label: 'About us', path: '/about' },
        { label: 'Contact', path: '/contact' },
        { label: 'Privacy policy', path: '/privacy' },
        { label: 'Terms of service', path: '/terms' },
      ],
    },
  ];

  readonly socials: Social[] = [
    {
      name: 'GitHub',
      url: 'https://github.com/',
      path: 'M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z',
    },
    {
      name: 'X',
      url: 'https://x.com/',
      path: 'M18.9 2H22l-7.2 8.2L23 22h-6.6l-5.2-6.8L5.2 22H2l7.7-8.8L1.5 2h6.8l4.7 6.2L18.9 2Zm-1.2 18h1.8L7.4 3.9H5.5L17.7 20Z',
    },
    {
      name: 'LinkedIn',
      url: 'https://linkedin.com/',
      path: 'M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.84v1.54h.05c.54-1.01 1.84-2.08 3.79-2.08 4.05 0 4.8 2.67 4.8 6.14V21h-4v-4.9c0-1.17-.02-2.67-1.63-2.67-1.63 0-1.88 1.27-1.88 2.59V21h-4V9.75Z',
    },
    {
      name: 'Discord',
      url: 'https://discord.com/',
      path: 'M20.3 4.4A18.5 18.5 0 0 0 15.7 3l-.2.4a17 17 0 0 1 4 1.9 15.6 15.6 0 0 0-15 0 17 17 0 0 1 4-1.9L8.3 3a18.5 18.5 0 0 0-4.6 1.4C.8 8.7 0 12.9.4 17a18.6 18.6 0 0 0 5.7 2.9l1.2-2a12 12 0 0 1-1.9-.9l.5-.4a13.2 13.2 0 0 0 11.4 0l.5.4c-.6.4-1.2.7-1.9.9l1.2 2a18.5 18.5 0 0 0 5.7-2.9c.5-4.8-.8-9-3.5-12.6ZM8.5 14.6c-1.1 0-2-1-2-2.2s.9-2.2 2-2.2 2 1 2 2.2-.9 2.2-2 2.2Zm7 0c-1.1 0-2-1-2-2.2s.9-2.2 2-2.2 2 1 2 2.2-.9 2.2-2 2.2Z',
    },
  ];

  scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
