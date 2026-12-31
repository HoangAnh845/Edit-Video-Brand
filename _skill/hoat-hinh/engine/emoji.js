// emoji.js – vẽ emoji bằng bộ ảnh Twemoji cố định (node_modules/@twemoji/svg) thay cho phông của máy,
// để máy nào cũng ra cùng một hình và không mất emoji ghép (🧑‍🍳) hay emoji mới (🛟).
// render.js truyền danh sách file có sẵn vào cfg.__emoji; thiếu file thì giữ nguyên chữ.
(function () {
  const DIR = "../node_modules/@twemoji/svg/";
  let CO = null; // Set tên file có sẵn
  const RE = /(?:\p{Extended_Pictographic}|\p{Regional_Indicator})(?:️|⃣|\p{Emoji_Modifier}|‍(?:\p{Extended_Pictographic}|\p{Regional_Indicator})️?|\p{Regional_Indicator})*/gu;

  function ten(ch) {
    const cps = [...ch].map((c) => c.codePointAt(0).toString(16));
    const du = cps.join("-");
    const bo = cps.filter((c) => c !== "fe0f").join("-");
    for (const t of ch.includes("‍") ? [du, bo] : [bo, du]) if (!CO || CO.has(t)) return t;
    return null;
  }
  function laEmoji(ch) {
    const cp = ch.codePointAt(0);
    return cp >= 0x1f000 || ch.includes("️") || (cp >= 0x2600 && cp <= 0x27bf) || ch.length > 2;
  }
  function url(ch) { const t = ten(ch); return t ? DIR + t + ".svg" : null; }

  // Thay emoji trong mọi chữ HTML dưới root bằng <img> cao 1em (bám theo cỡ chữ, vẫn hoạt hình theo phần tử cha).
  function thay(root) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.parentElement && n.parentElement.closest("svg") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    });
    const ds = [];
    for (let n; (n = w.nextNode()); ) if (RE.test(n.nodeValue)) ds.push(n);
    for (const n of ds) {
      RE.lastIndex = 0;
      const s = n.nodeValue, f = document.createDocumentFragment();
      let i = 0;
      for (const m of s.matchAll(RE)) {
        const u = laEmoji(m[0]) ? url(m[0]) : null;
        if (!u) continue;
        if (m.index > i) f.append(s.slice(i, m.index));
        const img = document.createElement("img");
        img.src = u; img.className = "emo"; img.alt = m[0];
        f.append(img);
        i = m.index + m[0].length;
      }
      if (i === 0) continue;
      if (i < s.length) f.append(s.slice(i));
      n.replaceWith(f);
    }
  }

  // Emoji trong SVG: <image> vuông cỡ `co`, (x, y) = giữa-đáy như <text text-anchor=middle>.
  function svg(parent, x, y, co, ch, svgEl) {
    const u = url(ch);
    if (!u) { const t = svgEl("text", { x, y, "text-anchor": "middle", "font-size": co, class: "emoji" }, parent); t.textContent = ch; return t; }
    return svgEl("image", { href: u, x: x - co / 2, y: y - co * 0.9, width: co, height: co }, parent);
  }

  window.EMOJI = { nap: (ds) => { CO = ds ? new Set(ds) : null; }, thay, svg, url };
})();
