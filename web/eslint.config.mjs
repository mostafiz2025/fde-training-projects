import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';

const config = [
  { ignores: ['.next/**', 'coverage/**', 'node_modules/**', 'next-env.d.ts', 'jest.config.js'] },
  ...nextVitals,
  ...nextTypescript,
  { rules: { complexity: ['error', 15] } },
];

export default config;
