import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { VStack } from '@astryxdesign/core/VStack';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { submitForm } from '@/actions/forms';
import { PublicPage } from '@/components/PageFrame';
import { PageHeader } from '@/components/PageHeader';
import { publicForm } from '@/libs/Content';
import type { FormField } from '@/models/Schema';

export const dynamic = 'force-dynamic';

export async function generateMetadata(props: { params: Promise<{ slug: string }> }) {
  const t = await getTranslations('FormPage');
  const { slug } = await props.params;
  const form = await publicForm(slug);
  return { title: form?.name ?? t('fallback_title'), description: form?.description };
}

function autoCompleteFor(type: FormField['type']) {
  if (type === 'email') {
    return 'email';
  }
  if (type === 'tel') {
    return 'tel';
  }
  return 'off';
}

function FieldInput(props: { field: FormField; selectPlaceholder: string }) {
  if (props.field.type === 'textarea') {
    return <textarea name={props.field.key} required={props.field.required} rows={5} />;
  }
  if (props.field.type === 'select') {
    return (
      <select name={props.field.key} required={props.field.required} defaultValue="">
        <option value="" disabled>
          {props.selectPlaceholder}
        </option>
        {(props.field.options ?? []).map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    );
  }
  if (props.field.type === 'checkbox') {
    return (
      <label className="builder-required">
        <input type="checkbox" name={props.field.key} value="yes" />
        {props.field.label}
        {props.field.required && <span aria-hidden="true">*</span>}
      </label>
    );
  }
  return (
    <input
      name={props.field.key}
      type={props.field.type}
      required={props.field.required}
      autoComplete={autoCompleteFor(props.field.type)}
    />
  );
}

export default async function PublicFormPage(props: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ success?: string; error?: string; field?: string }>;
}) {
  const t = await getTranslations('FormPage');
  const { slug } = await props.params;
  const query = await props.searchParams;
  const form = await publicForm(slug);
  if (!form) {
    notFound();
  }
  const { fields } = form;
  const missingLabel = query.field
    ? fields.find((field) => field.key === query.field)?.label
    : null;
  const open = form.isOpen === 'true';
  return (
    <PublicPage>
      <PageHeader
        art="academic0"
        eyebrow={t('eyebrow')}
        title={form.name}
        lede={form.description ?? ''}
      />
      {query.success && <output className="notice success">{t('success')}</output>}
      {query.error === 'missing' && (
        <p className="notice error" role="alert">
          {missingLabel ? t('missing', { label: missingLabel }) : t('missing_generic')}
        </p>
      )}
      {query.error === 'invalid' && (
        <p className="notice error" role="alert">
          {missingLabel ? t('invalid', { label: missingLabel }) : t('invalid_generic')}
        </p>
      )}
      {!open && <p className="notice">{t('closed')}</p>}
      {open && query.success && (
        <p className="msc-form__note">
          {t('again_lead')} <Link href={`/forms/${slug}`}>{t('again_link')}</Link>.
        </p>
      )}
      {open && !query.success && (
        <Card padding={5} maxWidth={680} className="msc-form-card">
          <form action={submitForm.bind(null, slug)}>
            <VStack gap={4}>
              {fields.map((field) =>
                field.type === 'checkbox' ? (
                  <FieldInput
                    key={field.key}
                    field={field}
                    selectPlaceholder={t('select_placeholder')}
                  />
                ) : (
                  <label key={field.key}>
                    {field.label}
                    {field.required && (
                      <span className="visually-hidden">{t('required_hidden')}</span>
                    )}
                    <FieldInput field={field} selectPlaceholder={t('select_placeholder')} />
                  </label>
                ),
              )}
              <Button type="submit" label={t('submit')} variant="primary" />
            </VStack>
          </form>
        </Card>
      )}
    </PublicPage>
  );
}
