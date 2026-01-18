module.exports = {
  root: true,
  env: {
    node: true,
    es2022: true,
  },
  extends: [
    'eslint:recommended',
    '@typescript-eslint/recommended',
  ],
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: 'module',
  },
  rules: {
    // Импорты должны использовать ~ alias
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            group: ['^[./]', '^@/'],
            message: 'Use ~ alias instead of relative imports or @ alias',
          },
        ],
      },
    ],
    // camelCase с исключениями
    camelcase: [
      'error',
      {
        properties: 'never',
        ignoreDestructuring: true,
        ignoreImports: true,
      },
    ],
  },
}
