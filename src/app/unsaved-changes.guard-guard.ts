import { CanDeactivateFn } from '@angular/router';
import { JobsPage } from './jobs-page/jobs-page';

export const unsavedChangesGuardGuard: CanDeactivateFn<JobsPage> = (
  component,
  currentRoute,
  currentState,
  nextState,
) => {

  if(component.hasUnsavedChanges())
    return confirm('There are unsaved changes. Are you sure ?')

  return true;
};
