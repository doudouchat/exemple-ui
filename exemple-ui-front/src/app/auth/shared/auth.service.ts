import { HttpStatusCode, HttpClient, HttpHeaders, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { catchError, mergeMap } from 'rxjs/operators';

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
          const xAuthToken = loginResponse.headers.get('X-Auth-Token');
          return this.http.get<string>(`/ExempleService/ws/v1/logins/${username}`,
            {
              headers: { 'X-Auth-Token': xAuthToken, 'app': 'test' }
            }
          );
        }),
        catchError((error: HttpErrorResponse) => {

          if (error.status === HttpStatusCode.Unauthorized) {
            throw new UnauthorizedError(error.message);
          }

          throw error;
        }));

  }
}
