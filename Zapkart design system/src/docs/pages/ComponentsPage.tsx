import { componentGroups } from '../registry';
import { DocIndex, DocPage } from '../components/DocPages';

const LEAD = 'Every element a SaaS or EHR product needs, as typed React components over one stylesheet. Each page shows every variant live, with the JSX one click away.';

export default function ComponentsPage() {
  return <DocIndex groups={componentGroups} base="/components" title="Components" lead={LEAD} />;
}

export function ComponentDoc() {
  return <DocPage groups={componentGroups} base="/components" label="Components" />;
}
