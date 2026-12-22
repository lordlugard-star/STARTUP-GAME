// Finds mistakes such as misspelt names. Run it with: npm run lint
export default [
  { ignores: ['public/vendor/**', 'public/art/**'] },
  {
    languageOptions: {
      globals: Object.fromEntries(
        (
          'window document navigator localStorage performance requestAnimationFrame cancelAnimationFrame setTimeout clearTimeout ' +
          'setInterval clearInterval addEventListener removeEventListener innerWidth innerHeight devicePixelRatio AudioContext fetch console process structuredClone URL'
        )
          .split(' ')
          .map(name => [name, 'readonly']),
      ),
    },
    rules: {
      'no-undef': 'error',
      'no-unused-vars': ['error', { caughtErrors: 'none' }],
      'no-dupe-keys': 'error',
      'no-const-assign': 'error',
      'no-unreachable': 'error',
      'no-redeclare': 'error',
      eqeqeq: ['error', 'always', { null: 'ignore' }],
    },
  },
];
