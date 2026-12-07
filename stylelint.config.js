export default {
  extends: ['stylelint-config-html/astro'],
  plugins: ['stylelint-declaration-strict-value'],
  rules: {
    'color-no-hex': true,
    'color-named': 'never',
    'unit-disallowed-list': [['ms', 's']],
    'function-disallowed-list': [
      'rgb',
      'rgba',
      'hsl',
      'hsla',
      'oklch',
      'oklab',
      'light-dark',
      'min',
      'max',
      'clamp',
      '/gradient$/',
      'cubic-bezier',
    ],
    'scale-unlimited/declaration-strict-value': [
      [
        '/color$/',
        'background',
        'fill',
        'stroke',
        'font',
        'font-size',
        'font-weight',
        'font-family',
        'line-height',
        'border-radius',
        'box-shadow',
        'z-index',
        '/^(margin|padding)/',
        'gap',
      ],
      {
        ignoreValues: ['inherit', 'currentColor', 'transparent', 'none', '0', 'auto', '50%', '1'],
        expandShorthand: true,
      },
    ],
  },
  overrides: [
    {
      files: ['src/styles/tokens.css'],
      rules: {
        'color-no-hex': null,
        'unit-disallowed-list': null,
        'function-disallowed-list': null,
        'scale-unlimited/declaration-strict-value': null,
      },
    },
    {
      files: ['src/components/**/*.astro', 'src/pages/**/*.astro', 'src/layouts/**/*.astro'],
      rules: {
        'selector-pseudo-class-disallowed-list': ['hover', 'active', 'focus', 'focus-visible'],
      },
    },
  ],
};
