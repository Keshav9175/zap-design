import { DocsShell } from '../components/DocsShell';
import { TemplateGrid } from './Overview';

export default function TemplatesPage() {
  return (
    <DocsShell>
      <div className="ds-hero">
        <h1>Templates</h1>
        <p>Nine working screens built only from ZapKart components. Open one full screen, or copy its file from src/templates as a starting point. All data is sample data for illustration.</p>
      </div>
      <section className="ds-section">
        <TemplateGrid />
      </section>
    </DocsShell>
  );
}
