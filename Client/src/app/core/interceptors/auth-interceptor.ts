import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const clonedreq = req.clone({
    withCredentials: true,
  });

  return next(clonedreq);
};
