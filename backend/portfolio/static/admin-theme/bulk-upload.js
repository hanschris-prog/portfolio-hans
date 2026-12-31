// Envoi de plusieurs images : une requête par image, car Vercel limite la taille de chaque envoi.
(function () {
  "use strict";
  var form = document.getElementById("bulk");
  var files = document.getElementById("bulk-files");
  var list = document.getElementById("bulk-list");
  var status = document.getElementById("bulk-status");
  var category = document.getElementById("bulk-category");
  var button = form.querySelector("[type=submit]");
  var rows = [];
  var busy = false;

  files.addEventListener("change", function () {
    list.replaceChildren();
    rows = Array.from(files.files).map(function (file, index) {
      var item = document.createElement("li");
      var name = document.createElement("span");
      var select = category.cloneNode(true);
      var state = document.createElement("strong");
      select.removeAttribute("id");
      select.removeAttribute("name");
      select.value = category.value;
      select.setAttribute("aria-label", "Type de " + file.name);
      name.textContent = index + 1 + ". " + file.name;
      item.append(name, select, state);
      list.append(item);
      return { file: file, number: index + 1, select: select, state: state, done: false };
    });
    status.textContent = rows.length + " image(s) prête(s).";
  });

  category.addEventListener("change", function () {
    rows.forEach(function (row) {
      if (!row.done) row.select.value = category.value;
    });
  });

  async function send(row) {
    var data = new FormData(form);
    var image = await window.portfolioImages.prepare(row.file);
    data.set("category", row.select.value);
    data.set("number", row.number);
    data.set("image", image, image.name);
    var response = await fetch(window.location.href, { method: "POST", body: data });
    var answer = await response.json();
    if (!answer.ok) throw new Error(answer.error);
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    if (busy || !rows.length) return;
    busy = true;
    button.disabled = true;
    var failed = 0;
    // De la dernière à la première : la galerie montre les plus récentes d'abord.
    for (var i = rows.length - 1; i >= 0; i--) {
      var row = rows[i];
      if (row.done) continue;
      row.state.textContent = "Envoi…";
      status.textContent = "Envoi en cours, gardez cette page ouverte.";
      try {
        await send(row);
        row.done = true;
        row.state.textContent = "✓ Ajoutée";
        row.select.disabled = true;
      } catch (error) {
        failed += 1;
        row.state.textContent = "✗ " + (error instanceof SyntaxError ? "Refusée par le serveur." : error.message);
      }
    }
    var added = rows.filter(function (row) { return row.done; }).length;
    status.textContent = failed
      ? added + " ajoutée(s), " + failed + " en échec : cliquez à nouveau sur « Envoyer » pour réessayer."
      : added + " image(s) ajoutée(s) à la galerie.";
    busy = false;
    button.disabled = false;
  });

  window.addEventListener("beforeunload", function (event) {
    if (busy) event.preventDefault();
  });
})();
