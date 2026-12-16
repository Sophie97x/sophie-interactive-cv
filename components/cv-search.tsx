'use client';

import { useEffect, useRef, useState } from 'react';
import { Command } from 'cmdk';
import { ArrowDownRight, Search, X } from 'lucide-react';
import { searchCV } from '@/content/cv-search';

export function CvSearch({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const results = searchCV(query);

  useEffect(() => {
    dialog.current?.showModal();
    input.current?.focus();
  }, []);

  function jump(id: string) {
    const target = document.getElementById(id);
    if (!target) return;
    dialog.current?.close();
    const group = target.closest('details');
    if (group) group.open = true;
    // A repeated selection must work even if the fragment didn't change.
    window.location.assign('#' + id);
    const focusTarget =
      target instanceof HTMLDetailsElement
        ? target.querySelector('summary')
        : target;
    focusTarget?.focus({ preventScroll: true });
    target.scrollIntoView({ behavior: 'instant' });
  }

  return (
    <dialog
      className="cv-finder"
      ref={dialog}
      aria-labelledby="finder-title"
      onClose={onClose}
      closedby="any"
    >
      <Command label="Search my CV" shouldFilter={false} loop>
        <div className="finder-heading">
          <h2 id="finder-title">Search my CV</h2>
          <button
            aria-label="Close search"
            onClick={() => dialog.current?.close()}
          >
            <X size={20} />
          </button>
        </div>
        <div className="finder-input">
          <Search size={19} aria-hidden="true" />
          <Command.Input
            ref={input}
            value={query}
            onValueChange={setQuery}
            placeholder="Try Copilot, Wi-Fi or Python"
            autoComplete="off"
            spellCheck={false}
          />
          {query && (
            <button
              aria-label="Clear search"
              onClick={() => {
                setQuery('');
                input.current?.focus();
              }}
            >
              <X size={17} />
            </button>
          )}
        </div>
        <output className="finder-status">
          {!query.trim()
            ? 'Jump to a section'
            : results.length === 1
              ? '1 result'
              : results.length + ' results'}
        </output>
        <Command.List label="CV results">
          {results.map((item) => (
            <Command.Item
              key={item.id}
              value={item.id}
              onSelect={() => jump(item.id)}
            >
              <span>
                <strong>{item.title}</strong>
                <small>{item.label}</small>
              </span>
              <ArrowDownRight size={18} aria-hidden="true" />
            </Command.Item>
          ))}
          {!results.length && (
            <p className="finder-empty">
              Try a different skill, employer, project or year.
            </p>
          )}
        </Command.List>
      </Command>
    </dialog>
  );
}
