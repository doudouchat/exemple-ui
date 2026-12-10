import { HttpStatusCode, HttpClient, HttpHeaders, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { catchError, mergeMap } from 'rxjs/operators';

import { LoginService } from '../../login/shared/login.service';

export class UnauthorizedError implements Error {

  readonly name = 'UnauthorizedError';
  readonly message: string;

  constructor(message: string) {
    this.message = message;
  }
}

@Injectable({ providedIn: 'root' })
export class AuthService {

  private readonly http = inject(HttpClient);

  private readonly loginService = inject(LoginService);

  authenticateUser(username: string, password: string): Observable<string> {

    const loginData = new HttpParams()
      .append('username', username)
      .append('password', password);

    return this.http.post<string>('/ExempleAuthorization/login',
      loginData,
      {
        headers: new HttpHeaders({
          'app': 'test'
        }),
        observe: 'response'
      }).pipe(
        mergeMap(loginResponse => {
          const xAuthToken = loginResponse.headers.get('x-auth-token');
          return this.http.get<void>(`/ExempleService/ws/v1/logins/${username}`,
            {
              observe: 'response'
            }
          ).pipe(mergeMap(loginsResponse =>
            this.http.get<void>(loginsResponse.headers.get('location'),
              {
                headers: { 'x-auth-token': xAuthToken },
                observe: 'response'
              }).pipe(mergeMap(authorizationResponse =>
                this.http.get<void>(authorizationResponse.headers.get('location'))
                  .pipe(mergeMap(() => this.loginService.getLogin(username)))
              ))
          ));
        }),
        catchError((error: HttpErrorResponse) => {

          if (error.status === HttpStatusCode.Unauthorized) {
            throw new UnauthorizedError(error.message);
          }

          throw error;
        }));

  }
}
