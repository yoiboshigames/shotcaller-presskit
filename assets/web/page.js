// プレスキットのページの動き。JavaScript が無くても、読む・見る・落とすはどれもできる（ここにあるのは、その上に足す分だけ）。
"use strict";

const all = selector => document.querySelectorAll(selector);
const { up, released } = document.body.dataset;

// 手元で開いた時だけ：公開した後の置き場所（Releases）を、手元の downloads/ に読み替える。フォルダへのリンクも、ファイルとして開けるようにする
if (location.protocol === "file:" || ["localhost", "127.0.0.1"].includes(location.hostname)) {
  for (const name of ["href", "src"])
    for (const node of all(`[${name}^="${released}"]`))
      node.setAttribute(name, `${up}downloads/${node.getAttribute(name).slice(released.length)}`);
  for (const link of all("a[hreflang]"))
    link.href += "index.html";
}

// 動画：再生の前は絵と再生の印だけを見せ、流し始めたら、ほかの動画を止める
for (const video of all(".player video")) {
  const play = video.nextElementSibling;
  video.controls = false;
  play.hidden = false;
  play.addEventListener("click", () => video.play());
  video.addEventListener("play", () => {
    play.hidden = true;
    video.controls = true;
    for (const other of all(".player video"))
      if (other !== video)
        other.pause();
  });
}

// 繰り返しの短い動画：見えている間だけ流す。動きを減らす設定の人には、自分で流してもらう
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const watcher = new IntersectionObserver(seen => {
  for (const { target, isIntersecting } of seen)
    isIntersecting ? target.play().catch(() => {}) : target.pause();
}, { threshold: 0.4 });
if (!still)
  for (const loop of all(".loops video")) {
    loop.controls = false;
    watcher.observe(loop);
  }

// 上の帯：今いる節に印を付ける
const links = new Map([...all(".bar nav a")].map(link => [link.hash.slice(1), link]));
const here = new IntersectionObserver(seen => {
  for (const { target, isIntersecting } of seen)
    links.get(target.id).classList.toggle("here", isIntersecting);
}, { rootMargin: "-45% 0px -54% 0px" });
for (const id of links.keys())
  here.observe(document.getElementById(id));
