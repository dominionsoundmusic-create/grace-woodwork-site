/* Grace's newest shop photos, above the built-in gallery. Every photo shows whole unless Taylor
   chose "Fill the frame" for it on /shop-upload.html. If anything fails, the built-in photos below
   are already on the page. */
(function () {
  var box = document.getElementById("new-shots");
  if (!box || !window.fetch) return;
  var C = "https://res.cloudinary.com/rxnz5l6u/image/";
  var list = fetch(C + "list/grace-shop.json").then(function (r) { if (!r.ok) throw 0; return r.json(); });
  var saved = fetch("/.netlify/functions/shop-auth").then(function (r) { return r.ok ? r.json() : {}; })
    .then(function (d) { return d.photos || {}; }).catch(function () { return {}; });
  Promise.all([list, saved]).then(function (a) {
    var set = a[1], frag = document.createDocumentFragment(), count = 0;
    (a[0].resources || []).sort(function (x, y) { return (y.version || 0) - (x.version || 0); }).forEach(function (x) {
      var o = set[x.public_id] || {};
      if (o.hide) return;
      var fill = o.fit === "fill", g = { top: "g_north,", bottom: "g_south," }[o.pos] || "g_center,";
      var r = fill ? 4 / 3 : Math.min(2.4, Math.max(0.42, (x.width || 3) / (x.height || 4)));
      function url(w) { return C + "upload/f_auto,q_auto," + (fill ? "c_fill,ar_4:3," + g : "c_limit,") + "w_" + w + "/v" + x.version + "/" + x.public_id; }
      var cap = (x.context && x.context.custom && x.context.custom.caption) || "";
      var fig = document.createElement("figure"), img = document.createElement("img");
      fig.style.setProperty("--r", r);
      img.src = url(600); img.srcset = url(400) + " 400w, " + url(600) + " 600w, " + url(1000) + " 1000w";
      img.sizes = "(max-width: 600px) 50vw, 300px";
      img.width = Math.round(600 * r); img.height = 600; img.loading = "lazy"; img.decoding = "async";
      img.alt = cap || "Finished piece by Grace Woodwork";
      img.addEventListener("load", function () { if (img.naturalWidth) fig.style.setProperty("--r", img.naturalWidth / img.naturalHeight); });
      img.addEventListener("error", function () { fig.remove(); });
      fig.appendChild(img);
      if (cap) { var c = document.createElement("figcaption"); c.textContent = cap; fig.appendChild(c); }
      frag.appendChild(fig); count++;
    });
    if (count) { box.appendChild(frag); box.hidden = false; }
  }).catch(function () {});
})();
