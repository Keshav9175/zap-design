import type { ReactNode } from 'react';
import type { DocGroup } from '../types';
import { DocsShell } from './DocsShell';

/** A docs page built from section groups: sidebar from the groups, one <section> per entry. */
export function SectionsPage({ groups, hero }: { groups: DocGroup[]; hero: ReactNode }) {
  const side = groups.map((g) => ({ title: g.title, links: g.sections.map((s) => ({ id: s.id, title: s.title })) }));
  return (
    <DocsShell side={side}>
      <div className="ds-hero">{hero}</div>
      {groups.map((g) =>
        g.sections.map(({ id, title, lead, Render }) => (
          <section key={id} className="ds-section" id={id}>
            <h2>{title}</h2>
            {lead && <p className="ds-lead">{lead}</p>}
            <Render />
          </section>
        )),
      )}
    </DocsShell>
  );
}
