"use strict";

const publicationCollections = [
  {
    id: "published-archive", title: "Published Archive",
    orientation: "The archive follows original publication dates. Undated demonstration entries appear after dated publications.",
    description: "The archive preserves each essay’s place in the publication record. Website introductions summarize the argument and point to its source. Later corrections and theoretical revisions are recorded separately.",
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
    description: "Resonance is a provisional way to ask how earlier patterns become relevant to a present situation. The examples approach the question through lived experience, theoretical definition, and architectural design.",
  },
  embodiment: { title: "Embodiment", route: "index.html#cognitive-theory" },
  significance: { title: "Significance", route: "cora-project.html#salience" },
  meaning: { title: "Meaning", route: "index.html#symbolic-meaning" },
  "symbolic-recursion": { title: "Symbolic recursion", route: "cora-project.html#symbolic-generation" },
  constraint: { title: "Constraint", route: "index.html#relational-cognition" },
  orientation: { title: "Orientation", route: "index.html#relational-cognition" },
};

const demonstrationHorizon = {
  src: "assets/cora-horizon.jpg", width: 1600, height: 600,
  alt: "Light breaking over a blue planetary horizon",
  credit: "Existing Symbolic Intelligence site artwork, used here as a placeholder.",
};

const demonstrationLotus = {
  src: "assets/CORA-5.png", width: 512, height: 512,
  alt: "Lotus illustration",
  credit: "Existing CORA Project site artwork, used here as a placeholder.",
};

// Demonstration records are original example copy. Approved publications get
// their own permanent IDs, even if their subjects resemble these examples.
const publicationEntries = [
  {
    id: "demo-reference-and-orientation",
    kind: "essay",
    title: "What Makes a Sign Refer?",
    subtitle: "An example of an early conceptual inquiry",
    status: "Demonstration fixture",
    source: "Original prototype copy",
    author: null,
    publishedOn: null,
    substackUrl: null,
    image: demonstrationHorizon,
    collections: ["published-archive", "developing-theory"],
    orientation: "This undated fixture shows how a website introduction can preserve the original argument and record a later interpretation separately.",
    orientations: {
      "developing-theory": "This fixture connects the reference of a sign to the practices and constraints that help people interpret it.",
    },
    themes: ["reference", "meaning", "orientation"],
    summary: "A sign can be recognizable without being clear about what it refers to. This sample introduction asks how shared practices help readers settle what a sign is about, and illustrates how an archive entry might introduce an argument before sending readers to its original publication.",
    argument: [
      { type: "paragraph", text: "Consider a trail marker at a fork. Its painted symbol is easy to recognize, yet walkers can disagree about which route it marks. The answer depends on where it stands, how the trail is maintained, and what conventions the walkers bring with them." },
      { type: "paragraph", text: "The example invites a distinction between recognizing a form and establishing its reference. A later reading might add that orientation helps explain why one interpretation becomes actionable. That later vocabulary would belong in a separate note so readers can still recover the original argument." },
    ],
    framework: "Provisionally connects the question of reference to orientation and symbolic meaning. These links model editorial relationships for review.",
    editorialNote: "No original essay, author, publication date, or Substack permalink was supplied for this fixture.",
  },
  {
    id: "demo-resonance-and-embodiment",
    kind: "essay",
    title: "When a Situation Becomes Significant",
    subtitle: "An example of a framework-building essay",
    status: "Demonstration fixture",
    source: "Original prototype copy",
    author: null,
    publishedOn: null,
    substackUrl: null,
    image: demonstrationLotus,
    collections: ["developing-theory"],
    orientation: "This essay fixture approaches resonance through a musician’s embodied recognition of a warning.",
    themes: ["resonance", "embodiment", "significance", "constraint"],
    summary: "A familiar room can become a different practical situation when a small detail changes. This sample asks how embodiment and prior experience might shape what stands out before someone can explain why it matters.",
    argument: [
      { type: "paragraph", text: "Imagine a musician stepping into a rehearsal room and hearing an unfamiliar tone. The physical sound is available to everyone, but someone who has worked with the equipment may immediately hear a warning. Their response reflects prior practice and the actions available in that situation." },
      { type: "paragraph", text: "Resonance is a provisional term for the way a present cue can bring an earlier pattern into play. The example leaves open whether resonance names a distinct mechanism or describes a relationship already accounted for by other concepts." },
    ],
    framework: "Links resonance and embodiment with significance and constraint. The entry shows how one argument can sit at several points in the theory without duplicating its text.",
    editorialNote: "An approved introduction would cite the relevant essay and distinguish its original terminology from later usage.",
  },
  {
    id: "demo-symbolic-recursion",
    kind: "essay",
    title: "When Symbols Become Objects of Inquiry",
    subtitle: "An example of a bridge from essay series to manuscript",
    status: "Demonstration fixture",
    source: "Original prototype copy",
    author: null,
    publishedOn: null,
    substackUrl: null,
    image: demonstrationHorizon,
    collections: ["the-differentiating-mind", "developing-theory"],
    track: "Essay series example",
    orientation: "This series fixture illustrates how a published argument might supply a question for manuscript research.",
    themes: ["symbolic-recursion", "meaning", "orientation"],
    summary: "People use symbols to describe experience and can then turn those same symbols into objects of reflection. This example shows how a website introduction might connect that question to a larger manuscript while keeping the essay’s publication identity distinct.",
    argument: [
      { type: "paragraph", text: "A community can use a word for years before anyone asks what distinctions the word makes possible. Once speakers examine the word itself, the vocabulary that organized their discussion becomes part of what they are discussing." },
      { type: "paragraph", text: "The recursion matters because the resulting distinctions can change later uses of the vocabulary. An essay might illustrate that pattern in a single case. A historical manuscript would need to establish when the pattern appears in the record and which sources support the comparison." },
    ],
    framework: "Connects symbolic recursion to meaning and orientation. Its relationship to The Differentiating Mind is provisional and gives the example no chapter placement.",
    editorialNote: "The essay-series and manuscript records need distinct source identities once authorized materials are available.",
  },
  {
    id: "demo-resonance-definition",
    kind: "paper",
    title: "Defining Resonance",
    status: "Demonstration fixture",
    source: "Original prototype copy",
    collections: [],
    themes: ["resonance"],
    summary: "A sample foundational paper framing a question about what would count as evidence for resonance.",
    argument: [
      { type: "paragraph", text: "A definition would need to specify how a prior pattern bears on a present response and what observations would distinguish the proposed relation from familiarity or habit." },
    ],
    framework: "This provisional research example treats resonance as a concept that needs explicit criteria.",
    orientation: "This foundational paper fixture illustrates the work of defining the concept.",
  },
  {
    id: "demo-resonance-in-cora",
    kind: "project",
    title: "Resonance in the CORA Architecture",
    status: "Demonstration fixture",
    source: "Original prototype copy",
    collections: [],
    themes: ["resonance"],
    summary: "A sample project document considering how prior relational patterns might inform attention in CORA.",
    argument: [
      { type: "paragraph", text: "An architectural account would specify the conditions under which an earlier pattern becomes relevant, and how competing patterns affect which cues receive attention." },
    ],
    framework: "This example connects a provisional theoretical question to an architectural design decision.",
    orientation: "This CORA Project fixture illustrates the architectural implications of the concept.",
  },
];
