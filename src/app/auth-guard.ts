import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const authGuard: CanActivateFn = (route, state) => {

  const router = inject(Router)
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'false'

  if(isLoggedIn){
    alert('Please Login First !')
    router.navigate(['/jobs'])
    return false
  }

  return true;
};
