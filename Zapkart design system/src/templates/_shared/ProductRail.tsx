import { Link } from 'react-router';
import { Calendar, ChartColumn, CircleHelp, FileText, FlaskConical, House, Inbox, Pill, Plus, Receipt, Settings, Users } from 'lucide-react';
import { Rail, RailButton, RailLogo, RailSeparator, RailSpacer, useToast } from '@/zapkart';

export type RailArea = 'home' | 'worklist' | 'schedule' | 'inbox' | 'charts' | 'billing' | 'reports' | 'settings';

const T = (id: string) => `/templates/${id}`;

/** The product rail shared by every template. `active` marks the current area. */
export function ProductRail({ active }: { active: RailArea }) {
  const { toast } = useToast();
  return (
    <Rail>
      <RailLogo as={Link} to="/" />
      <RailButton variant="add" icon={Plus} label="New patient" onClick={() => toast({ title: 'New patient form opened', tone: 'info' })} />
      <RailButton as={Link} to={T('dashboard')} icon={House} label="Home" active={active === 'home'} />
      <RailButton as={Link} to={T('patients')} icon={Users} label="Worklist" badge={24} active={active === 'worklist'} />
      <RailButton as={Link} to={T('schedule')} icon={Calendar} label="Schedule" active={active === 'schedule'} />
      <RailButton as={Link} to={T('inbox')} icon={Inbox} label="Inbox" badge="9+" active={active === 'inbox'} />
      <RailSeparator />
      <RailButton as={Link} to={T('patient-chart')} icon={FileText} label="Charts" active={active === 'charts'} />
      <RailButton as={Link} to={`${T('patient-chart')}?tab=labs`} icon={FlaskConical} label="Labs" dot active={false} />
      <RailButton as={Link} to={`${T('patient-chart')}?tab=meds`} icon={Pill} label="Prescriptions" active={false} />
      <RailButton as={Link} to={T('billing')} icon={Receipt} label="Billing" active={active === 'billing'} />
      <RailButton as={Link} to={T('dashboard')} icon={ChartColumn} label="Reports" active={active === 'reports'} />
      <RailSpacer />
      <RailButton as={Link} to="/" icon={CircleHelp} label="Help" active={false} />
      <RailButton as={Link} to={T('settings')} icon={Settings} label="Settings" active={active === 'settings'} />
    </Rail>
  );
}
