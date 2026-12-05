# Youlify Build

Youlify's internal workspace for reviewing the component library and testing interactive revenue cycle prototypes with sample data.

Open **Youlify Build.html** in a modern browser. Components contains the inventory and native examples. Templates includes payment and denial reporting, claim queues, and resolution workflows, plus the three original examples. In Playground, describe a screen and its purpose to build a preview from the Youlify Components catalog. The active preview is available for the current Playground visit.

The app uses HTML, CSS, JavaScript, and existing Youlify fonts and artwork. Use `npm run dev` to open source files locally and `npm run build` to refresh the self-contained HTML after a change. Both scripts use Node's built-in modules.

| Area | Content |
| --- | --- |
| Components | Foundations, atoms, molecules, components, and a filterable coverage inventory |
| Docs | Getting started, design guidelines, writing examples, a downloadable agent guide, and the prototype specification |
| Patterns | Nineteen workflow examples spanning analytics, records, review, data entry, and conversational follow-up |
| Templates | Fourteen examples covering payment analysis, denial reporting, claims queues, resolution workflows, and conversational follow-up |
| Playground | Brief-based creation for supported workflows, local edits, copy review, preview sizes, validated JSON, and interactive review HTML export |

The component registry is in `src/prototype/spec.js`. The local Playground builder maps supported revenue-cycle briefs and named templates to catalog-backed prototypes with sample data. The composer accepts one brief at a time. After building a prototype from a brief, use **Download prototype** in the preview to save review HTML or the JSON configuration.

Use synthetic records in prototypes. The preview simulates state changes in the browser.

In an exported review HTML file, links between the included templates open in the same file. Use **Back to shared prototype** to return to the original snapshot.

## Conversational Playground deployment

The GitHub Pages build can send Playground turns to a Cloudflare Worker. The Worker uses the OpenAI Responses API to choose a reply or a supported prototype action. The existing Youlify builder and validator apply actions, and the browser renders the validated result. The conversation stays in the current tab and sends the last six exchanges and the current prototype with each turn. Use synthetic data.

The shared index covers templates, patterns, and every catalog element and named variant. Catalog detail pages display the same required and optional content used for agent retrieval. For a new prototype, Playground checks templates first, then patterns, then catalog elements. Choose a matching entry that fits the requested scope or honor the user’s named choice.

1. Create an OpenAI API project with model access and billing enabled. Create a project API key and store it as the Worker's `OPENAI_API_KEY` secret.
2. In the Cloudflare account that will host the API, use Wrangler 4.36 or newer to run `wrangler deploy` from this repository. Set the secret in Cloudflare Workers or by running `wrangler secret put OPENAI_API_KEY` and entering the key at its prompt. `wrangler.toml` lists permitted browser origins and configures per-client and site-wide rate limits. The limits apply per Cloudflare location.
3. In the GitHub repository's Actions variables, set `YOULIFY_PLAYGROUND_API_URL` to the deployed Worker's HTTPS URL ending in `/api/playground`. Run **Deploy GitHub Pages** again so the website includes that endpoint. The URL is public configuration. Keep the API key in the Worker.
4. On the deployed Playground, try **Build Quick Info**, **What can I do in Notes?**, and **Make Notes the default tab**. The middle turn should answer without adding a preview, and the last turn should open Notes in the revised preview.

Without the endpoint variable, the site uses the local Playground builder. The standalone HTML download also uses the local builder.
