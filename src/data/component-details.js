import { referenceComponents } from './reference-components.js';
import { inputControlModes } from './componentNav.js';

const menuStates = {
  Hover: 'Blue-50 for an available option and Blue-200 for a selected option.',
  Pressed: 'Blue-100 for an available option and Blue-200 for a selected option.',
};
const chips = ['.youlify-chip', 'Use Functional Chips for toggleable workflow options or filters. Use blue for RCM and orange for Claim Whisper. Size the width to the label and visible icons.', {
  Default: 'Available in outlined and filled styles.', Hover: 'A platform-colored outline appears.',
  Pressed: 'The platform tint and darker text indicate a press.', Selected: 'The platform fill indicates selection.',
  Disabled: 'Gray-500 text with a Gray-100 outline or fill.', Error: 'An outlined chip uses a Red-Medium border.',
}, {
  Large: null,
  Medium: null,
  Small: null,
}];
export const chipFamilyDetails = {
  'tag-chips': ['.youlify-chip', 'Use a Tag Chip to select a named category. Keep the label visible so the category does not depend on color. The width follows the label and expands to fit the checkmark when selected.', {
    Default: 'Light tint with a leading Diamond icon.',
    Hover: 'A deeper tint and palette-colored outline appear.',
    Pressed: 'The deeper tint and outline stay visible during the press.',
    Selected: 'A deeper tint and trailing checkmark indicate selection.',
    Disabled: 'Gray-100 fill and Gray-500 text.',
  }],
  'color-chips': ['.youlify-chip', 'Use a Color Chip to select a palette color. Give each swatch an accessible color name.', {
    Default: '40 × 40 px swatch with a 1 px Gray-100 outline.',
    Selected: 'A Gray-0 checkmark indicates selection.',
  }],
};

export const iconOnlyButtonDetails = ['.youlify-btn', 'Use a familiar glyph for a compact action. Name the action for assistive technology.', {
  Default: 'Gray-900 icon on a Gray-0 (Youlify White) surface.',
  Hover: 'The icon sits on a circular Blue-50 surface.',
  Pressed: 'The circular surface changes to Blue-100.',
  Focus: 'Keyboard focus shows an outline.',
  Disabled: 'Gray-600 icon on a transparent surface.',
}, { Medium: null, Small: null }];

export const dateButtonDetails = ['.youlify-date-button', 'Show the day number and give the button an accessible label with the full date.', {
  'Selected Default': 'Blue-300 fill marks the selected date.',
  'Selected Hover': 'Blue-300 fill with a Blue-500 inset outline.',
  'Selected Pressed': 'Blue-500 fill with Gray-0 text.',
  'Unselected Default': 'Transparent fill with Gray-900 text.',
  'Unselected Hover': 'Blue-50 fill with a Blue-300 inset outline.',
  'Unselected Pressed': 'Blue-200 fill with Gray-900 text.',
}];

const radio = ['.youlify-radio', 'Use radios when exactly one option can be selected.', {
  Default: 'An available option uses an empty circle with a Gray-300 outline.',
  Selected: 'The selected option has a Primary Default fill and a Gray-0 center dot.',
  Disabled: 'An unavailable, unselected option uses a Gray-500 outline.',
  'Selected and disabled': 'The unavailable selection uses a Gray-500 fill with a Gray-0 center dot.',
}];
const table = ['.youlify-data-table', 'Use a Primary Table to scan and compare repeated records. Use Table Header Cells for column headings and Table Content Cells for record values.', {
  Default: 'Gray-100 header with Gray-900 text. Rows have a Gray-0 surface and a Gray-50 bottom rule.',
  Hover: 'Rows use Blue-50.',
  Sorted: 'The header shows sort order using an icon and aria-sort.',
  Selected: 'Selected rows use Blue-100.',
  Expanded: 'Expanded rows use Blue-50.',
  Unread: 'A 4 px primary-color strip marks notification cells.',
  Disabled: 'Unavailable rows have a disabled selection checkbox.',
}, {
  Header: [['Minimum header row height', '60 px'], ['Header padding', '16 px vertical / 12 px horizontal'], ['Header typography', 'Label Medium Semibold'], ['Header separator', '1 × 20 px']],
  Body: [['Body row height', '60 px'], ['Body cell inset', '12 px'], ['Body typography', 'Label Medium Medium']],
  Selection: [['Selection column width', '44 px'], ['Checkbox size', '20 × 20 px']],
}];

const fieldStates = {
  Default: 'Gray-0 surface with a Gray-500 instruction.',
  Hover: 'The border changes to Gray-400 while the instruction stays Gray-500.',
  Focus: 'A Gray-200 ring identifies the focused field.',
  Filled: 'The field displays the entered value.',
  Error: 'A Red-Dark border and a Red-Light ring identify the error.',
  Disabled: 'Gray-50 surface and unavailable controls.',
};

export const inputElementDetails = {
  selection: ['[data-input-element]', 'Use Selection when the user needs to choose one text, tag, or status value.',
    { ...fieldStates, Filled: 'The selected text, tag, or status replaces the instruction.' },
    { Standard: [['Arrow size', '16 px'], ['Arrow direction', 'Right when closed, down when open']] }],
  'tag-selection': ['.youlify-multi-input', 'Use Tag Selection when the user can choose several tags.',
    { ...fieldStates, Filled: 'Selected tags can be removed individually.', Overflow: 'Scroll horizontally to see more selected tags. The picker stays visible.' },
    { Standard: [['Tag height', '24 px'], ['Tag gap', '8 px']] }],
  'short-text-input': ['.youlify-short-text-input', 'Use Short Text Input for a single line of text.', fieldStates],
  'input-label': ['.youlify-input-label', 'Always use title case for Input Labels, as in “Review Note” or “Date of Service.” Place the visible label above its control and associate the two so assistive technology can identify the field.', { Default: 'Label Medium Semibold.' }],
  'text-area': ['.youlify-textarea-input', 'Use Text Area to enter several lines. Longer text scrolls within the field.', {
    Default: fieldStates.Default, Hover: fieldStates.Hover, Filled: fieldStates.Filled, Disabled: fieldStates.Disabled,
  }],
};

const informationCardDetails = ['.youlify-information-card', 'Group closely related read-only fields inside one surface.', { Default: 'Gray-0 surface with a Gray-100 outline.' }, { Standard: [['Section gap', '24 px'], ['Width', 'Follows the layout']] }];

export const cardFamilyDetails = {
  'information-card': informationCardDetails,
  'agentic-process-card': ['.youlify-resolution-section', 'Use an Agentic Process Card to present a step in a claim resolution. Use Display for routine review, Highlight to draw attention to a recommendation, and Missing Information to request a supporting file.', {
    Display: 'Gray-0 surface with a summary, corrected claim, or patient statement.',
    Highlight: 'Blue-50 surface with the same three content variants.',
    'Missing Information': 'Red-Light surface with one File Dropzone.',
  }],
  'onboarding-progress-card': ['.youlify-onboarding-card',
    'Show the task status above its title and the estimated time below. Use the status label and icon to distinguish states.',
    {}, { Standard: [['Maximum width', '228 px'], ['Minimum height', '228 px'], ['Status states', 'New, In Progress, Approved, In Review, Locked, Needs More Info']] }],
  'metric-card': ['.youlify-metric-card', 'Summarize one KPI with an icon, a clear label, and a prominent value.',
    { Default: 'Gray-0 surface, Gray-100 outline, and an H4 value.' }, { Standard: [
      ['Icon size', '16 px'], ['Icon to label', '12 px'], ['Label to value', '24 px'], ['Label typography', 'Label Medium Semibold'], ['Value typography', 'H4'],
    ] }],
  'payment-card': ['.youlify-payment-card',
    'Show the balance type and amount above a full-width Pay button. Use the primary blue surface for an insurance-based balance and Blue-100 for a self-pay balance.',
    {}, { Standard: [['Maximum width', '240 px'], ['Minimum height', '176 px'], ['Button height', '40 px']] }],
};

export function detailsForComponent(name, mode) {
  if (name === 'Button' && mode?.id === 'date-button') return dateButtonDetails;
  if (name === 'Button' && mode?.id === 'icon-only-button') return iconOnlyButtonDetails;
  if (name === 'Form Input Element') return inputElementDetails[mode?.id || 'selection'];
  return (name === 'Card' && cardFamilyDetails[mode?.id])
    || (name === 'Chip' && chipFamilyDetails[mode?.id]) || componentDetails[name];
}

export function componentUsage(name, mode) {
  return (name === 'Popup Window' && mode?.description) || detailsForComponent(name, mode)?.[1];
}

export const componentDetails = {
  ...Object.fromEntries(Object.entries(referenceComponents).map(([name, component]) => [name, component.detail])),
  Typography: ['.type-variant', 'Apply a named Heading, Label, or Overline style. Use Label Medium Medium for ordinary copy and Label Medium Semibold for table headers.', { Reference: 'Typography tokens do not have interaction states.' }],
  Colors: ['.swatch-color', 'Choose a semantic token for surface, text, border, and feedback.', { Reference: 'State colors come from the consuming component.' }],
  Icon: ['.youlify-icon', 'Use a glyph that describes the action. Name icon-only controls.', { Default: 'Inherits currentColor.', Disabled: 'The parent control supplies the disabled color.' }, { Sizes: [['12 × 12 px icon stroke', '1 px'], ['16 × 16 px icon stroke', '1.5 px']] }],
  Spacing: ['.space-sample', 'Use spacing tokens for layout gaps and component insets.', { Reference: 'Spacing tokens have no interaction states.' }],
  'Corner Radius': ['.corner-sample', 'Apply the corner token for the component family.', { Reference: 'Corner Radius tokens have no interaction states.' }],
  Shadow: ['.shadow-sample', 'Use elevation to separate a floating surface from its background.', { Reference: 'The small shadow is used on floating surfaces including dropdown menus.' }],
  Divider: ['.youlify-divider', 'Separate related groups without creating a heavy visual boundary.', { Default: 'The divider uses the selected semantic stroke color.' }, { Standard: [['Stroke width', '1 px'], ['Width', 'Follows the container']] }],
  'Instruction Icon Symbol': ['.youlify-alert-icon', 'Use an Instruction Icon Symbol when a warning or status message guides the user to take an action. Pair the symbol with copy that tells the user what happened and what to do next. Keep the disc at 24 × 24 px.', { Informational: 'Blue surface and glyph.', Warning: 'Yellow surface and warning glyph.', Error: 'Red surface.', Success: 'Green surface.', Pending: 'Pending glyph.', Loading: 'Loading glyph.', Timeout: 'Timeout glyph.', Numbered: 'Shows a number in place of a glyph.', 'White surface': 'Error and success also have white-surface variants.', 'Step Active': 'White number on Gray-900 for the current step.', 'Step Inactive': 'White number on Gray-500 for inactive steps.' }, { Standard: [['Disc size', '24 × 24 px'], ['Glyph size', '16 × 16 px'], ['Icon padding', '4 px on each side']] }],
  'Information Icon Symbol': ['.youlify-information-icon-symbol', 'Use an Information Icon Symbol to make a detail easy to recognize at a glance. In File Upload, use the file type glyph, such as PNG, beside the filename. Keep the filename visible so users can identify the file from text as well.', {}, {
    White: [], Blue: [], Yellow: [], Purple: [], Green: [], Pink: [], 'Compact Blue': [],
  }],
  'Profile Image': ['.native-avatar', 'Show a profile image next to the person or account it represents.', { Default: 'Cropped profile image.' }, { Standard: [['Image size', '24 × 24 px']] }],
  Logo: ['.youlify-logo', 'Use the supplied Youlify SVGs for product branding. Use Primary Logo Full or Main Pictorial on light surfaces and the secondary variants on dark surfaces. Use the pictorial mark where the full wordmark will not fit. Preserve the original colors and proportions.', { Reference: 'Logo artwork is static.' }],
  Response: ['.youlify-input-response', 'Place short feedback next to the field it refers to. Use an actionable message for errors and warnings.', {
    Success: 'Green-Dark with a circle check.', Warning: 'Orange-Dark with a warning triangle.',
    Error: 'Red-Dark with an error icon.', Loading: 'Gray-500 with a spinner.',
    'AI response': 'Primary-default with the AI Sparkles icon.',
  }, { Standard: [['Icon size', '16 px'], ['Content gap', '8 px']] }],
  'Breadcrumbs Item': ['.youlify-breadcrumb-item', 'Link to a parent destination in the hierarchy.', { Default: 'Gray-500 link.', Hover: 'Gray-700 link.', Current: 'Gray-900 plain text.', Separator: 'Gray-500 slash.' }],
  Button: ['.youlify-btn', 'Use a verb and object for a clear action. Reserve Primary for the main action.', {
    Default: 'Primary uses the platform fill. Secondary uses Gray-0 with a Gray-100 border. Tertiary uses underlined Gray-900 text.',
    Hover: 'Primary uses Blue-600; Secondary uses Blue-100.',
    Pressed: 'Primary uses Blue-600; Secondary uses Blue-200.',
    Focus: 'Keyboard focus shows an outline.',
    Disabled: 'Activation is unavailable; the button uses its disabled colors.',
  }, { Large: null, Medium: null, Small: null }],
  Checkbox: ['.youlify-checkbox', 'Use Icon + Text for stand-alone choices. Use Icon Only when the surrounding context identifies the choice and provide an accessible name.', {
    Default: 'Gray-0 face and Gray-200 border.', Hover: 'Blue-300 focus ring or border.', Pressed: 'Blue-600 when selected; primary border when unselected.',
    Checked: 'Primary fill and white checkmark.', Indeterminate: 'Primary fill and white minus.', Disabled: 'Gray fill and no activation.',
  }, {
    Small: [['Control size', '20 × 20 px'], ['Overall height', '20 px']],
    Medium: [['Control size', '20 × 20 px'], ['Overall height', '20 px']],
    Large: [['Control size', '20 × 20 px'], ['Overall height', '22 px']],
  }],
  'Dropdown Menu Item': ['.youlify-dropdown-item', 'Use a short label, a Status, or a Tag to identify an option.', {
    Default: 'The option is available.', Hover: menuStates.Hover, Pressed: menuStates.Pressed,
    Selected: 'Blue-100 with a trailing 16 px checkmark for Single Select, or a checked leading checkbox for Multi-Select.',
  }, {
    Text: [['Minimum height', '36 px'], ['Content gap', '12 px'], ['Content', 'Plain label']],
    Status: [['Minimum height', '36 px'], ['Content gap', '12 px'], ['Content', 'Status atom']],
    Tag: [['Minimum height', '36 px'], ['Content gap', '12 px'], ['Content', 'Category Tag']],
  }],
  'Form Input Element': inputElementDetails.selection,
  'Message Box': ['.youlify-message-box-surface', 'Use Message Box to compose a message and optionally attach a file. Use Small Icon Only Buttons for Send and Attach. Give the editor and each action an accessible name.', {
    Default: fieldStates.Default, Filled: 'The message is ready to send.', Disabled: 'The message and actions are unavailable.',
  }, { Standard: [['Action size', '28 × 28 px'], ['Action icon size', '12 px']] }],
  'Inline Feedback': ['.youlify-input-feedback', 'Use Inline Feedback only with form fields such as Short Text Input, Text Area, and Form Input. Place it below the field and pair the character count with a message that explains how to fix an error.', {
    Empty: 'Shows the limit before the user types. The count is Gray-500.',
    'Within limit': 'Shows the count in Green-Dark and confirms that the text is within the limit.',
    'Over limit': 'Shows the count in Red-Dark and explains how to resolve the error.',
  }],
  'Primary Navigation Section Label': ['.youlify-primary-navigation-section-label', 'Use a Gray-0 title and a trailing Medium Icon Only Button to control a section in the dark navigation rail.', {
    Expanded: 'The minus icon indicates that the section can be collapsed.',
    Collapsed: 'The plus icon indicates that the section can be expanded.',
  }],
  'Navigation Profile': ['.youlify-navigation-profile', 'Use Navigation Profile for the organization, workspace, or signed-in account in the primary navigation rail. Pair a Profile Image with a short label and a trailing chevron.', {
    Default: 'Borderless row with a Gray-0 label and chevron on the dark rail. Show the image alone when the rail is collapsed.',
  }, { Standard: [['Reference width', '272 px'], ['Image size', '24 × 24 px'], ['Chevron size', '16 × 16 px'], ['Content gap', '12 px']] }],
  'Primary Navigation Option': ['.youlify-navigation-option', 'Use a leading icon and a short label for destinations in the dark navigation rail.', {
    'Unselected Default': 'Transparent background on Gray-900 with a Gray-0 label and icon.',
    'Unselected Hover': 'Gray-800 background.',
    'Unselected Pressed': 'Gray-700 background.',
    'Selected Default': 'Gray-800 background with a Gray-0 label and icon.',
    'Selected Hover': 'Gray-700 background.',
    'Selected Pressed': 'Gray-900 background.',
  }, { Standard: [['Icon size', '16 × 16 px'], ['Icon-to-label gap', '16 px']] }],
  'Secondary Navigation Option': ['.youlify-navigation-option', 'Use a text-only option for a secondary destination within a navigation group.', {
    'Unselected Default': 'Transparent background and a Gray-900 label on a light surface.',
    'Unselected Hover': 'Gray-100 background.',
    'Unselected Pressed': 'Gray-200 background.',
    'Selected Default': 'Gray-500 background with a Gray-0 label.',
    'Selected Hover': 'Gray-600 background.',
    'Selected Pressed': 'Gray-700 background.',
  }],
  Status: ['.native-status', 'Place a read-only business status beside its record. Use explicit wording for the outcome.', {
    Default: 'Text variant uses Gray-900 text and a Gray-100 icon disc.',
    '1/4 and Draft': 'Blue-400 text, Blue-50 disc; progress or dashed-circle glyph.',
    '1/2': 'Purple-Dark text on a Purple-Light disc.',
    '3/4': 'Yellow-Dark text on a Yellow-Light2 disc.',
    '4/4': 'Green-Dark text on a Green-Light2 disc.',
    Denied: 'Red-Dark text on a Red-Light disc.',
    Archived: 'Gray-700 text on a Gray-100 disc.',
    AI: 'Primary text on a Blue-100 disc.',
    'Teal, Lime, Pink': 'Each uses its matching dark text color and tinted disc.',
  }, {
    Standard: [['Disc size', '24 × 24 px'], ['Icon size', '16 px']],
    Compact: [['Disc size', '24 × 24 px'], ['Icon size', '16 px'], ['Compact AI typography', 'Label Small Semibold']],
  }],
  'Underline Tabs Item': ['.youlify-tab-item', 'Use a short label to name one section. Add a leading icon when it helps identify the section.', {
    Default: 'Gray-900 label and optional icon on a transparent surface.',
    Selected: 'Primary Default label and optional icon with a 2 px underline.',
  }],
  'Button Tab Item': ['.youlify-tab-item', 'Choose an icon that identifies the view and give the tab an accessible label.', {
    Default: 'Gray-900 icon on a Gray-0 (Youlify White) surface.',
    Selected: 'Blue-200 fill, Gray-900 outline, and Gray-900 icon.',
    Disabled: 'Gray-600 icon on a transparent surface.',
    'Selected and disabled': 'Gray-200 fill, Gray-400 outline, and Gray-600 icon.',
  }],
  'Input Tag': ['.youlify-input-tag', 'Show an applied value in a multi-select field. Add the Clear icon when users can remove the value.', {
    Default: 'Gray-100 background with Gray-900 text.',
    Hover: 'Keeps the default colors.',
    Pressed: 'Keeps the default colors.',
    Disabled: 'Gray-100 background with Gray-600 text and Clear icon.',
  }, { Standard: [['Clear icon size', '12 px'], ['Label-to-icon gap', '4 px']] }],
  'Category Tag': ['.youlify-tag', 'Use a Category Tag to display category metadata. Keep the tag static and use a tertiary text button when the label opens another page.', {
    Default: 'A pill with an optional leading icon and a label in the matching palette color.',
  }, {
    Medium: [['Icon size', '16 px'], ['Content gap', '12 px']],
    Small: [['Icon size', '12 px'], ['Content gap', '8 px'], ['Dark gray variant height', '32 px']],
  }],
  Steps: ['.youlify-step', 'Stack step labels vertically. Use the Step Active or Step Inactive variant of Instruction Icon Symbol to identify the current step.', {
    Inactive: 'Gray-500 label and badge.',
    Current: 'Gray-900 label and badge. Use aria-current to identify the current step.',
  }, { Standard: [['Badge size', '24 × 24 px'], ['Badge text color', 'Gray-0'], ['Badge-to-label gap', '12 px'], ['Step gap', '24 px']] }],
  'Radio Selection Item': radio,
  'Toast': ['.native-alert', 'Confirm a completed action or explain why it failed and what the user can do next.', {
    Success: 'Green-Light2 surface.',
    Failed: 'Red-Light2 surface.',
  }, { Standard: [['Width', 'Fits the message, icon, gap, and padding. Wraps at the available width.']] }],
  Breadcrumbs: ['.youlify-breadcrumbs', 'Use breadcrumbs when users need a path back to a parent page.', { Default: 'Parent links and separators use Gray-500.', Hover: 'Parent link uses Gray-700.', Current: 'Current page is Gray-900.' }, { Standard: [['Item height', '20 px'], ['Item gap', '12 px']] }],
  Card: informationCardDetails,
  Chip: chips,
  'Form Display Text': ['.youlify-display-form-text dd', 'Pair a read-only field name with its displayed value. Use a tertiary button when the field offers an action, and use the light variant on dark surfaces.', { Default: 'Gray-500 label above the Gray-900 value. The value can wrap.' }, {
    Large: [['Label typography', 'Label Medium Medium'], ['Label-to-value gap', '8 px']],
    Medium: [['Label typography', 'Label Small Medium'], ['Label-to-value gap', '4 px']],
    Small: [['Label typography', 'Label Extra Small Medium'], ['Label-to-value gap', '4 px']],
  }],
  'Form Input': ['[data-input-element]', 'Pair an Input Label and optional helper text with the Form Input Element that fits the task. Use Selection for one choice, Tag Selection for several choices, Short Text Input for a single line, or Text Area for longer text.',
    fieldStates, Object.fromEntries(inputControlModes.map(({ id, name }) => {
      const [,,, measurements] = inputElementDetails[id];
      return [name, measurements?.Standard ?? null];
    }))],
  'Filter Item': ['.is-filter', 'Show a reversible filter with a clear control when a value is applied.', { Default: 'Gray-0 button with a Gray-100 inset border.', Open: 'Blue-200 fill and visible menu.', Filled: 'Blue-100 fill and clear glyph.', Invalid: 'Red inset border.', Disabled: 'Unavailable filter.' }, { 'Single field': [['Content gap', '8 px']] }],
  Slider: ['.youlify-slider', 'Use for bounded values when adjustment matters more than direct entry.', { Default: 'The unfilled track uses Youlify White with no stroke.', Focus: 'Keyboard arrows adjust the value.', Dragging: 'The displayed value updates while moving the thumb.' }, { Standard: [['Unfilled track', 'Gray-0'], ['Track stroke', 'None']] }],
  'Underline Tab': ['.youlify-tabs.is-underline', 'Use labeled tabs to switch between related sections on one page. Use icons consistently within a group. Use the arrow keys to move between tabs.', {
    'First selected': 'The first tab starts selected and its panel is visible.',
    'Another selected': 'The underline moves to the chosen tab and its panel replaces the previous one.',
  }, { Standard: [['Item height', '36 px'], ['Selected underline', '2 px']] }],
  'Button Tab': ['.youlify-tabs.is-button', 'Use Button Tab only to switch between exactly two visualizations of the same data, such as a chart and a table with identical values. Use Underline Tab for different sections, states, or variants.', {
    Enabled: 'Exactly one item is selected. Its Blue-200 fill and Gray-900 outline follow the active view.',
    Disabled: 'The group keeps its selection visible while switching is unavailable.',
  }, { Standard: [['Item dimensions', '48 × 32 px'], ['Two-item group width', '108 px']] }],
  'Table Header Cell': ['thead th', 'Use one header cell to name each column. Set header text in Label Medium Semibold. Place the sort icon at the trailing edge of sortable headers.', {
    Default: table[2].Default,
    Sorted: table[2].Sorted,
  }, { Standard: table[3].Header }],
  'Table Content Cell': ['tbody td:is(.is-text, .is-unread)', 'Use one content cell for each value or control in a record. Set cell text in Label Medium Medium. Use only Medium Category Tags in table content cells.', {
    Default: 'Gray-0 surface with a Gray-50 bottom rule.',
    Hover: table[2].Hover,
    Selected: table[2].Selected,
    Expanded: 'The parent row uses Blue-50 while its detail row is open.',
    Unread: table[2].Unread,
    Disabled: table[2].Disabled,
  }, { Standard: table[3].Body }],
  'Heatmap Cell': ['.youlify-heatmap-cell', 'Use a Yellow-Light2 background for read-only values and render them as plain text. For interactive values, use a Tertiary Text Button on Primary-default blue. Set the background opacity according to the operation’s data or intensity scale. Apply opacity to the background only, and keep it consistent across interaction states. The blue example uses 20%.', {
    Static: 'The blue cell shows the underlined button label.',
    Hover: 'The Go To Link icon appears on hover and keyboard focus.',
    Pressed: 'The icon stays visible and the underline thickens while the button is pressed.',
  }, { Standard: [['Reference width', '227 px'], ['Content inset', 'Spacing-8 vertical / Spacing-12 horizontal']] }],
  'Secondary Table': ['.youlify-secondary-table', 'Place a Secondary Table in an expanded parent row to show its line items. Use Table Header Cell for column names and Table Content Cell for each value or control.', {
    Default: 'The nested table sits inside a Blue-50 inset.',
  }, { Standard: [['Minimum header row height', '60 px'], ['Body row height', '60 px']] }],
  'Warning Banner': ['.youlify-warning-banner', 'Keep an actionable warning visible near the affected workflow. Use an underlined Tertiary Text Button for Dismiss.', { Visible: 'Warning tone with its action.', Dismissed: 'The banner is hidden; the example offers a restore action.' }, { Standard: [['Minimum height', '52 px'], ['Content gap', '32 px']] }],
  Footer: ['.youlify-product-footer', 'Place product contact and copyright information at the end of the view.', { Default: 'Contact link and muted copyright.', Focus: 'The contact link receives keyboard focus.' }],
  Toggle: ['.youlify-toggle-track', 'Use for a setting that changes immediately when switched.', { Off: 'Off label and resting thumb.', On: 'Blue-200 track and On label.', Focus: 'The track shows the focus indicator.', Disabled: 'The switch cannot be changed.' }, { Standard: [['Track dimensions', '98 × 40 px'], ['Thumb dimensions', '32 × 32 px'], ['Label typography', 'Label Medium Medium']] }],
  Tooltips: ['.youlify-tooltip-text', 'Use for brief supplemental help. Choose the pointer direction that points toward the related element.', {}, { Standard: [['Pointer base × depth', '10 × 6 px'], ['Pointer inset', '8 px'], ['Width', 'Follows the text']] }],
  'Progress Indicator': ['.youlify-progress-ring', 'Show a known completion percentage for a task.', { 'In progress': 'Filled arc tracks the percentage against the remaining track.', Complete: '100% fills the arc.' }, {
    Large: [['Ring dimensions', '180 × 180 px'], ['Arc width', '12 px'], ['Track width', '6 px']],
    Small: [['Ring dimensions', '64 × 64 px'], ['Arc width', '6 px'], ['Track width', '2 px']],
  }],
  'Radio Selection': radio,
  'Form List Row and Section': ['.youlify-form-list-section', 'Use a section to group fields that users complete together, such as the details of a claim.', {
    Default: 'Section heading with editable fields.', Focus: 'The focused field shows its own focus ring.',
  }, { Spacing: [['Horizontal spacing between fields', '16 px'], ['Vertical spacing between rows and wrapped fields', '16 px'],
    ['Section heading to first row', '16 px'], ['Label to input', '12 px']] }],
  'Navigation Header': ['.youlify-navigation-header', 'Place the rail toggle above the organization and workspace rows. Use Medium Icon Only Buttons with accessible names for managing organizations, toggling the rail, and organization settings.',
    { Expanded: 'Wordmark, rail toggle, and labeled organization and workspace rows.', 'Rail Collapsed': 'The toggle and organization and workspace marks remain visible.' }],
  'Navigation Section': ['.youlify-navigation-group', 'Group related destinations with a Primary Navigation Section Label and mark the active option.',
    { Expanded: 'The section title and all destinations are visible.', 'Section Collapsed': 'The title remains visible and the destinations are hidden.', 'Rail Collapsed': 'Primary destinations show icons only.' }],
  'Navigation Footer': ['.youlify-navigation-footer', 'Use Medium Icon Only Buttons for utilities. Place the shortcut and the signed-in account with its Profile Image below them.',
    { Expanded: 'Utility icons sit above the shortcut and labeled profile.', 'Rail Collapsed': 'Utility icons stack vertically and the profile image remains visible.' }],
  'Conversation Text Blurb': ['.youlify-conversation-text-blurb', 'Show the user’s exact prompt or follow-up in a trailing-aligned blurb.', {
    Default: 'The blurb fits a short prompt.',
    'Multi-Line': 'Longer text wraps inside the 600 px maximum width.',
  }, { Standard: [['Maximum width', '600 px']] }],
  'Date Picker': ['.youlify-date-picker', 'Choose a date, month, year, or date range with the appropriate calendar view.', { Default: 'Shows current panel and calendar grid.', Selected: 'Blue-300 highlight on the chosen value.', Range: 'Blue-100 marks dates between endpoints.', Focus: 'Keyboard arrows move among available values.' }, {
    Day: [['Panel width', '240 px'], ['Four-week panel width', '248 px'], ['Panel padding', '16 px']],
    'Month and year': [['Panel dimensions', '240 × 212 px'], ['Panel padding', '16 px']],
    Range: [['Panel width', '402 px'], ['Panel gap', '32 px'], ['Panel padding', '16 px'], ['Narrow layout', 'Panels wrap']],
  }],
  'Page Header': ['.youlify-page-header',
    'Use Landing for top-level pages, Section Detail for a nested view, and the Claim or Patient variants for record-level information. Add tabs when the record or section has multiple views.',
    { Default: 'The header stays in place while its buttons, tabs, and status indicators handle their own states.' },
    {
      'Claim Detail · Complex': [['Desktop reference height', '324 px'], ['Toolbar layout', 'Actions and encounter fields occupy separate rows']],
      'Claim Detail · Simple': [['Desktop reference height', '260 px'], ['Toolbar layout', 'Encounter summary and decision buttons share a row']],
      'Section Detail': [['Desktop reference height', '164 px'], ['Update note alignment', 'Aligns with the description']],
      Landing: [['Desktop reference height', '120 px'], ['Primary action alignment', 'Shares a row with the title and description']],
      'Section Detail with Tabs': [['Desktop reference height', '194 px'], ['Tab row height', '54 px'], ['Tab row alignment', 'Flush with the bottom divider']],
      'Patient Detail': [['Desktop reference height', '212 px'], ['Toolbar layout', 'Patient fields and sync action sit above the tabs']],
    }],
  'Dropdown Menu': ['.youlify-dropdown-menu', 'Group related options or actions. Use Single Select items for one choice and Multi-Select items for independent choices.', {}, { Regular: [['Menu inset', '8 px'], ['Menu item gap', '4 px'], ['Menu item minimum height', '36 px']] }],
  'Log In': ['input', 'Use labeled credential fields and show validation next to the relevant input.', { Default: 'Email and password inputs are available.', Invalid: 'Native validation identifies invalid or missing values.', Submitted: 'The example confirms local validation.' }],
  'Filter Bar & Dropdown Menu': ['.is-filter', 'Keep frequent filters visible and make applied criteria reversible.', { Default: 'Search and filter controls are available.', Open: 'Dropdown opens for a filter.', Filled: 'Selected criteria narrow results; Clear restores the list.' }],
  'Form List': ['.youlify-form-list', 'Group forms into sections and keep save and cancel actions together. Always write status tab labels in title case, as in “View Only.”', {
    Saved: 'Saved values are visible and editing is available from the Edit button at the bottom of the card.',
    Editing: 'Blue-50 surface with editable controls.', 'View Only': 'Read-only data.',
  }, { Standard: [['Section gap', '48 px'], ['Row gap', '16 px']] }],
  Message: ['.message-bubble', 'Use distinct message surfaces for the two speakers in a thread.', { Sent: 'Blue-tinted message bubble.', Received: 'Neutral reply bubble.' }, { Standard: null }],
  'Primary Navigation': ['.youlify-navigation', 'Use Navigation Header for workspace context, Navigation Section for destinations, and Navigation Footer for utilities and the signed-in profile.', {
    'RCM Expanded': 'The 260 px rail shows its section labels, destination labels, and profile.',
    'RCM Collapsed': 'The 96 px rail shows destination icons and the profile image.',
  }],
  'Secondary Navigation': ['.youlify-secondary-navigation', 'Use text-only Secondary Navigation Options for related destinations within the current area. Mark the current destination.', {
    Default: 'Unselected destinations stay on a light surface.',
    Selected: 'The current destination uses a Gray-500 background with a Gray-0 label.',
  }],
  Pagination: ['.youlify-pagination', 'Use a single Selection input for page size, a Short Text Input for Go to page, and Date Buttons for numbered pages.', { Default: 'Page size and page navigation are available.', Current: 'The active page uses the selected Date Button state.', Disabled: 'Previous or next is disabled at the boundary.' }, { Standard: [['Group minimum height', '40 px'], ['Size selector minimum width', '70 px'], ['Page entry width', '60 px']] }],
  'Popup Window': ['.youlify-popup-window', 'Use a popup to focus attention on progress, a decision, or required input.', { Closed: 'The trigger is available.', Open: 'The popup displays the task.' }],
  'Primary Table': table,
  'File Upload': ['.youlify-upload-file', 'Show one card per file. Use Standard to show size and upload status. Use Compact Download for read-only attachments in narrow panels, such as notes in Quick Info.', {
    Uploading: 'Shows transferred bytes and a blue progress bar.',
    Complete: 'Shows the total transferred and a full green progress bar.',
    Attached: 'Shows the file size with Download and Remove actions.',
    Failed: 'Shows the interrupted progress and labels the failure.',
    Disabled: 'Uses a muted surface and disables file actions.',
  }, { Standard: [], 'Compact Download': [] }],
  Progress: ['.youlify-progress-meter', 'Use a determinate bar when progress can be measured.', { Empty: 'Track only at 0%.', 'In progress': 'Dark fill and percentage show the current value.', Complete: 'The fill covers the track at 100%.' }, { Standard: [['Track dimensions', '117 × 6 px'], ['Track shape', 'Pill'], ['Value typography', 'Label Medium Medium']] }],
};
