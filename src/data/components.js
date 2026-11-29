import { componentNav, flattenNavNames } from './componentNav.js';

export {
  componentNav,
  componentNavSections,
  flattenNavNames,
  filterNavSections,
  navGroupForComponent,
} from './componentNav.js';

export const allComponents = flattenNavNames(componentNav);

export const foundationNames = [
  'Typography',
  'Colors',
  'Icon',
  'Spacing',
  'Corner',
  'Shadow',
  'Divider',
];

export const isFoundation = (name) => foundationNames.includes(name);

export const ICON_FOUNDATION_HREF = '#/components/icon';

/** Molecule demos that consume each foundation token set. */
export const foundationExamples = {
  Typography: [
    { title: 'Button labels', molecule: 'Button' },
    { title: 'Text Paragraph', molecule: 'Text Paragraph' },
  ],
  Colors: [
    { title: 'Primary Button', molecule: 'Button' },
    { title: 'Status chips', molecule: 'Chip' },
  ],
  Icon: [
    { title: 'Button icons', molecule: 'Button' },
    { title: 'Input adornments', molecule: 'Input' },
  ],
  Spacing: [
    { title: 'Button density', molecule: 'Button' },
    { title: 'Page Header', molecule: 'Page Header' },
  ],
  Corner: [
    { title: 'Button radii', molecule: 'Button' },
    { title: 'Message blurbs', molecule: 'Message' },
  ],
  Shadow: [
    { title: 'Card elevation', molecule: 'Card' },
    { title: 'Popup Window', molecule: 'Popup Window' },
  ],
  Divider: [
    { title: 'Card sections', molecule: 'Card' },
    { title: 'Dropdown Menu', molecule: 'Dropdown Menu' },
  ],
};

export const componentGroups = [
  {
    title: 'Foundations',
    items: foundationNames,
  },
  {
    title: 'Atoms',
    items: [
      'Alert Icon', 'Avatar', 'Breadcrumbs Item', 'Button', 'Checkbox',
      'Dropdown Menu Item', 'Input Elements', 'Chips', 'Navigation Section Label',
      'Navigation Tab', 'Quick Info Header', 'Status', 'Tab Menu Item', 'Tag',
      'Steps', 'Radio Selection Element',
    ],
  },
  {
    title: 'Molecules',
    items: [
      'Alert', 'Breadcrumbs', 'Card', 'Chip', 'Display Form Text', 'Input',
      'Filter Item', 'Slider', 'Tabs', 'Data Table Cell', 'Warning Banner',
      'Text Paragraph', 'Footer', 'Toggle', 'Tooltips', 'Progress Indicator',
      'Radio Selection', 'Form List Row & Section', 'Navigation Profile',
    ],
  },
  {
    title: 'Components',
    items: [
      'Conversational AI', 'Date Picker', 'Page Header', 'Dropdown Menu', 'Log In',
      'Filter Bar & Dropdown Menu', 'Form List', 'Message', 'Navigation', 'Pagination',
      'Popup Window', 'Quick Info', 'Data Table', 'Upload & Download', 'Progress',
      'Data Visualization Axis',
    ],
  },
];

export const componentSlugs = {
  'Data Visualization Axis': 'data-visualization-axis',
  'Data Table': 'data-table',
  'Data Table Cell': 'data-table-cell',
  'Date Picker': 'date-picker',
  'Display Form Text': 'display-form-text',
  'Breadcrumbs Item': 'breadcrumbs-item',
  Breadcrumbs: 'breadcrumbs',
  'Dropdown Menu': 'dropdown-menu',
  'Dropdown Menu Item': 'dropdown-menu-item',
  'Filter Bar & Dropdown Menu': 'filter-bar-dropdown-menu',
  'Filter Item': 'filter-item',
  'Form List': 'form-list',
  'Form List Row & Section': 'form-list-row-section',
  'Log In': 'log-in',
  'Navigation Profile': 'navigation-profile',
  'Navigation Section Label': 'navigation-section-label',
  'Navigation Tab': 'navigation-tab',
  'Page Header': 'page-header',
  'Popup Window': 'popup-window',
  'Progress Indicator': 'progress-indicator',
  'Quick Info': 'quick-info',
  'Quick Info Header': 'quick-info-header',
  'Radio Selection': 'radio-selection',
  'Radio Selection Element': 'radio-selection-element',
  'Text Paragraph': 'text-paragraph',
  'Upload & Download': 'upload-download',
  'Warning Banner': 'warning-banner',
  'Alert Icon': 'alert-icon',
  'Input Elements': 'input-elements',
  'Tab Menu Item': 'tab-menu-item',
  'Conversational AI': 'conversational-ai',
};

/** Previous component URLs mapped to current catalog titles */
export const slugRedirects = {
  table: 'Data Table',
  'data-table': 'Data Table',
  'table-cell': 'Data Table Cell',
  'data-table-cell': 'Data Table Cell',
  'data-grid': 'Data Table',
  'data-grid-cell': 'Data Table Cell',
  'table-body': 'Data Table',
  'table-header': 'Data Table Cell',
  'table-header-cell': 'Data Table Cell',
  'table-row': 'Data Table',
  'conversational-ai': 'Conversational AI',
  font: 'Typography',
  colour: 'Colors',
  radius: 'Corner',
  dropdown: 'Dropdown Menu',
  'dropdown-menu': 'Dropdown Menu',
  'dropdown-menu-checkbox-item': 'Dropdown Menu Item',
  'dropdown-menu-divider': 'Dropdown Menu',
  'dropdown-menu-group': 'Dropdown Menu',
  'dropdown-menu-item': 'Dropdown Menu Item',
  'dropdown-menu-radio-group': 'Dropdown Menu',
  'dropdown-menu-radio-item': 'Dropdown Menu Item',
  'dropdown-menu-submenu': 'Dropdown Menu',
  switch: 'Toggle',
  tooltip: 'Tooltips',
  tooltips: 'Tooltips',
  alert: 'Alert',
  modal: 'Popup Window',
  tag: 'Tag',
  chip: 'Chip',
  chips: 'Chips',
  upload: 'Upload & Download',
  datepicker: 'Date Picker',
  'date-picker': 'Date Picker',
  radio: 'Radio Selection',
  progress: 'Progress',
  card: 'Card',
  input: 'Input',
  slider: 'Slider',
  tabs: 'Tabs',
  pagination: 'Pagination',
  message: 'Message',
  button: 'Button',
  breadcrumb: 'Breadcrumbs',
  breadcrumbs: 'Breadcrumbs',
  'breadcrumb-item': 'Breadcrumbs Item',
  'breadcrumbs-item': 'Breadcrumbs Item',
};

export const componentDescriptions = {
  Typography: 'Elza type styles for hierarchy, labels, and body copy.',
  Colors: 'Root tokens are linked to the brand color palette.',
  Spacing: "Spacing refers to the amount of empty or 'white space' between and around interface elements to create visual structure, improve readability, and enhance user interaction.",
  Corner: 'Corner refers to border radius of rectangular shaped elements. Use Corner-2 for medium and small buttons, Corner-8 for Conversational AI / Message blurbs, and Corner-4 for everything else.',
  Shadow: 'Drop shadow tokens for elevated surfaces. Small uses blur 10, Y 4, and #11265F at 10% opacity.',
  Divider: '1px hairline separators. Use Primary, Secondary, Tertiary, or Blue from the Divider foundation scale.',
  'Breadcrumbs Item': 'A single trail label in default or active state, separated by a slash in the parent Breadcrumbs.',
  Breadcrumbs: 'Slash-separated navigation trail showing the path to the current page.',
  Button: 'Primary actions across solid, soft, text, and icon treatments with default, hover, pressed, and disabled states.',
  Card: 'Group related information and actions into a contained surface.',
  Chip: 'Compact label used to categorize, filter, or represent a selection.',
  Chips: 'Atom chip mark used inside Chip molecules and filter surfaces.',
  'Data Table': 'Primary and secondary claim tables with selection, status cells, and expandable nested rows.',
  'Data Table Cell': 'Header and content cells for text, actions, status, progress, and embedded controls.',
  Alert: 'Inline feedback for success, warning, error, and info.',
  'Alert Icon': 'Status glyph paired with Alert molecules.',
  Avatar: 'User or entity image with fallback initials.',
  Checkbox: 'Binary selection control.',
  Status: 'Compact status indicator for tables and headers.',
  Tag: 'Static categorical label.',
  Steps: 'Ordered step marker for multi-step flows.',
  'Conversational AI': 'Chat surface composed of Message molecules.',
  'Data Visualization Axis': 'Axis labels and scale treatments for charts and analytics.',
  'Bar Chart': 'Compare discrete values across categories with vertical bars.',
  'Pie Chart': 'Show proportional parts of a whole.',
  'Line Chart': 'Track trends over a continuous axis.',
  'Area Chart': 'Emphasize magnitude over time with a filled line series.',
  'Date Picker': 'Choose a date or date range.',
  'Display Form Text': 'Read-only form field presentation for values and labels.',
  'Dropdown Menu': 'A menu revealed from a button or text trigger.',
  'Filter Bar & Dropdown Menu': 'Filter controls composed with dropdown menus for list refinement.',
  'Filter Item': 'A single filter chip or control inside a filter bar.',
  Footer: 'Page or app footer with secondary navigation and legal links.',
  'Form List': 'Stacked form sections for multi-field data entry.',
  'Form List Row & Section': 'Row and section building blocks inside a form list.',
  Icon: 'Product symbols use a consistent scale and accessible labels when they communicate meaning.',
  Input: 'A basic text input control.',
  'Log In': 'Sign-in form for a Youlify product prototype.',
  Message: 'Lightweight global feedback for conversational and system responses.',
  Navigation: 'Primary navigation for moving across product areas.',
  'Navigation Profile': 'Profile menu and account affordances in the app chrome.',
  'Page Header': 'Title, actions, and context for a product page.',
  Pagination: 'Split long data sets into pages.',
  'Popup Window': 'Modal dialog that focuses attention on a task or message.',
  Progress: 'Visualize the completion of an operation.',
  'Progress Indicator': 'Compact progress treatment for inline or cell contexts.',
  'Quick Info': 'Short explanatory content revealed near a trigger.',
  'Radio Selection': 'Choose a single value from a set of options.',
  Slider: 'Select a value across a continuous range.',
  Tabs: 'Switch between content in the same context.',
  'Text Paragraph': 'Body copy set in Label Medium Medium.',
  Toggle: 'Toggle between two states.',
  Tooltips: 'Explain an element on hover or focus.',
  'Upload & Download': 'Transfer files into or out of the product.',
  'Warning Banner': 'Surface an important warning without blocking the task.',
};

export const wideSpecimens = new Set([
  'Data Table',
  'Data Table Cell',
  'Form List',
  'Form List Row & Section',
  'Filter Bar & Dropdown Menu',
  'Upload & Download',
  'Log In',
  'Navigation',
  'Page Header',
  'Icon',
  'Button',
  'Colors',
  'Typography',
  'Bar Chart',
  'Pie Chart',
  'Line Chart',
  'Area Chart',
]);

export function versionBadgeKind() {
  return null;
}

export const anatomyParts = {
  default: ['Root', 'Label', 'Icon', 'Content', 'Affordance'],
  Button: ['Root', 'Leading icon', 'Label', 'Trailing icon'],
  'Data Table': ['Toolbar', 'Header', 'Row', 'Cell', 'Secondary row'],
  'Data Table Cell': ['Container', 'Content', 'Affordance'],
  Input: ['Root', 'Prefix', 'Input field', 'Suffix', 'Clear'],
  'Dropdown Menu': ['Trigger', 'Menu', 'Item', 'Divider'],
  'Popup Window': ['Mask', 'Container', 'Header', 'Body', 'Footer'],
  'Warning Banner': ['Root', 'Icon', 'Title', 'Description', 'Close'],
  Tabs: ['List', 'Tab', 'Indicator', 'Panel'],
};

export const anatomyRows = {
  default: [
    ['Root', 'The outermost container for the component.'],
    ['Label', 'Primary visible text that names the control or content.'],
    ['Icon', 'Optional Icon foundation glyph (.youlify-icon) that reinforces meaning.'],
    ['Content', 'Main interactive or display region.'],
    ['Affordance', 'Secondary cue such as a chevron, badge, or spinner from Icon foundation.'],
  ],
  'Breadcrumbs Item': [
    ['Label', 'Trail text at 14px / 20 Elza Medium.'],
    ['State', 'Default uses Gray-500; Active uses Gray-900 for the current page.'],
  ],
  Breadcrumbs: [
    ['Trail', 'Inline row of Breadcrumb Items with Spacing-12 gaps.'],
    ['Slash', '12px Semibold Gray-500 separator between items.'],
    ['Item', 'Default or Active Breadcrumb Item.'],
  ],
  Button: [
    ['Root', 'Clickable surface that receives focus, hover, pressed, and disabled states.'],
    ['Leading icon', 'Optional Icon foundation glyph before the label (.youlify-icon-16).'],
    ['Label', 'Visible text describing the action; used as the accessible name.'],
    ['Trailing icon', 'Optional Icon foundation glyph after the label (.youlify-icon-16).'],
  ],
  'Data Table': [
    ['Toolbar', 'Optional selection summary and bulk actions above the grid.'],
    ['Header', 'Column titles with gray band and vertical dividers.'],
    ['Row', 'A single primary record across columns.'],
    ['Cell', 'An individual value, status, or control inside a row.'],
    ['Secondary row', 'Expandable nested table for line-item detail.'],
  ],
  'Data Table Cell': [
    ['Container', 'Cell frame with padding and optional background state.'],
    ['Content', 'Text, control, or status content rendered in the cell.'],
    ['Affordance', 'Sort chevron, checkbox, or trailing action.'],
  ],
  Input: [
    ['Prefix', 'Leading Icon foundation adornment (.youlify-icon-14) or unit.'],
    ['Input field', 'Editable text region that receives keyboard input.'],
    ['Suffix', 'Trailing Icon foundation adornment (.youlify-icon-14) or action.'],
    ['Clear', 'Optional Icon foundation control that resets the field (.youlify-icon-12).'],
  ],
  'Dropdown Menu': [
    ['Trigger', 'Control that opens the menu; chevron uses Icon foundation.'],
    ['Menu', 'Floating surface that holds menu items.'],
    ['Item', 'A selectable action inside the menu.'],
    ['Divider', 'Separator between groups of items.'],
  ],
  'Popup Window': [
    ['Mask', 'Dimmed backdrop that focuses attention on the dialog.'],
    ['Container', 'Floating surface that holds the dialog content.'],
    ['Header', 'Title and dismiss control (Icon foundation close).'],
    ['Body', 'Primary content and form fields.'],
    ['Footer', 'Action buttons that complete or cancel the task.'],
  ],
  'Warning Banner': [
    ['Icon', 'Status glyph from Icon foundation that signals severity.'],
    ['Title', 'Short summary of the warning.'],
    ['Description', 'Supporting detail for the warning.'],
    ['Close', 'Optional dismiss control from Icon foundation.'],
  ],
  Tabs: [
    ['List', 'Row of tab triggers.'],
    ['Tab', 'Individual tab label and optional Icon foundation glyph.'],
    ['Indicator', 'Active underline or selected fill.'],
    ['Panel', 'Content region shown for the active tab.'],
  ],
  Icon: [
    ['Glyph', 'Symbol that represents an action or status.'],
    ['Size class', 'One of .youlify-icon-12 through .youlify-icon-48.'],
    ['Stroke', 'Shared stroke weight from --youlify-icon-stroke.'],
  ],
  Divider: [
    ['Rule', '1px horizontal hairline.'],
    ['Variant', 'Primary, Secondary, Tertiary, or Blue color token.'],
    ['Class', '.youlify-divider with a variant class such as .youlify-divider-secondary.'],
  ],
};

export const contrastRows = {
  default: [
    ['Label on surface', '14.2:1', 'AAA'],
    ['Secondary text on surface', '7.1:1', 'AAA'],
    ['Primary action on surface', '5.4:1', 'AA'],
    ['Disabled text on surface', '3.2:1', 'Fail'],
  ],
};

export const bestPractices = {
  default: {
    do: [
      'Keep labels short and action-oriented.',
      'Preserve Youlify density and padding in primary workflows.',
      'Use Corner-4 on molecule surfaces unless a Button size or Message blurb rule applies.',
    ],
    dont: [
      'Mix conflicting sizes in the same action group.',
      'Use Corner-2 or Corner-8 outside their documented exceptions.',
      'Invent Corner-16 or other radii outside the foundation scale.',
    ],
  },
  Icon: {
    do: [
      'Render every product glyph with .youlify-icon plus a size class.',
      'Use Icon-14 for input adornments and Icon-16 for button icons.',
      'Keep stroke weight on the Icon foundation token.',
    ],
    dont: [
      'Use multiple symbols to represent the same action.',
      'Hard-code icon pixel sizes outside the Icon foundation scale.',
      'Use icons alone for critical meaning without a text label.',
    ],
  },
  Divider: {
    do: [
      'Use Divider-Secondary as the default content separator.',
      'Use Divider-Primary for stronger section breaks.',
      'Use Divider-Blue only for accent or brand-tinted rules.',
    ],
    dont: [
      'Invent divider colors outside Primary, Secondary, Tertiary, and Blue.',
      'Use dividers thicker than 1px.',
      'Stack multiple dividers to create visual weight.',
    ],
  },
  Corner: {
    do: [
      'Use Corner-2 (2px) for medium and small buttons only.',
      'Use Corner-4 (4px) for every other molecule surface by default.',
      'Use Corner-8 (8px) for Conversational AI / Message blurbs only.',
    ],
    dont: [
      'Apply Corner-2 to large buttons or non-button controls.',
      'Use Corner-8 outside Conversational AI / Message blurbs.',
      'Introduce Corner-16 or other radii outside the foundation scale.',
    ],
  },
  'Breadcrumbs Item': {
    do: [
      'Use Active only for the current page at the end of the trail.',
      'Keep labels short and page-name oriented.',
      'Use Gray-500 for default items and Gray-900 for active.',
    ],
    dont: [
      'Mark multiple items Active in the same trail.',
      'Use breadcrumbs as the only way to reach critical actions.',
      'Replace the slash separator with chevrons in the standard breadcrumb trail.',
    ],
  },
  Breadcrumbs: {
    do: [
      'Separate items with the foundation slash at Spacing-12.',
      'Link every non-active item to its destination.',
      'Keep the trail shallow enough to scan in one line when possible.',
    ],
    dont: [
      'Omit the active page at the end of the trail.',
      'Wrap long trails without truncation or overflow handling.',
      'Style separators as interactive controls.',
    ],
  },
  Button: {
    do: [
      'Use Corner-4 on large buttons.',
      'Use Corner-2 on medium and small buttons only.',
      'Render leading and trailing icons with Icon foundation classes (.youlify-icon).',
    ],
    dont: [
      'Use Corner-8 on buttons.',
      'Mix conflicting button sizes in the same action group.',
      'Pass icons without .youlify-icon size classes.',
    ],
  },
  Message: {
    do: [
      'Use Corner-8 on Message blurbs.',
      'Keep message copy short and scannable.',
      'Pair status meaning with text, not color alone.',
    ],
    dont: [
      'Use Corner-2 or Corner-4 on Message blurbs.',
      'Reuse Message blurb radius on unrelated molecules.',
      'Hide critical feedback behind nested menus.',
    ],
  },
  'Conversational AI': {
    do: [
      'Use Corner-8 on chat / Message blurbs.',
      'Keep assistant and user blurbs visually distinct with color, not radius changes.',
      'Keep prompts short and actionable.',
    ],
    dont: [
      'Apply Corner-8 to inputs, buttons, or cards in the same view.',
      'Use Corner-2 on message blurbs.',
      'Invent alternate chat radii.',
    ],
  },
};

export const componentMeasurements = {
  default: {
    height: '40px',
    width: 'auto',
    padding: '0 16px',
    radius: 'Corner-4 (4px)',
    border: '1px solid token',
    font: 'Label Medium Medium (14/20)',
  },
  Corner: {
    height: 'n/a',
    width: 'n/a',
    padding: 'n/a',
    radius: '2px / 4px / 8px',
    border: 'n/a',
    font: 'n/a',
  },
  'Breadcrumbs Item': {
    height: '20px',
    width: 'auto',
    padding: '0',
    radius: '0',
    border: 'none',
    font: 'Elza Medium 14/20',
  },
  Breadcrumbs: {
    height: '20px',
    width: 'auto',
    padding: '0',
    radius: '0',
    border: 'none',
    font: 'Elza Medium 14/20 · slash 12/16 Semibold',
  },
  Button: {
    height: '48px / 40px / 28px',
    width: 'auto (min 64px)',
    padding: '0 16px / 0 12px / 0 8px',
    radius: 'Corner-4 (lg) / Corner-2 (md, sm)',
    border: '1px solid transparent / soft fill',
    font: 'Elza Medium 16/22 (lg) · 14/20 (md) · 12/16 (sm)',
  },
  Message: {
    height: 'auto',
    width: 'auto (max content)',
    padding: '10px 12px',
    radius: 'Corner-8 (8px)',
    border: 'none',
    font: 'Label Medium Medium (14/20)',
  },
  Input: {
    height: '40px',
    width: '100% (max content)',
    padding: '0 12px',
    radius: 'Corner-4 (4px)',
    border: '1px solid #EBECEF',
    font: 'Elza Medium 14/20',
  },
  Toggle: {
    height: '22px',
    width: '44px',
    padding: '2px',
    radius: '100px',
    border: 'none',
    font: 'Label Medium Medium (14/20)',
  },
  Chip: {
    height: '24px',
    width: 'auto',
    padding: '0 8px',
    radius: 'Corner-4 (4px)',
    border: '1px solid transparent',
    font: 'Label Large Medium (16/22) · Label Medium Medium (14/20) · Label Small Medium (12/16)',
  },
  'Data Table Cell': {
    height: '52px header / 60px content',
    width: '44px checkbox column / flexible content',
    padding: '16px 12px header / 12px content',
    radius: '4px outside header corners',
    border: '20 × 1px header divider / 1px content underline',
    font: 'Elza 14/20, Semibold heading and Medium content',
  },
};
