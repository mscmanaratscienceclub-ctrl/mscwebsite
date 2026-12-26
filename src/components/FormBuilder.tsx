'use client';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { formFieldTypes } from '@/models/Schema';
import type { FormField } from '@/models/Schema';

const keyFromLabel = (label: string) => {
  const words = label
    .trim()
    .replaceAll(/[^a-zA-Z0-9 ]/gu, '')
    .split(/\s+/u)
    .filter(Boolean);
  const camel = words
    .map((word, index) =>
      index === 0 ? word.toLowerCase() : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(),
    )
    .join('');
  return /^[a-zA-Z]/u.test(camel) ? camel : 'field';
};

export function FormBuilder(props: { initialFields: FormField[] }) {
  const t = useTranslations('FormBuilder');
  const [fields, setFields] = useState<FormField[]>(
    props.initialFields.length > 0
      ? props.initialFields
      : [{ key: 'fullName', label: '', type: 'text', required: true }],
  );
  const update = (index: number, patch: Partial<FormField>) => {
    setFields(fields.map((field, i) => (i === index ? { ...field, ...patch } : field)));
  };
  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= fields.length) {
      return;
    }
    const next = [...fields];
    const a = next[index];
    const b = next[target];
    if (!a || !b) {
      return;
    }
    next[index] = b;
    next[target] = a;
    setFields(next);
  };
  const keys = fields.map((field) => field.key);
  const duplicateKeys = keys.filter((key, index) => keys.indexOf(key) !== index);
  const emptyLabels = fields.some((field) => !field.label.trim());
  const invalid = duplicateKeys.length > 0 || emptyLabels;
  return (
    <fieldset className="form-builder">
      <legend>{t('legend')}</legend>
      <input type="hidden" name="fields" value={JSON.stringify(fields)} readOnly />
      <ol className="builder-list">
        {fields.map((field, index) => (
          <li key={index} className="builder-row">
            <div className="builder-row-head">
              <span className="builder-index tabular">{index + 1}</span>
              <span className="builder-type">{t(`type_${field.type}`)}</span>
              <span className="builder-tools">
                <button
                  type="button"
                  className="icon-button"
                  aria-label={t('move_up', { label: field.label || t('field_fallback') })}
                  disabled={index === 0}
                  onClick={() => {
                    move(index, -1);
                  }}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="icon-button"
                  aria-label={t('move_down', { label: field.label || t('field_fallback') })}
                  disabled={index === fields.length - 1}
                  onClick={() => {
                    move(index, 1);
                  }}
                >
                  ↓
                </button>
                <button
                  type="button"
                  className="icon-button danger"
                  aria-label={t('remove', { label: field.label || t('field_fallback') })}
                  onClick={() => {
                    setFields(fields.filter((_, i) => i !== index));
                  }}
                >
                  ✕
                </button>
              </span>
            </div>
            <div className="builder-row-body">
              <label>
                {t('label_label')}
                <input
                  value={field.label}
                  required
                  maxLength={120}
                  placeholder={t('label_placeholder')}
                  onChange={(event) => {
                    update(index, {
                      label: event.target.value,
                      key: keyFromLabel(event.target.value),
                    });
                  }}
                />
              </label>
              <label>
                {t('key_label')}
                <input
                  value={field.key}
                  required
                  pattern="[a-zA-Z][a-zA-Z0-9_]*"
                  className="mono"
                  onChange={(event) => {
                    update(index, { key: event.target.value });
                  }}
                />
              </label>
              <label>
                {t('type_label')}
                <select
                  value={field.type}
                  onChange={(event) => {
                    const nextType = formFieldTypes.find((type) => type === event.target.value);
                    if (nextType) {
                      update(index, { type: nextType });
                    }
                  }}
                >
                  {formFieldTypes.map((type) => (
                    <option key={type} value={type}>
                      {t(`type_${type}`)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="builder-required">
                <input
                  type="checkbox"
                  checked={field.required}
                  onChange={(event) => {
                    update(index, { required: event.target.checked });
                  }}
                />
                {t('required')}
              </label>
              {field.type === 'select' && (
                <label className="builder-options">
                  {t('options_label')} <span className="label-hint">{t('options_hint')}</span>
                  <input
                    value={field.options?.join(', ') ?? ''}
                    placeholder={t('options_placeholder')}
                    onChange={(event) => {
                      update(index, {
                        options: event.target.value
                          .split(',')
                          .map((option) => option.trim())
                          .filter(Boolean),
                      });
                    }}
                  />
                </label>
              )}
            </div>
          </li>
        ))}
      </ol>
      {invalid && (
        <p className="notice error" role="alert">
          {emptyLabels && `${t('error_labels')} `}
          {duplicateKeys.length > 0 && t('error_keys', { key: duplicateKeys[0] ?? '' })}
        </p>
      )}
      <button
        type="button"
        className="button button-ghost"
        onClick={() => {
          setFields([
            ...fields,
            { key: `field${fields.length + 1}`, label: '', type: 'text', required: false },
          ]);
        }}
      >
        {t('add')}
      </button>
    </fieldset>
  );
}
