/* Grace's newest shop photos, above the built-in gallery. Every photo shows whole unless Taylor
   chose "Fill the frame" for it on /shop-upload.html. If anything fails, the built-in photos below
   are already on the page. */
(function () {
  /* Show the first few, then one button that shows all the rest at once. */
  function trim(grid, keep) {
    var rest = [].slice.call(grid.children, keep);
    if (rest.length < 3) return;
    rest.forEach(function (f) { f.hidden = true; });
    /* Never leave one or two photos alone on the last row before the button. */
    var edge = grid.getBoundingClientRect().right, i = keep, top;
    var last = grid.children[keep - 1].getBoundingClientRect();
    if (edge - last.right > 4) {
      top = last.top;
      while (i > 4 && grid.children[i - 1].getBoundingClientRect().top >= top - 2) i--;
      rest = [].slice.call(grid.children, i);
      rest.forEach(function (f) { f.hidden = true; });
    }
    var p = document.createElement("p"), b = document.createElement("button");
    p.className = "more-shots"; b.type = "button"; b.className = "btn btn--brass";
    b.textContent = "Show more photos (" + rest.length + ")";
    b.addEventListener("click", function () {
      rest.forEach(function (f) { f.hidden = false; });
      rest[0].tabIndex = -1; rest[0].focus({ preventScroll: true }); p.remove();
    });
    p.appendChild(b); grid.after(p);
  }
  var old = document.getElementById("built-in-shots");
  if (old) trim(old, 12);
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
    if (count) { box.appendChild(frag); box.hidden = false; trim(box, 14); }
  }).catch(function () {});
})();
