import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';

export default tseslint.config(
  {ignores:['.claude/scratch/**','dist','node_modules','vite.config.js','vite.config.d.ts']},
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {files:['scripts/**/*.mjs'],languageOptions:{ecmaVersion:2022,globals:globals.node}},
  {files:['**/*.{ts,tsx}'],languageOptions:{ecmaVersion:2022,globals:globals.browser},plugins:{'react-hooks':reactHooks,'react-refresh':reactRefresh},rules:{...reactHooks.configs.recommended.rules,...reactRefresh.configs.vite.rules,'@typescript-eslint/no-explicit-any':'error'}}
);
