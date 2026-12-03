/** Foundation tokens sourced from the Youlify Figma. */

export const typographyDescription =
  'Elza type styles for hierarchy, labels, and body copy.';

export const TYPE_STYLES = [
  { style: 'Heading H1', size: 40, weight: 'Semibold', line: 48, className: 'youlify-type-h1' },
  { style: 'Heading H2', size: 36, weight: 'Semibold', line: 44, className: 'youlify-type-h2' },
  { style: 'Heading H3', size: 32, weight: 'Semibold', line: 40, className: 'youlify-type-h3' },
  { style: 'Heading H4', size: 28, weight: 'Semibold', line: 36, className: 'youlify-type-h4' },
  { style: 'Heading H5', size: 24, weight: 'Semibold', line: 32, className: 'youlify-type-h5' },
  { style: 'Heading H6', size: 20, weight: 'Semibold', line: 24, className: 'youlify-type-h6' },
  { style: 'Label XLarge Semibold', size: 18, weight: 'Semibold', line: 24, className: 'youlify-type-label-xlarge-semibold' },
  { style: 'Label XLarge Medium', size: 18, weight: 'Medium', line: 24, className: 'youlify-type-label-xlarge-medium' },
  { style: 'Label Large Semibold', size: 16, weight: 'Semibold', line: 22, className: 'youlify-type-label-large-semibold' },
  { style: 'Label Large Medium', size: 16, weight: 'Medium', line: 22, className: 'youlify-type-label-large-medium' },
  { style: 'Label Medium Semibold', size: 14, weight: 'Semibold', line: 20, className: 'youlify-type-label-medium-semibold' },
  { style: 'Label Medium Medium', size: 14, weight: 'Medium', line: 20, className: 'youlify-type-label-medium-medium' },
  { style: 'Label Small Semibold', size: 12, weight: 'Semibold', line: 16, className: 'youlify-type-label-small-semibold' },
  { style: 'Label Small Medium', size: 12, weight: 'Medium', line: 16, className: 'youlify-type-label-small-medium' },
  { style: 'Label Extra Small Semibold', size: 10, weight: 'Semibold', line: 12, className: 'youlify-type-label-extra-small-semibold' },
  { style: 'Label Extra Small Medium', size: 10, weight: 'Medium', line: 12, className: 'youlify-type-label-extra-small-medium' },
  { style: 'OVERLINE MEDIUM', size: 14, weight: 'Semibold', line: 18, overline: true, className: 'youlify-type-overline-medium' },
  { style: 'OVERLINE SMALL', size: 12, weight: 'Semibold', line: 16, overline: true, className: 'youlify-type-overline-small' },
];

export const colorsDescription =
  'Root tokens are linked to the brand color palette.';

function colorToken(name, hex) {
  const slug = name.toLowerCase();
  return {
    name,
    hex,
    className: `youlify-color-${slug}`,
    cssVar: `--youlify-color-${slug.replace(/([a-z])(\d+)$/, '$1-$2')}`,
  };
}

export const COLOR_GROUPS = [
  {
    name: 'Primary',
    tokens: [colorToken('Primary-default', '#2D40CB')],
  },
  {
    name: 'Blue',
    tokens: [
      colorToken('Blue-50', '#F3F7FF'),
      colorToken('Blue-100', '#E2EBFF'),
      colorToken('Blue-200', '#C4D7FF'),
      colorToken('Blue-300', '#9BBCFF'),
      colorToken('Blue-400', '#2B6FF6'),
      colorToken('Blue-500', '#242992'),
      colorToken('Blue-600', '#0C0554'),
      colorToken('Blue-700', '#070A1F'),
    ],
  },
  {
    name: 'Yellow',
    tokens: [
      colorToken('Yellow-Light', '#FFFCF0'),
      colorToken('Yellow-Light2', '#FEF3C7'),
      colorToken('Yellow-Medium', '#F6BF62'),
      colorToken('Yellow-Medium2', '#E08E02'),
      colorToken('Yellow-Dark', '#B45309'),
    ],
  },
  {
    name: 'Lime',
    tokens: [
      colorToken('Lime-Light', '#FBFDED'),
      colorToken('Lime-Light2', '#F1F6D5'),
      colorToken('Lime-Medium', '#DEF09B'),
      colorToken('Lime-Dark', '#689A08'),
    ],
  },
  {
    name: 'Green',
    tokens: [
      colorToken('Green-Light', '#F6FDF8'),
      colorToken('Green-Light2', '#EAF7EB'),
      colorToken('Green-Medium', '#9EDEB6'),
      colorToken('Green-Dark', '#15803D'),
    ],
  },
  {
    name: 'Teal',
    tokens: [
      colorToken('Teal-Light', '#EFFCFA'),
      colorToken('Teal-Light2', '#DEF5F1'),
      colorToken('Teal-Medium', '#98E5DC'),
      colorToken('Teal-Dark', '#0AA5A8'),
    ],
  },
  {
    name: 'Purple',
    tokens: [
      colorToken('Purple-Light', '#F9F5FE'),
      colorToken('Purple-Light2', '#EEE5F9'),
      colorToken('Purple-Medium', '#E7CBFF'),
      colorToken('Purple-Dark', '#7F40C9'),
    ],
  },
  {
    name: 'Pink',
    tokens: [
      colorToken('Pink-Light', '#FFF4F8'),
      colorToken('Pink-Light2', '#FFE8F1'),
      colorToken('Pink-Medium', '#FEBFDB'),
      colorToken('Pink-Dark', '#CB1E83'),
    ],
  },
  {
    name: 'Red',
    tokens: [
      colorToken('Red-Light', '#FFF2F2'),
      colorToken('Red-Light2', '#FEE2E2'),
      colorToken('Red-Medium', '#EA5252'),
      colorToken('Red-Dark', '#A41616'),
    ],
  },
  {
    name: 'Gray',
    tokens: [
      colorToken('Gray-0', '#FDFDFD'),
      colorToken('Gray-50', '#F9F9F9'),
      colorToken('Gray-100', '#EBECEF'),
      colorToken('Gray-200', '#D4D7DD'),
      colorToken('Gray-300', '#BDC2CB'),
      colorToken('Gray-400', '#A7ADB9'),
      colorToken('Gray-500', '#898E9A'),
      colorToken('Gray-600', '#6C717C'),
      colorToken('Gray-700', '#50545F'),
      colorToken('Gray-800', '#353A44'),
      colorToken('Gray-900', '#141414'),
    ],
  },
  {
    name: 'Orange',
    tokens: [
      colorToken('Orange-Light', '#FFF5ED'),
      colorToken('Orange-Light2', '#FFC79C'),
      colorToken('Orange-Medium', '#F18B3C'),
      colorToken('Orange-Dark', '#C34A09'),
      colorToken('Orange-Dark2', '#381706'),
    ],
  },
  {
    name: 'Mapping',
    tokens: [
      colorToken('Mapping-Yellow-Light', '#FFFCF0'),
      colorToken('Mapping-Yellow-Dark', '#B45309'),
      colorToken('Mapping-Purple-Light', '#F9F5FE'),
      colorToken('Mapping-Purple-Dark', '#7F40C9'),
      colorToken('Mapping-Red-Light', '#FFF2F2'),
      colorToken('Mapping-Red-Dark', '#A41616'),
      colorToken('Mapping-Green-Light', '#F6FDF8'),
      colorToken('Mapping-Green-Dark', '#15803D'),
      colorToken('Mapping-Blue-Light', '#E2EBFF'),
      colorToken('Mapping-Blue-Dark', '#2B6FF6'),
    ],
  },
  {
    name: 'Status',
    tokens: [
      colorToken('Status-Yellow-Light', '#FFFCF0'),
      colorToken('Status-Yellow-Dark', '#B45309'),
      colorToken('Status-Purple-Light', '#F9F5FE'),
      colorToken('Status-Purple-Dark', '#7F40C9'),
      colorToken('Status-Red-Light', '#FFF2F2'),
      colorToken('Status-Red-Dark', '#A41616'),
      colorToken('Status-Green-Light', '#F6FDF8'),
      colorToken('Status-Green-Dark', '#15803D'),
      colorToken('Status-Blue-Light', '#E2EBFF'),
      colorToken('Status-Blue-Dark', '#2B6FF6'),
    ],
  },
];

export const spacingDescription =
  "Spacing refers to the amount of empty or 'white space' between and around interface elements to create visual structure, improve readability, and enhance user interaction.";

export const SPACING_TOKENS = [
  { token: 'Spacing-0', size: '0px', className: 'youlify-space-0', cssVar: '--youlify-spacing-0' },
  { token: 'Spacing-2', size: '2px', className: 'youlify-space-2', cssVar: '--youlify-spacing-2' },
  { token: 'Spacing-4', size: '4px', className: 'youlify-space-4', cssVar: '--youlify-spacing-4' },
  { token: 'Spacing-8', size: '8px', className: 'youlify-space-8', cssVar: '--youlify-spacing-8' },
  { token: 'Spacing-12', size: '12px', className: 'youlify-space-12', cssVar: '--youlify-spacing-12' },
  { token: 'Spacing-16', size: '16px', className: 'youlify-space-16', cssVar: '--youlify-spacing-16' },
  { token: 'Spacing-24', size: '24px', className: 'youlify-space-24', cssVar: '--youlify-spacing-24' },
  { token: 'Spacing-32', size: '32px', className: 'youlify-space-32', cssVar: '--youlify-spacing-32' },
  { token: 'Spacing-40', size: '40px', className: 'youlify-space-40', cssVar: '--youlify-spacing-40' },
  { token: 'Spacing-48', size: '48px', className: 'youlify-space-48', cssVar: '--youlify-spacing-48' },
  { token: 'Spacing-56', size: '56px', className: 'youlify-space-56', cssVar: '--youlify-spacing-56' },
  { token: 'Spacing-64', size: '64px', className: 'youlify-space-64', cssVar: '--youlify-spacing-64' },
  { token: 'Spacing-72', size: '72px', className: 'youlify-space-72', cssVar: '--youlify-spacing-72' },
];

export const cornerDescription =
  'Use Corner-4 for standard rectangular surfaces, Corner-2 for medium and small buttons, and Corner-8 for conversation and message blurbs. Use Corner-0 for square corners, Corner-Pill for rounded ends, and Corner-Round for circular elements.';

export const CORNER_TOKENS = [
  { token: 'Corner-0', size: '0px', className: 'youlify-corner-0', cssVar: '--youlify-corner-0', use: 'Square corners' },
  {
    token: 'Corner-2',
    size: '2px',
    className: 'youlify-corner-2',
    cssVar: '--youlify-corner-2',
    use: 'Medium and small buttons only',
  },
  {
    token: 'Corner-4',
    size: '4px',
    className: 'youlify-corner-4',
    cssVar: '--youlify-corner-4',
    use: 'Default for every other molecule surface',
  },
  {
    token: 'Corner-8',
    size: '8px',
    className: 'youlify-corner-8',
    cssVar: '--youlify-corner-8',
    use: 'Conversation and message blurbs only',
  },
  { token: 'Corner-Pill', size: '999px', className: 'youlify-corner-pill', cssVar: '--youlify-corner-pill', use: 'Rounded ends' },
  { token: 'Corner-Round', size: '50%', className: 'youlify-corner-round', cssVar: '--youlify-corner-round', use: 'Circular elements' },
];

export const SHADOW_TOKENS = [
  {
    name: 'Small',
    blur: 10,
    x: 0,
    y: 4,
    spread: 0,
    opacity: '10%',
    color: '#11265F',
    css: '0 4px 10px 0 rgba(17, 38, 95, 0.1)',
    className: 'youlify-shadow-small',
    cssVar: '--youlify-shadow-small',
  },
];

export const iconDescription =
  'Use a consistent size for symbols that identify a product action or status.';

export const dividerDescription =
  'Divider is a 1px hairline used to separate content. Use Primary, Secondary, Tertiary, or Blue variants from the foundation scale.';

export const DIVIDER_TOKENS = [
  {
    token: 'Divider-Primary',
    size: '1px · Gray-300',
    hex: '#BDC2CB',
    className: 'youlify-divider-primary',
    cssVar: '--youlify-divider-primary',
    use: 'Strong section breaks',
  },
  {
    token: 'Divider-Secondary',
    size: '1px · Gray-200',
    hex: '#D4D7DD',
    className: 'youlify-divider-secondary',
    cssVar: '--youlify-divider-secondary',
    use: 'Default content separators',
  },
  {
    token: 'Divider-Tertiary',
    size: '1px · Gray-100',
    hex: '#EBECEF',
    className: 'youlify-divider-tertiary',
    cssVar: '--youlify-divider-tertiary',
    use: 'Subtle nested separation',
  },
  {
    token: 'Divider-Blue',
    size: '1px · Blue-200',
    hex: '#C4D7FF',
    className: 'youlify-divider-blue',
    cssVar: '--youlify-divider-blue',
    use: 'Accent / brand-tinted rules',
  },
];

export const ICON_TOKENS = [
  { token: 'Icon-12', size: '12px', className: 'is-12', cssVar: '--youlify-icon-12', use: '1 px design stroke' },
  { token: 'Icon-16', size: '16px', cssVar: '--youlify-icon-16', use: '1.5 px design stroke' },
];
