<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## VIZYON architecture
- Use TanStack Start leaf routes for localized pages, with shared website sections in src/components/vizyon; this preserves SSR and a single presentation system.
- Keep bilingual copy in src/data/copy.ts and business prices/contact details in src/data/business.ts so business updates are centralized.
- Contact enquiries are validated in src/lib/contact-schema.ts and stored through a public server function with a privileged server-only client; no visitor can read submissions.
- Diagnostic recommendations are pure client-safe logic in src/lib/diagnostic.ts, tested independently of presentation.
- Contact intake uses a service-role-only atomic database function for shared rate limits and duplicate detection, plus signed expiring form proofs; this works across stateless server instances without in-memory counters.
- The sitemap derives public localized paths from explicit staticData route decisions; SITE_URL is the central published origin and noindex/privacy pages stay excluded.
