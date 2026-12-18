import { steps, type IntakeStep } from '../domain/intake.ts';
import {
  businessCaseSteps,
  type BusinessCaseStep
} from '../domain/businessCase.ts';

export type AppRoute =
  | { name: 'dashboard' }
  | { name: 'request-type'; requestId?: string }
  | { name: 'governance-overview'; requestId: string }
  | { name: 'linked-systems'; requestId: string }
  | { name: 'task-list'; requestId: string }
  | { name: 'feedback'; requestId: string }
  | { name: 'grt-preparation'; requestId: string }
  | { name: 'grb-preparation'; requestId: string }
  | { name: 'decision'; requestId: string }
  | { name: 'business-case'; requestId: string; step: BusinessCaseStep }
  | { name: 'business-case-confirmation'; requestId: string }
  | { name: 'final-business-case'; requestId: string; step: BusinessCaseStep }
  | { name: 'final-business-case-confirmation'; requestId: string }
  | { name: 'intake'; requestId: string; step: IntakeStep }
  | { name: 'confirmation'; requestId: string };

export function getCurrentRoute(): AppRoute {
  return parseRoute(window.location.hash);
}

export function parseRoute(hash: string): AppRoute {
  const segments = hash
    .replace(/^#\/?/, '')
    .split('/')
    .filter(Boolean);

  if (segments[0] === 'start' && segments.length === 1) {
    return { name: 'request-type' };
  }

  if (segments[0] !== 'request' || !segments[1]) {
    return { name: 'dashboard' };
  }

  if (segments[2] === 'type') {
    return { name: 'request-type', requestId: segments[1] };
  }

  if (segments[2] === 'overview') {
    return { name: 'governance-overview', requestId: segments[1] };
  }

  if (segments[2] === 'systems') {
    return { name: 'linked-systems', requestId: segments[1] };
  }

  if (segments[2] === 'tasks') {
    if (segments[3] === 'feedback') {
      return { name: 'feedback', requestId: segments[1] };
    }
    if (segments[3] === 'grt-preparation') {
      return { name: 'grt-preparation', requestId: segments[1] };
    }
    if (segments[3] === 'grb-preparation') {
      return { name: 'grb-preparation', requestId: segments[1] };
    }
    if (segments[3] === 'decision') {
      return { name: 'decision', requestId: segments[1] };
    }
    return { name: 'task-list', requestId: segments[1] };
  }

  if (
    segments[2] === 'business-case' &&
    businessCaseSteps.includes(segments[3] as BusinessCaseStep)
  ) {
    return {
      name: 'business-case',
      requestId: segments[1],
      step: segments[3] as BusinessCaseStep
    };
  }

  if (segments[2] === 'business-case' && segments[3] === 'confirmation') {
    return { name: 'business-case-confirmation', requestId: segments[1] };
  }

  if (
    segments[2] === 'final-business-case' &&
    businessCaseSteps.includes(segments[3] as BusinessCaseStep)
  ) {
    return {
      name: 'final-business-case',
      requestId: segments[1],
      step: segments[3] as BusinessCaseStep
    };
  }

  if (segments[2] === 'final-business-case' && segments[3] === 'confirmation') {
    return { name: 'final-business-case-confirmation', requestId: segments[1] };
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

export function navigateToRequestType(requestId?: string) {
  navigateTo(requestId ? `request/${requestId}/type` : 'start');
}

export function navigateToGovernanceOverview(requestId: string) {
  navigateTo(`request/${requestId}/overview`);
}

export function navigateToLinkedSystems(requestId: string) {
  navigateTo(`request/${requestId}/systems`);
}

export function navigateToTaskList(requestId: string) {
  navigateTo(`request/${requestId}/tasks`);
}

export function navigateToFeedback(requestId: string) {
  navigateTo(`request/${requestId}/tasks/feedback`);
}

export function navigateToGrtPreparation(requestId: string) {
  navigateTo(`request/${requestId}/tasks/grt-preparation`);
}

export function navigateToGrbPreparation(requestId: string) {
  navigateTo(`request/${requestId}/tasks/grb-preparation`);
}

export function navigateToDecision(requestId: string) {
  navigateTo(`request/${requestId}/tasks/decision`);
}

export function navigateToBusinessCase(
  requestId: string,
  step: BusinessCaseStep = 'general'
) {
  navigateTo(`request/${requestId}/business-case/${step}`);
}

export function navigateToBusinessCaseConfirmation(requestId: string) {
  navigateTo(`request/${requestId}/business-case/confirmation`);
}

export function navigateToFinalBusinessCase(
  requestId: string,
  step: BusinessCaseStep = 'general'
) {
  navigateTo(`request/${requestId}/final-business-case/${step}`);
}

export function navigateToFinalBusinessCaseConfirmation(requestId: string) {
  navigateTo(`request/${requestId}/final-business-case/confirmation`);
}

export function navigateToIntake(requestId: string, step: IntakeStep) {
  navigateTo(`request/${requestId}/${step}`);
}

export function navigateToConfirmation(requestId: string) {
  navigateTo(`request/${requestId}/confirmation`);
}
