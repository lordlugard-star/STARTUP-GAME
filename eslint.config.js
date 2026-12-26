// Finds mistakes such as misspelt names. Run it with: npm run lint
export default [
  { ignores: ['public/vendor/**', '.wrangler/**', 'public/art/**'] },
  {
    languageOptions: {
      globals: Object.fromEntries(
        (
          'window document navigator localStorage performance TextDecoder DecompressionStream TransformStream Response requestAnimationFrame cancelAnimationFrame setTimeout clearTimeout ' +
          'setInterval clearInterval addEventListener removeEventListener innerWidth innerHeight devicePixelRatio AudioContext fetch console process structuredClone URL location ' +
          'TextEncoder crypto AbortSignal Blob Request'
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
  // This one also runs inside the page, where the game puts itself under this name.
  {
    files: ['tests/browser/**'],
    languageOptions: {
      globals: {
        game: 'readonly',
        PointerEvent: 'readonly',
        KeyboardEvent: 'readonly',
        dispatchEvent: 'readonly',
        OfflineAudioContext: 'readonly',
      },
    },
  },
];
