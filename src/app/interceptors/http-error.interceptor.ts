import {inject} from '@angular/core';
import {
  HttpRequest,
  HttpEvent,
  HttpContextToken, HttpInterceptorFn, HttpHandlerFn
} from '@angular/common/http';
import {Observable, throwError} from 'rxjs';
import {catchError} from 'rxjs/operators';
import {
  AUTH_SESSION_ERROR_MESSAGE,
  SharedHttpErrorService
} from "../service/shared-http-error.service";


/**
 * Checks whether an unknown error indicates that Auth0 cannot refresh the
 * current session because its refresh token is missing.
 * Safely extracts a message from supported error shapes before matching the
 * Auth0 error text.
 */
function isMissingRefreshTokenError(error: unknown): boolean {
  let message = '';

  if (error instanceof Error) {
    message = error.message;
  } else if (typeof error === 'string') {
    message = error;
  } else if (
    typeof error === 'object' &&
    error !== null &&
    'message' in error
  ) {
    const candidateMessage = error.message;

    if (typeof candidateMessage === 'string') {
      message = candidateMessage;
    }
  }

  return message.includes('Missing Refresh Token');
}


export const BYPASS_INTERCEPTOR = new HttpContextToken<boolean>(() => false);

export const httpErrorInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> => {
  const sharedErrorService = inject(SharedHttpErrorService);
  sharedErrorService.hideErrorComponent();

  // Check if this request should bypass the interceptor
  if (req.context.get(BYPASS_INTERCEPTOR)) {
    // Bypass interception and forward the original request
    return next(req);
  }

  // Handle the request and catch errors
  return next(req).pipe(
    catchError((error: unknown) => {
      if (isMissingRefreshTokenError(error)) {
        sharedErrorService.setErrorMessage(AUTH_SESSION_ERROR_MESSAGE);
      } else {
        sharedErrorService.showErrorComponent(); // Show the error UI
      }
      return throwError(() => error); // Propagate the error
    })
  );
};
