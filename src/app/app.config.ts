import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { httpErrorInterceptor } from './http-error-interceptor';
import { provideStore } from '@ngrx/store';
import { counterReducer } from './counter/counter.reducer';
import { authInterceptor } from './auth-interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(),
    provideHttpClient(withInterceptors([httpErrorInterceptor])),
    provideStore({counter : counterReducer}),
    provideHttpClient(withInterceptors([authInterceptor, httpErrorInterceptor])),
  ]
};
