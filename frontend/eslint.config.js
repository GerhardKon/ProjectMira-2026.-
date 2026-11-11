const js = require('@eslint/js');
const react = require('eslint-plugin-react');
const importPlugin = require('eslint-plugin-import');
const jsxA11y = require('eslint-plugin-jsx-a11y');

module.exports = [
  {
    ignores: ['build/**', 'node_modules/**', 'public/**', 'scripts/**', 'src/reportWebVitals.js'],
  },
  js.configs.recommended,
  {
    files: ['src/**/*.{js,jsx}'],
    plugins: { react, import: importPlugin, 'jsx-a11y': jsxA11y },
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {
        window: 'readonly', document: 'readonly', navigator: 'readonly', localStorage: 'readonly',
        fetch: 'readonly', console: 'readonly', setTimeout: 'readonly', clearTimeout: 'readonly',
        setInterval: 'readonly', clearInterval: 'readonly', requestAnimationFrame: 'readonly',
        cancelAnimationFrame: 'readonly', URL: 'readonly', URLSearchParams: 'readonly', TextEncoder: 'readonly',
        Blob: 'readonly', File: 'readonly', FormData: 'readonly', Headers: 'readonly',
        Response: 'readonly', Request: 'readonly', AbortController: 'readonly', structuredClone: 'readonly',
        DecompressionStream: 'readonly', CompressionStream: 'readonly', crypto: 'readonly',
        HTMLInputElement: 'readonly', HTMLTextAreaElement: 'readonly', HTMLSelectElement: 'readonly',
        HTMLCanvasElement: 'readonly', HTMLElement: 'readonly', Element: 'readonly', Node: 'readonly',
        Image: 'readonly', Audio: 'readonly', WebSocket: 'readonly', EventSource: 'readonly',
        self: 'readonly', caches: 'readonly', IDBKeyRange: 'readonly', indexedDB: 'readonly',
        Map: 'readonly', Set: 'readonly', Math: 'readonly', performance: 'readonly',
        require: 'readonly', module: 'readonly', process: 'readonly',
        beforeAll: 'readonly', afterAll: 'readonly', describe: 'readonly', it: 'readonly',
        test: 'readonly', expect: 'readonly', beforeEach: 'readonly', afterEach: 'readonly',
        jest: 'readonly',
      },
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    settings: { react: { version: 'detect' } },
    rules: {
      'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none', destructuredArrayIgnorePattern: '^_', varsIgnorePattern: '^[A-Z_]' }],
      'no-empty': ['error', { allowEmptyCatch: true }],
      'no-console': 'off',
      'react/jsx-key': 'error',
      'react/no-unknown-property': 'warn',
      'import/no-duplicates': 'error',
    },
  },
];
