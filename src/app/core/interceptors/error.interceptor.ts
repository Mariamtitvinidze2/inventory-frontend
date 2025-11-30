
import { Injectable } from '@angular/core';
import {
  HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HttpErrorResponse
} from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { Router } from '@angular/router';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  constructor(private router: Router) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(req).pipe(
      catchError((err: HttpErrorResponse) => {
        if (!navigator.onLine) {
          alert('No internet connection. Проверте ваше подключение.');
        } else if (err.status === 0) {
          alert('Server not reachable. Проверте, работает ли backend.');
        } else if (err.status >= 500) {
          alert('Server error. Try again later.');
        } else if (err.status === 404) {
          alert('Requested resource not found (404).');
        } else if (err.status === 400) {
          if (err.error && typeof err.error === 'object') {
            const messages = Object.values(err.error).flat?.() ?? JSON.stringify(err.error);
            alert('Validation error: ' + messages);
          } else {
            alert('Bad request (400).');
          }
        } else if (err.status === 401) {
          alert('Unauthorized. Redirecting to home.');
          this.router.navigate(['/']);
        } else {
          
          const message = err.error?.message ?? err.statusText ?? 'Unknown error';
          alert(`Error ${err.status}: ${message}`);
        }

        return throwError(() => err);
      })
    );
  }
}
