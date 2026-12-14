import js from '@eslint/js';
import globals from 'globals';

export default [
  js.configs.recommended,
  {
    languageOptions: { globals: globals.node },
    // Express error handlers need "next" even when unused
    rules: { 'no-unused-vars': ['error', { argsIgnorePattern: '^next$' }] },
  },
];