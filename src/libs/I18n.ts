import { getRequestConfig } from 'next-intl/server';
import messages from '../locales/en.json';

/**
 * Provides the single-locale message catalogue for every request.
 * @returns The next-intl request configuration for the club site.
 */
function requestConfig() {
  return { locale: 'en', messages };
}

export default getRequestConfig(requestConfig);
