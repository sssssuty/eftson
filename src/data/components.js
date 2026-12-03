import { componentNav, flattenNavNames } from './componentNav.js';
import { graphNames } from './graphs.js';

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
  'Corner Radius',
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
  'Corner Radius': [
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
      'Icon Symbol', 'Breadcrumbs Item', 'Button', 'Button Tab Item', 'Character Count', 'Checkbox',
      'Dropdown Menu Item', 'Divider', 'Inline Feedback', 'Input Elements', 'Chips', 'Message Box', 'Navigation Section Label',
      'Primary Navigation Option', 'Secondary Navigation Option', 'Profile Image', 'Quick Info Header', 'Response', 'Status', 'Input Tag', 'Category Tag', 'Underline Tabs Item',
      'Table Header Cell', 'Table Content Cell',
      'Steps', 'Radio Selection Item', 'Shadow',
    ],
  },
  {
    title: 'Molecules',
    items: [
      'Breadcrumbs', 'Card', 'Chip', 'Display Form Text', 'Input',
      'Filter Item', 'Slider', 'Toast', 'Warning Banner',
      'Text Paragraph', 'Footer', 'Toggle', 'Tooltips', 'Progress Indicator',
      'Radio Selection', 'Form List Row & Section', 'Navigation Profile',
    ],
  },
  {
    title: 'Components',
    items: [
      'Button Tab', 'Conversation Text Blurb', 'Date Picker', 'Page Header', 'Dropdown Menu', 'Log In',
      'Filter Bar & Dropdown Menu', 'Form List', 'Message', 'Navigation', 'Pagination',
      'Popup Window', 'Quick Info', 'Data Table', 'Secondary Table', 'Upload File Window', 'Upload File', 'Progress',
      'Underline Tab',
    ],
  },
  { title: 'Graphs', items: graphNames },
];

export const componentSlugs = {
  'Data Visualization Axis': 'data-visualization-axis',
  'Data Table': 'data-table',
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
  'Page Header': 'page-header',
  'Popup Window': 'popup-window',
  'Progress Indicator': 'progress-indicator',
  'Profile Image': 'avatar',
  'Quick Info': 'quick-info',
  'Quick Info Header': 'quick-info-header',
  'Radio Selection': 'radio-selection',
  'Text Paragraph': 'text-paragraph',
  'Warning Banner': 'warning-banner',
  'Input Elements': 'input-elements',
};

/** Previous component URLs mapped to current catalog titles */
export const slugRedirects = {
  'navigation-tab': 'Primary Navigation Option',
  table: 'Data Table',
  'data-table': 'Data Table',
  'table-cell': 'Table Content Cell',
  'data-table-cell': 'Table Content Cell',
  'table-cell-content': 'Table Content Cell',
  'table-cell-header': 'Table Header Cell',
  'data-grid': 'Data Table',
  'data-grid-cell': 'Table Content Cell',
  'table-body': 'Data Table',
  'table-header': 'Table Header Cell',
  'table-header-cell': 'Table Header Cell',
  'table-row': 'Data Table',
  'conversational-ai': 'Conversation Text Blurb',
  font: 'Typography',
  colour: 'Colors',
  corner: 'Corner Radius',
  radius: 'Corner Radius',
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
  'alert-icon': 'Icon Symbol',
  'system-notification-popup': 'Toast',
  alert: 'Toast',
  modal: 'Popup Window',
  tag: 'Category Tag',
  chip: 'Chip',
  chips: 'Chips',
  upload: 'Upload File Window',
  'upload-download': 'Upload File Window',
  datepicker: 'Date Picker',
  'date-picker': 'Date Picker',
  radio: 'Radio Selection',
  'radio-selection-element': 'Radio Selection Item',
  progress: 'Progress',
  card: 'Card',
  input: 'Input',
  slider: 'Slider',
  tabs: 'Underline Tab',
  'tab-menu-item': 'Underline Tabs Item',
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
  'Corner Radius': 'Corner Radius controls how much rectangular corners round. Use Corner-2 for medium and small buttons, Corner-8 for conversation and message blurbs, and Corner-4 for everything else.',
  Shadow: 'Drop shadow tokens for elevated surfaces. Small uses blur 10, Y 4, and #11265F at 10% opacity.',
  Divider: '1px hairline separators. Use Primary, Secondary, Tertiary, or Blue from the Divider foundation scale.',
  'Breadcrumbs Item': 'A single trail label in default or active state, separated by a slash in the parent Breadcrumbs.',
  Breadcrumbs: 'Slash-separated navigation trail showing the path to the current page.',
  Button: 'Text Button in Primary, Secondary, and Tertiary styles, plus Icon Only Button.',
  Card: 'Group related information and actions into a contained surface.',
  Chip: 'Compact label used to categorize, filter, or represent a selection.',
  Chips: 'Atom chip mark used inside Chip molecules and filter surfaces.',
  'Data Table': 'Primary and secondary claim tables with selection, status cells, and expandable nested rows.',
  'Table Header Cell': 'Column labels, selection controls, and sort indicators.',
  'Input Tag': 'An applied value inside a multi-select field, with an optional remove control.',
  'Category Tag': 'A color-coded label for category metadata.',
  'Table Content Cell': 'Values, statuses, actions, and controls inside a table row.',
  'Secondary Table': 'Nested table for line items associated with a parent record.',
  'Toast': 'Feedback for successful and failed actions.',
  'Icon Symbol': 'Status glyph paired with system notifications.',
  'Profile Image': 'User or entity image with fallback initials.',
  'Primary Navigation Option': 'Icon and label for a destination in the dark navigation rail.',
  'Secondary Navigation Option': 'Text-only destination with neutral selection states.',
  Checkbox: 'Binary selection control.',
  'Character Count': 'Shows the number of characters entered and the field limit.',
  Response: 'An icon and a short message that give feedback next to an input.',
  Status: 'Compact status indicator for tables and headers.',
  Tag: 'Static categorical label.',
  Steps: 'Ordered step marker for multi-step flows.',
  'Conversation Text Blurb': 'A right-aligned text bubble for a user’s prompt or follow-up.',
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
  Input: 'Labeled fields for a single choice, multiple tags, short text, or longer notes.',
  'Input Elements': 'Selection, tag selection, short text inputs, and text areas.',
  'Inline Feedback': 'Field-level feedback that pairs a response with a character count.',
  'Message Box': 'A message composer with attachment and send actions.',
  'Log In': 'Sign-in form for a Youlify product prototype.',
  Message: 'Lightweight global feedback for conversational and system responses.',
  Navigation: 'Expanded and collapsed navigation rails for RCM and Internal Tool.',
  'Navigation Profile': 'Profile menu and account affordances in the app chrome.',
  'Page Header': 'Title, actions, and context for a product page.',
  Pagination: 'Split long data sets into pages.',
  'Popup Window': 'Modal dialog that focuses attention on a task or message.',
  Progress: 'Visualize the completion of an operation.',
  'Progress Indicator': 'Compact progress treatment for inline or cell contexts.',
  'Quick Info': 'Short explanatory content revealed near a trigger.',
  'Radio Selection': 'Choose a single value from a set of options.',
  'Radio Selection Item': 'One option in a single-selection radio group.',
  Slider: 'Select a value across a continuous range.',
  'Underline Tabs Item': 'A labeled tab with an optional leading icon and an underline to mark selection.',
  'Button Tab Item': 'One icon-only segment for a compact view switcher.',
  'Underline Tab': 'Switch among related sections using labeled tabs with optional icons.',
  'Button Tab': 'Switch between two visualizations of the same data using a compact icon-only group.',
  'Text Paragraph': 'Body copy set in Label Medium Medium.',
  Toggle: 'Toggle between two states.',
  Tooltips: 'Explain an element on hover or focus.',
  'Upload File Window': 'Choose or drop a file and confirm the attachment.',
  'Upload File': 'Displays an individual file, its upload status, and attachment actions.',
  'Warning Banner': 'Surface an important warning without blocking the task.',
};

export const wideSpecimens = new Set([
  'Data Table',
  'Table Header Cell',
  'Table Content Cell',
  'Secondary Table',
  'Form List',
  'Form List Row & Section',
  'Filter Bar & Dropdown Menu',
  'Upload File Window',
  'Upload File',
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
  'Table Header Cell': ['Container', 'Label', 'Sort control'],
  'Table Content Cell': ['Container', 'Content'],
  'Secondary Table': ['Inset', 'Header', 'Content row'],
  Input: ['Label', 'Input Element', 'Helper text'],
  'Dropdown Menu': ['Trigger', 'Menu', 'Item', 'Divider'],
  'Popup Window': ['Mask', 'Container', 'Header', 'Body', 'Footer'],
  'Warning Banner': ['Root', 'Icon', 'Title', 'Description', 'Close'],
  'Underline Tab': ['List', 'Tab', 'Indicator', 'Panel'],
  'Button Tab': ['List', 'Tab', 'Indicator', 'Panel'],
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
  'Table Header Cell': [
    ['Label', 'Column name in Label Medium Semibold.'],
    ['Sort control', 'Optional indicator and control for ordering column values.'],
  ],
  'Table Content Cell': [
    ['Container', 'Cell frame with padding and row-state background.'],
    ['Content', 'Label Medium Medium text or a component such as Status, Checkbox, or Tag.'],
  ],
  'Secondary Table': [
    ['Inset', 'Blue-50 section inside the expanded parent row.'],
    ['Header', 'One Table Header Cell per column.'],
    ['Content row', 'One Table Content Cell per column for each line item.'],
  ],
  Input: [
    ['Label', 'Identifies what the field collects.'],
    ['Input Element', 'Accepts a selection, multiple tags, or typed text.'],
    ['Helper text', 'Optionally explains what to enter or choose.'],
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
  'Underline Tab': [
    ['List', 'Row of tab triggers.'],
    ['Tab', 'Underline Tabs Item with a label and an optional leading icon.'],
    ['Indicator', 'Primary Default underline beneath the selected tab.'],
    ['Panel', 'Content region shown for the active tab.'],
  ],
  'Button Tab': [
    ['List', 'Outlined container with 4 px padding and a 4 px gap between items.'],
    ['Tab', 'Button Tab Item with a visible icon and an accessible label.'],
    ['Indicator', 'Fill and outline on the selected item.'],
    ['Panel', 'Content region shown for the active tab.'],
  ],
  Icon: [
    ['Glyph', 'Symbol that represents an action or status.'],
    ['Size class', '12 × 12 px or 16 × 16 px.'],
    ['Stroke', '1 px at 12 × 12 px and 1.5 px at 16 × 16 px.'],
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
  'Corner Radius': {
    do: [
      'Use Corner-2 (2px) for medium and small buttons only.',
      'Use Corner-4 (4px) for every other molecule surface by default.',
      'Use Corner-8 (8px) for conversation and message blurbs only.',
    ],
    dont: [
      'Apply Corner-2 to large buttons or non-button controls.',
      'Use Corner-8 outside conversation and message blurbs.',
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
  'Conversation Text Blurb': {
    do: [
      'Align the user’s blurb to the right of the conversation column.',
      'Let longer prompts wrap within the 600 px maximum width.',
    ],
    dont: [
      'Place tables, charts, or agent replies inside a user blurb.',
    ],
  },
};
