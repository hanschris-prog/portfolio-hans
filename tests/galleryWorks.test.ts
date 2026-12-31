import { test } from "node:test";
import assert from "node:assert/strict";
import { filterWorks, galleryWorks, roomCount } from "../src/galerie/works.ts";

const projects = [{ id: "a", title: "Nonvi", subtitle: "Web", thumbnail: "/a.webp" }];

test("sans œuvre ou sans API, la salle montre les projets", () => {
  for (const answer of [null, "<html>", {}, { works: [] }]) {
    assert.deepEqual(galleryWorks(answer, projects).map((w) => w.title), ["Nonvi"]);
  }
});

test("dès qu'il y a des œuvres, elles remplacent les projets ; filtres et salles", () => {
  const work = (title: string, category: string) =>
    ({ id: title, title, category, description: "", year: null, image: "/i", thumbnail: "/t" });
  const works = galleryWorks({ works: [work("Été", "Logos et identités"), work("Bal", "Affiches et flyers")] }, projects);
  assert.deepEqual(filterWorks(works, "Logos et identités").map((w) => w.title), ["Été"]);
  assert.deepEqual(filterWorks(works, null, " été ").map((w) => w.title), ["Été"]);
  assert.deepEqual([0, 24, 25, 480].map(roomCount), [1, 1, 2, 20]);
});
