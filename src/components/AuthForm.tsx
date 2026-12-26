import { Button } from '@astryxdesign/core/Button';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { signIn, signUp } from '@/actions/auth';
import { AuthPanel } from '@/components/AuthPanel';

function errorKey(code?: string) {
  if (code === 'account-exists') {
    return 'error_exists';
  }
  if (code === 'invalid-credentials') {
    return 'error_credentials';
  }
  return code ? 'error_generic' : null;
}

/**
 * Email and password form backed by the local session store.
 * @param props - Login or signup mode and an optional error code.
 * @returns The credential form inside the shared frame.
 */
export async function AuthForm(props: { mode: 'login' | 'signup'; error?: string }) {
  const t = await getTranslations('AuthForm');
  const signup = props.mode === 'signup';
  const errorMessage = errorKey(props.error);
  return (
    <AuthPanel>
      <Text type="label" weight="semibold" color="secondary">
        {t('eyebrow')}
      </Text>
      <Heading level={1} textWrap="balance">
        {signup ? t('title_signup') : t('title_login')}
      </Heading>
      <Text color="secondary">{signup ? t('sub_signup') : t('sub_login')}</Text>
      {errorMessage && (
        <p className="notice error" role="alert">
          {t(errorMessage)}
        </p>
      )}
      <form action={signup ? signUp : signIn}>
        <VStack gap={4}>
          {signup && (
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
          )}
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
              autoComplete={signup ? 'new-password' : 'current-password'}
              placeholder={
                signup ? t('password_placeholder_signup') : t('password_placeholder_login')
              }
            />
          </label>
          <Button
            type="submit"
            label={signup ? t('submit_signup') : t('submit_login')}
            variant="primary"
          />
        </VStack>
      </form>
      <p className="msc-auth__switch">
        {signup ? t('switch_signup_prefix') : t('switch_login_prefix')}{' '}
        <Link href={signup ? '/sign-in' : '/sign-up'}>
          {signup ? t('switch_signup_link') : t('switch_login_link')}
        </Link>
      </p>
    </AuthPanel>
  );
}
