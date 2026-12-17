# Scholarly document contract, version 1

The static HTML page owns the document’s public route and semantic manuscript. The public record supplies document identity, artwork, scholarly relationships and release status. A standalone document attaches the record as a script of type `application/json` with `data-scholarly-document` inside its article. The same markup works in the direct page and the catalogue overlay. The published page retains its readable HTML fallback. No service or database is required.

## Record fields

| Field | Contents |
| --- | --- |
| `version` | Integer `1`. An unknown version leaves the existing HTML reader available. |
| `identity` | Stable lowercase `id`, document `type`, `title`, optional `subtitle`, `author`, `canonicalUrl`, and `collections` as stable catalogue IDs. Types are `essay`, `foundational-paper`, `research-statement`, `scholarly-publication`, and `composition`. Omit the author of a research statement when the public source has a date-only byline. |
| `content` | A standalone `bodyId` binds to the existing semantic manuscript container. A composition uses ordered `sections` with stable `id`, `title`, optional `ordinal`, and `status`. A published section supplies a `canonicalUrl` and `bodyId`. A forthcoming section carries its outline identity only. |
| `assets` | Optional `headerArtwork` and `collectionArtwork` HTTPS URLs, in priority order. The shared stylesheet supplies the universal atmospheric background when neither URL is present. Article figures and their captions remain in the manuscript. |
| `scholarly` | Optional `notes`, `references`, `citations`, and `relatedWorks`. Empty collections omit the corresponding standalone UI. |
| `publication` | `status`, optional ISO `originalDate` and `editionDate`, and `history` as an ordered list of public `label`, `url` and optional `date` records. A publicly accessible research statement requires `documentDate` in place of `originalDate` and may be `developmental` or `published`. Other standalone records require `published` status. A composition can be `developmental` or `published`. |

Use HTTPS for public identity, image, history and source URLs. Omit unknown dates and subtitles. The catalogue can offer multiple workspace entry points to one canonical document. Research programme membership and workspace listing belong to the catalogue. The reader checks the static page against the record’s ID, canonical URL, headline, subtitle, author and date. An immersive reader returns to its opener. A direct reader returns to a verified previous site entry when available, with its static Return destination as the fallback.

## Persistent scholarly links

- `notes` maps stable note IDs to `text`, `preview`, and an array of reference IDs. Each passage anchor has its own durable HTML `id`, a `data-scholarly-note` containing the note ID, and an `href` of `#footnote-<note-id>`. Multiple passages can point to one note.
- `references` maps stable IDs to `title`, `authors`, and optional `publication`, `edition`, `pages` and `sourceUrl`. Notes and bibliography use these IDs to build reference links and return paths. A source can appear in a section reference list independently of a footnote.
- `citations` contains ordered pairs of citation-format label and approved citation text. `relatedWorks` contains stable document `id`, display `title` and HTTPS `url`.
- Future indexes and annotations can attach to document, section, passage and reference IDs. Private annotations and drafts belong in the editorial application’s separate working data.

## Export and validation

Run `validateScholarlyDocument(record, canonicalUrl)` before generating a static page. Check catalogue identity against the source, verify figures and links, and compare the semantic HTML body with the approved manuscript. The renderer checks that each marked passage resolves to an exported note, note IDs resolve bibliography keys, and marker IDs are distinct. Records with unsupported keys, broken references, or draft standalone status fail validation. Structural validation does not certify a citation’s accuracy or grant publication approval.

Export approved metadata, semantic markup, approved records and public assets. Keep drafts, raw sources, private research and editorial records outside the static output and its reachable Git history. Escape embedded JSON for an HTML script context and sanitize or author-review manuscript HTML at export time. The static site does not accept editor submissions at runtime.

All nineteen canonical published essays use the standalone version 1 record. The original published Architecture of Thought keeps its existing manuscript footnote anchors and return links. Cite this work and Bibliography appear only when the corresponding approved records are supplied.

The developing Architecture of Thought composition keeps its own outline and data adapter. Its section reader shares the masthead, notes, overlays and sharing components. The composition shape above defines the future editorial export contract.
