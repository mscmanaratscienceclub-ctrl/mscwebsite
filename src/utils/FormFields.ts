import { z } from 'zod';
import type { FormField } from '@/models/Schema';
import { formFieldTypes } from '@/models/Schema';

const fieldSchema = z
  .object({
    key: z
      .string()
      .regex(/^[a-zA-Z][a-zA-Z0-9_]*$/u, 'Field keys must be letters, numbers, and underscores'),
    label: z.string().trim().min(1).max(120),
    type: z.enum(formFieldTypes),
    required: z.boolean(),
    options: z.array(z.string().trim().min(1)).optional(),
  })
  .refine((field) => field.type !== 'select' || (field.options && field.options.length > 0), {
    message: 'Select fields need at least one option',
  });

const fieldsSchema = z
  .array(fieldSchema)
  .min(1)
  .refine((fields) => new Set(fields.map((field) => field.key)).size === fields.length, {
    message: 'Field keys must be unique',
  });

/**
 * Parses the form builder's hidden JSON payload into a validated field layout.
 * @param raw - The serialized field array from the builder's hidden input.
 * @returns The validated fields, or null when the payload is invalid.
 */
export function parseFields(raw: string): FormField[] | null {
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return null;
  }
  const parsed = fieldsSchema.safeParse(json);
  return parsed.success ? parsed.data : null;
}
