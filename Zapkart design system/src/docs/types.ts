import type { ComponentType, ReactNode } from 'react';

/** One documented section: a heading, a lead paragraph and its examples. */
export interface DocSection {
  /** URL-safe id, unique across the whole page. */
  id: string;
  /** Sidebar + heading text. */
  title: string;
  /** One or two sentences of guidance under the heading. */
  lead?: ReactNode;
  /** Renders the examples (use <Example>, <Label>, <Sub>, <Note>, <DoDont>). */
  Render: ComponentType;
}

/** A sidebar group, e.g. "Form controls". Each file in src/docs/sections exports one. */
export interface DocGroup {
  title: string;
  sections: DocSection[];
}
