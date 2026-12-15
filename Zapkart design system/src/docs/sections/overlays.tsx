import { useState } from 'react';
import { CalendarClock, Trash2, Video, X } from 'lucide-react';
import { Button, Drawer, IconBox, Modal, Sheet, Tabs, useToast } from '@/zapkart';
import { Example } from '../components/Example';
import type { DocGroup } from '../types';

const drawerTabs = [
  { value: 'config', label: 'Configuration', step: 1 },
  { value: 'filters', label: 'Filters', step: 2 },
  { value: 'rules', label: 'Distribution rules', step: 3 },
];

function ModalDemo() {
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const { toast } = useToast();
  return (
    <>
      <Button variant="primary" onClick={() => setOpen(true)}>Open modal</Button>
      <Button variant="danger-ghost" onClick={() => setConfirm(true)}>Confirm delete</Button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Book appointment"
        description="Maria Delgado · MRN 204-118-337"
        footer={
          <>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button
              variant="primary"
              onClick={() => {
                setOpen(false);
                toast({ title: 'Appointment booked', text: 'Thu, Dec 17 · 8:00 AM' });
              }}
            >
              Book
            </Button>
          </>
        }
      >
        <div className="mn-form-grid">
          <div className="mn-field">
            <label className="mn-label" htmlFor="m1">Visit type</label>
            <select className="mn-select" id="m1"><option>Lab only</option><option>Follow-up</option></select>
          </div>
          <div className="mn-field">
            <label className="mn-label" htmlFor="m2">Date</label>
            <input className="mn-input" id="m2" type="date" defaultValue="2026-12-17" />
          </div>
          <div className="mn-field is-full">
            <label className="mn-check"><input className="mn-checkbox" type="checkbox" defaultChecked />Send SMS reminder the day before</label>
          </div>
        </div>
      </Modal>

      <Modal
        open={confirm}
        onClose={() => setConfirm(false)}
        role="alertdialog"
        size="sm"
        icon={<IconBox icon={Trash2} tone="danger" size="lg" />}
        title="Delete this draft note?"
        description="This can't be undone. Signed notes are never deleted."
        footer={
          <>
            <Button onClick={() => setConfirm(false)} data-autofocus>Keep draft</Button>
            <Button
              variant="danger"
              onClick={() => {
                setConfirm(false);
                toast({ title: 'Draft deleted', tone: 'info' });
              }}
            >
              Delete
            </Button>
          </>
        }
      />
    </>
  );
}

function DrawerDemo() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  return (
    <>
      <Button variant="primary" onClick={() => setOpen(true)} style={{ alignSelf: 'flex-start' }}>Open drawer</Button>
      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        title="Editing – Diabetes care gap outreach"
        tabs={<Tabs items={drawerTabs} aria-label="Steps" />}
        footer={
          <>
            <Button
              variant="primary"
              onClick={() => {
                setOpen(false);
                toast({ title: 'Changes saved' });
              }}
            >
              Save changes
            </Button>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
          </>
        }
      >
        <div className="mn-field">
          <label className="mn-label" htmlFor="dw1">Signal name</label>
          <input className="mn-input" id="dw1" defaultValue="Diabetes care gap outreach" />
        </div>
      </Drawer>
    </>
  );
}

function DrawerSection() {
  return (
    <>
      <Example sunk col>
        <DrawerDemo />
      </Example>
      <Example sunk col>
        <Drawer inline title="Editing – Diabetes care gap outreach" tabs={<Tabs items={drawerTabs} aria-label="Steps" />} footer={<Button variant="primary">Save changes</Button>} style={{ maxWidth: 560 }}>
          <div className="mn-field">
            <label className="mn-label" htmlFor="dn">Signal name</label>
            <input className="mn-input" id="dn" defaultValue="Diabetes care gap outreach" />
          </div>
        </Drawer>
      </Example>
    </>
  );
}

function SheetDemo() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open sheet</Button>
      <Sheet open={open} onClose={close} label="Appointment options" title="Appointment options">
        <button className="mn-menu-item" type="button" onClick={close}><CalendarClock aria-hidden />Reschedule</button>
        <button className="mn-menu-item" type="button" onClick={close}><Video aria-hidden />Switch to video</button>
        <button className="mn-menu-item mn-menu-item--danger" type="button" onClick={close}><X aria-hidden />Cancel appointment</button>
      </Sheet>
    </>
  );
}

function SheetSection() {
  return (
    <Example sunk>
      <SheetDemo />
      <Sheet inline label="Appointment options" title="Appointment options">
        <button className="mn-menu-item" type="button"><CalendarClock aria-hidden />Reschedule</button>
        <button className="mn-menu-item" type="button"><Video aria-hidden />Switch to video</button>
        <button className="mn-menu-item mn-menu-item--danger" type="button"><X aria-hidden />Cancel appointment</button>
      </Sheet>
    </Example>
  );
}

const group: DocGroup = {
  title: 'Overlays',
  sections: [
    {
      id: 'modal',
      title: 'Modal',
      lead: 'For focused decisions. Escape and the backdrop close it; focus returns to the trigger. Destructive confirms use role="alertdialog", the small size and a danger icon.',
      Render: () => (
        <Example>
          <ModalDemo />
        </Example>
      ),
    },
    { id: 'drawer', title: 'Drawer', lead: 'Edit an item without leaving the list. Numbered tabs split long configuration; the save button sits bottom-left.', Render: DrawerSection },
    { id: 'sheet', title: 'Bottom sheet', lead: 'The mobile counterpart to menus and drawers.', Render: SheetSection },
  ],
};
export default group;
