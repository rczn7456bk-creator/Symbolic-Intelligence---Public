"use strict";

const topicList = document.querySelector(".topic-list");
const topics = Array.from(topicList.querySelectorAll("a"));
const intro = topics[0];
const readingWindow = document.querySelector(".reading-window");
const readingTitle = document.querySelector("#reading-title");
const readingBody = document.querySelector("#reading-body");
const introContent = Array.from(readingBody.childNodes);
const announcement = document.querySelector("#reading-announcement");
const readerTools = document.querySelector(".reader-tools");
const likeButton = document.querySelector("#like-reading");
const shareStatus = document.querySelector("#share-status");
const manualCopy = document.querySelector(".manual-copy");
const copyField = document.querySelector("#reading-url");
const facebookLink = document.querySelector("#facebook-reading");
const likedTopics = new Set();
const siteTitle = document.title;
let currentTopic;
let readingUrl;

function syncSelection(announce = false) {
  const selected = topics.find((topic) => topic.hash === location.hash) ?? intro;
  const title = selected.textContent.trim();
  const url = new URL(location.href);
  url.hash = selected.hash === location.hash ? selected.hash : "";
  readingUrl = url.href;

  if (selected !== currentTopic) {
    currentTopic = selected;
    readingTitle.textContent = title;
    document.title = selected === intro ? siteTitle : `${title} | ${siteTitle}`;

    if (selected === intro) {
      readingBody.replaceChildren(...introContent);
    } else {
      const publication = document.getElementById(`reading-content-${selected.hash.slice(1)}`);
      if (publication instanceof HTMLTemplateElement) {
        readingBody.replaceChildren(publication.content.cloneNode(true));
      } else {
        const placeholder = document.createElement("p");
        placeholder.className = "reading-placeholder";
        placeholder.textContent = "No publication is available for this subject yet.";
        readingBody.replaceChildren(placeholder);
      }
    }

    readingWindow.scrollTop = 0;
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
  document.querySelector("#main").focus();
});

window.addEventListener("hashchange", () => syncSelection(true));
syncSelection();
topicList.hidden = false;
readerTools.hidden = false;
