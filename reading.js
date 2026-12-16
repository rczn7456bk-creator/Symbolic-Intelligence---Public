"use strict";

const sections = {
  home: {
    introId: "symbolic-intelligence",
    orientationTitle: "What is this project adequate for, under which constraints?",
    orientationText: "How do mind, world, and symbol shape thought? This question guides the project’s inquiry into human and artificial intelligence.",
    catalogueTitle: "Ways of knowing",
    subjects: [
      ["philosophy", "Philosophy"],
      ["cognitive-theory", "Cognitive Theory"],
      ["human-ai-interaction", "Human–AI Interaction"],
      ["symbolic-meaning", "Symbolic Meaning"],
      ["relational-cognition", "Relational Cognition"],
    ],
  },
  project: {
    introId: "cora-project",
    orientationTitle: "Cognitive-Oriented Relational Architecture",
    orientationText: "Explore the CORA Project introduction and its conceptual areas.",
    catalogueTitle: "Project subjects",
    subjects: [
      ["resonance", "Resonance"],
      ["salience", "Salience"],
      ["symbolic-generation", "Symbolic Generation"],
      ["human-and-artificial-intelligence", "Human and Artificial Intelligence"],
    ],
  },
  papers: {
    introId: "foundational-papers",
    orientationTitle: "Foundational research",
    orientationText: "The collection introduces the development and underlying principles of the CORA framework.",
    catalogueTitle: "Paper catalogue",
    emptyText: "No papers are available to read here yet.",
  },
  essays: {
    introId: "essays",
    orientationTitle: "The essay collection",
    orientationText: "Choose a collection or an introduction. Theme links connect entries with the existing research subjects.",
    catalogueTitle: "Essay Catalogue",
    emptyText: "No essays are available to read here yet.",
  },
  research: {
    introId: "research",
    orientationTitle: "Research",
    orientationText: "Explore research programmes and the documents that develop them.",
    catalogueTitle: "Research Catalogue",
  },
};

const main = document.querySelector("[data-workspace]");
const workspacePath = location.pathname;
const section = sections[main.dataset.workspace];
const introId = main.dataset.introId ?? section.introId;
const aboutId = "about-symbolic-intelligence";
const aboutTitle = "About Symbolic Intelligence";
const isHome = main.dataset.workspace === "home";
const isEssays = main.dataset.workspace === "essays";
const introSection = main.firstElementChild;
const introHeading = introSection.querySelector("h1");
const introTitle = introHeading.textContent;
introHeading.remove();
const introContent = Array.from(introSection.childNodes);

// An approved item can be added as a template inside main with a stable
// data-reading-id, a data-reading-title, and the article body as its content.
const catalogue = new Map(section.subjects ?? []);
const legacyTemplates = new Map();
const publications = typeof publicationEntries === "undefined" ? [] : publicationEntries;
const collectionDefinitions = typeof publicationCollections === "undefined" ? [] : publicationCollections;
const themeDefinitions = typeof publicationThemes === "undefined" ? {} : publicationThemes;
const kinds = { essays: "essay", papers: "paper", project: "project", research: "research" };
const entries = publications.filter((entry) => entry.kind === kinds[main.dataset.workspace] && !entry.fullDocument);
const allEntriesById = new Map(publications.map((entry) => [entry.id, entry]));
const entriesById = new Map(entries.map((entry) => [entry.id, entry]));
const collections = isEssays ? collectionDefinitions : [];
const archiveId = "published-archive";
const theoryId = "developing-theory";
const subjectPrefix = "theory-";
for (const entry of entries) catalogue.set(entry.id, entry.title);
for (const template of main.querySelectorAll("template[data-reading-id][data-reading-title]")) {
  const { readingId, readingTitle } = template.dataset;
  if (readingId === introId || catalogue.has(readingId)) continue;
  catalogue.set(readingId, readingTitle);
  legacyTemplates.set(readingId, template);
}

main.innerHTML = `
  <div class="opening-grid">
    <section class="panel introduction reader" aria-labelledby="reading-title">
      <article class="reading-window workspace-scroll" tabindex="0" aria-labelledby="reading-title">
        <h1 id="reading-title"></h1>
        <div id="reading-body"></div>
      </article>
      <p id="reading-announcement" class="visually-hidden" role="status"></p>
      <footer class="reader-tools">
        <div class="reader-toolbar">
          <div class="reader-actions">
            <button type="button" id="back-reading" aria-disabled="true" title="No previous workspace in this tab">Back</button>
            <button type="button" id="toggle-catalogue" aria-controls="catalogue-pane" aria-expanded="true">Hide catalogue</button>
          </div>
          <div class="reader-actions reader-sharing" role="group" aria-label="Sharing actions">
            <button type="button" id="share-reading">Share</button>
            <button type="button" id="copy-reading">Copy Link</button>
            <a id="facebook-reading" target="_blank" rel="noopener noreferrer" aria-describedby="facebook-note">Share to Facebook</a>
          </div>
        </div>
        <span id="facebook-note" class="visually-hidden">Opens in a new tab.</span>
        <p id="share-status" class="reader-note" role="status"></p>
        <div class="manual-copy" hidden>
          <label for="reading-url">Link to this selection</label>
          <input id="reading-url" type="url" readonly>
        </div>
      </footer>
    </section>
    <span id="catalogue-divider-help" class="visually-hidden">Use Left and Right Arrow to resize. Press Enter to hide the catalogue.</span>
    <div class="catalogue-divider" role="separator" aria-label="Catalogue width" aria-orientation="vertical"
      aria-controls="catalogue-pane" aria-describedby="catalogue-divider-help" tabindex="0" hidden></div>
    <aside class="context-rail" id="catalogue-pane" aria-label="Research context">
      <section class="panel context-panel orientation" aria-labelledby="orientation-title">
        <h2 id="orientation-title"></h2>
        <p id="orientation-text"></p>
      </section>
      <nav class="panel context-panel pathway-panel" aria-labelledby="pathway-title" hidden>
        <h2 id="pathway-title">Essay Catalogue</h2>
        <ul class="topic-list pathway-list" role="list"></ul>
      </nav>
      <section class="panel context-panel selection-panel" aria-labelledby="selection-title">
        <h2 id="selection-title"></h2>
        <div class="selection-scroll workspace-scroll" tabindex="0" role="region" aria-labelledby="selection-title">
          <ul class="topic-list" aria-label="Reading selections" role="list"></ul>
          <p class="catalogue-empty" hidden></p>
        </div>
      </section>
    </aside>
  </div>
`;

document.querySelector("#orientation-title").textContent = section.orientationTitle;
document.querySelector("#orientation-text").textContent = section.orientationText;
document.querySelector("#selection-title").textContent = section.catalogueTitle;
if (section.emptyText && catalogue.size === 0) {
  const empty = document.querySelector(".catalogue-empty");
  empty.textContent = section.emptyText;
  empty.hidden = false;
}

const pathwayPanel = document.querySelector(".pathway-panel");
const pathwayOptions = isEssays
  ? [{ id: introId, title: "Essays introduction" }, ...collections]
  : collectionDefinitions;
const pathwayLinks = new Map(pathwayOptions.map(({ id, title }) => {
  const href = isEssays && id === introId ? "essays.html" : `essays.html#${id}`;
  const row = catalogueRow(title, href, false);
  pathwayPanel.querySelector(".pathway-list").append(row);
  return [id, row.firstElementChild];
}));
const selectionPanel = document.querySelector(".selection-panel");
const selectionTitle = document.querySelector("#selection-title");
const topicList = document.querySelector('.topic-list[aria-label="Reading selections"]');
const selectionScroll = document.querySelector(".selection-scroll");
const orientationTitle = document.querySelector("#orientation-title");
const orientationText = document.querySelector("#orientation-text");
const readingWindow = document.querySelector(".reading-window");
const readingTitle = document.querySelector("#reading-title");
const readingBody = document.querySelector("#reading-body");
const announcement = document.querySelector("#reading-announcement");
const shareStatus = document.querySelector("#share-status");
const manualCopy = document.querySelector(".manual-copy");
const copyField = document.querySelector("#reading-url");
const facebookLink = document.querySelector("#facebook-reading");
const backButton = document.querySelector("#back-reading");
const readingPositions = new Map();
const cataloguePositions = new Map();
const siteTitle = document.title;
let currentCatalogue;
let currentReadingKey;
let readingUrl;
let aboutContent;
let outgoingWorkspaceLink;
const workspacePaths = new Set(["/", ...["index", "about", "cora-project", "foundational-papers", "research", "essays"]
  .map((page) => new URL(`${page}.html`, location.href).pathname)]);
const workspaceHandoff = "symbolic-intelligence:workspace-handoff";
const entryPositions = new Map();
let workspaceEntry = history.state?.workspace ?? startWorkspaceEntry(readWorkspaceHandoff());

function setupCataloguePane() {
  const grid = main.querySelector(".opening-grid");
  const pane = main.querySelector("#catalogue-pane");
  const divider = main.querySelector(".catalogue-divider");
  const toggle = main.querySelector("#toggle-catalogue");
  const wide = matchMedia("(min-width: 56rem)");
  const key = "symbolic-intelligence:catalogue-pane";
  const defaults = { share: 0.27, collapsed: false };
  const maxShare = Number(getComputedStyle(grid).getPropertyValue("--catalogue-max-share"));
  let preference = readPreference();
  let drag;

  function readPreference() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (Number.isFinite(saved?.share) && saved.share > 0) {
        const normalized = { share: Math.min(saved.share, maxShare), collapsed: saved.collapsed === true };
        if (normalized.share !== saved.share) savePreference(normalized);
        return normalized;
      }
    } catch {
      // The workspace can still be adjusted when storage is unavailable.
    }
    return defaults;
  }

  function savePreference(value = preference) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Keep the preference for this page.
    }
  }

  function bounds() {
    const style = getComputedStyle(grid);
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const available = grid.clientWidth - parseFloat(style.columnGap);
    return {
      available,
      min: parseFloat(style.getPropertyValue("--catalogue-min")) * rem,
      max: Math.min(available * maxShare, available - parseFloat(style.getPropertyValue("--reading-min")) * rem),
    };
  }

  function render() {
    if ((preference.collapsed && pane.contains(document.activeElement)) ||
        ((!wide.matches || preference.collapsed) && document.activeElement === divider)) {
      toggle.focus({ preventScroll: true });
    }
    grid.style.setProperty("--catalogue-share", preference.share);
    grid.classList.toggle("catalogue-collapsed", preference.collapsed);
    pane.hidden = preference.collapsed;
    divider.hidden = !wide.matches || preference.collapsed;
    toggle.setAttribute("aria-expanded", String(!preference.collapsed));
    toggle.textContent = preference.collapsed ? "Show catalogue" : "Hide catalogue";
    if (divider.hidden) return;
    const { available, min, max } = bounds();
    const percent = width => Math.round(width / available * 100);
    const current = percent(pane.getBoundingClientRect().width);
    divider.setAttribute("aria-valuemin", percent(min));
    divider.setAttribute("aria-valuemax", percent(max));
    divider.setAttribute("aria-valuenow", current);
    divider.setAttribute("aria-valuetext", `${current}% of workspace width`);
  }

  function resizeTo(width) {
    const { available, min, max } = bounds();
    preference = { ...preference, share: Math.min(maxShare, Math.min(max, Math.max(min, width)) / available) };
    render();
  }

  function togglePane() {
    preference = { ...preference, collapsed: !preference.collapsed };
    render();
    savePreference();
  }

  toggle.addEventListener("click", togglePane);
  divider.addEventListener("keydown", event => {
    if (event.key === "Enter") {
      event.preventDefault();
      togglePane();
      return;
    }
    const current = pane.getBoundingClientRect().width;
    const { min, max } = bounds();
    const widths = {
      ArrowLeft: current + (event.shiftKey ? 48 : 16),
      ArrowRight: current - (event.shiftKey ? 48 : 16),
      Home: min,
      End: max,
    };
    if (!Object.hasOwn(widths, event.key)) return;
    event.preventDefault();
    resizeTo(widths[event.key]);
    savePreference();
  });

  divider.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    divider.focus({ preventScroll: true });
    divider.setPointerCapture(event.pointerId);
    drag = { pointerId: event.pointerId, start: event.clientX, width: pane.getBoundingClientRect().width, preference };
    divider.classList.add("catalogue-dragging");
  });
  divider.addEventListener("pointermove", event => {
    if (drag?.pointerId === event.pointerId) resizeTo(drag.width + drag.start - event.clientX);
  });
  divider.addEventListener("pointerup", event => {
    if (drag?.pointerId !== event.pointerId) return;
    drag = undefined;
    divider.classList.remove("catalogue-dragging");
    savePreference();
  });
  divider.addEventListener("lostpointercapture", event => {
    if (drag?.pointerId !== event.pointerId) return;
    preference = drag.preference;
    drag = undefined;
    divider.classList.remove("catalogue-dragging");
    render();
  });

  const refreshPreference = () => {
    preference = readPreference();
    render();
  };
  window.addEventListener("storage", event => {
    if (event.key === key || event.key === null) refreshPreference();
  });
  window.addEventListener("pageshow", event => {
    if (event.persisted) refreshPreference();
  });
  wide.addEventListener("change", render);
  new ResizeObserver(render).observe(grid);
  render();
}

function startWorkspaceEntry(canGoBack, pushUrl) {
  const entry = { id: Math.random().toString(36).slice(2), canGoBack };
  if (pushUrl) history.pushState({ workspace: entry }, "", pushUrl);
  else history.replaceState({ ...history.state, workspace: entry }, "");
  return entry;
}

function readWorkspaceHandoff() {
  try {
    const handoff = JSON.parse(sessionStorage.getItem(workspaceHandoff));
    sessionStorage.removeItem(workspaceHandoff);
    if (!handoff || handoff.destination !== location.href || !document.referrer) return false;
    const referrer = new URL(document.referrer);
    return referrer.origin === location.origin && referrer.pathname === handoff.from
      && performance.getEntriesByType("navigation")[0]?.type === "navigate";
  } catch {
    return false;
  }
}

function saveWorkspacePosition(link, persist = true) {
  const focused = link ?? document.activeElement.closest("a[href]");
  const position = {
    reading: readingWindow.scrollTop, catalogue: selectionScroll.scrollTop,
    x: window.scrollX, y: window.scrollY,
    focus: focused?.href ?? (document.activeElement === readingWindow ? "reader" : null),
  };
  entryPositions.set(workspaceEntry.id, position);
  if (persist && history.state?.workspace?.id === workspaceEntry.id) {
    workspaceEntry = { ...workspaceEntry, position };
    history.replaceState({ ...history.state, workspace: workspaceEntry }, "");
  }
}

function restoreWorkspacePosition() {
  const entry = workspaceEntry;
  const position = entryPositions.get(entry.id) ?? entry.position;
  if (!position) return;
  // Allow native history scroll restoration to finish first.
  setTimeout(() => {
    if (history.state?.workspace?.id !== entry.id || location.pathname !== workspacePath) return;
    readingWindow.scrollTop = position.reading;
    selectionScroll.scrollTop = position.catalogue;
    window.scrollTo(position.x, position.y);
    if (!position.focus) return;
    const link = [...document.querySelectorAll(".site-nav a, main a")].find((item) => item.href === position.focus);
    (link ?? readingWindow).focus({ preventScroll: true });
  }, 0);
}

function updateBackAction() {
  backButton.setAttribute("aria-disabled", String(!workspaceEntry.canGoBack));
  backButton.title = workspaceEntry.canGoBack ? "Back to the previous workspace" : "No previous workspace in this tab";
}

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function publicationImage(image, thumbnail = false) {
  const source = thumbnail ? (image.thumbnail ?? image) : image;
  const img = element("img", "", thumbnail ? "catalogue-thumbnail" : "");
  img.alt = thumbnail ? "" : image.alt;
  img.width = source.width;
  img.height = source.height;
  img.loading = thumbnail ? "lazy" : (image.loading ?? "eager");
  img.decoding = "async";
  if (source.srcset) img.srcset = source.srcset;
  if (source.sizes) img.sizes = source.sizes;
  img.addEventListener("error", () => {
    if (thumbnail) {
      img.closest("a")?.classList.remove("has-thumbnail");
      img.remove();
    } else {
      img.closest("figure")?.remove();
    }
  }, { once: true });
  img.src = new URL(source.src, location.href).href;
  return img;
}

function readingLink(label, href) {
  const link = element("a", label);
  link.href = href;
  return link;
}

function linkList(items) {
  const list = element("ul", "", "publication-links");
  for (const { label, href } of items) {
    const row = element("li");
    row.append(href ? readingLink(label, href) : document.createTextNode(label));
    list.append(row);
  }
  return list;
}

function publicationRoute(entry, pathway, subject) {
  const pages = { paper: "foundational-papers.html", project: "cora-project.html", essay: "essays.html", research: "research.html" };
  const params = new URLSearchParams();
  if (pathway && entry.kind === "essay") params.set("via", pathway);
  if (subject) params.set("subject", subject);
  const query = params.size ? `?${params}` : "";
  return `${pages[entry.kind]}${query}#${entry.id}`;
}

function fullEssayAction(entry) {
  const action = element("p", "", "reader-actions");
  const link = readingLink("Read Full Essay", entry.fullEssay);
  link.dataset.fullEssay = entry.id;
  link.setAttribute("aria-label", `Read Full Essay: ${entry.title}`);
  action.append(link);
  return action;
}

function renderProgrammeDocument(entry) {
  const item = element("div");
  const date = element("time", new Intl.DateTimeFormat("en-US", {
    dateStyle: "long", timeZone: "UTC",
  }).format(new Date(entry.date)));
  date.dateTime = entry.date;
  const details = element("p", `${entry.type} · `);
  details.append(date);
  const action = element("p", "", "reader-actions");
  const link = readingLink(entry.readLabel ?? "Read Document", entry.fullDocument);
  link.dataset.researchDocument = entry.id;
  action.append(link);
  item.append(element("h3", entry.title), details, element("p", entry.summary, "publication-prose"), action);
  return item;
}

function renderPublication(entry) {
  const body = element("div", "", "publication");
  if (entry.subtitle) body.append(element("p", entry.subtitle, "publication-subtitle"));
  const metadata = element("dl", "", "publication-metadata");
  const pendingMetadata = entry.kind === "research" ? null : "Unavailable";
  const date = entry.publishedOn ? element("time", entry.publishedOn) : pendingMetadata;
  if (entry.publishedOn) date.dateTime = entry.publishedOn;
  const status = [entry.type, entry.status].filter(Boolean).join(" · ");
  for (const [label, value] of [
    ["Status", status], ["Author", entry.author ?? pendingMetadata],
    ["Original publication date", date], ["Source", entry.source], ["Track", entry.track],
  ]) {
    if (!value) continue;
    const detail = element("dd");
    detail.append(value);
    metadata.append(element("dt", label), detail);
  }
  body.append(metadata);
  if (entry.fullEssay) body.append(fullEssayAction(entry));
  if (entry.substackUrl) {
    const original = element("p");
    original.append(readingLink("Original publication on Substack", entry.substackUrl));
    body.append(original);
  }

  if (entry.image) {
    const figure = element("figure");
    figure.append(publicationImage(entry.image));
    if (entry.image.credit) figure.append(element("figcaption", entry.image.credit));
    body.append(figure);
  }

  if (entry.kind !== "research") body.append(element("h2", "Introduction"));
  for (const paragraph of [entry.summary, ...(entry.paragraphs ?? [])].filter(Boolean)) {
    body.append(element("p", paragraph, "publication-prose"));
  }
  if (entry.kind === "research") {
    const documents = publications.filter((item) => item.programmeIds?.includes(entry.id));
    if (documents.length) body.append(element("h2", "Programme Documents"), ...documents.map(renderProgrammeDocument));
  }
  if (entry.argument?.length) body.append(element("h2", "Main argument"));
  for (const block of entry.argument ?? []) {
    const paragraph = element("p", block.text, "publication-prose");
    if (block.type === "quote") {
      const quote = element("blockquote");
      quote.append(paragraph);
      if (block.citation) quote.append(element("cite", block.citation));
      body.append(quote);
    } else {
      if (block.citation) paragraph.append(" ", element("cite", block.citation));
      body.append(paragraph);
    }
  }

  if (entry.framework) {
    body.append(element("h2", "Relationship to the framework"), element("p", entry.framework, "publication-prose"));
  }
  const themes = entry.themes.map((id) => themeDefinitions[id]).filter(Boolean);
  if (themes.length) body.append(element("h2", "Key themes"),
    linkList(entry.themes.filter((id) => themeDefinitions[id]).map((id) => ({
      label: themeDefinitions[id].title, href: `essays.html#${subjectPrefix}${id}`,
    }))));
  const memberships = collectionDefinitions.filter(({ id }) =>
    entry.collections.includes(id) || entry.relatedCollectionIds?.includes(id)
      || (id === theoryId && entry.themes.length));
  if (memberships.length) body.append(element("h2", "Related collections"),
    linkList(memberships.map(({ id, title }) => ({ label: title, href: `essays.html#${id}` }))));
  if (entry.relatedLinks?.length) body.append(element("h2", "Related projects"), linkList(entry.relatedLinks));
  const related = (entry.relatedArtifactIds ?? []).map((id) => allEntriesById.get(id)).filter(Boolean);
  if (related.length) body.append(element("h2", "Related reading"), relatedReadings(related));
  if (entry.references?.length) body.append(element("h2", "References and further reading"), linkList(entry.references));
  if (entry.editorialNote) body.append(element("h2", "Editorial note"), element("p", entry.editorialNote));
  if (entry.revision) {
    const notice = element("p");
    const time = element("time", entry.revision.date);
    time.dateTime = entry.revision.date;
    notice.append(time, " · ", entry.revision.note);
    body.append(element("h2", "Revision notice"), notice);
  }
  return body;
}

function relatedReadings(entries) {
  return linkList(entries.map((entry) => ({
    label: `${entry.title} (${entry.status})`, href: publicationRoute(entry),
  })));
}

function renderCollectionFeatures(features) {
  const selectedIds = new Set();
  return features.map((feature) => {
    const section = element("section");
    section.append(element("h2", feature.heading), element("p", feature.text, "publication-prose"));
    const { orderBy } = feature;
    const candidates = orderBy
      ? entries.filter((entry) => entry.status === "Published" && entry.fullEssay &&
        entry.collections.includes(archiveId) && entry[orderBy])
        .sort((a, b) => b[orderBy].localeCompare(a[orderBy]) ||
          (a.publishedOn ?? "").localeCompare(b.publishedOn ?? ""))
      : feature.entries.map((id) => allEntriesById.get(id)).filter(Boolean);
    const featured = candidates.filter(({ id }) => !selectedIds.has(id));
    for (const entry of orderBy ? featured.slice(0, 2) : featured) {
      selectedIds.add(entry.id);
      const label = entry.fullDocument ? `${entry.title} — ${entry.type}` : entry.title;
      const link = readingLink(label, entry.fullEssay ?? entry.fullDocument ?? publicationRoute(entry));
      if (entry.fullEssay) link.dataset.fullEssay = entry.id;
      const heading = element("h3");
      heading.append(link);
      section.append(heading);
      const metadata = element("p", "", "publication-metadata");
      if (entry.publishedOn) {
        const date = element("time", entry.publishedOn);
        date.dateTime = entry.publishedOn;
        metadata.append("Originally published ", date);
      }
      if (orderBy === "archiveIntegratedOn") {
        const date = element("time", entry.archiveIntegratedOn);
        date.dateTime = entry.archiveIntegratedOn;
        metadata.append(metadata.hasChildNodes() ? " · " : "", "Archive integration recorded ", date);
      }
      if (entry.kind === "research" && entry.type && !entry.fullDocument) {
        metadata.append([entry.type, entry.status].filter(Boolean).join(" · "));
      }
      if (metadata.hasChildNodes()) section.append(metadata);
      if (entry.summary) section.append(element("p", entry.summary, "publication-prose"));
      if (entry.featureImage) {
        const figure = element("figure", "", "collection-illustration");
        figure.append(publicationImage({ ...entry.featureImage, loading: "lazy" }));
        section.append(figure);
      }
    }
    return section;
  });
}

function renderSubject(id) {
  const page = main.dataset.workspace === "home" ? "index.html" : "cora-project.html";
  const route = `${page}#${id}`;
  const related = publications.filter((entry) =>
    entry.themes.some((theme) => themeDefinitions[theme]?.route === route));
  return related.length ? [element("h2", "Related reading"), relatedReadings(related)] :
    [element("p", "No publication is available for this subject yet.", "reading-placeholder")];
}

function collectionHas(entry, { id }) {
  return id === theoryId ? entry.themes.some((theme) => themeDefinitions[theme]) : entry.collections.includes(id);
}

function compositionRoute(composition) {
  return `essays.html#${composition.id}`;
}

function renderComposition(composition) {
  const subtitle = element("p", "", "publication-subtitle");
  subtitle.append(element("em", composition.subtitle));
  const contents = element("ul", "", "scholarly-contents");
  for (const section of composition.sections) {
    const title = scholarlySectionLabel(section);
    const row = element("li");
    const route = scholarlyReadingPath(section);
    row.append(route ? readingLink(title, route) : `${title} · Forthcoming`);
    contents.append(row);
  }
  const themeLinks = composition.themes.map((id) => ({
    label: themeDefinitions[id].title, href: `essays.html#${subjectPrefix}${id}`,
  }));
  const source = allEntriesById.get(composition.sourceArtifactId);
  const original = element("p");
  original.append(readingLink("View the original published essay in the Archive", publicationRoute(source, archiveId)));
  const artwork = element("figure", "", "collection-illustration scholarly-artwork");
  artwork.append(publicationImage(composition.artwork));
  return [
    subtitle,
    scholarlyByline(),
    createScholarlyUtilities(composition),
    artwork,
    element("h2", composition.status),
    element("p", composition.description, "publication-prose"),
    element("h2", "Intellectual scope and key themes"),
    element("p", composition.scope, "publication-prose"),
    linkList(themeLinks),
    element("h2", "Contents"),
    contents,
    element("p", scholarlyReview.notice, "publication-prose"),
    element("h2", "Publication history"),
    element("p", "The original essay was published on Substack in January 2026. This developmental composition is a separate working edition for the emerging book.", "publication-prose"),
    original,
  ];
}

function selection(url) {
  const hash = url.hash.slice(1);
  const entry = entriesById.get(hash);
  const requestedSubject = url.searchParams.get("subject");
  const linkedSubject = entry?.themes.includes(requestedSubject) && themeDefinitions[requestedSubject]
    ? requestedSubject : null;
  if (!collections.length) {
    const known = catalogue.has(hash) || (isHome && hash === aboutId);
    return { id: known ? hash : introId, entry, subject: linkedSubject };
  }
  if (!hash || hash === introId) return { id: introId };
  const compositionPathway = collections.find(({ composition }) => composition?.id === hash);
  if (compositionPathway) return { id: hash, pathway: compositionPathway, composition: compositionPathway.composition };

  const subjectId = hash.startsWith(subjectPrefix) ? hash.slice(subjectPrefix.length) : "";
  const subject = Object.hasOwn(themeDefinitions, subjectId) ? subjectId : null;
  const requestedPath = url.searchParams.get("via");
  const pathway = collections.find(({ id }) => id === hash) ??
    ((subject || linkedSubject) && collections.find(({ id }) => id === theoryId)) ??
    (entry && collections.find((collection) => collection.id === requestedPath && collectionHas(entry, collection))) ??
    (entry && collections.find((collection) => collection.id !== theoryId && collectionHas(entry, collection))) ??
    (entry && collections.find((collection) => collection.id === theoryId && collectionHas(entry, collection))) ??
    collections[0];
  return {
    id: entry?.id ?? (subject ? hash : pathway.id), entry, pathway,
    subject: subject ?? linkedSubject ?? (pathway.id === theoryId
      ? entry?.themes.find((theme) => Object.hasOwn(themeDefinitions, theme)) : null),
  };
}

function catalogueRow(title, href, active, entry, detail) {
  const row = element("li");
  const link = readingLink(title, href);
  if (active) link.setAttribute("aria-current", "true");
  if (entry || detail) {
    const label = element("span", title);
    label.append(element("small", detail ?? entry.status, "catalogue-status"));
    link.replaceChildren(label);
    if (entry?.image) {
      link.classList.add("has-thumbnail");
      link.prepend(publicationImage(entry.image, true));
    }
  }
  row.append(link);
  return row;
}

function renderCatalogue({ id, entry, pathway, subject }) {
  const key = `${pathway?.id ?? ""}:${subject ?? ""}`;
  if (currentCatalogue !== undefined) cataloguePositions.set(currentCatalogue, selectionScroll.scrollTop);
  currentCatalogue = key;
  const contextualTheory = pathway?.id === theoryId || (!pathway && subject);
  const activePathway = pathway?.id ?? (contextualTheory ? theoryId : null);
  const isEssaysIntro = isEssays && id === introId;
  pathwayPanel.hidden = !activePathway && !isEssaysIntro;
  selectionPanel.hidden = isEssaysIntro;
  selectionPanel.classList.toggle("contextual-contents", Boolean(activePathway));
  selectionTitle.textContent = activePathway ? "Contents" : section.catalogueTitle;
  for (const [pathwayId, link] of pathwayLinks) {
    if (pathwayId === (isEssaysIntro ? introId : activePathway)) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  }
  const rows = [];

  if (contextualTheory) {
    for (const [themeId, theme] of Object.entries(themeDefinitions)) {
      const row = catalogueRow(theme.title, `essays.html#${subjectPrefix}${themeId}`, subject === themeId);
      row.classList.add("conceptual-subject");
      rows.push(row);
      if (subject !== themeId) continue;
      const related = publications.filter((item) => item.themes.includes(subject));
      const list = element("ul", "", "topic-list subject-artifacts");
      list.setAttribute("aria-label", `Artifacts associated with ${theme.title}`);
      const kinds = { essay: "Essay", paper: "Foundational paper", project: "CORA Project document" };
      for (const item of related) {
        list.append(catalogueRow(item.title, publicationRoute(item, theoryId, subject),
          item === entry, item, `${item.type ?? kinds[item.kind]} · ${item.status}`));
      }
      if (related.length) row.append(list);
      else row.append(element("p", "No associated artifacts are available yet.", "catalogue-empty"));
    }
    if (!subject && entry) {
      rows.push(catalogueRow(entry.title, publicationRoute(entry, theoryId), true, entry));
    }
  } else if (pathway?.composition) {
    const { composition } = pathway;
    rows.push(catalogueRow(composition.title, compositionRoute(composition), id === composition.id, null, composition.subtitle));
  } else if (pathway) {
    const members = entries.filter((item) => collectionHas(item, pathway) || item === entry);
    if (pathway.id === archiveId) {
      members.sort((a, b) => (b.publishedOn ?? "").localeCompare(a.publishedOn ?? ""));
    }
    for (const item of members) {
      const details = pathway.id === archiveId
        ? [item.publishedOn, item.author, item.source, item.status].filter(Boolean).join(" · ")
        : [item.track, item.status].filter(Boolean).join(" · ");
      rows.push(catalogueRow(item.title, publicationRoute(item, pathway.id), item === entry, item, details));
    }
  } else if (!isEssaysIntro) {
    const primary = introId === aboutId ? [section.introId, "Symbolic Intelligence"] : [introId, introTitle];
    const activeId = id === aboutId ? section.introId : id;
    for (const [itemId, title] of [primary, ...catalogue]) {
      const item = entriesById.get(itemId);
      const details = item?.type ? `${item.type} · ${item.status}` : undefined;
      const page = introId === aboutId ? "index.html" : "";
      const href = page && itemId === section.introId ? page : `${page}#${itemId}`;
      rows.push(catalogueRow(title, href, itemId === activeId, item, details));
    }
  }
  topicList.replaceChildren(...rows);
  const empty = selectionScroll.querySelector(":scope > .catalogue-empty");
  empty.hidden = !(pathway && !rows.length);
  if (!empty.hidden) empty.textContent = "No associated artifacts are available yet.";
  selectionScroll.scrollTop = cataloguePositions.get(key) ?? 0;
  const activeLinks = topicList.querySelectorAll('[aria-current="true"]');
  const selected = activeLinks[activeLinks.length - 1];
  if (activePathway && selected && selectionScroll.scrollHeight > selectionScroll.clientHeight) {
    const viewport = selectionScroll.getBoundingClientRect();
    const selectionGroup = selected.parentElement.classList.contains("conceptual-subject")
      ? selected.parentElement : selected;
    const row = selectionGroup.getBoundingClientRect();
    if (row.top < viewport.top) selectionScroll.scrollTop += row.top - viewport.top;
    else if (row.bottom > viewport.bottom) {
      selectionScroll.scrollTop += Math.min(row.top - viewport.top, row.bottom - viewport.bottom);
    }
  }
}

function renderOrientation({ entry, pathway, subject }) {
  const theme = subject && themeDefinitions[subject];
  orientationTitle.textContent = theme ? `Developing Theory · ${theme.title}` :
    (pathway?.title ?? (entry?.kind === "research" ? entry.title : section.orientationTitle));
  orientationText.textContent = entry && (pathway || theme || entry.kind === "research")
    ? (entry.orientations?.[pathway?.id] ?? entry.orientation ?? entry.framework)
    : (theme?.orientation ?? (theme ? `Explore provisional relationships involving ${theme.title.toLowerCase()}.` :
      pathway?.orientation ?? section.orientationText));
}

async function renderAbout(readingKey) {
  readingBody.replaceChildren(element("p", "Loading…", "reading-placeholder"));
  try {
    aboutContent ??= fetch("about.html").then(async (response) => {
      if (!response.ok) throw new Error("About page unavailable");
      const document = new DOMParser().parseFromString(await response.text(), "text/html");
      const source = document.querySelector('[data-intro-id="about-symbolic-intelligence"] > section');
      if (!source) throw new Error("About content missing");
      return [...source.children].filter((child) => child.tagName !== "H1");
    });
    const content = await aboutContent;
    if (currentReadingKey !== readingKey) return;
    readingBody.replaceChildren(...content.map((child) => child.cloneNode(true)));
    const position = (entryPositions.get(workspaceEntry.id) ?? workspaceEntry.position)?.reading
      ?? readingPositions.get(readingKey);
    readingWindow.scrollTop = position ?? 0;
    restoreWorkspacePosition();
  } catch {
    aboutContent = undefined;
    if (currentReadingKey !== readingKey) return;
    const link = readingLink("Open About Symbolic Intelligence", "about.html");
    link.dataset.aboutPage = "";
    readingBody.replaceChildren(link);
  }
}

function syncSelection(announce = false) {
  const url = new URL(location.href);
  // The immersive reader can use the standalone essay URL without unloading
  // this workspace. Its history entries must leave catalogue state untouched.
  if (url.pathname !== workspacePath) return;
  const selected = selection(url);
  const { id, entry, pathway, subject, composition } = selected;
  const theme = subject && themeDefinitions[subject];
  const isIntro = id === introId;
  const title = isIntro ? introTitle : (id === aboutId ? aboutTitle : composition?.title ?? entry?.title ?? (theme && id.startsWith(subjectPrefix) ? theme.title :
    (pathway?.title ?? catalogue.get(id))));
  if (url.hash && url.hash !== `#${id}`) url.hash = "";
  const shareDestination = composition ? new URL(compositionRoute(composition), url)
    : (id === aboutId ? new URL("about.html", url) : url);
  readingUrl = entry?.canonicalUrl ?? shareDestination.href;
  const readingKey = `${id}:${pathway?.id ?? ""}:${subject ?? ""}`;

  if (readingKey !== currentReadingKey) {
    if (currentReadingKey) readingPositions.set(currentReadingKey, readingWindow.scrollTop);
    currentReadingKey = readingKey;
    readingTitle.textContent = title;
    readingWindow.classList.toggle("scholarly-landing", Boolean(composition));
    document.title = isIntro ? siteTitle : `${title} | Symbolic Intelligence`;

    if (isIntro) {
      readingBody.replaceChildren(...introContent);
    } else if (id === aboutId) {
      void renderAbout(readingKey);
    } else if (composition) {
      readingBody.replaceChildren(...renderComposition(composition));
    } else {
      const template = legacyTemplates.get(id);
      if (entry) {
        readingBody.replaceChildren(renderPublication(entry));
        if (theme && !pathway) {
          const back = element("p");
          back.append(readingLink(`Return to ${theme.title} in Developing Theory`, `essays.html#${subjectPrefix}${subject}`));
          readingBody.prepend(back);
        }
      } else if (theme) {
        readingBody.replaceChildren(element("p", theme.description ??
          `${theme.title} is a provisional subject in Developing Theory. Its associated artifacts are listed in the catalogue.`));
        if (theme.route) readingBody.append(linkList([{ label: `Related site subject: ${theme.title}`, href: theme.route }]));
      } else if (pathway && id === pathway.id) {
        const proseClass = pathway.paragraphs ? "publication-prose" : undefined;
        const body = [pathway.description, ...(pathway.paragraphs ?? [])]
          .map((text) => element("p", text, proseClass));
        if (pathway.subtitle) {
          const subtitle = element("p", "", "publication-subtitle");
          subtitle.append(element("em", pathway.subtitle));
          body.unshift(subtitle);
        }
        if (pathway.features) body.push(...renderCollectionFeatures(pathway.features));
        if (pathway.composition) {
          const { composition: principal } = pathway;
          body.push(element("h2", "Principal composition"), linkList([{
            label: `${principal.title}: ${principal.subtitle}`, href: compositionRoute(principal),
          }]));
        }
        readingBody.replaceChildren(...body);
      } else if (template) readingBody.replaceChildren(template.content.cloneNode(true));
      else readingBody.replaceChildren(...renderSubject(id));
    }

    renderOrientation(selected);
    renderCatalogue(selected);
    readingWindow.scrollTop = readingPositions.get(readingKey) ?? 0;
    if (announce) announcement.textContent = `Now reading: ${title}.`;
  }

  const facebookUrl = new URL("https://www.facebook.com/sharer/sharer.php");
  facebookUrl.searchParams.set("u", readingUrl);
  facebookLink.href = facebookUrl.href;
  shareStatus.textContent = "";
  manualCopy.hidden = true;

}

async function copyLink(url) {
  try {
    await navigator.clipboard.writeText(url);
    if (url !== readingUrl) return;
    manualCopy.hidden = true;
    shareStatus.textContent = "Link copied.";
  } catch {
    if (url !== readingUrl) return;
    manualCopy.hidden = false;
    copyField.value = url;
    copyField.focus();
    copyField.select();
    shareStatus.textContent = "Clipboard unavailable. Copy the selected link manually.";
  }
}

document.querySelector("#share-reading").addEventListener("click", async () => {
  const url = readingUrl;
  if (typeof navigator.share === "function") {
    try {
      await navigator.share({ title: document.title, url });
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }
  if (url === readingUrl) await copyLink(url);
});

document.querySelector("#copy-reading").addEventListener("click", () => copyLink(readingUrl));
backButton.addEventListener("click", () => {
  if (!workspaceEntry.canGoBack || history.state?.workspace?.id !== workspaceEntry.id) return;
  saveWorkspacePosition();
  history.back();
});

document.querySelector(".skip-link").addEventListener("click", (event) => {
  event.preventDefault();
  readingWindow.focus();
});

// In page-scroll mode the catalogue is below the reader. Reveal the reading
// window on deliberate activation, without moving focus on history traversal.
document.addEventListener("click", (event) => {
  const link = event.target.closest("a[href]");
  if (!link || link.origin !== location.origin || !workspacePaths.has(link.pathname) ||
      link.target || link.hasAttribute("download") || event.defaultPrevented || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  const inlineAbout = isHome && introId !== aboutId && link.pathname.endsWith("/about.html")
    && !link.hasAttribute("data-about-page");
  if (link.pathname !== workspacePath && !inlineAbout) {
    outgoingWorkspaceLink = link;
    saveWorkspacePosition(outgoingWorkspaceLink);
    try {
      sessionStorage.setItem(workspaceHandoff, JSON.stringify({ destination: link.href, from: workspacePath }));
    } catch {
      // Ordinary navigation remains available when session storage is disabled.
    }
    return;
  }

  const narrow = getComputedStyle(readingWindow).overflowY !== "auto";
  const fromCatalogue = selectionScroll.contains(link);
  const destination = inlineAbout ? new URL(`#${aboutId}`, location.href).href : link.href;
  if (!inlineAbout && destination === location.href && !link.hash) return;
  event.preventDefault();
  if (destination !== location.href) {
    saveWorkspacePosition(link);
    workspaceEntry = startWorkspaceEntry(true, destination);
    syncSelection(true);
    updateBackAction();
  }
  if (narrow) readingWindow.focus();
  else if (!link.isConnected) {
    const replacement = fromCatalogue && Array.from(selectionScroll.querySelectorAll("a"))
      .find((item) => item.href === link.href);
    (replacement || readingWindow).focus({ preventScroll: true });
  }
});

function restoreSelection() {
  if (location.pathname !== workspacePath) return;
  const entry = history.state?.workspace;
  if (entry?.id === workspaceEntry.id) {
    syncSelection(true);
    return;
  }
  saveWorkspacePosition(undefined, false);
  workspaceEntry = entry ?? startWorkspaceEntry(false);
  syncSelection(true);
  updateBackAction();
  restoreWorkspacePosition();
}

window.addEventListener("popstate", restoreSelection);
window.addEventListener("hashchange", restoreSelection);
window.addEventListener("pagehide", () => {
  if (history.state?.workspace?.id === workspaceEntry.id) saveWorkspacePosition(outgoingWorkspaceLink);
});
window.addEventListener("pageshow", (event) => {
  outgoingWorkspaceLink = undefined;
  if (!event.persisted) return;
  restoreSelection();
  updateBackAction();
  restoreWorkspacePosition();
});
document.body.classList.add("workspace-enabled");
setupCataloguePane();
syncSelection();
updateBackAction();
restoreWorkspacePosition();
