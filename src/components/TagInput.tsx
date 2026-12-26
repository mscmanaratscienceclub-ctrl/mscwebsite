'use client';

import { useState } from 'react';

/**
 * Inline tag editor. Renders comma-separated tags as removable chips.
 * Serialises the final array as a comma-separated hidden input so the server action
 * can read it with a single `formData.get('tags')` call.
 * @param props - Labels, name, and optional initial tags.
 * @returns Tag input with chips and keyboard entry.
 */
export function TagInput(props: {
  name: string;
  label: string;
  placeholder: string;
  initialTags?: string[];
  hint: string;
  removeLabel: string;
}) {
  const [tags, setTags] = useState<string[]>(props.initialTags ?? []);
  const [draft, setDraft] = useState('');

  function commit() {
    const trimmed = draft.trim().toLowerCase().replaceAll(/\s+/gu, '-');
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
    }
    setDraft('');
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      commit();
    } else if (event.key === 'Backspace' && draft === '' && tags.length > 0) {
      setTags(tags.slice(0, -1));
    }
  }

  function remove(tag: string) {
    setTags(tags.filter((t) => t !== tag));
  }

  return (
    <div className="tag-input">
      <input type="hidden" name={props.name} value={tags.join(',')} />
      <label className="tag-input-label">{props.label}</label>
      <div className="tag-input-field">
        {tags.map((tag) => (
          <span key={tag} className="tag-chip">
            {tag}
            <button
              type="button"
              className="tag-chip-remove"
              onClick={() => {
                remove(tag);
              }}
              aria-label={`${props.removeLabel} ${tag}`}
            >
              ×
            </button>
          </span>
        ))}
        <input
          type="text"
          value={draft}
          placeholder={tags.length === 0 ? props.placeholder : ''}
          onChange={(e) => {
            setDraft(e.target.value);
          }}
          onKeyDown={handleKeyDown}
          onBlur={commit}
          className="tag-input-text"
          aria-label={props.label}
        />
      </div>
      <p className="tag-input-hint">{props.hint}</p>
    </div>
  );
}
