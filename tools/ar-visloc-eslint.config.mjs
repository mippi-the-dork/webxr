// Narrow static checks for the experimental visloc code; no global project policy.
import globals from 'globals';
const rules={'no-undef':'error','no-unreachable':'error','no-dupe-keys':'error','no-dupe-args':'error','no-constant-binary-expression':'error','no-unsafe-finally':'error','no-self-assign':'error'};
export default [
 {files:['tools/ar-visloc-*.mjs'],languageOptions:{ecmaVersion:'latest',sourceType:'module',globals:{...globals.node,...globals.browser,...globals.worker}},rules},
 {files:['shared/ar/visloc-*.mjs','ar-lab/lab.mjs','ar-lab/replay.mjs'],languageOptions:{ecmaVersion:'latest',sourceType:'module',globals:globals.browser},rules},
];
