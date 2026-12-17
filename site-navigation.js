"use strict";

const siteNavigation = (() => {
  const key = "symbolic-intelligence:navigation";
  const prefix = key + ":";
  let destination;

  function isPage(url) {
    return url.origin === location.origin && (url.pathname === "/" ||
      /\/(?:index|about|cora-project|foundational-papers|research|essays|scholarly-reader)\.html$/.test(url.pathname) ||
      /\/(?:essays|research)\/[a-z0-9-]+\.html$/.test(url.pathname));
  }

  function plainLink(event) {
    const link = event.target.closest("a[href]");
    return link && event.button === 0 && !event.defaultPrevented && !link.target &&
      !link.hasAttribute("download") && !event.metaKey && !event.ctrlKey &&
      !event.shiftKey && !event.altKey ? link : null;
  }

  function readHandoff() {
    let stored;
    try {
      stored = sessionStorage.getItem(key);
      sessionStorage.removeItem(key);
    } catch {
      // The same-tab fallback is consumed below.
    }
    if (window.name.startsWith(prefix)) {
      const fallback = window.name.slice(prefix.length);
      window.name = "";
      try {
        const { previousName, handoff } = JSON.parse(fallback);
        if (typeof previousName === "string") window.name = previousName;
        stored = handoff;
      } catch {
        return false;
      }
    }
    try {
      const handoff = JSON.parse(stored);
      if (handoff?.destination !== location.href || !(Date.now() < handoff.expires) ||
          history.length < 2 || performance.getEntriesByType("navigation")[0]?.type !== "navigate") return false;
      const source = new URL(handoff.source);
      // The one-use handoff confirms the click when the browser withholds referrers.
      return isPage(source) && (!document.referrer || new URL(document.referrer).origin === source.origin);
    } catch {
      return false;
    }
  }

  if (readHandoff()) history.replaceState({ ...history.state, sitePrevious: true }, "");

  window.addEventListener("click", event => {
    const link = plainLink(event);
    if (!link || link.pathname === location.pathname || !isPage(new URL(link.href))) return;
    destination = link.href;
  });
  window.addEventListener("pagehide", () => {
    if (!destination) return;
    const handoff = JSON.stringify({ source: location.href, destination, expires: Date.now() + 30000 });
    try {
      sessionStorage.setItem(key, handoff);
    } catch {
      // Same-origin, same-tab navigation remains usable without session storage.
      window.name = prefix + JSON.stringify({ previousName: window.name, handoff });
    }
    destination = undefined;
  });
  window.addEventListener("pageshow", () => { destination = undefined; });

  return {
    isPage, plainLink,
    hasPrevious: () => Boolean(history.state?.sitePrevious || history.state?.immersiveEssay),
  };
})();
