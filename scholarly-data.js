"use strict";

const scholarlyReview = {
  author: "Davida Sefireth",
  edition: "Developmental composition",
  editionDateLabel: "Edition date pending",
  notice: "Sections marked forthcoming are listed in their planned order.",
  citations: [],
  sections: {},
  notes: {},
  references: {},
};

function scholarlyReadingPath(section) {
  return Object.hasOwn(scholarlyReview.sections, section.id)
    ? section.publicReaderPath ?? null
    : null;
}

function scholarlySectionLabel({ ordinal, title }) {
  return ordinal ? `${ordinal} — ${title}` : title;
}
