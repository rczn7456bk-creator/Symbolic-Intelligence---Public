"use strict";

function scholarlyElement(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function scholarlyByline() {
  return scholarlyElement("p", `${scholarlyReview.author} · ${scholarlyReview.editionDateLabel}`, "scholarly-byline");
}

function scholarlyLink(title, href) {
  const link = scholarlyElement("a", title);
  link.href = href;
  return link;
}

function scholarlyDetails(label) {
  const panel = scholarlyElement("details");
  panel.append(scholarlyElement("summary", label));
  return panel;
}

function scholarlyMetadata(pairs) {
  const list = scholarlyElement("dl");
  for (const [label, value] of pairs) {
    if (!value) continue;
    const detail = scholarlyElement("dd");
    detail.append(value);
    list.append(scholarlyElement("dt", label), detail);
  }
  return list;
}

function scholarlyIndex(sectionId) {
  return [...new Set(scholarlyReview.sections[sectionId].flatMap(movement =>
    movement.paragraphs.map(([, note]) => note).filter(Boolean)))];
}

function scholarlyReferences(sectionId) {
  return [...new Set(scholarlyIndex(sectionId).flatMap(id => scholarlyReview.notes[id].references))];
}

function scholarlyRecord(record) {
  const panel = scholarlyDetails(record.title);
  panel.append(scholarlyMetadata([
      ["Authors", record.authors.join(", ")], ["Publication", record.publication],
      ["Edition", record.edition], ["Pages", record.pages],
      ["DOI or external source", record.sourceUrl ? scholarlyLink("Open source", record.sourceUrl) : null],
    ]));
  return panel;
}

function scholarlyBibliographyRoute(contentsUrl, id) {
  const url = new URL(contentsUrl, location.href);
  url.searchParams.set("bibliography", id);
  return url.href;
}

function bindScholarlyDismissal(dialog, dismiss) {
  dialog.addEventListener("keydown", event => {
    if (event.key !== "Escape" || event.defaultPrevented || event.isComposing || !dialog.open) return;
    event.preventDefault();
    event.stopPropagation();
    if (!event.repeat) dismiss();
  });
  dialog.addEventListener("cancel", event => {
    if (event.target !== dialog || event.defaultPrevented) return;
    event.preventDefault();
    dismiss();
  });
}

function addScholarlyPanel(bar, label, afterClose) {
  const button = scholarlyElement("button", label);
  button.type = "button";
  button.setAttribute("aria-haspopup", "dialog");
  const panel = scholarlyElement("dialog", "", "scholarly-overlay");
  const title = scholarlyElement("h2", label);
  title.id = `scholarly-overlay-${label.toLowerCase().replaceAll(" ", "-")}`;
  panel.setAttribute("aria-labelledby", title.id);
  const header = scholarlyElement("header");
  const close = scholarlyElement("button", "Close");
  close.type = "button";
  close.autofocus = true;
  close.addEventListener("click", () => panel.close());
  bindScholarlyDismissal(panel, () => panel.close());
  header.append(title, close);
  const content = scholarlyElement("div", "", "scholarly-overlay-content");
  panel.append(header, content);
  let opener;
  function open(recordId, trigger = button) {
    if (bar.querySelector("dialog[open]")) return;
    opener = trigger;
    panel.showModal();
    content.scrollTop = 0;
    if (recordId) {
      const record = document.getElementById(`bibliography-${recordId}`);
      if (content.contains(record)) {
        record.open = true;
        const summary = record.querySelector("summary");
        summary.focus({ preventScroll: true });
        summary.scrollIntoView({ block: "nearest" });
      }
    }
  }
  panel.addEventListener("close", () => {
    const returnTo = opener?.isConnected ? opener : button;
    if (returnTo.isConnected) returnTo.focus({ preventScroll: true });
    opener = undefined;
    afterClose?.();
  });
  button.addEventListener("click", () => open());
  bar.append(button, panel);
  return { content, open, panel };
}

function createScholarlyUtilities(composition) {
  const bar = scholarlyElement("div", "", "scholarly-utilities");

  const details = addScholarlyPanel(bar, "Details").content;
  details.append(scholarlyMetadata([
    ["Composition author", scholarlyReview.author], ["Status", composition.status],
    ["Edition", scholarlyReview.edition], ["Date", scholarlyReview.editionDateLabel], ["Publication history", "The original published essay is listed in Publication history."],
  ]));

  const cite = addScholarlyPanel(bar, "Cite this work").content;
  if (!scholarlyReview.citations.length) {
    cite.append(scholarlyElement("p", "A citation for this edition is forthcoming."));
  }
  renderScholarlyCitations(cite, scholarlyReview.citations);

  const bibliography = addScholarlyPanel(bar, "Bibliography", () => {
    const url = new URL(location.href);
    if (url.searchParams.has("bibliography")) {
      url.searchParams.delete("bibliography");
      history.replaceState(history.state, "", url);
    }
  });
  if (!Object.keys(scholarlyReview.references).length) {
    bibliography.content.append(scholarlyElement("p", "The bibliography is forthcoming."));
  }
  const sections = composition.sections.filter(scholarlyReadingPath);
  for (const id of Object.keys(scholarlyReview.references)) {
    const record = scholarlyRecord(scholarlyReview.references[id]);
    record.id = `bibliography-${id}`;
    const list = scholarlyElement("ul");
    for (const section of sections.filter(({ id: key }) => scholarlyReferences(key).includes(id))) {
      const item = scholarlyElement("li");
      item.append(scholarlyLink(scholarlySectionLabel(section), `${scholarlyReadingPath(section)}#reference-${id}`));
      list.append(item);
    }
    record.append(scholarlyElement("p", "Section locations"), list);
    bibliography.content.append(record);
  }
  const deepLink = new URLSearchParams(location.search).get("bibliography");
  if (deepLink && Object.hasOwn(scholarlyReview.references, deepLink)) {
    queueMicrotask(() => { if (bar.isConnected) bibliography.open(deepLink); });
  }
  return bar;
}

function renderScholarlyCitations(cite, citations) {
  for (const [format, citation] of citations) {
    const entry = scholarlyElement("section");
    const copy = scholarlyElement("button", `Copy ${format}`);
    copy.type = "button";
    const fallback = scholarlyElement("textarea", "", "scholarly-copy-url");
    fallback.readOnly = true;
    fallback.hidden = true;
    fallback.setAttribute("aria-label", `${format} citation to copy`);
    const status = scholarlyElement("p");
    status.setAttribute("role", "status");
    copy.addEventListener("click", () => scholarlyCopy(citation, `Copied ${format} citation.`, status, fallback));
    entry.append(scholarlyElement("h3", format), scholarlyElement("p", citation), copy, status, fallback);
    cite.append(entry);
  }
}

async function scholarlyCopy(value, message, status, fallback) {
  fallback.hidden = true;
  try {
    await navigator.clipboard.writeText(value);
    status.textContent = message;
  } catch {
    fallback.value = value;
    fallback.hidden = false;
    fallback.focus();
    fallback.select();
    status.textContent = "Clipboard unavailable. Copy the selected text.";
  }
}

function renderScholarlySection(article) {
  const collection = publicationCollections.find(({ id }) => id === "the-differentiating-mind");
  const composition = collection.composition;
  const contentsUrl = `essays.html#${composition.id}`;
  const sectionId = new URLSearchParams(location.search).get("section");
  const sections = composition.sections;
  const index = sections.findIndex(({ id }) => id === sectionId);
  if (index < 0) {
    const title = scholarlyElement("h1", "Section unavailable");
    title.id = "section-title";
    const unavailable = scholarlyElement("div", "", "scholarly-inset scholarly-section-body");
    unavailable.append(title, scholarlyLink("Return to composition contents", contentsUrl));
    article.replaceChildren(unavailable);
    return;
  }

  const section = sections[index];
  const sectionLabel = scholarlySectionLabel(section);
  const readingPath = scholarlyReadingPath(section);
  document.title = `${sectionLabel} | ${composition.title}`;
  const navigation = (label) => {
    const nav = scholarlyElement("nav", "", "scholarly-section-nav");
    nav.setAttribute("aria-label", label);
    for (const [slot, item, text] of [
      ["previous", sections[index - 1], "← Previous"],
      ["contents", null, "Composition contents"],
      ["next", sections[index + 1], "Next →"],
    ]) {
      if (!item && slot !== "contents") continue;
      const path = item ? scholarlyReadingPath(item) : contentsUrl;
      const label = item ? `${slot === "previous" ? "Previous" : "Next"} section, ${scholarlySectionLabel(item)}` : text;
      const control = path ? scholarlyLink(text, path) : scholarlyElement("span");
      control.className = `scholarly-nav-${slot}`;
      if (path && item) {
        control.setAttribute("aria-label", label);
        separateScholarlyDirection(control);
      }
      if (!path) {
        const unavailable = scholarlyElement("span", text);
        unavailable.setAttribute("aria-hidden", "true");
        control.append(unavailable, scholarlyElement("span", `${label} · Forthcoming`, "scholarly-visually-hidden"));
      }
      nav.append(control);
    }
    return nav;
  };
  const masthead = createScholarlyMasthead(
    scholarlyElement("p", composition.title), scholarlyElement("p", composition.subtitle),
    scholarlyByline(), navigation("Section navigation"), composition.masthead);

  const sectionBody = scholarlyElement("div", "", "scholarly-inset scholarly-section-body");
  const header = scholarlyElement("header", "", "essay-reader__header");
  const title = scholarlyElement("h1", section.title);
  title.id = "section-title";
  if (section.ordinal) header.append(scholarlyElement("p", section.ordinal, "scholarly-section-ordinal"));
  header.append(title, scholarlyElement("p", readingPath ? scholarlyReview.notice : "Forthcoming", "essay-reader__byline"));

  const content = scholarlyElement("div", "", "essay-reader__content");
  const notes = readingPath ? scholarlyIndex(section.id) : [];
  const passages = new Map(notes.map(id => [id, []]));
  for (const movement of (readingPath ? scholarlyReview.sections[section.id] : [])) {
    if (movement.title) content.append(scholarlyElement("h2", movement.title));
    for (const [text, noteId, italic] of movement.paragraphs) {
      const paragraph = scholarlyElement("p", italic ? "" : text);
      if (italic) {
        const start = text.indexOf(italic);
        paragraph.append(text.slice(0, start), scholarlyElement("em", italic), text.slice(start + italic.length));
      }
      if (noteId) {
        const origins = passages.get(noteId);
        const origin = `passage-${noteId}-${origins.length + 1}`;
        origins.push(origin);
        paragraph.append(createFootnoteAnchor(noteId, scholarlyReview.notes[noteId], notes.indexOf(noteId) + 1, origin));
      }
      content.append(paragraph);
    }
  }
  const sectionEnd = scholarlyElement("div", "", "scholarly-section-end");
  sectionEnd.append(navigation("Continue reading"));

  const field = createScholarlyNotes(notes, passages, scholarlyReview.notes, scholarlyReview.references,
    readingPath ? scholarlyReferences(section.id) : [], id => scholarlyBibliographyRoute(contentsUrl, id), true);
  sectionBody.append(header, content, createScholarlyBackToTop(article.closest(".essay-reader"), masthead), sectionEnd);
  const share = createScholarlyShare([
    ["composition", composition.title, "Complete composition", new URL(contentsUrl, location.href).href],
    ["section", sectionLabel, readingPath ? "Current reading section" : "Forthcoming",
      readingPath && new URL(readingPath, location.href).href],
  ], [], "Discussion pending");
  article.replaceChildren(masthead, sectionBody, field, share);
  enableScholarlyAnchors(article);
}

function separateScholarlyDirection(control) {
  const text = control.textContent.trim();
  const leading = text.startsWith("← ") || text.startsWith("↑ ");
  if (!leading && !text.endsWith(" →")) return;

  const arrow = scholarlyElement("span", leading ? text[0] : "→");
  arrow.setAttribute("aria-hidden", "true");
  const label = scholarlyElement("span", leading ? text.slice(2) : text.slice(0, -2), "scholarly-nav-label");
  control.classList.add("scholarly-directional");
  control.replaceChildren(...(leading ? [arrow, " ", label] : [label, " ", arrow]));
}

const scholarlyBackToTopWheelGuards = new WeakMap();

function scholarlyBackToTopWheelGuard(reader) {
  const existing = scholarlyBackToTopWheelGuards.get(reader);
  if (existing) return existing;

  const ordinaryQuietPeriod = 120;
  const largeWheelQuietPeriod = 300;
  let quietPeriod = ordinaryQuietPeriod;
  let lastDownwardWheel = -Infinity;
  let previousOverflow = "";
  let quietTimer;
  let limitTimer;

  function release() {
    if (limitTimer === undefined) return;
    clearTimeout(quietTimer);
    clearTimeout(limitTimer);
    limitTimer = undefined;
    reader.style.overflowY = previousOverflow;
  }
  function waitForQuiet() {
    clearTimeout(quietTimer);
    quietTimer = setTimeout(release, quietPeriod);
  }
  reader.addEventListener("wheel", event => {
    if (event.ctrlKey || event.deltaY <= 0 || Math.abs(event.deltaX) > event.deltaY) {
      release();
      lastDownwardWheel = -Infinity;
      return;
    }
    lastDownwardWheel = performance.now();
    // Fast wheel bursts can deliver large pixel deltas with longer gaps between events.
    quietPeriod = event.deltaMode === WheelEvent.DOM_DELTA_PIXEL && event.deltaY >= 700
      ? largeWheelQuietPeriod : ordinaryQuietPeriod;
    if (limitTimer !== undefined) waitForQuiet();
  }, { passive: true, capture: true });
  reader.addEventListener("pointerdown", release, true);
  reader.addEventListener("keydown", release, true);
  reader.addEventListener("close", release);

  function suspendActiveWheelBurst() {
    if (performance.now() - lastDownwardWheel >= quietPeriod || limitTimer !== undefined) return;
    // Keep the instant jump programmatically scrollable while the current wheel stream drains.
    previousOverflow = reader.style.overflowY;
    reader.style.overflowY = "hidden";
    limitTimer = setTimeout(release, 5000);
    waitForQuiet();
  }
  scholarlyBackToTopWheelGuards.set(reader, suspendActiveWheelBurst);
  return suspendActiveWheelBurst;
}

function createScholarlyBackToTop(reader, masthead) {
  const button = scholarlyElement("button", "↑ Back to top", "scholarly-back-to-top");
  const title = masthead.querySelector(".scholarly-masthead-title");
  const suspendActiveWheelBurst = scholarlyBackToTopWheelGuard(reader);
  button.type = "button";
  title.tabIndex = -1;
  separateScholarlyDirection(button);
  button.addEventListener("click", event => {
    const keyboard = event.detail === 0;
    if (keyboard) {
      title.dataset.backToTopFocus = "";
      title.addEventListener("blur", () => { delete title.dataset.backToTopFocus; }, { once: true });
    } else {
      suspendActiveWheelBurst();
    }
    title.focus({ preventScroll: true });
    reader.scrollTo({ top: 0, behavior: "instant" });
  });
  return button;
}

function createScholarlyMasthead(title, subtitle, byline, navigation, artwork) {
  const masthead = scholarlyElement("header", "", "scholarly-masthead");
  if (artwork) masthead.style.setProperty("--scholarly-artwork", `url(${JSON.stringify(artwork)})`);
  const layout = scholarlyElement("div", "", "scholarly-inset");
  title.classList.add("scholarly-masthead-title");
  layout.append(title);
  if (subtitle) {
    subtitle.classList.add("scholarly-masthead-subtitle");
    layout.append(subtitle);
  }
  layout.append(byline, navigation);
  masthead.append(layout);
  return masthead;
}

function createScholarlyNotes(notes, passages, records, bibliography, referenceIds, referenceHref, showAvailability = false) {
  const field = scholarlyElement("section", "", "scholarly-field");
  const notesLayout = scholarlyElement("div", "", "scholarly-inset");
  const notesContent = scholarlyElement("div", "", "scholarly-measure");
  notesContent.append(scholarlyElement("h2", "Scholarly notes"));
  const footnotes = scholarlyDetails("Footnotes");
  const list = scholarlyElement("ol");
  for (const [index, id] of notes.entries()) {
    const note = records[id];
    const item = scholarlyElement("li");
    item.id = `footnote-${id}`;
    item.tabIndex = -1;
    item.append(scholarlyElement("p", note.text));
    const sources = scholarlyElement("ul");
    for (const reference of note.references) {
      const source = scholarlyElement("li");
      source.append(scholarlyLink(bibliography[reference].title, `#reference-${reference}`));
      sources.append(source);
    }
    item.append(sources);
    for (const [call, origin] of passages.get(id).entries()) {
      const back = scholarlyLink(`Return to passage${passages.get(id).length > 1 ? ` ${call + 1}` : ""}`, `#${origin}`);
      back.setAttribute("aria-label", `${back.textContent} for footnote ${index + 1}`);
      item.append(back, " ");
    }
    list.append(item);
  }
  footnotes.append(notes.length ? list : scholarlyElement("p", "Footnotes are forthcoming."));
  const references = scholarlyDetails("Section references");
  references.id = "section-references";
  references.querySelector("summary").tabIndex = 0;
  const referenceList = scholarlyElement("ul");
  for (const id of referenceIds) {
    const record = scholarlyElement("li");
    const link = scholarlyLink(bibliography[id].title, referenceHref(id));
    link.id = `reference-${id}`;
    record.append(link);
    const backlinks = scholarlyElement("ul");
    for (const note of notes.filter(noteId => records[noteId].references.includes(id))) {
      const row = scholarlyElement("li");
      row.append(scholarlyLink(`Return to footnote ${notes.indexOf(note) + 1}`, `#footnote-${note}`));
      backlinks.append(row);
    }
    record.append(backlinks);
    referenceList.append(record);
  }
  references.append(referenceList.childElementCount ? referenceList : scholarlyElement("p", "Section references are forthcoming."));
  if (notes.length || showAvailability) notesContent.append(footnotes);
  if (referenceIds.length || showAvailability) notesContent.append(references);
  notesLayout.append(notesContent);
  field.append(notesLayout);
  return field;
}

function createFootnoteAnchor(noteId, note, number, origin, signal) {
  const wrapper = scholarlyElement("span", "", "scholarly-note-anchor");
  const sup = scholarlyElement("sup");
  const publicNote = `#footnote-${noteId}`;
  const anchor = scholarlyLink(String(number), publicNote);
  anchor.id = origin;
  anchor.setAttribute("aria-label", `Footnote ${number}`);
  const preview = scholarlyElement("span", note.preview, "scholarly-preview");
  preview.id = `preview-${origin}`;
  preview.hidden = true;
  preview.setAttribute("role", "note");
  anchor.setAttribute("aria-controls", preview.id);
  anchor.setAttribute("aria-expanded", "false");
  preview.append(scholarlyLink(`Read full footnote ${number}`, publicNote));
  sup.append(anchor);
  wrapper.append(sup, preview);

  let closeTimer;
  const hide = () => {
    preview.hidden = true;
    anchor.setAttribute("aria-expanded", "false");
  };
  const show = () => {
    clearTimeout(closeTimer);
    preview.hidden = false;
    anchor.setAttribute("aria-expanded", "true");
    const rect = anchor.getBoundingClientRect();
    const left = Math.max(12, Math.min(rect.left, document.documentElement.clientWidth - preview.offsetWidth - 12));
    const top = rect.bottom + preview.offsetHeight + 12 < innerHeight
      ? rect.bottom : Math.max(12, rect.top - preview.offsetHeight);
    preview.style.left = `${left}px`;
    preview.style.top = `${top}px`;
  };
  wrapper.addEventListener("pointerenter", event => { if (event.pointerType === "mouse") show(); });
  wrapper.addEventListener("pointerleave", () => {
    closeTimer = setTimeout(() => { if (!wrapper.contains(document.activeElement)) hide(); }, 240);
  });
  anchor.addEventListener("focus", () => { if (!anchor.hasAttribute("data-restoring")) show(); });
  wrapper.addEventListener("focusout", event => { if (!wrapper.contains(event.relatedTarget)) hide(); });
  anchor.addEventListener("click", event => {
    if (event.detail && (event.pointerType === "touch" || matchMedia("(hover: none)").matches)) {
      event.preventDefault();
      show();
    }
  });
  wrapper.addEventListener("keydown", event => {
    if (event.key !== "Escape" || preview.hidden) return;
    event.preventDefault();
    anchor.setAttribute("data-restoring", "");
    anchor.focus({ preventScroll: true });
    anchor.removeAttribute("data-restoring");
    hide();
  });
  document.addEventListener("pointerdown", event => { if (!wrapper.contains(event.target)) hide(); }, { signal });
  document.addEventListener("scholarly-navigation", hide, { signal });
  document.addEventListener("scroll", event => {
    if (preview.hidden || preview.contains(event.target)) return;
    const marker = anchor.getBoundingClientRect();
    if (wrapper.contains(document.activeElement) && marker.bottom > 0 && marker.top < innerHeight) show();
    else hide();
  }, { capture: true, signal });
  return wrapper;
}

function enableScholarlyAnchors(article, signal) {
  let lastHighlight;
  let timer;
  function reveal(hash = location.hash) {
    const target = document.getElementById(hash.slice(1));
    if (!target || !article.contains(target)) return;
    document.dispatchEvent(new Event("scholarly-navigation"));
    for (let parent = target; parent && parent !== article; parent = parent.parentElement) {
      if (parent.tagName === "DETAILS") parent.open = true;
    }
    lastHighlight?.classList.remove("scholarly-highlight");
    clearTimeout(timer);
    const focusTarget = target.tagName === "DETAILS" ? target.querySelector("summary") : target;
    if (!focusTarget.matches("a, summary")) focusTarget.tabIndex = -1;
    focusTarget.scrollIntoView({ block: "center" });
    focusTarget.setAttribute("data-restoring", "");
    focusTarget.focus({ preventScroll: true });
    focusTarget.removeAttribute("data-restoring");
    if (target.closest(".scholarly-field")) {
      lastHighlight = focusTarget;
      focusTarget.classList.add("scholarly-highlight");
      timer = setTimeout(() => focusTarget.classList.remove("scholarly-highlight"), 2600);
    }
  }
  article.addEventListener("click", event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target || !article.contains(target)) return;
    event.preventDefault();
    if (!signal && location.hash !== link.hash) history.pushState(null, "", link.hash);
    reveal(link.hash);
  });
  if (!signal) {
    window.addEventListener("hashchange", () => reveal());
    if (location.hash) void document.fonts.ready.then(() => reveal());
  }
}

function scholarlyActionIcon(control, label, icon) {
  control.classList.add("scholarly-share-icon", `scholarly-share-icon--${icon}`);
  control.setAttribute("aria-label", label);
}

function scholarlyShareDestinations(title, url, status) {
  const list = scholarlyElement("ul", "", "scholarly-share-destinations");
  for (const [label, endpoint, fields] of [
    ["X", "https://x.com/intent/tweet", { text: title, url }],
    ["Facebook", "https://www.facebook.com/sharer/sharer.php", { u: url }],
    ["LinkedIn", "https://www.linkedin.com/sharing/share-offsite/", { url }],
    ["Email", "mailto:", { subject: title, body: url }],
  ]) {
    const destination = new URL(endpoint);
    destination.search = new URLSearchParams(fields).toString().replaceAll("+", "%20");
    const link = scholarlyLink(label, destination);
    if (destination.protocol === "https:") {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
    const item = scholarlyElement("li");
    item.append(link);
    list.append(item);
  }
  const shareData = { title, url };
  if (typeof navigator.share === "function" &&
      (typeof navigator.canShare !== "function" || navigator.canShare(shareData))) {
    const native = scholarlyElement("button", "System sharing");
    native.type = "button";
    native.addEventListener("click", async () => {
      try {
        await navigator.share(shareData);
      } catch (error) {
        if (error.name !== "AbortError") status.textContent = "System sharing unavailable. Choose another destination.";
      }
    });
    const item = scholarlyElement("li");
    item.append(native);
    list.append(item);
  }
  return list;
}

function createScholarlyShare(shareRows, links = [], notice) {
  const footer = scholarlyElement("footer", "", "scholarly-share");
  const layout = scholarlyElement("div", "", "scholarly-inset");
  const content = scholarlyElement("div", "", "scholarly-measure");
  const status = scholarlyElement("p", "", "scholarly-share-status");
  status.setAttribute("role", "status");
  const fallback = scholarlyElement("input", "", "scholarly-copy-url");
  fallback.readOnly = true;
  fallback.hidden = true;
  fallback.setAttribute("aria-label", "Link to copy");
  const rows = scholarlyElement("div", "", "scholarly-share-rows");

  let openMenu;
  for (const [kind, title, description, url] of shareRows) {
    const row = scholarlyElement("div", "", "scholarly-share-row");
    const identity = scholarlyElement("div", "", "scholarly-share-identity");
    identity.append(scholarlyElement("p", title, "scholarly-share-title"));
    if (description) identity.append(scholarlyElement("p", description));

    const actions = scholarlyElement("div", "", "scholarly-share-actions");
    const share = scholarlyElement("button");
    share.type = "button";
    scholarlyActionIcon(share, `Share ${kind}`, "share");
    share.disabled = !url;
    const destinations = scholarlyElement("div", "", "scholarly-share-options");
    destinations.id = `scholarly-share-${kind}-destinations`;
    destinations.hidden = true;
    share.setAttribute("aria-controls", destinations.id);
    share.setAttribute("aria-expanded", "false");
    const close = () => {
      destinations.hidden = true;
      share.setAttribute("aria-expanded", "false");
      openMenu = undefined;
    };
    share.addEventListener("click", () => {
      if (!destinations.hidden) {
        close();
        return;
      }
      openMenu?.();
      if (!destinations.firstChild) destinations.append(scholarlyShareDestinations(title, url, status));
      destinations.hidden = false;
      share.setAttribute("aria-expanded", "true");
      openMenu = close;
    });
    row.addEventListener("keydown", event => {
      if (event.key === "Escape" && !destinations.hidden) {
        event.preventDefault();
        close();
        share.focus({ preventScroll: true });
      }
    });

    const copy = scholarlyElement("button");
    copy.type = "button";
    copy.disabled = !url;
    scholarlyActionIcon(copy, `Copy link to ${kind}`, "copy");
    copy.addEventListener("click", () => {
      status.textContent = "";
      return scholarlyCopy(url, `Copied ${kind} link.`, status, fallback);
    });
    actions.append(share, copy);
    row.append(identity, actions, destinations);
    rows.append(row);
  }
  content.append(scholarlyElement("h2", links.length || notice ? "Share and discuss" : "Share"), rows, status, fallback);
  if (notice) content.append(scholarlyElement("p", notice, "scholarly-share-note"));
  if (links.length) {
    const list = scholarlyElement("ul", "", "scholarly-share-destinations");
    for (const link of links) {
      const item = scholarlyElement("li");
      item.append(link);
      list.append(item);
    }
    content.append(list);
  }
  layout.append(content);
  footer.append(layout);
  return footer;
}

const scholarlyArticle = document.querySelector("#scholarly-reader");
if (scholarlyArticle) renderScholarlySection(scholarlyArticle);
