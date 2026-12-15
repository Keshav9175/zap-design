import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

export interface TemplateEntry {
  id: string;
  title: string;
  description: string;
  Component: LazyExoticComponent<ComponentType>;
}

/** Full-screen templates built only from ZapKart components. Routed at #/templates/:id. */
export const templates: TemplateEntry[] = [
  { id: 'dashboard', title: 'Dashboard', description: "Daily overview: KPIs, today's schedule, Copilot drafts and quality measures.", Component: lazy(() => import('./Dashboard')) },
  { id: 'patients', title: 'Care gap worklist', description: 'List and detail with signal tags and an AI outreach sequence.', Component: lazy(() => import('./Patients')) },
  { id: 'patient-chart', title: 'Patient chart', description: 'Banner, vitals, problems, medications, labs, orders and documents.', Component: lazy(() => import('./PatientChart')) },
  { id: 'visit-note', title: 'Visit note', description: 'SOAP note with AI scribe, transcript, code suggestions and signing.', Component: lazy(() => import('./VisitNote')) },
  { id: 'schedule', title: 'Schedule', description: 'Multi-provider day view with booking modal and waitlist.', Component: lazy(() => import('./Schedule')) },
  { id: 'inbox', title: 'Clinical inbox', description: 'Results and messages with reading pane and AI reply drafts.', Component: lazy(() => import('./Inbox')) },
  { id: 'billing', title: 'Billing', description: 'Claims table with grouped headers, filters and bulk actions.', Component: lazy(() => import('./Billing')) },
  { id: 'settings', title: 'Settings', description: 'Settings navigation, rule tables and an editing drawer.', Component: lazy(() => import('./Settings')) },
  { id: 'sign-in', title: 'Sign in', description: 'Authentication with validation, SSO and a product preview.', Component: lazy(() => import('./SignIn')) },
];
