import { getTranslations } from 'next-intl/server';

/**
 * Admin form for creating a member, editor, or admin account.
 * @param props - Create action and optional error code.
 * @returns The account form.
 */
export async function AccountForm(props: {
  action: (formData: FormData) => Promise<void>;
  error?: string;
}) {
  const t = await getTranslations('AccountForm');
  const errorMessages: Record<string, string> = {
    exists: t('error_exists'),
    invalid: t('error_invalid'),
  };
  const errorMessage = props.error ? errorMessages[props.error] : null;

  return (
    <form className="panel-form" action={props.action}>
      {errorMessage && (
        <p className="notice error" role="alert">
          {errorMessage}
        </p>
      )}
      <label>
        {t('name_label')}
        <input
          name="name"
          required
          minLength={2}
          maxLength={80}
          autoComplete="name"
          placeholder={t('name_placeholder')}
        />
      </label>
      <label>
        {t('email_label')}
        <input
          type="email"
          name="email"
          required
          autoComplete="email"
          placeholder={t('email_placeholder')}
        />
      </label>
      <label>
        {t('password_label')}
        <input
          type="password"
          name="password"
          required
          minLength={8}
          maxLength={200}
          autoComplete="new-password"
          placeholder={t('password_placeholder')}
        />
        <span className="label-hint">{t('password_hint')}</span>
      </label>
      <label>
        {t('role_label')}
        <select name="role" defaultValue="member">
          <option value="member">{t('role_member')}</option>
          <option value="editor">{t('role_editor')}</option>
          <option value="admin">{t('role_admin')}</option>
        </select>
      </label>
      <button type="submit">{t('submit')}</button>
    </form>
  );
}
