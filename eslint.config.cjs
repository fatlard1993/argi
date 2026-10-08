const { fixupPluginRules } = require('@eslint/compat');
const globals = require('globals');
const js = require('@eslint/js');
const jsdoc = require('eslint-plugin-jsdoc');

const importPlugin = fixupPluginRules(require('eslint-plugin-import'));
const spellcheck = fixupPluginRules(require('eslint-plugin-spellcheck'));
const writeGoodComments = fixupPluginRules(require('eslint-plugin-write-good-comments'));

module.exports = [
	{
		ignores: ['**/node_modules'],
	},
	js.configs.recommended,
	jsdoc.configs['flat/recommended'],
	{
		languageOptions: {
			ecmaVersion: 'latest',
			sourceType: 'module',
			globals: globals.builtin,
		},
	},
	{
		files: ['**/*.js', '**/*.mjs', '**/*.cjs'],
		plugins: {
			import: importPlugin,
			'write-good-comments': writeGoodComments,
			spellcheck,
		},
		languageOptions: {
			globals: {
				...globals.node,
				Bun: false,
			},
		},
		rules: {
			'no-console': 'warn',
			'no-nested-ternary': 'error',
			'no-var': 'error',
			'prefer-const': 'error',
			'no-async-promise-executor': 'off',
			'no-prototype-builtins': 'off',

			// TODO This rule doesn't work after updating to eslint 9
			// https://github.com/import-js/eslint-plugin-import/pull/2829
			// 'import/no-unused-modules': [1, { unusedExports: true }],

			'import/no-unresolved': [1, { ignore: ['bun', 'bun:test', String.raw`\.asText$`] }],
			'import/no-useless-path-segments': 'error',
			'import/first': 'warn',
			'import/order': 'warn',

			'jsdoc/reject-any-type': 'off',
			'jsdoc/reject-function-type': 'off',

			'write-good-comments/write-good-comments': 'warn',

			'spellcheck/spell-checker': ['warn', require('./spellcheck.config.cjs')],
		},
	},
	{
		files: ['devTools/**/*.js'],
		rules: {
			'no-console': 'off',
		},
	},
	{
		files: ['test-setup.js', '**/*.test.js'],
		languageOptions: {
			globals: {
				...globals.browser,
				...globals.node,
				...globals.jest,
				Bun: false,
				container: false,
				mock: true,
				spyOn: true,
				setSystemTime: true,
			},
		},
		rules: {
			'no-console': 'off',
		},
	},
];
