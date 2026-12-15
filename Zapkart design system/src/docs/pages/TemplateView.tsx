import { Suspense } from 'react';
import { Link, useParams } from 'react-router';
import { EmptyState, Spinner } from '@/zapkart';
import { templates } from '@/templates';

/** Full-screen template route: #/templates/:id (no docs chrome). */
export default function TemplateView() {
  const { id } = useParams();
  const t = templates.find((x) => x.id === id);
  if (!t) {
    return (
      <div style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center' }}>
        <EmptyState illustration="error" title="No template with that name" text={<Link to="/templates">See all templates</Link>} />
      </div>
    );
  }
  const { Component } = t;
  return (
    <Suspense fallback={<div style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center' }}><Spinner size="lg" /></div>}>
      <Component />
    </Suspense>
  );
}
