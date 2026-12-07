# Symbolic-Intelligence---Public
Public-facing website for Symbolic Intelligence, providing access to essays, theoretical papers, and technical white papers related to the CORA project, alongside developmental previews of The Differentiating Mind, a book exploring the evolution of Western cognition.

## Publishing and contextual navigation

Run `python3 -m http.server 8765 --bind 127.0.0.1` from the repository root and open [the Essays workspace](http://127.0.0.1:8765/essays.html). The site runs as static files and needs no build step.

### Publication records

Add entries in `publications.js`. The same reader renders essays in `essays.html` and research papers in `foundational-papers.html`. A curated introduction uses the record for the publication it introduces.

| Field | Content |
| --- | --- |
| `id`, `kind` | Assign a unique lowercase, hyphenated ID. Use `essay`, `paper`, or `project` for an entry in Essays, Foundational Papers, or CORA Project. The page and ID establish its identity. Keep both stable and reserve the `theory-` prefix for subjects. |
| `title`, `subtitle` | Display title and optional subtitle. |
| `author`, `publishedOn`, `status`, `source` | Verified byline, original date as `YYYY-MM-DD`, editorial status, and source name. Use `null` for unavailable metadata. |
| `substackUrl` | Verified permalink to the full original publication. |
| `fullEssay`, `canonicalUrl` | Relative path and permanent public URL of the complete essay. The page contains the `article[data-essay-id]` shared by direct visits and the catalogue overlay. Use the same canonical URL in the page metadata and publication record. |
| `pcaArtifactId`, `relatedArtifactIds` | Optional future PCA mapping and related stable artifact IDs. |
| `summary`, `argument`, `framework` | Website introduction, main argument as ordered blocks, and a separately stated relationship to the framework. Argument blocks use `{ type: "paragraph", text }` or `{ type: "quote", text, citation }`. Paragraphs can also carry a citation. |
| `collections`, `themes`, `track` | Arrays of collection and theme IDs defined in the data file, plus an optional track label such as Substack essay series or manuscript development. Use empty arrays where no classification applies. An entry can appear in multiple collections without copying the record. |
| `image` | Optional approved image with `src`, intrinsic `width` and `height`, descriptive `alt`, and optional `credit`. Supply `thumbnail: { src, width, height }` for a smaller asset. Both image sizes accept optional `srcset` and `sizes`. Catalogue thumbnails are decorative because the adjacent title names the link. |
| `references`, `editorialNote`, `revision` | Optional references as `{ label, href? }` records, editorial context, and a dated notice as `{ date, note }`. |
| `orientation`, `orientations` | Optional short explanation of an artifact’s role and optional overrides keyed by pathway ID. |

### From Substack to the website

1. Keep the approved manuscript as the master artifact. Record the original date, byline, and verified source permalink.
2. Prepare a substantial website introduction from the authorized manuscript or export. Capture the original argument and identify later theoretical interpretation separately.
3. Add a publication record, complete essay page, and approved local image assets. Review the theme and collection assignments, image attribution, citations, and outgoing links.
4. Preview the article's direct URL, its catalogue and subject links, desktop and narrow layouts, and the sharing controls before approving publication.

### Appended promotional material

Keep the original Substack export unchanged as the archival source. In each website import, retain illustrations integral to the essay's intellectual or artistic content. Exclude clearly promotional end matter, including legacy branding, banners, production cards, and subscription widgets. Keep uncertain material in the local draft and flag it for editorial review.

Record each deliberate exclusion and its source location in the import verification report. Compare the remaining text, figures, captions, and references against the source. Use the standard Symbolic Intelligence **Share and discuss** footer to close each essay. Reintroduce historical series artwork only with explicit authorization for a curated collection or sub-series.

### Pathways and links

Omit legacy appended **Series Path** navigation, including its dedicated heading, introductory series notice, and separator. Preserve substantive references and links within the essay. Record the exclusion in the import verification report and leave the archival export intact. Keep the standard **Share and discuss** footer.

In *Preface to The Differentiating Mind*, present the parts, descriptive statements, numbered essays, and interlude as a plain-text outline. Keep the collection sidebar as the primary navigation and retain the external **Sources & Influences** reference. Record any approved changes to the published outline in the import verification report.

- Published Archive lists explicitly associated essays by original publication date, newest first.
- The Differentiating Mind uses explicit collection membership. Use track metadata to identify the series, part, and essay number, and keep entries in the published reading order.
- Developing Theory uses theme IDs as relationships across all three sections. Each link opens the artifact in its home section.
- The fragment identifies the artifact or subject. Optional `via` and `subject` query parameters preserve the catalogue when following a relationship. An artifact’s bare section-and-fragment URL also works.

### Editorial follow-up

The *Architecture of Thought* retains the original Substack wording. Verify the exact Bill Gates TED talk and version for footnote 11 and the source and wording of the Orwell paraphrase for footnote 12 before making any editorial correction.
