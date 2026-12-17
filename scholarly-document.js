"use strict";

// Version 1 records contain only material cleared for the public edition.
function validateScholarlyDocument(record, canonicalUrl) {
  const shape = (value, keys) => value && typeof value === "object" && !Array.isArray(value) &&
    Object.keys(value).every(key => keys.includes(key));
  const text = value => typeof value === "string" && value.trim().length > 0;
  const id = value => text(value) && /^[a-z][a-z0-9-]*$/.test(value);
  const date = value => text(value) && /^\d{4}-\d\d-\d\d(?:T[\d:.]+Z)?$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().startsWith(value.slice(0, 10));
  const https = value => {
    try { return text(value) && new URL(value).protocol === "https:"; }
    catch { return false; }
  };
  if (!shape(record, ["version", "identity", "content", "assets", "scholarly", "publication"]) ||
      record.version !== 1) return false;
  const { identity, content, assets, scholarly, publication } = record;
  const research = identity?.type === "research-statement";
  if (!shape(identity, ["id", "type", "title", "subtitle", "author", "canonicalUrl", "collections"]) ||
      !id(identity.id) || !["essay", "foundational-paper", "research-statement", "scholarly-publication", "composition"].includes(identity.type) ||
      !text(identity.title) || ((!research || identity.author != null) && !text(identity.author)) ||
      (identity.subtitle != null && !text(identity.subtitle)) ||
      !https(identity.canonicalUrl) || identity.canonicalUrl !== canonicalUrl ||
      !Array.isArray(identity.collections) || !identity.collections.every(id) ||
      !shape(assets, ["headerArtwork", "collectionArtwork"]) ||
      Object.values(assets).some(url => !https(url)) ||
      !shape(publication, ["status", "originalDate", "documentDate", "editionDate", "history"]) ||
      !["published", "developmental"].includes(publication.status) ||
      (publication.originalDate != null && !date(publication.originalDate)) ||
      (research ? !date(publication.documentDate) || publication.originalDate != null : publication.documentDate != null) ||
      (publication.editionDate != null && !date(publication.editionDate)) ||
      !Array.isArray(publication.history) || !publication.history.every(item =>
        shape(item, ["label", "url", "date"]) && text(item.label) && https(item.url) &&
        (item.date == null || date(item.date))) ||
      !shape(scholarly, ["notes", "references", "citations", "relatedWorks"])) return false;
  if (identity.type === "composition") {
    if (!shape(content, ["sections"]) || !Array.isArray(content.sections) || !content.sections.length ||
        new Set(content.sections.map(section => section?.id)).size !== content.sections.length ||
        !content.sections.every(section => shape(section, ["id", "title", "ordinal", "status", "canonicalUrl", "bodyId"]) &&
          id(section.id) && text(section.title) && (section.ordinal == null || text(section.ordinal)) &&
          (section.status === "published" ? https(section.canonicalUrl) && id(section.bodyId)
            : section.status === "forthcoming" && section.canonicalUrl == null && section.bodyId == null))) return false;
  } else if ((!research && publication.status !== "published") || !shape(content, ["bodyId"]) || !id(content.bodyId)) {
    return false;
  }
  const { notes = {}, references = {}, citations = [], relatedWorks = [] } = scholarly;
  return shape(references, Object.keys(references ?? {})) &&
    Object.entries(references).every(([key, ref]) => id(key) &&
      shape(ref, ["title", "authors", "publication", "edition", "pages", "sourceUrl"]) && text(ref.title) &&
      Array.isArray(ref.authors) && ref.authors.every(text) &&
      [ref.publication, ref.edition, ref.pages].every(value => value == null || text(value)) &&
      (ref.sourceUrl == null || https(ref.sourceUrl))) &&
    shape(notes, Object.keys(notes ?? {})) &&
    Object.entries(notes).every(([key, note]) => id(key) &&
      shape(note, ["text", "preview", "references"]) && text(note.text) && text(note.preview) &&
      Array.isArray(note.references) && note.references.every(ref => Object.hasOwn(references, ref))) &&
    Array.isArray(citations) && citations.every(pair =>
      Array.isArray(pair) && pair.length === 2 && pair.every(text)) &&
    Array.isArray(relatedWorks) && relatedWorks.every(item =>
      shape(item, ["id", "title", "url"]) && id(item.id) && text(item.title) && https(item.url));
}

function enhanceScholarlyDocument(article, reader, canonical, returnControl, signal) {
  const data = article.querySelector("script[data-scholarly-document]");
  if (!data) return false;
  let record;
  try {
    record = JSON.parse(data.textContent);
  } catch {
    return false;
  }
  if (!validateScholarlyDocument(record, canonical) || record.identity.type === "composition") return false;

  const { identity, content, assets, scholarly, publication } = record;
  const body = article.querySelector(".essay-reader__content");
  const header = article.querySelector(".essay-reader__header");
  const title = header?.querySelector("h1");
  const subtitle = header?.querySelector(".essay-reader__subtitle");
  const byline = header?.querySelector(".essay-reader__byline");
  const date = byline?.querySelector("time");
  const footer = article.querySelector(".essay-reader__footer");
  const research = identity.type === "research-statement";
  const sourceDate = research ? publication.documentDate : publication.originalDate;
  if (body?.id !== content.bodyId || !footer || !returnControl || !byline ||
      (article.dataset.essayId ?? article.dataset.researchId) !== identity.id ||
      title?.textContent.trim() !== identity.title || (subtitle?.textContent.trim() ?? null) !== (identity.subtitle ?? null) ||
      (identity.author ? !byline.textContent.trim().startsWith(identity.author)
        : byline.textContent.trim() !== date?.textContent.trim()) ||
      (date?.getAttribute("datetime") ?? null) !== (sourceDate ?? null)) return false;

  const { notes = {}, references = {}, citations = [], relatedWorks = [] } = scholarly;
  const markers = [...body.querySelectorAll("a[data-scholarly-note]")];
  const passageIds = new Set();
  const passages = new Map();
  for (const marker of markers) {
    const id = marker.dataset.scholarlyNote;
    if (!Object.hasOwn(notes, id) || !/^[a-z][a-z0-9-]*$/.test(marker.id) ||
        passageIds.has(marker.id) || marker.hash !== `#footnote-${id}`) return false;
    passageIds.add(marker.id);
    if (!passages.has(id)) passages.set(id, []);
    passages.get(id).push(marker.id);
  }
  if (passages.size !== Object.keys(notes).length) return false;

  const navigation = scholarlyElement("nav", "", "scholarly-section-nav scholarly-document-nav");
  navigation.setAttribute("aria-label", "Document navigation");
  separateScholarlyDirection(returnControl);
  navigation.append(returnControl);
  const published = scholarlyElement("p", identity.author, "scholarly-byline");
  if (date) {
    if (identity.author) published.append(" · ");
    published.append(date.cloneNode(true));
  }
  if (publication.editionDate) {
    const editionDate = scholarlyElement("time", publication.editionDate.slice(0, 10));
    editionDate.dateTime = publication.editionDate;
    published.append(" · Edition ", editionDate);
  }
  if (subtitle) subtitle.classList.remove("essay-reader__subtitle");
  const masthead = createScholarlyMasthead(title, subtitle, published, navigation, assets.headerArtwork ?? assets.collectionArtwork);

  const shell = scholarlyElement("div", "", "scholarly-inset scholarly-section-body");
  const bar = scholarlyElement("div", "", "scholarly-utilities");
  const details = addScholarlyPanel(bar, "Details").content;
  details.append(scholarlyMetadata([
    ["Author", identity.author],
    [research ? "Document type" : "Collection", header.querySelector(".essay-reader__label")?.textContent],
    ["Status", publication.status === "developmental" ? "In development" : "Published"],
    [research ? "Document date" : "Original publication", date?.cloneNode(true)],
    ["Edition date", publication.editionDate],
  ]));
  if (publication.history.length) {
    const history = scholarlyElement("ul");
    for (const { label, url } of publication.history) {
      const item = scholarlyElement("li");
      item.append(scholarlyLink(label, url));
      history.append(item);
    }
    details.append(history);
  }
  if (citations.length) renderScholarlyCitations(addScholarlyPanel(bar, "Cite this work").content, citations);
  let bibliography;
  const referenceIds = Object.keys(references);
  if (referenceIds.length) {
    bibliography = addScholarlyPanel(bar, "Bibliography");
    for (const id of referenceIds) {
      const item = scholarlyRecord(references[id]);
      item.id = `bibliography-${id}`;
      bibliography.content.append(item);
    }
  }
  shell.append(bar, body);
  if (relatedWorks.length) {
    const related = scholarlyElement("ul");
    for (const { title, url } of relatedWorks) {
      const item = scholarlyElement("li");
      item.append(scholarlyLink(title, url));
      related.append(item);
    }
    shell.append(scholarlyElement("h2", "Related works"), related);
  }
  shell.append(createScholarlyBackToTop(reader, masthead));

  const noteIds = [...passages.keys()];
  for (const marker of markers) {
    const id = marker.dataset.scholarlyNote;
    const wrapper = createFootnoteAnchor(id, notes[id], noteIds.indexOf(id) + 1, marker.id, signal);
    wrapper.querySelector("sup a").textContent = marker.textContent;
    (marker.parentElement.tagName === "SUP" && marker.parentElement.childNodes.length === 1
      ? marker.parentElement : marker).replaceWith(wrapper);
  }
  const links = [...footer.querySelectorAll("a[href]")];
  const sharing = createScholarlyShare([["document", identity.title, null, canonical]], links);
  reader.classList.add("scholarly-page");
  article.dataset.documentReader = identity.type;
  const children = [masthead, shell];
  if (noteIds.length || referenceIds.length) {
    children.push(createScholarlyNotes(noteIds, passages, notes, references, referenceIds, id => `#bibliography-${id}`));
  }
  article.replaceChildren(...children, sharing);
  if (bibliography) {
    article.addEventListener("click", event => {
      const link = event.target.closest('.scholarly-field a[href^="#bibliography-"]');
      if (!link || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      bibliography.open(link.hash.slice("#bibliography-".length), link);
    });
  }
  if (noteIds.length || referenceIds.length) enableScholarlyAnchors(article, signal);
  return true;
}
