import { HTTP_INTERCEPTORS, provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';
import { ApplicationConfig, importProvidersFrom, inject, provideAppInitializer } from '@angular/core';
import { withNgxsRouterPlugin } from '@ngxs/router-plugin';
import { withNgxsStoragePlugin, LOCAL_STORAGE_ENGINE } from '@ngxs/storage-plugin';
import { provideStore, Store } from '@ngxs/store';
import { catchError, of } from 'rxjs';
import { tap } from 'rxjs/operators';

import { GetAccount } from './account/shared/account.action';
import { AccountState } from './account/shared/account.state';
import { AppRoutingModule } from './app-routing.module';
import { Logout } from './auth/shared/auth.action';
import { AnonymousGuard, AuthenticatedGuard } from './auth/shared/auth.guard';
import { AuthService } from './auth/shared/auth.service';
import { AUTHENTICATE_STATE_TOKEN, AuthState, AuthStateModel } from './auth/shared/auth.state';
import { AppInterceptor } from './shared/app.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideStore(
      [AccountState, AuthState],
      withNgxsStoragePlugin({
        keys: [
          {
            key: AuthState,
            engine: LOCAL_STORAGE_ENGINE
          }
        ]
      }),
      withNgxsRouterPlugin()
    ),
    importProvidersFrom(
      AppRoutingModule,
      AuthService),
    provideAppInitializer(() => {
      const store = inject(Store);
      const authState: AuthStateModel = store.selectSnapshot(AUTHENTICATE_STATE_TOKEN);
      if (authState.username) {
        return store.dispatch(new GetAccount(authState.id)).pipe(tap(() => store.selectOnce(AUTHENTICATE_STATE_TOKEN)), catchError(() => store.dispatch(new Logout())));
      }
      return of(authState);
    }),
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AppInterceptor,
      multi: true
    },
    AuthenticatedGuard,
    AnonymousGuard,
    provideHttpClient(withXhr(), withInterceptorsFromDi())
  ]
};

