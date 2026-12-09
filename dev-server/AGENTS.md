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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Game
- The game is one self-contained page, `public/assentamento.html` (sprites inlined as base64), shown by `src/routes/index.tsx` in a full-screen iframe. Why: it was delivered as a single HTML file and stays downloadable as one. Edit the game there, not in React.
- Harvestable map objects are registered with `SN(kind,x,y,html)` into `NODES` and drawn in the live `#scr` layer, never in the baked background. Why: baked objects cannot be removed when depleted.
- Game rules the user specifies (costs, timers, yields) live in a marked pure block in `public/assentamento.html` (e.g. `/*HORTA-RULES*/ … /*END-HORTA-RULES*/`) and are tested by extracting that block in `src/test/`. Why: the game is one inline script and cannot be imported.
- Production timers use real elapsed time (`rdt`, capped at 1s), not the 60ms-capped `dt` used for movement. Why: "every N seconds" must hold on slow frame rates.
- Building sprites from user-supplied sheets live in `CAM_ASSETS` and are drawn with `<use href="#sp-<kind>">` of one shared `<image>` in `<defs>`. Why: inlining the base64 strip per building would bloat the DOM on every `renderB()`.
- Water/power network state comes only from the pure `redeCalc` in the `/*REDE-RULES*/` block; game code asks `netOk(b)` before letting a building work. Why: one place decides supply vs demand, and it is unit-tested.
- Scenery with height (trees, rocks, slabs, ruins) is registered with `SP(y,html)` into `PROPS` and inserted into `#scr` sorted by y together with `NODES`; trees are `NODES` with `res:'wood'`. Why: baked scenery was drawn in a fixed order and floated over trees.
- A unit carries one resource kind at a time (`u.cr`); the pure `carryPlan` in `/*LENHA-RULES*/` decides work vs deliver. Why: mixed loads would credit the wrong stock.
