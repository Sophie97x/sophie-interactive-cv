'use client';

import { Popover } from '@base-ui/react/popover';
import { X } from 'lucide-react';
import { terms } from '@/content/terms';

const pattern = new RegExp('\\b(' + Object.keys(terms).join('|') + ')\\b', 'g');

export function Explain({ children }: { children: string }) {
  return children.split(pattern).map((part, i) =>
    i % 2 === 0 ? (
      part
    ) : (
      <Popover.Root key={i}>
        <Popover.Trigger className="cv-term" aria-label={'Explain ' + part}>
          {part}
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner
            sideOffset={8}
            collisionPadding={12}
            className="cv-term-position"
          >
            <Popover.Popup className="cv-definition">
              <Popover.Title>{part}</Popover.Title>
              <Popover.Description>{terms[part]}</Popover.Description>
              <Popover.Close aria-label="Close explanation">
                <X size={18} />
              </Popover.Close>
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    ),
  );
}
