# Youlify Build

Youlify's internal workspace for reviewing the component library and testing interactive revenue cycle prototypes with sample data.

Open **Youlify Build.html** in a modern browser. Components contains the inventory and native examples. Templates contains the three sample workflows. In Playground, edit a template, validate JSON, try the interactions, or export a review snapshot. Prototype changes are saved in the current browser when local storage is available.

The app uses HTML, CSS, JavaScript, and existing Youlify fonts and artwork. Use `npm run dev` to open source files locally and `npm run build` to refresh the self-contained HTML after a change. Both scripts use Node's built-in modules.

| Area | Content |
| --- | --- |
| Components | Foundations, atoms, molecules, components, and a filterable coverage inventory |
| Docs | Getting started, design guidelines, writing style, and the prototype specification |
| Patterns | Fifteen workflow examples spanning analytics, records, review, data entry, and conversational follow-up |
| Templates | Clearinghouse Rejection, Underpaid Claims, and Denial Insights Copilot |
| Playground | Local text edits, validated JSON, undo and redo, appearance controls, preview sizes, JSON import and export, and interactive review HTML export |

The component registry is in `src/prototype/spec.js`. To start with a natural-language brief, copy the generation prompt into a coding assistant and open the returned JSON in Playground. The built-in text editor handles the supported short edits shown in the interface.

Use synthetic records in prototypes. The preview simulates state changes in the browser.
