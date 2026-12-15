import type { DocGroup } from './types';
import actions from './sections/actions';
import forms from './sections/forms';
import data from './sections/data';
import charts from './sections/charts';
import navigation from './sections/navigation';
import feedback from './sections/feedback';
import overlays from './sections/overlays';
import communication from './sections/communication';
import ai from './sections/ai';
import layout from './sections/layout';
import clinical from './sections/clinical';
import { actionsExtra, formsExtra } from './sections/patterns';
import { feedbackExtra, layoutExtra, navExtra, overlaysExtra } from './sections/patterns2';
import { chartsExtra, developerGroup, growthGroup } from './sections/surfaces';

const flat = (...g: Array<DocGroup | DocGroup[]>) => g.flat().filter((x) => x.sections.length > 0);
/** Append extra pages to a group (new components live in their own files). */
const plus = (g: DocGroup, extra: DocGroup['sections']): DocGroup => ({ ...g, sections: [...g.sections, ...extra] });

export const componentGroups: DocGroup[] = flat(plus(actions, actionsExtra), plus(forms, formsExtra), data, plus(charts, chartsExtra), plus(navigation, navExtra), plus(feedback, feedbackExtra), plus(overlays, overlaysExtra), communication, ai, plus(layout, layoutExtra), developerGroup, growthGroup);
export const clinicalGroups: DocGroup[] = flat(clinical);
