const standalone = document.querySelector(".essay-reader--page");
if (standalone) {
  const canonical = document.querySelector('link[rel="canonical"]').href;
  const article = standalone.querySelector(".essay-reader__article");
  const returnControl = standalone.querySelector(".essay-reader__return");
  if (siteNavigation.hasPrevious()) {
    const arrow = returnControl.querySelector("[aria-hidden=true]");
    if (arrow) returnControl.replaceChildren(arrow, " Return to previous page");
    else returnControl.textContent = "Return to previous page";
  }
  returnControl.addEventListener("click", event => {
    if (!siteNavigation.plainLink(event) || !siteNavigation.hasPrevious()) return;
    event.preventDefault();
    history.back();
  });
  if (typeof enhanceScholarlyDocument === "function" && enhanceScholarlyDocument(article, standalone, canonical, returnControl)) {
    standalone.querySelector(".essay-reader__toolbar").hidden = true;
  } else {
    enableCopyLink(standalone, canonical, standalone.querySelector("[data-research-id]") ? "Document" : "Essay");
  }
} else if (typeof HTMLDialogElement !== "undefined" && typeof HTMLDialogElement.prototype.showModal === "function") {
  enableCatalogueReader();
}

function enableCopyLink(reader, canonicalUrl, label) {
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
      status.textContent = `${label} link copied.`;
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
  const research = catalogue.dataset.workspace === "research";
  const returnLabel = research ? "Return to Research Programme" : "Return to catalogue";
  const dialog = document.createElement("dialog");
  dialog.className = "essay-reader";
  dialog.innerHTML = `
    <div class="essay-reader__toolbar">
      <button class="essay-reader__return" type="button"><span aria-hidden="true">←</span> ${returnLabel}</button>
    </div>
    <div class="essay-reader__document"></div>`;
  document.body.append(dialog);
  const returnButton = dialog.querySelector("button");
  const toolbar = returnButton.parentElement;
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
    const link = event.target.closest("a[data-full-essay], a[data-research-document]");
    if (!link || !plainActivation(event) || link.origin !== location.origin) return;
    event.preventDefault();
    opener = link;
    keyboardReturn = event.detail === 0 && !event.pointerType;
    const id = link.dataset.fullEssay ?? link.dataset.researchDocument;
    const initialFocus = keyboardReturn ? "keyboard" : "pointer";
    const immersiveKind = link.hasAttribute("data-research-document") ? "document" : "essay";
    history.pushState({ immersiveEssay: id, immersiveKind, initialFocus }, "", link.href);
    openReader(id, initialFocus);
  });

  returnButton.addEventListener("click", event => {
    keyboardReturn = event.detail === 0 && !event.pointerType;
    requestClose();
  });
  bindScholarlyDismissal(dialog, () => {
    const panel = dialog.querySelector(".scholarly-overlay[open]");
    if (panel) {
      panel.close();
      return;
    }
    keyboardReturn = true;
    requestClose();
  });
  document.addEventListener("keydown", () => {
    if (dialog.open) keyboardReturn = true;
    if (restoredFocus) restoredFocus.dataset.readerReturnFocus = "keyboard";
  }, true);
  document.addEventListener("pointerdown", () => {
    if (dialog.open) {
      keyboardReturn = false;
      const heading = dialog.querySelector("[data-reader-initial-focus]");
      if (heading) heading.dataset.readerInitialFocus = "pointer";
    }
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
      if (!dialog.open) openReader(id, history.state.initialFocus);
      return;
    }
    if (!dialog.open) return;
    activeRequest?.abort();
    dialog.close();
    toolbar.append(returnButton);
    toolbar.hidden = false;
    dialog.classList.remove("scholarly-page");
    documentSlot.replaceChildren();
    document.documentElement.classList.remove("reader-open");
    if (document.title === catalogueState.essayTitle) document.title = catalogueState.title;
    // Apply the saved position after the browser's history scroll restoration.
    const catalogueUrl = location.href;
    const { x, y, offsets } = catalogueState;
    setTimeout(() => {
      if (dialog.open || location.href !== catalogueUrl) return;
      window.scrollTo(x, y);
      for (const [element, top] of offsets) element.scrollTop = top;
    }, 0);
    // Closing a modal can carry focus-visible across a programmatic focus
    // change. Keep the ring aligned with the input used to return.
    restoredFocus = opener?.isConnected ? opener : catalogue.querySelector(".reading-window");
    restoredFocus.dataset.readerReturnFocus = keyboardReturn ? "keyboard" : "pointer";
    restoredFocus.focus({ preventScroll: true });
  });

  async function openReader(id, initialFocus = "pointer") {
    const essayUrl = location.href;
    const label = history.state?.immersiveKind === "document" ? "Document" : "Essay";
    catalogueState = {
      title: document.title, x: window.scrollX, y: window.scrollY,
      offsets: Array.from(catalogue.querySelectorAll(".workspace-scroll"), (element) => [element, element.scrollTop]),
    };
    const request = new AbortController();
    activeRequest?.abort();
    activeRequest = request;
    dialog.removeAttribute("aria-labelledby");
    dialog.setAttribute("aria-label", `${label} reader`);
    const message = document.createElement("p");
    message.className = "essay-reader__message";
    message.setAttribute("role", "status");
    message.textContent = `Loading ${label.toLowerCase()}…`;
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
      if ((article?.dataset.essayId ?? article?.dataset.researchId) !== id || !canonical) {
        throw new Error("Reader metadata missing");
      }
      if (request.signal.aborted) return;
      for (const image of article.querySelectorAll("img[src]")) {
        image.src = new URL(image.getAttribute("src"), response.url).href;
      }
      const focusHeading = document.activeElement === returnButton;
      const imported = document.importNode(article, true);
      // The dialog already takes its accessible name from the essay heading.
      imported.removeAttribute("aria-labelledby");
      documentSlot.replaceChildren(imported);
      if (typeof enhanceScholarlyDocument === "function" &&
          enhanceScholarlyDocument(imported, dialog, canonical, returnButton, request.signal)) {
        toolbar.hidden = true;
      } else {
        enableCopyLink(documentSlot, canonical, label);
      }
      dialog.removeAttribute("aria-label");
      dialog.setAttribute("aria-labelledby", "essay-title");
      catalogueState.essayTitle = page.title;
      document.title = page.title;
      if (focusHeading) {
        const heading = dialog.querySelector("#essay-title");
        heading.dataset.readerInitialFocus = initialFocus;
        heading.addEventListener("blur", () => { delete heading.dataset.readerInitialFocus; }, { once: true });
        heading.focus({ preventScroll: true });
      }
    } catch {
      if (request.signal.aborted) return;
      message.textContent = "The overlay could not load. ";
      const fallback = document.createElement("a");
      fallback.href = essayUrl;
      fallback.textContent = `Open the ${label.toLowerCase()} page.`;
      message.append(fallback);
    }
  }
}
