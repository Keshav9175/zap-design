import { clinicalGroups } from '../registry';
import { DocIndex, DocPage } from '../components/DocPages';

const LEAD = 'Patterns for charts and care teams: identity, safety, results, medications, documentation and scheduling. Status colour appears only when a value is out of range or needs action.';

export default function ClinicalPage() {
  return <DocIndex groups={clinicalGroups} base="/clinical" title="Clinical components" lead={LEAD} />;
}

export function ClinicalDoc() {
  return <DocPage groups={clinicalGroups} base="/clinical" label="Clinical" />;
}
