# Symbolic-Intelligence---Public
Public-facing website for Symbolic Intelligence, providing access to essays, theoretical papers, and technical white papers related to the CORA project, alongside developmental previews of The Differentiating Mind, a book exploring the evolution of Western cognition.

## Publishing and contextual navigation prototype

Run `python3 -m http.server 8765 --bind 127.0.0.1` from the repository root and open [the Essays workspace](http://127.0.0.1:8765/essays.html). The prototype runs as static files and needs no build step.

### Publication records

Add entries in `publications.js`. The same reader renders essays in `essays.html` and research papers in `foundational-papers.html`. A curated introduction uses the record for the publication it introduces.

| Field | Content |
| --- | --- |
| `id`, `kind` | Assign a unique lowercase, hyphenated ID. Use `essay`, `paper`, or `project` for an entry in Essays, Foundational Papers, or CORA Project. The page and ID establish its identity. Keep both stable and reserve the `theory-` prefix for subjects. |
| `title`, `subtitle` | Display title and optional subtitle. |
| `author`, `publishedOn`, `status`, `source` | Verified byline, original date as `YYYY-MM-DD`, editorial status, and source name. Use `null` for unavailable metadata. |
| `substackUrl` | Verified permalink to the full original publication. |
| `summary`, `argument`, `framework` | Website introduction, main argument as ordered blocks, and a separately stated relationship to the framework. Argument blocks use `{ type: "paragraph", text }` or `{ type: "quote", text, citation }`. Paragraphs can also carry a citation. |
| `collections`, `themes`, `track` | Arrays of collection and theme IDs defined in the data file, plus an optional track label such as Substack essay series or manuscript development. Use empty arrays where no classification applies. An entry can appear in multiple collections without copying the record. |
| `image` | Optional approved image with `src`, intrinsic `width` and `height`, descriptive `alt`, and optional `credit`. Supply `thumbnail: { src, width, height }` for a smaller asset. Both image sizes accept optional `srcset` and `sizes`. Catalogue thumbnails are decorative because the adjacent title names the link. |
| `references`, `editorialNote`, `revision` | Optional references as `{ label, href? }` records, editorial context, and a dated notice as `{ date, note }`. |
| `orientation`, `orientations` | Optional short explanation of an artifact’s role and optional overrides keyed by pathway ID. |

### From Substack to the website

1. Keep the approved manuscript as the master artifact, publish the complete essay on Substack, and record its original date, byline, and permalink.
2. Prepare a substantial website introduction from the authorized manuscript or export. Capture the original argument and identify later theoretical interpretation separately.
3. Add a publication record and approved local image assets. Review the theme and collection assignments, image attribution, citations, and outgoing links.
4. Preview the article's direct URL, its catalogue and subject links, desktop and narrow layouts, and the sharing controls before approving publication.

### Pathways and links

- Published Archive lists explicitly associated essays by original publication date, newest first. Undated fixtures appear after dated essays.
- The Differentiating Mind uses explicit association for its series and related work. Use the track metadata to identify the work’s role.
- Developing Theory uses theme IDs as relationships across all three sections. Resonance demonstrates one essay, one foundational paper, and one project document. Each link opens the artifact in its home section.
- The fragment identifies the artifact or subject. Optional `via` and `subject` query parameters preserve the catalogue when following a relationship. An artifact’s bare section-and-fragment URL also works.

The three essay fixtures reuse existing site artwork. The two cross-domain fixtures have no supplied title images. The 63-post report, verified publication inventory, authorized manuscripts or exports, and cleared artwork are needed for historical entries. Review classifications and the series and manuscript boundary before importing the archive.
