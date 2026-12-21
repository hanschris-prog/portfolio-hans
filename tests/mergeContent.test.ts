import { test } from "node:test";
import assert from "node:assert/strict";
import { mergeContent, type SiteContent } from "../src/data/mergeContent.ts";

const defaults: SiteContent = {
  settings: {
    heroText: "texte", typewriterWords: ["Un"], whatsapp: "111", email: "a@b.c", phone: "+1",
    address: "Cotonou", linkedin: "https://l", instagram: "https://i", facebook: "https://f", cvUrl: "/cv.pdf",
  },
  projects: [{ id: "a", title: "Local", subtitle: "", category: "UI/UX", thumbnail: "/a.webp" }],
  experiences: [], services: [], testimonials: [], strengths: [], skills: ["Figma"], stats: [],
};

test("garde le contenu intégré quand la base est vide ou la réponse inattendue", () => {
  for (const answer of [null, undefined, "<html>", {}, { settings: null, projects: [] }]) {
    assert.deepEqual(mergeContent(defaults, answer), defaults);
  }
});

test("une fois importée, la base fait foi, y compris pour une liste vidée", () => {
  const merged = mergeContent(defaults, { ...defaults, projects: [], skills: ["React"] });
  assert.deepEqual(merged.projects, []);
  assert.deepEqual(merged.skills, ["React"]);
});

test("un champ laissé vide reprend la valeur intégrée", () => {
  const merged = mergeContent(defaults, {
    ...defaults,
    settings: { ...defaults.settings, heroText: "", whatsapp: "222", typewriterWords: [], cvUrl: null },
  });
  assert.equal(merged.settings.heroText, "texte");
  assert.equal(merged.settings.whatsapp, "222");
  assert.deepEqual(merged.settings.typewriterWords, ["Un"]);
  assert.equal(merged.settings.cvUrl, "/cv.pdf");
});

test("une liste absente ou mal formée ne casse pas la page", () => {
  const merged = mergeContent(defaults, { settings: defaults.settings, projects: "oups" });
  assert.deepEqual(merged.projects, defaults.projects);
});
