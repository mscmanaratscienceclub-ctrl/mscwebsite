import { describe, expect, it } from 'vitest';
import { parseFields } from './FormFields';

const validLayout = JSON.stringify([
  { key: 'fullName', label: 'Full name', type: 'text', required: true },
  { key: 'email', label: 'Email', type: 'email', required: false },
]);

describe('Form fields', () => {
  describe(parseFields, () => {
    it('accepts a valid field layout', () => {
      const fields = parseFields(validLayout);
      expect(fields).toHaveLength(2);
      expect(fields?.[0]?.key).toBe('fullName');
    });

    it('accepts select fields with options', () => {
      const fields = parseFields(
        JSON.stringify([
          {
            key: 'shirt',
            label: 'Shirt size',
            type: 'select',
            required: true,
            options: ['S', 'M'],
          },
        ]),
      );
      expect(fields?.[0]?.options).toStrictEqual(['S', 'M']);
    });

    it('rejects duplicate keys', () => {
      const duplicated = JSON.stringify([
        { key: 'name', label: 'Name', type: 'text', required: true },
        { key: 'name', label: 'Name again', type: 'text', required: false },
      ]);
      expect(parseFields(duplicated)).toBeNull();
    });

    it('rejects keys starting with a digit', () => {
      const layout = JSON.stringify([
        { key: '1stChoice', label: 'First choice', type: 'text', required: true },
      ]);
      expect(parseFields(layout)).toBeNull();
    });

    it('rejects select fields without options', () => {
      const layout = JSON.stringify([
        { key: 'size', label: 'Size', type: 'select', required: true },
      ]);
      expect(parseFields(layout)).toBeNull();
    });

    it('rejects an empty layout', () => {
      expect(parseFields('[]')).toBeNull();
    });

    it('rejects malformed JSON', () => {
      expect(parseFields('{not json')).toBeNull();
    });
  });
});
