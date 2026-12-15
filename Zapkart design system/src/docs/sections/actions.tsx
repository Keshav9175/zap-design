import { ArrowUpRight, ChevronLeft, ChevronRight, Ellipsis, Mic, Paperclip, Plus, Search, Send, Settings, Sparkles, Type } from 'lucide-react';
import { Button, ButtonGroup } from '@/zapkart';
import { DoDont, Example, Label, Sub } from '../components/Example';
import type { DocGroup } from '../types';

function ButtonsSection() {
  return (
    <>
      <Example>
        <Button variant="primary">Save changes</Button>
        <Button variant="secondary">Cancel</Button>
        <Button variant="soft">Open app</Button>
        <Button variant="ghost">Skip</Button>
        <Button variant="tint">Add to list</Button>
        <Button variant="inverse">Get started</Button>
        <Button variant="ai" icon={Sparkles}>Draft with AI</Button>
        <Button variant="danger">Delete</Button>
        <Button variant="danger-ghost">Remove</Button>
        <Button variant="link">Learn more</Button>
      </Example>
      <Sub>Sizes, icons and states</Sub>
      <Example>
        <Button variant="primary" size="xs">Extra small</Button>
        <Button variant="primary" size="sm">Small</Button>
        <Button variant="primary">Medium</Button>
        <Button variant="primary" size="lg">Large</Button>
        <Button variant="primary" size="xl">Extra large</Button>
        <Label>With icons and shortcut</Label>
        <Button variant="primary" icon={Plus}>New signal</Button>
        <Button iconEnd={ArrowUpRight}>Learn more</Button>
        <Button variant="primary" icon={Send} shortcut="Ctrl ↵">Send sequence</Button>
        <Label>Icon only</Label>
        <Button iconOnly icon={Search} aria-label="Search" />
        <Button variant="ghost" iconOnly icon={Settings} aria-label="Settings" />
        <Button variant="soft" size="sm" iconOnly icon={Ellipsis} aria-label="More" />
        <Button variant="primary" iconOnly pill icon={Plus} aria-label="Add" />
        <Label>States</Label>
        <Button variant="primary" loading>Saving</Button>
        <Button loading>Loading</Button>
        <Button variant="primary" disabled>Disabled</Button>
        <Button disabled>Disabled</Button>
      </Example>
      <DoDont
        do={['Lead with a verb: "Sign note", "Book visit".', 'Keep one primary button per region.']}
        dont={['Use danger red for non-destructive actions.', 'Use violet unless the action runs AI.']}
      />
    </>
  );
}

function ButtonGroupsSection() {
  return (
    <Example>
      <ButtonGroup aria-label="Date">
        <Button iconOnly icon={ChevronLeft} aria-label="Previous day" />
        <Button>Today</Button>
        <Button iconOnly icon={ChevronRight} aria-label="Next day" />
      </ButtonGroup>
      <ButtonGroup aria-label="Formatting">
        <Button iconOnly icon={Type} aria-label="Text style" />
        <Button iconOnly icon={Paperclip} aria-label="Attach" />
        <Button iconOnly icon={Mic} aria-label="Dictate" />
      </ButtonGroup>
    </Example>
  );
}

const group: DocGroup = {
  title: 'Actions',
  sections: [
    {
      id: 'buttons',
      title: 'Buttons',
      lead: 'One primary action per view. Secondary is the workhorse for toolbars; soft and ghost sit inside dense UI. Violet is reserved for AI actions, inverse for marketing calls to action.',
      Render: ButtonsSection,
    },
    { id: 'button-groups', title: 'Button groups', lead: 'Joined buttons for pagers and formatting toolbars. Split buttons live under Menus.', Render: ButtonGroupsSection },
  ],
};
export default group;
