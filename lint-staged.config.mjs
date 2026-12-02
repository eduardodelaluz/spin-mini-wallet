/**
 * Define las validaciones aplicadas a archivos
 * que forman parte del próximo commit.
 *
 * @type {import('lint-staged').Configuration}
 */
const config = {
  '*.{js,mjs,cjs,ts,tsx,mts}': ['eslint --fix', 'prettier --write'],
  '*.{json,md,css,yml,yaml}': ['prettier --write'],
};

export default config;
