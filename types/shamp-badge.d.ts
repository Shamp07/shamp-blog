import type { DetailedHTMLProps, HTMLAttributes } from 'react';

interface ShampBadgeAttributes extends HTMLAttributes<HTMLElement> {
  project: string;
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'shamp-badge': DetailedHTMLProps<ShampBadgeAttributes, HTMLElement>;
    }
  }
}
