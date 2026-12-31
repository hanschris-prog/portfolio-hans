// Vercel refuse les envois de plus de ~4,5 Mo. Une image plus légère part telle quelle ;
// au-delà, le navigateur la réduit le moins possible pour passer.
(function () {
  "use strict";
  var MAX_SIDE = 3200; // même taille que côté serveur (media.py)
  var BUDGET = 3.8 * 1024 * 1024;
  var SHARED_BUDGET = 1.3 * 1024 * 1024; // images de projet : jusqu'à 3 dans le même envoi
  var MAX_SOURCE = 25 * 1024 * 1024;
  var pending = 0;

  function size(bytes) {
    return bytes < 1024 * 1024
      ? Math.round(bytes / 1024) + " Ko"
      : (bytes / 1024 / 1024).toFixed(1).replace(".", ",") + " Mo";
  }

  function encode(canvas, type, quality) {
    return new Promise(function (resolve) {
      canvas.toBlob(resolve, type, quality);
    });
  }

  async function lighten(file, budget) {
    var bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    var scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    var canvas = document.createElement("canvas");
    var blob;
    // Sans perte d'abord pour un PNG, puis très haute qualité, et seulement ensuite plus petit.
    var tries = [["image/webp", 0.96], ["image/webp", 0.92]];
    if (file.type === "image/png") tries.unshift(["image/png"]);
    for (;;) {
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      var context = canvas.getContext("2d");
      context.imageSmoothingQuality = "high";
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      for (var i = 0; i < tries.length; i++) {
        blob = await encode(canvas, tries[i][0], tries[i][1]);
        // Safari ne sait pas produire du WebP : JPEG sur fond blanc.
        if (blob.type !== tries[i][0]) {
          context.globalCompositeOperation = "destination-over";
          context.fillStyle = "#fff";
          context.fillRect(0, 0, canvas.width, canvas.height);
          blob = await encode(canvas, "image/jpeg", tries[i][1]);
        }
        if (blob.size <= budget) break;
      }
      if (blob.size <= budget) break;
      scale *= 0.85;
    }
    bitmap.close();
    var extension = blob.type.split("/")[1];
    return new File([blob], file.name.replace(/\.[^.]*$/, "") + "." + extension, { type: blob.type });
  }

  // Utilisé aussi par la page « Ajouter plusieurs images ».
  window.portfolioImages = {
    budget: BUDGET,
    prepare: function (file) {
      return file.size <= BUDGET ? Promise.resolve(file) : lighten(file, BUDGET);
    },
  };

  function note(input, text) {
    var line = input.parentNode.querySelector(".compress-note");
    if (!line) {
      line = document.createElement("p");
      line.className = "compress-note help";
      line.setAttribute("role", "status");
      input.insertAdjacentElement("afterend", line);
    }
    line.textContent = text;
  }

  // Seuls les champs d'image (pas le PDF) : new_image, y compris dans les listes d'images.
  document.addEventListener("change", async function (event) {
    var input = event.target;
    if (input.type !== "file" || !/(^|-)new_image$/.test(input.name)) return;
    var file = input.files[0];
    if (!file) return note(input, "");
    var budget = /^gallery-/.test(input.name) ? SHARED_BUDGET : BUDGET;
    if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size <= budget) return note(input, "");
    if (file.size > MAX_SOURCE) return note(input, "Image de " + size(file.size) + " : 25 Mo maximum.");

    pending += 1;
    note(input, "Préparation de l'image…");
    try {
      var light = await lighten(file, budget);
      // Le choix a pu changer pendant la préparation.
      if (input.files[0] !== file) return;
      var box = new DataTransfer();
      box.items.add(light);
      input.files = box.files;
      note(input, "Image adaptée à l'envoi : " + size(file.size) + " → " + size(light.size));
    } catch {
      note(input, "Impossible d'alléger cette image : exportez-la en moins de 4 Mo.");
    } finally {
      pending -= 1;
    }
  });

  document.addEventListener("submit", function (event) {
    if (pending > 0) {
      event.preventDefault();
      alert("L'image est encore en préparation : réessayez dans quelques secondes.");
    }
  });
})();
