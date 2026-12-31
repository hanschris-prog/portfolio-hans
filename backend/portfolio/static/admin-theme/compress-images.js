// Allège les images dans le navigateur avant l'envoi : Vercel refuse les envois de plus de ~4,5 Mo,
// et le serveur les réduit de toute façon à 1600 px.
(function () {
  "use strict";
  var MAX_SIDE = 1600; // même taille que côté serveur (media.py)
  var LIGHT = 900 * 1024; // en dessous, le fichier part tel quel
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

  async function lighten(file) {
    var bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    var scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    var canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    var context = canvas.getContext("2d");
    context.imageSmoothingQuality = "high";
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    var blob = await encode(canvas, "image/webp", 0.92);
    // Safari ne sait pas produire du WebP : PNG (garde la transparence), sinon JPEG sur fond blanc.
    if (!blob || blob.type !== "image/webp") blob = await encode(canvas, "image/png");
    if (blob.type === "image/png" && blob.size > LIGHT) {
      context.globalCompositeOperation = "destination-over";
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      blob = await encode(canvas, "image/jpeg", 0.92);
    }
    var extension = blob.type.split("/")[1];
    return new File([blob], file.name.replace(/\.[^.]*$/, "") + "." + extension, { type: blob.type });
  }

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
    if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size <= LIGHT) return note(input, "");
    if (file.size > MAX_SOURCE) return note(input, "Image de " + size(file.size) + " : 25 Mo maximum.");

    pending += 1;
    note(input, "Préparation de l'image…");
    try {
      var light = await lighten(file);
      // Le choix a pu changer pendant la préparation.
      if (input.files[0] !== file) return;
      if (light.size < file.size) {
        var box = new DataTransfer();
        box.items.add(light);
        input.files = box.files;
        note(input, "Image allégée : " + size(file.size) + " → " + size(light.size));
      } else {
        note(input, "");
      }
    } catch (error) {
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
