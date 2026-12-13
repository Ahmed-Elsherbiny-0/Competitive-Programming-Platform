import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const checkemailGuard: CanActivateFn = () => {
  const router = inject(Router);
  const state = router.currentNavigation()?.extras.state ?? history.state;

  return state?.['fromRegister'] === true && !!state?.['email']
    ? true
    : router.createUrlTree(['/register']);
};
