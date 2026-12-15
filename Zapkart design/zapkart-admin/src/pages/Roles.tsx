import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Copy, Lock, Plus, Trash2 } from 'lucide-react';
import { Alert, AvatarStack, Badge, Button, ButtonLink, Card, ChoiceCard, Field, IconBox, Input, Modal, plural, RadioGroup, Switch, Table, Tabs, useToast } from '@/zapkart';
import { navLabel, visibleNavigation } from '@admin/access/navigation';
import { homeLayouts, modules, togglePermission, type HomeLayout, type Permission, type Role, type Scope } from '@admin/access/permissions';
import { ConfirmDialog } from '@admin/components/Dialogs';
import { Screen } from '@admin/components/Screen';
import { DetailSkeleton, NotFound } from '@admin/components/States';
import { useAdmin } from '@admin/state/AdminData';
import { useSession } from '@admin/state/Session';
import { Check, Minus } from 'lucide-react';

export default function Roles() {
  const { roles, staff } = useAdmin();
  const [tab, setTab] = useState('roles');
  const rows = modules.flatMap((m) => m.permissions.map((p) => ({ ...p, module: m.label })));
  return (
    <Screen title="Roles" needs="roles.manage" description="A role decides which pages a person sees and what they can do there." skeleton={<DetailSkeleton />} actions={<ButtonLink as={Link} to="/roles/new" variant="primary" icon={Plus}>Create role</ButtonLink>}>
      <div className="adm-tabs-row"><Tabs aria-label="View" value={tab} onChange={setTab} items={[{ value: 'roles', label: 'Roles', count: roles.length }, { value: 'compare', label: 'Compare roles' }]} /></div>
      {tab === 'roles' ? (
        <div className="adm-store-grid">
          {roles.map((r) => {
            const people = staff.filter((s) => s.roleId === r.id && s.status !== 'off');
            return (
              <article key={r.id} className="mn-card adm-store-card adm-role-card">
                <div className="adm-store-head"><h2><Link to={`/roles/${r.id}`}>{r.name}</Link></h2>{r.locked ? <Badge icon={Lock}>Fixed</Badge> : !r.builtIn && <Badge>Custom</Badge>}</div>
                <p className="u-muted u-m-0">{r.description}</p>
                <div className="adm-role-foot"><span className="u-row">{people.length > 0 && <AvatarStack names={people.map((p) => p.name)} size="xs" max={3} />}{people.length === 1 ? '1 person' : `${people.length || 'No'} people`}</span><span className="u-muted">{r.scope === 'all' ? 'All stores' : 'Assigned store'}</span></div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="mn-card adm-list">
          <Table caption="What each role can do" wrap="flush" density="compact" rows={rows} rowKey="id" groupBy={(r) => r.module}
            columns={[{ key: 'label', header: 'Permission' }, ...roles.map((r) => ({ key: r.id, header: r.name, align: 'center' as const, render: (p: { id: string }) => (r.permissions.includes(p.id as Permission) ? <Check className="adm-yes" role="img" aria-label="Yes" /> : <Minus className="adm-no" role="img" aria-label="No" />) }))]} />
        </div>
      )}
    </Screen>
  );
}

export function RoleEdit() {
  const { id } = useParams();
  const { roles } = useAdmin();
  const role = roles.find((r) => r.id === id);
  if (id && !role) return <Screen title="Role not found" needs="roles.manage" back={{ to: '/roles', label: 'Roles' }}><NotFound what="role" back="/roles" backLabel="See roles" /></Screen>;
  return <RoleForm key={id ?? 'new'} role={role} />;
}

function RoleForm({ role }: { role?: Role }) {
  const { roles, staff, saveRole, deleteRole } = useAdmin();
  const { user } = useSession();
  const { toast } = useToast();
  const go = useNavigate();
  const [d, setD] = useState<Role>(() => role ?? { id: '', name: '', description: '', scope: 'store', home: 'store', permissions: ['orders.view'] });
  const [error, setError] = useState('');
  const [ask, setAsk] = useState(false);
  const people = staff.filter((s) => s.roleId === role?.id);
  const locked = !!role?.locked;
  const set = (p: Partial<Role>) => { setD({ ...d, ...p }); setError(''); };
  const save = () => {
    const name = d.name.trim();
    if (!name) return setError('Write a name for this role.');
    if (roles.some((r) => r.id !== role?.id && r.name.toLowerCase() === name.toLowerCase())) return setError('A role with this name already exists.');
    saveRole({ ...d, name, id: role?.id ?? name.toLowerCase().replace(/[^a-z0-9]+/g, '-') }, user.name);
    toast({ title: role ? 'Role saved' : `${name} created`, text: role && people.length ? `${plural(people.length, 'person', 'people')} will see the change right away.` : undefined });
    go('/roles');
  };
  const nav = visibleNavigation(d.permissions);
  return (
    <Screen
      title={role?.name ?? 'Create role'} needs="roles.manage" back={{ to: '/roles', label: 'Roles' }} skeleton={<DetailSkeleton />} badge={locked && <Badge icon={Lock}>Fixed</Badge>}
      actions={!locked && <>{role && !role.builtIn && <Button variant="danger-ghost" icon={Trash2} onClick={() => setAsk(true)}>Delete role</Button>}<Button variant="primary" onClick={save}>{role ? 'Save role' : 'Create role'}</Button></>}
    >
      <div className="adm-two adm-two--side">
        <fieldset className="adm-form adm-stack" disabled={locked}>
          {locked && <Alert tone="neutral" title="Super admin always has full access" text="This keeps at least one person able to fix everything." />}
          <Card as="section" title="Basics" titleAs="h2">
            <div className="mn-form-grid">
              <Field label="Name" required error={error}><Input value={d.name} placeholder="Weekend supervisor" onChange={(e) => set({ name: e.target.value })} /></Field>
              {!role && <Field label="Start from"><select className="mn-select" aria-label="Start from" onChange={(e) => { const r = roles.find((x) => x.id === e.target.value); if (r) set({ permissions: r.permissions, scope: r.scope, home: r.home }); }} defaultValue=""><option value="">An empty role</option>{roles.filter((r) => !r.locked).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></Field>}
              <Field label="What this role is for" full={!role}><Input value={d.description} onChange={(e) => set({ description: e.target.value })} /></Field>
              <Field label="Works at" group full><RadioGroup direction="horizontal" value={d.scope} onChange={(v) => set({ scope: v as Scope })} disabled={locked} options={[{ value: 'store', label: 'Only their own stores' }, { value: 'all', label: 'All stores' }]} /></Field>
            </div>
          </Card>
          {modules.map((m) => {
            const on = m.permissions.filter((p) => d.permissions.includes(p.id as Permission)).length;
            return (
              <Card key={m.id} as="section" title={m.label} titleAs="h2" icon={m.icon} actions={<span className="u-muted">{on} of {m.permissions.length}</span>}>
                <div className="adm-switches">{m.permissions.map((p) => <Switch key={p.id} label={p.label} description={p.description} checked={d.permissions.includes(p.id as Permission)} disabled={locked} onChange={(e) => set({ permissions: togglePermission(d.permissions, p.id as Permission, e.target.checked) })} />)}</div>
              </Card>
            );
          })}
        </fieldset>
        <div className="adm-sticky adm-stack">
          <Card as="section" title="Menu they will see" titleAs="h2">
            <div className="adm-nav-preview" aria-live="polite">{nav.map((s) => <div key={s.id}>{s.title && <p>{s.title}</p>}{s.items.map((i) => <span key={i.to}><i.icon aria-hidden />{navLabel(i, d.scope)}</span>)}</div>)}</div>
          </Card>
          <Card as="section" title="Home page" titleAs="h2">
            <fieldset className="adm-form" disabled={locked}><RadioGroup aria-label="Home page" value={d.home} onChange={(v) => set({ home: v as HomeLayout })} disabled={locked}>{homeLayouts.map((h) => <ChoiceCard key={h.value} value={h.value} title={h.label} description={h.description} icon={h.icon} />)}</RadioGroup></fieldset>
          </Card>
        </div>
      </div>
      <Modal open={ask && people.length > 0} onClose={() => setAsk(false)} size="sm" icon={<IconBox icon={Copy} size="lg" />} title={`${plural(people.length, 'person', 'people')} still ${people.length === 1 ? 'has' : 'have'} this role`} description="Give them another role first. Then you can delete this one." footer={<><Button onClick={() => setAsk(false)}>Close</Button><ButtonLink as={Link} to="/staff" variant="primary">Go to staff</ButtonLink></>} />
      <ConfirmDialog open={ask && people.length === 0} onClose={() => setAsk(false)} icon={Trash2} title={`Delete ${role?.name}?`} confirm="Delete role" text="No one has this role. This can’t be undone." onConfirm={() => { if (role) { deleteRole(role.id, user.name); toast({ title: 'Role deleted' }); go('/roles'); } }} />
    </Screen>
  );
}
