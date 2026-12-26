'use client';
import { Button } from '@astryxdesign/core/Button';
import { Grid } from '@astryxdesign/core/Grid';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { submitJoinApplication } from '@/actions/join';

/**
 * Join application form with optional account creation and account-aware state.
 * @param props - Signed-in account details and the departments on offer.
 * @returns The application form.
 */
export function JoinForm(props: {
  signedIn: boolean;
  accountEmail?: string;
  defaultName?: string;
  departments: string[];
}) {
  const t = useTranslations('JoinPage');
  const [withAccount, setWithAccount] = useState(false);

  return (
    <form action={submitJoinApplication}>
      <VStack gap={6}>
        <p className="msc-form__note">
          {props.signedIn
            ? t('signed_in_note', { email: props.accountEmail ?? '' })
            : t('guest_note')}
        </p>
        <fieldset className="msc-join__group">
          <legend>{t('group_about')}</legend>
          <VStack gap={4}>
            <label>
              {t('name_label')}
              <span className="visually-hidden">{t('required_hidden')}</span>
              <input
                name="name"
                required
                minLength={2}
                maxLength={80}
                defaultValue={props.defaultName}
                autoComplete="name"
                placeholder={t('name_placeholder')}
              />
            </label>
            <Grid columns={{ minWidth: 120, max: 2 }} gap={4}>
              <label>
                {t('class_label')}
                <span className="visually-hidden">{t('required_hidden')}</span>
                <input
                  name="className"
                  required
                  maxLength={20}
                  placeholder={t('class_placeholder')}
                />
              </label>
              <label>
                {t('section_label')}
                <span className="visually-hidden">{t('required_hidden')}</span>
                <input
                  name="section"
                  required
                  maxLength={10}
                  placeholder={t('section_placeholder')}
                />
              </label>
            </Grid>
            <label>
              {t('phone_label')}
              <span className="visually-hidden">{t('required_hidden')}</span>
              <input
                name="phone"
                type="tel"
                required
                minLength={7}
                maxLength={30}
                autoComplete="tel"
                inputMode="tel"
                placeholder={t('phone_placeholder')}
              />
            </label>
          </VStack>
        </fieldset>
        <fieldset className="msc-join__group">
          <legend>{t('group_department')}</legend>
          <label>
            {t('department_label')}
            <span className="visually-hidden">{t('required_hidden')}</span>
            <select name="department" required defaultValue="">
              <option value="" disabled>
                {t('department_placeholder')}
              </option>
              {props.departments.map((department) => (
                <option key={department} value={department}>
                  {department}
                </option>
              ))}
            </select>
          </label>
        </fieldset>
        <fieldset className="msc-join__group">
          <legend>{t('group_questions')}</legend>
          <VStack gap={4}>
            <label>
              {t('reason_label')}
              <span className="visually-hidden">{t('required_hidden')}</span>
              <textarea
                name="reason"
                required
                minLength={10}
                maxLength={1000}
                rows={4}
                placeholder={t('reason_placeholder')}
              />
            </label>
            <label>
              {t('plan_label')}
              <span className="visually-hidden">{t('required_hidden')}</span>
              <textarea
                name="plan"
                required
                minLength={10}
                maxLength={1000}
                rows={4}
                placeholder={t('plan_placeholder')}
              />
            </label>
          </VStack>
        </fieldset>
        {!props.signedIn && (
          <fieldset className="msc-join__group">
            <legend>{t('group_account')}</legend>
            <VStack gap={3}>
              <label className="msc-join__toggle">
                <input
                  type="checkbox"
                  name="withAccount"
                  value="yes"
                  checked={withAccount}
                  aria-describedby="join-account-hint"
                  onChange={(event) => {
                    setWithAccount(event.target.checked);
                  }}
                />
                {t('account_toggle')}
              </label>
              <Text id="join-account-hint" type="supporting" color="secondary">
                {t('account_hint')}
              </Text>
              {withAccount && (
                <VStack gap={4}>
                  <label>
                    {t('account_email_label')}
                    <span className="visually-hidden">{t('required_hidden')}</span>
                    <input
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder={t('account_email_placeholder')}
                    />
                  </label>
                  <label>
                    {t('account_password_label')}
                    <span className="visually-hidden">{t('required_hidden')}</span>
                    <input
                      name="password"
                      type="password"
                      required
                      minLength={8}
                      maxLength={200}
                      autoComplete="new-password"
                      placeholder={t('account_password_placeholder')}
                    />
                  </label>
                </VStack>
              )}
            </VStack>
          </fieldset>
        )}
        <VStack gap={2}>
          <Button type="submit" label={t('submit')} variant="primary" size="lg" />
          <Text type="supporting" color="secondary">
            {t('storage_note')}
          </Text>
        </VStack>
      </VStack>
    </form>
  );
}
