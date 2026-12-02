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
    orientationText: "Essays will explore cognition, symbolic meaning, and the relationship between human and artificial intelligence.",
    catalogueTitle: "Essay catalogue",
    emptyText: "No essays are available to read here yet.",
  },
};

const main = document.querySelector("[data-workspace]");
const section = sections[main.dataset.workspace];
const introSection = main.firstElementChild;
const introHeading = introSection.querySelector("h1");
const introTitle = introHeading.textContent;
introHeading.remove();
const introContent = Array.from(introSection.childNodes);

// An approved item can be added as a template inside main with a stable
// data-reading-id, a data-reading-title, and the article body as its content.
const catalogue = new Map(section.subjects ?? []);
const publications = new Map();
for (const template of main.querySelectorAll("template[data-reading-id][data-reading-title]")) {
  const { readingId, readingTitle } = template.dataset;
  catalogue.set(readingId, readingTitle);
  publications.set(readingId, template);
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
          <button type="button" id="like-reading" aria-pressed="false" aria-describedby="like-note">Like</button>
          <button type="button" id="share-reading">Share</button>
          <button type="button" id="copy-reading">Copy Link</button>
          <a id="facebook-reading" target="_blank" rel="noopener noreferrer" aria-describedby="facebook-note">Share to Facebook</a>
        </div>
        <p id="like-note" class="reader-note">Likes are local to this page visit and reset on reload.</p>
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
        <p class="panel-label">A shared orientation</p>
        <h2 id="orientation-title"></h2>
        <p id="orientation-text"></p>
      </section>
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

const topicList = document.querySelector(".topic-list");
const topics = [[section.introId, introTitle], ...catalogue].map(([id, title]) => {
  const row = document.createElement("li");
  const link = document.createElement("a");
  link.href = `#${id}`;
  link.textContent = title;
  row.append(link);
  topicList.append(row);
  return link;
});
const intro = topics[0];
const readingWindow = document.querySelector(".reading-window");
const readingTitle = document.querySelector("#reading-title");
const readingBody = document.querySelector("#reading-body");
const announcement = document.querySelector("#reading-announcement");
const likeButton = document.querySelector("#like-reading");
const shareStatus = document.querySelector("#share-status");
const manualCopy = document.querySelector(".manual-copy");
const copyField = document.querySelector("#reading-url");
const facebookLink = document.querySelector("#facebook-reading");
const likedTopics = new Set();
const readingPositions = new Map();
const siteTitle = document.title;
let currentTopic;
let readingUrl;
let revealTopic;

function syncSelection(announce = false) {
  const selected = topics.find((topic) => topic.hash === location.hash) ?? intro;
  const title = selected.textContent.trim();
  const url = new URL(location.href);
  url.hash = selected.hash === location.hash ? selected.hash : "";
  readingUrl = url.href;

  if (selected !== currentTopic) {
    if (currentTopic) readingPositions.set(currentTopic, readingWindow.scrollTop);
    currentTopic = selected;
    readingTitle.textContent = title;
    document.title = selected === intro ? siteTitle : `${title} | Symbolic Intelligence`;

    if (selected === intro) {
      readingBody.replaceChildren(...introContent);
    } else {
      const publication = publications.get(selected.hash.slice(1));
      if (publication) {
        readingBody.replaceChildren(publication.content.cloneNode(true));
      } else {
        const placeholder = document.createElement("p");
        placeholder.className = "reading-placeholder";
        placeholder.textContent = "No publication is available for this subject yet.";
        readingBody.replaceChildren(placeholder);
      }
    }

    readingWindow.scrollTop = readingPositions.get(selected) ?? 0;
    if (announce) announcement.textContent = `Now reading: ${title}.`;
  }

  for (const topic of topics) {
    if (topic === selected) topic.setAttribute("aria-current", "true");
    else topic.removeAttribute("aria-current");
  }

  likeButton.setAttribute("aria-pressed", String(likedTopics.has(selected)));
  const facebookUrl = new URL("https://www.facebook.com/sharer/sharer.php");
  facebookUrl.searchParams.set("u", readingUrl);
  facebookLink.href = facebookUrl.href;
  shareStatus.textContent = "";
  manualCopy.hidden = true;

  if (selected === revealTopic) readingWindow.focus();
  revealTopic = undefined;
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

likeButton.addEventListener("click", () => {
  if (likedTopics.has(currentTopic)) likedTopics.delete(currentTopic);
  else likedTopics.add(currentTopic);
  likeButton.setAttribute("aria-pressed", String(likedTopics.has(currentTopic)));
});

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
topicList.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link || event.defaultPrevented || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
      getComputedStyle(readingWindow).overflowY === "auto") return;

  if (link.hash === location.hash) readingWindow.focus();
  else revealTopic = link;
});

window.addEventListener("hashchange", () => syncSelection(true));
document.body.classList.add("workspace-enabled");
syncSelection();
