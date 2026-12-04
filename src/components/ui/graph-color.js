const pairs = [
  ['blue-300', 'primary-default'], ['green-medium', 'green-dark'], ['pink-medium', 'pink-dark'],
  ['yellow-medium', 'yellow-medium-2'], ['purple-medium', 'purple-dark'], ['teal-medium', 'teal-dark'],
];

export function graphColor(tone) {
  return 'var(--youlify-color-' + tone + ')';
}

export function selectionColors(tone = 'primary-default') {
  const [light, dark] = pairs.find((pair) => pair.includes(tone))
    || (tone.startsWith('blue-') ? pairs[0] : [tone, null]);
  return {
    '--youlify-stripe-light': graphColor(light),
    '--youlify-stripe-dark': dark ? graphColor(dark) : 'color-mix(in srgb, ' + graphColor(light) + ', black 30%)',
  };
}
