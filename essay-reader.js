const standalone = document.querySelector(".essay-reader--page");
if (standalone) {
  enableCopyLink(standalone, document.querySelector('link[rel="canonical"]').href);
} else if (typeof HTMLDialogElement !== "undefined" && typeof HTMLDialogElement.prototype.showModal === "function") {
  enableCatalogueReader();
}

function enableCopyLink(reader, canonicalUrl) {
  const button = reader.querySelector("#copy-essay");
  const status = reader.querySelector("#copy-status");
  const fallback = reader.querySelector("#manual-copy");
  const field = reader.querySelector("#essay-link");
  button.hidden = false;
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(canonicalUrl);
      if (!button.isConnected) return;
      fallback.hidden = true;
      status.textContent = "Essay link copied.";
    } catch {
      if (!button.isConnected) return;
      field.value = canonicalUrl;
      fallback.hidden = false;
      field.focus();
      field.select();
      status.textContent = "Clipboard unavailable. Copy the selected link.";
    }
  });
}

function enableCatalogueReader() {
  const catalogue = document.querySelector("[data-workspace]");
  const dialog = document.createElement("dialog");
  dialog.className = "essay-reader";
  dialog.innerHTML = `
    <div class="essay-reader__toolbar">
      <button class="essay-reader__return" type="button"><span aria-hidden="true">←</span> Return to catalogue</button>
    </div>
    <div class="essay-reader__document"></div>`;
  document.body.append(dialog);
  const returnButton = dialog.querySelector("button");
  const documentSlot = dialog.querySelector(".essay-reader__document");
  let opener;
  let catalogueState;
  let activeRequest;
  let closing = false;
  let keyboardReturn = false;
  let restoredFocus;

  function clearRestoredFocus() {
    restoredFocus?.removeAttribute("data-reader-return-focus");
    restoredFocus = undefined;
  }

  function requestClose() {
    if (closing) return;
    closing = true;
    history.back();
  }

  function plainActivation(event) {
    return event.button === 0 && !event.defaultPrevented &&
      !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
  }

  catalogue.addEventListener("click", event => {
    const link = event.target.closest("a[data-full-essay]");
    if (!link || !plainActivation(event) || link.origin !== location.origin) return;
    event.preventDefault();
    opener = link;
    keyboardReturn = event.detail === 0;
    history.pushState({ immersiveEssay: link.dataset.fullEssay }, "", link.href);
    openReader(link.dataset.fullEssay);
  });

  returnButton.addEventListener("click", event => {
    keyboardReturn = event.detail === 0;
    requestClose();
  });
  dialog.addEventListener("cancel", event => {
    event.preventDefault();
    keyboardReturn = true;
    requestClose();
  });
  document.addEventListener("keydown", () => {
    if (dialog.open) keyboardReturn = true;
    if (restoredFocus) restoredFocus.dataset.readerReturnFocus = "keyboard";
  }, true);
  document.addEventListener("pointerdown", () => {
    if (dialog.open) keyboardReturn = false;
    clearRestoredFocus();
  }, true);
  catalogue.addEventListener("focusout", event => {
    if (event.target === restoredFocus) clearRestoredFocus();
  });
  dialog.addEventListener("click", event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || !plainActivation(event)) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target || !dialog.contains(target)) return;
    event.preventDefault();
    target.scrollIntoView({ block: "center" });
    target.focus({ preventScroll: true });
  });

  window.addEventListener("popstate", () => {
    closing = false;
    const id = history.state?.immersiveEssay;
    if (id) {
      if (!dialog.open) openReader(id);
      return;
    }
    if (!dialog.open) return;
    activeRequest?.abort();
    dialog.close();
    documentSlot.replaceChildren();
    document.documentElement.classList.remove("reader-open");
    if (document.title === catalogueState.essayTitle) document.title = catalogueState.title;
    // Apply the saved position after the browser's history scroll restoration.
    const catalogueUrl = location.href;
    const { x, y } = catalogueState;
    setTimeout(() => {
      if (!dialog.open && location.href === catalogueUrl) window.scrollTo(x, y);
    }, 0);
    // Closing a modal can carry focus-visible across a programmatic focus
    // change. Keep the ring aligned with the input used to return.
    restoredFocus = opener?.isConnected ? opener : catalogue.querySelector(".reading-window");
    restoredFocus.dataset.readerReturnFocus = keyboardReturn ? "keyboard" : "pointer";
    restoredFocus.focus({ preventScroll: true });
  });

  async function openReader(id) {
    const essayUrl = location.href;
    catalogueState = { title: document.title, x: window.scrollX, y: window.scrollY };
    const request = new AbortController();
    activeRequest?.abort();
    activeRequest = request;
    dialog.removeAttribute("aria-labelledby");
    dialog.setAttribute("aria-label", "Essay reader");
    const message = document.createElement("p");
    message.className = "essay-reader__message";
    message.setAttribute("role", "status");
    message.textContent = "Loading essay…";
    documentSlot.replaceChildren(message);
    document.documentElement.classList.add("reader-open");
    dialog.showModal();
    dialog.scrollTop = 0;
    try {
      const response = await fetch(essayUrl, { signal: request.signal });
      if (!response.ok) throw new Error("Essay page unavailable");
      const page = new DOMParser().parseFromString(await response.text(), "text/html");
      const article = page.querySelector(".essay-reader__article");
      const canonical = page.querySelector('link[rel="canonical"]')?.getAttribute("href");
      if (article?.dataset.essayId !== id || !canonical) throw new Error("Essay metadata missing");
      if (request.signal.aborted) return;
      for (const image of article.querySelectorAll("img[src]")) {
        image.src = new URL(image.getAttribute("src"), response.url).href;
      }
      documentSlot.replaceChildren(document.importNode(article, true));
      enableCopyLink(documentSlot, canonical);
      dialog.removeAttribute("aria-label");
      dialog.setAttribute("aria-labelledby", "essay-title");
      catalogueState.essayTitle = page.title;
      document.title = page.title;
      if (document.activeElement === returnButton) dialog.querySelector("#essay-title").focus({ preventScroll: true });
    } catch {
      if (request.signal.aborted) return;
      message.textContent = "The overlay could not load. ";
      const fallback = document.createElement("a");
      fallback.href = essayUrl;
      fallback.textContent = "Open the essay page.";
      message.append(fallback);
    }
  }
}
