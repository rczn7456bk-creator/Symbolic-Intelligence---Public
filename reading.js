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
};

const main = document.querySelector("[data-workspace]");
const workspacePath = location.pathname;
const section = sections[main.dataset.workspace];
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
const kinds = { essays: "essay", papers: "paper", project: "project" };
const entries = publications.filter((entry) => entry.kind === kinds[main.dataset.workspace]);
const allEntriesById = new Map(publications.map((entry) => [entry.id, entry]));
const entriesById = new Map(entries.map((entry) => [entry.id, entry]));
const collections = main.dataset.workspace === "essays" ? collectionDefinitions : [];
const archiveId = "published-archive";
const theoryId = "developing-theory";
const subjectPrefix = "theory-";
for (const entry of entries) catalogue.set(entry.id, entry.title);
for (const template of main.querySelectorAll("template[data-reading-id][data-reading-title]")) {
  const { readingId, readingTitle } = template.dataset;
  if (readingId === section.introId || catalogue.has(readingId)) continue;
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
        <div class="reader-actions" role="group" aria-label="Reading actions">
          <button type="button" id="share-reading">Share</button>
          <button type="button" id="copy-reading">Copy Link</button>
          <a id="facebook-reading" target="_blank" rel="noopener noreferrer" aria-describedby="facebook-note">Share to Facebook</a>
        </div>
        <span id="facebook-note" class="visually-hidden">Opens in a new tab.</span>
        <p id="share-status" class="reader-note" role="status"></p>
        <div class="manual-copy" hidden>
          <label for="reading-url">Link to this selection</label>
          <input id="reading-url" type="url" readonly>
        </div>
      </footer>
    </section>
    <aside class="context-rail" aria-label="Research context">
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
const pathwayLinks = new Map(collectionDefinitions.map(({ id, title }) => {
  const row = catalogueRow(title, `essays.html#${id}`, false);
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
const readingPositions = new Map();
const cataloguePositions = new Map();
const siteTitle = document.title;
let currentCatalogue;
let currentReadingKey;
let readingUrl;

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
  img.loading = thumbnail ? "lazy" : "eager";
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
  const pages = { paper: "foundational-papers.html", project: "cora-project.html", essay: "essays.html" };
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

function renderPublication(entry) {
  const body = element("div", "", "publication");
  if (entry.subtitle) body.append(element("p", entry.subtitle, "publication-subtitle"));
  const metadata = element("dl", "", "publication-metadata");
  const date = entry.publishedOn ? element("time", entry.publishedOn) : "Unavailable";
  if (entry.publishedOn) date.dateTime = entry.publishedOn;
  for (const [label, value] of [
    ["Status", entry.status], ["Author", entry.author ?? "Unavailable"],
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

  body.append(element("h2", "Introduction"), element("p", entry.summary, "publication-prose"));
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
    entry.collections.includes(id) || (id === theoryId && entry.themes.length));
  if (memberships.length) body.append(element("h2", "Related collections"),
    linkList(memberships.map(({ id, title }) => ({ label: title, href: `essays.html#${id}` }))));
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

function renderSubject(id) {
  const page = main.dataset.workspace === "home" ? "index.html" : "cora-project.html";
  const route = `${page}#${id}`;
  const related = publications.filter((entry) =>
    entry.themes.some((theme) => themeDefinitions[theme]?.route === route));
  return related.length ? [element("h2", "Related reading"), relatedReadings(related)] :
    [element("p", "No publication is available for this subject yet.", "reading-placeholder")];
}

function collectionHas(entry, id) {
  return id === theoryId ? entry.themes.some((theme) => themeDefinitions[theme]) : entry.collections.includes(id);
}

function selection(url) {
  const hash = url.hash.slice(1);
  const entry = entriesById.get(hash);
  const requestedSubject = url.searchParams.get("subject");
  const linkedSubject = entry?.themes.includes(requestedSubject) && themeDefinitions[requestedSubject]
    ? requestedSubject : null;
  if (!collections.length) {
    return { id: catalogue.has(hash) ? hash : section.introId, entry, subject: linkedSubject };
  }

  const subjectId = hash.startsWith(subjectPrefix) ? hash.slice(subjectPrefix.length) : "";
  const subject = Object.hasOwn(themeDefinitions, subjectId) ? subjectId : null;
  const requestedPath = url.searchParams.get("via");
  const pathway = collections.find(({ id }) => id === hash) ??
    ((subject || linkedSubject) && collections.find(({ id }) => id === theoryId)) ??
    (entry && collections.find(({ id }) => id === requestedPath && collectionHas(entry, id))) ??
    (entry && collections.find(({ id }) => id !== theoryId && collectionHas(entry, id))) ??
    (entry && collections.find(({ id }) => id === theoryId && collectionHas(entry, id))) ??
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
  pathwayPanel.hidden = !activePathway;
  selectionPanel.classList.toggle("contextual-contents", Boolean(activePathway));
  selectionTitle.textContent = activePathway ? "Contents" : section.catalogueTitle;
  for (const [pathwayId, link] of pathwayLinks) {
    if (pathwayId === activePathway) link.setAttribute("aria-current", "true");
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
          item === entry, item, `${kinds[item.kind]} · ${item.status}`));
      }
      if (related.length) row.append(list);
      else row.append(element("p", "No associated artifacts are available yet.", "catalogue-empty"));
    }
    if (!subject && entry) {
      rows.push(catalogueRow(entry.title, publicationRoute(entry, theoryId), true, entry));
    }
  } else if (pathway) {
    const members = entries.filter((item) => collectionHas(item, pathway.id) || item === entry);
    if (pathway.id === archiveId) {
      members.sort((a, b) => (b.publishedOn ?? "").localeCompare(a.publishedOn ?? ""));
    }
    for (const item of members) {
      const details = pathway.id === archiveId
        ? [item.publishedOn, item.author, item.source, item.status].filter(Boolean).join(" · ")
        : [item.track, item.status].filter(Boolean).join(" · ");
      rows.push(catalogueRow(item.title, publicationRoute(item, pathway.id), item === entry, item, details));
    }
  } else {
    for (const [itemId, title] of [[section.introId, introTitle], ...catalogue]) {
      rows.push(catalogueRow(title, `#${itemId}`, itemId === id, entriesById.get(itemId)));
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
    (pathway?.title ?? section.orientationTitle);
  orientationText.textContent = entry && (pathway || theme)
    ? (entry.orientations?.[pathway?.id] ?? entry.orientation ?? entry.framework)
    : (theme?.orientation ?? (theme ? `Explore provisional relationships involving ${theme.title.toLowerCase()}.` :
      pathway?.orientation ?? section.orientationText));
}

function syncSelection(announce = false) {
  const url = new URL(location.href);
  // The immersive reader can use the standalone essay URL without unloading
  // this workspace. Its history entries must leave catalogue state untouched.
  if (url.pathname !== workspacePath) return;
  const selected = selection(url);
  const { id, entry, pathway, subject } = selected;
  const theme = subject && themeDefinitions[subject];
  const isIntro = id === section.introId;
  const title = isIntro ? introTitle : (entry?.title ?? (theme && id.startsWith(subjectPrefix) ? theme.title :
    (pathway?.title ?? catalogue.get(id))));
  if (url.hash && url.hash !== `#${id}`) url.hash = "";
  readingUrl = entry?.canonicalUrl ?? url.href;
  const readingKey = `${id}:${pathway?.id ?? ""}:${subject ?? ""}`;

  if (readingKey !== currentReadingKey) {
    if (currentReadingKey) readingPositions.set(currentReadingKey, readingWindow.scrollTop);
    currentReadingKey = readingKey;
    readingTitle.textContent = title;
    document.title = isIntro ? siteTitle : `${title} | Symbolic Intelligence`;

    if (isIntro) {
      readingBody.replaceChildren(...introContent);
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
        if (pathway.conclusion) body.push(
          element("h2", pathway.conclusion.heading),
          ...[pathway.conclusion.text, ...(pathway.conclusion.paragraphs ?? [])]
            .map((text) => element("p", text, "publication-prose")),
        );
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

document.querySelector(".skip-link").addEventListener("click", (event) => {
  event.preventDefault();
  readingWindow.focus();
});

// In page-scroll mode the catalogue is below the reader. Reveal the reading
// window on deliberate activation, without moving focus on history traversal.
main.addEventListener("click", (event) => {
  const link = event.target.closest("a[href]");
  if (!link || link.origin !== location.origin || link.pathname !== location.pathname ||
      link.target || event.defaultPrevented || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !link.hash) return;

  const narrow = getComputedStyle(readingWindow).overflowY !== "auto";
  const fromCatalogue = selectionScroll.contains(link);
  event.preventDefault();
  if (link.href !== location.href) {
    history.pushState(null, "", link.href);
    syncSelection(true);
  }
  if (narrow) readingWindow.focus();
  else if (!link.isConnected) {
    const replacement = fromCatalogue && Array.from(selectionScroll.querySelectorAll("a"))
      .find((item) => item.href === link.href);
    (replacement || readingWindow).focus({ preventScroll: true });
  }
});

window.addEventListener("popstate", () => syncSelection(true));
window.addEventListener("hashchange", () => syncSelection(true));
document.body.classList.add("workspace-enabled");
syncSelection();
