import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home.component';
import { LoginComponent } from './features/auth/login/login.component';
import { checkemailGuard } from './core/guards/checkemail-guard';
import { VerfiyEmailComponent } from './features/auth/verfiy-email/verfiy-email.component';

export const routes: Routes = [
  {
    path: '',
    component: HomeComponent,
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./features/auth/register/register.component').then((m) => m.RegisterComponent),
  },

  {
    path: 'forgetpassword',
    loadComponent: () =>
      import('./features/auth/forgetpassword/forgetpassword.component').then(
        (m) => m.ForgetpasswordComponent,
      ),
  },
  {
    path: 'checkemail',
    loadComponent: () =>
      import('./features/auth/check-email/check-email.component').then(
        (m) => m.CheckEmailComponent,
      ),
    canActivate: [checkemailGuard],
  },
  {
    path: 'practice',
    loadComponent: () =>
      import('./features/practice/practice.component').then((m) => m.PracticeComponent),
  },
  {
    path: 'learn',
    loadComponent: () => import('./features/learn/learn.component').then((m) => m.LearnComponent),
  },
  {
    path: 'problem/:id',
    loadComponent: () =>
      import('./features/problem/problem.component').then((m) => m.ProblemComponent),
  },
  {
    path: 'groups',
    loadComponent: () =>
      import('./features/groups/groups.component').then((m) => m.GroupsComponent),
  },

  {
    path: 'groups/:id',
    loadComponent: () =>
      import('./features/groups/group-details/group-details.component').then(
        (m) => m.GroupDetailsComponent,
      ),
  },
  {
    path: 'leaderboard',
    loadComponent: () =>
      import('./features/leaderboard/leaderboard.component').then((m) => m.LeaderboardComponent),
  },
  { path: 'verify-email', component: VerfiyEmailComponent },
];
