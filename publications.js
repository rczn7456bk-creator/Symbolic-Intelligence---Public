"use strict";

const publicationCollections = [
  {
    id: "published-archive", title: "Published Archive",
    orientation: "Browse complete essays in order of original publication date.",
    description: "The archive preserves each essay’s place in the publication record. Each entry offers an introduction and access to the complete essay.",
  },
  {
    id: "developing-theory", title: "Developing Theory",
    orientation: "Choose a provisional subject to see how it connects work across the site.",
    description: "This pathway organizes research by question and concept. A subject can bring together published essays, foundational papers, working documents, and project materials. Each work stays in its original section.",
  },
  {
    id: "the-differentiating-mind", title: "The Differentiating Mind",
    orientation: "The published essay series provides one route into the questions pursued by the developing manuscript.",
    description: "The Substack series has its own publication history. The historical and philosophical manuscript can revisit and extend those arguments as the project develops. The relationships shown here are provisional, and the manuscript’s chapter structure remains open.",
  },
];

const publicationThemes = {
  reference: { title: "Reference", route: "index.html#philosophy" },
  resonance: {
    title: "Resonance", route: "cora-project.html#resonance",
    description: "Resonance is a provisional way to ask how earlier patterns become relevant to a present situation.",
  },
  embodiment: { title: "Embodiment", route: "index.html#cognitive-theory" },
  significance: { title: "Significance", route: "cora-project.html#salience" },
  meaning: { title: "Meaning", route: "index.html#symbolic-meaning" },
  "symbolic-recursion": { title: "Symbolic recursion", route: "cora-project.html#symbolic-generation" },
  constraint: { title: "Constraint", route: "index.html#relational-cognition" },
  orientation: { title: "Orientation", route: "index.html#relational-cognition" },
};

const publicationEntries = [
  {
    id: "substack-185517169",
    kind: "essay",
    title: "The Architecture of Thought",
    subtitle: "Scaffolding the Mind",
    status: "Published",
    source: "Substack",
    author: "Davida Sefireth",
    publishedOn: "2026-01-23",
    fullEssay: "essays/architecture-of-thought.html",
    canonicalUrl: "https://symbolicintelligence.net/essays/architecture-of-thought.html",
    substackUrl: "https://dsefireth.substack.com/p/the-architecture-of-thought",
    pcaArtifactId: null,
    relatedArtifactIds: [],
    collections: ["published-archive"],
    themes: ["reference", "orientation", "meaning"],
    orientation: "A foundational essay on how language, memes, and symbolic relationships shape thought and orientation.",
    summary: "The essay examines how language and memes can organise perception, shape what appears relevant, and influence public narratives. It moves from its proposed framework through illustrations and case studies, then returns to the conditions for reflection and dialogue.",
  },
];
