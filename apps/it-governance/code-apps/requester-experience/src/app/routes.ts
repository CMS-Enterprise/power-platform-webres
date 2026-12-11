import { steps, type IntakeStep } from '../domain/intake';

export type AppRoute =
  | { name: 'dashboard' }
  | { name: 'request-type' }
  | { name: 'intake'; requestId: string; step: IntakeStep }
  | { name: 'confirmation'; requestId: string };

export function getCurrentRoute(): AppRoute {
  const segments = window.location.hash
    .replace(/^#\/?/, '')
    .split('/')
    .filter(Boolean);

  if (segments[0] === 'start' && segments.length === 1) {
    return { name: 'request-type' };
  }

  if (segments[0] !== 'request' || !segments[1]) {
    return { name: 'dashboard' };
  }

  if (segments[2] === 'confirmation') {
    return { name: 'confirmation', requestId: segments[1] };
  }

  if (steps.includes(segments[2] as IntakeStep)) {
    return {
      name: 'intake',
      requestId: segments[1],
      step: segments[2] as IntakeStep
    };
  }

  return { name: 'dashboard' };
}

export function navigateTo(path: string) {
  window.location.hash = `#/${path}`;
}

export function navigateToDashboard() {
  navigateTo('');
}

export function navigateToRequestType() {
  navigateTo('start');
}

export function navigateToIntake(requestId: string, step: IntakeStep) {
  navigateTo(`request/${requestId}/${step}`);
}

export function navigateToConfirmation(requestId: string) {
  navigateTo(`request/${requestId}/confirmation`);
}
