'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

export function DeleteButton(props: {
  action: () => Promise<void>;
  label: string;
  confirm: string;
}) {
  const t = useTranslations('AdminShell');
  const [armed, setArmed] = useState(false);
  return (
    <form
      action={props.action}
      onSubmit={(event) => {
        if (!armed) {
          event.preventDefault();
          setArmed(true);
        }
      }}
    >
      <button
        type="submit"
        className="button button-danger button-small"
        title={props.confirm}
        aria-label={armed ? props.confirm : props.label}
        onBlur={() => {
          setArmed(false);
        }}
      >
        {armed ? t('confirm_action') : props.label}
      </button>
    </form>
  );
}
