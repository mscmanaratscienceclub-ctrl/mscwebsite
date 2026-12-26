import type { KnipConfig } from 'knip';

const config: KnipConfig = {
  // Files to exclude from Knip analysis
  ignore: [
    'src/libs/I18n.ts',
    // Agent and skill assets are not app modules
    '.agents/**',
    '.claude/**',
    '.github/skills/**',
    // Generated theme output and its CLI-only source
    'src/themes/msc/msc.js',
    'src/themes/msc/msc.css',
    'src/themes/msc/mscTheme.ts',
  ],
  // Used through CLI commands rather than imports
  ignoreDependencies: ['lefthook', '@astryxdesign/cli'],
  // Include custom Playwright test file suffixes
  playwright: {
    entry: ['tests/**/*.@(integ|e2e).ts'],
  },
  compilers: {
    css: (text: string) => [...text.matchAll(/(?<=@)import[^;]+/gu)].join('\n'),
  },
  treatConfigHintsAsErrors: true,
};

export default config;
