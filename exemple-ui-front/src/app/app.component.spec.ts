import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component, DebugElement } from '@angular/core';
import { ComponentFixture, inject, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { Store } from '@ngxs/store';

import { AppComponent } from './app.component';
import { appConfig } from './app.config';

@Component({
  template: '<h6>dummy</h6>'
})
class DummyComponent { }

describe('AppComponent', () => {

  let fixture: ComponentFixture<AppComponent>;
  let mock: ComponentFixture<DummyComponent>;
  let store: Store;

  beforeAll(() => window.localStorage.clear());

  beforeEach(() => {

    fixture = TestBed.configureTestingModule({
      imports: [
        AppComponent,
        DummyComponent,
        RouterModule.forRoot([{ path: '', component: DummyComponent }])
      ],
      providers: appConfig.providers.concat([
        provideHttpClientTesting()],
      )
    }).createComponent(AppComponent);

    mock = TestBed.createComponent(DummyComponent);
    store = TestBed.inject(Store);

  });

  describe('Forward to any template', () => {

    it('routing should have as template dummy', inject(
      [HttpTestingController], (http) => {

        // Setup authenticate
        http.expectNone({ method: 'GET', url: '/ExempleService/ws/v1/logins/john.doe@gmail.com' });
        http.verify();

        fixture.detectChanges();

        mock.detectChanges();

        // And check dummy
        const de: DebugElement[] = mock.debugElement.queryAll(By.css('h6'));
        expect(de[0].nativeElement.innerHTML).to.equal('dummy');

      }));

    it.skip('routing should have as template dummy refresh', inject(
      [HttpTestingController], (http) => {

        store.reset({
          authenticate: { authenticate: true, username: 'john.doe@gmail.com' }
        });

        // Setup authenticate
        const getLogin = http.expectOne({ method: 'GET', url: '/ExempleService/ws/v1/logins/john.doe@gmail.com' });
        getLogin.flush(99);
        const getAccount = http.expectOne({ method: 'GET', url: '/ExempleService/ws/v1/accounts/99' });
        getAccount.flush({
          firstname: 'john',
          lastname: 'doe'
        });
        http.verify();

        fixture.detectChanges();

        // Then check state
        expect(store.selectSnapshot(state => state.application)).is.be.undefined;
        expect(store.selectSnapshot(state => state.authenticate.authenticate)).is.be.true;
        expect(store.selectSnapshot(state => state.authenticate.username)).is.be.eq('john.doe@gmail.com');

        mock.detectChanges();

        // And check dummy
        const de: DebugElement[] = mock.debugElement.queryAll(By.css('h6'));
        expect(de[0].nativeElement.innerHTML).to.equal('dummy');

      }));

    it.skip('routing should have as template dummy refresh exception', inject(
      [HttpTestingController], (http) => {

        store.reset({
          authenticate: { authenticate: true, username: 'john.doe@gmail.com' }
        });

        // Setup authenticate
        const getLogin = http.expectOne({ method: 'GET', url: '/ExempleService/ws/v1/logins/john.doe@gmail.com' });
        getLogin.flush({}, { status: 403, statusText: 'access is forbidden' });
        http.expectNone({ method: 'GET', url: '/ExempleService/ws/v1/accounts/99' });
        http.verify();

        fixture.detectChanges();

        // Then check state
        expect(store.selectSnapshot(state => state.application)).is.be.undefined;
        expect(store.selectSnapshot(state => state.authenticate.authenticate)).is.be.false;
        expect(store.selectSnapshot(state => state.authenticate.username)).is.be.undefined;

        mock.detectChanges();

        // And check dummy
        const de: DebugElement[] = mock.debugElement.queryAll(By.css('h6'));
        expect(de[0].nativeElement.innerHTML).to.equal('dummy');

      }));

  });

});
