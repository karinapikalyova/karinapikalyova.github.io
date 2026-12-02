/* Interactive bookshelf.
   Behaviour (rest -> hover -> pulled forward -> front cover -> back cover ->
   returned, one book out at a time) follows https://github.com/mawise/bookshelf
   (MIT, (c) 2024 mawise), rebuilt here as a plain module.

   To add a book: drop an entry in SHELVES below. `pages` sets the thickness
   when known; leave it null and a stable per-title value is used instead. */

const SHELVES = [
  {
    id: "chemistry",
    label: "Chemistry & cheminformatics",
    books: [
      { title: "Understanding Deep Learning", author: "Simon J. D. Prince", format: "textbook", pages: null,
        url: "https://www.goodreads.com/book/show/123239819-understanding-deep-learning" },
      { title: "Supramolecular Chemistry", author: "Jonathan W. Steed & Jerry L. Atwood", format: "textbook", pages: null,
        url: "https://www.goodreads.com/book/show/7722282-supramolecular-chemistry" },
      { title: "Chemical Principles: The Quest for Insight", author: "Peter Atkins, Loretta Jones & Leroy Laverman", format: "textbook", pages: null,
        url: "https://www.goodreads.com/book/show/324495.Chemical_Principles" },
      { title: "Molecular Quantum Mechanics", author: "Peter W. Atkins & Ronald S. Friedman", format: "textbook", pages: null,
        url: "https://www.goodreads.com/book/show/390203.Molecular_Quantum_Mechanics" },
      { title: "Shriver & Atkins' Inorganic Chemistry", author: "Peter Atkins, Tina Overton, Jonathan Rourke, Mark Weller & Fraser Armstrong", format: "textbook", pages: null,
        url: "https://www.goodreads.com/book/show/12711182-shriver-atkins-inorganic-chemistry" },
      { title: "Physical Chemistry", author: "Peter Atkins, Julio de Paula & James Keeler", format: "textbook", pages: null,
        url: "https://www.goodreads.com/book/show/515511.Physical_Chemistry" },
      { title: "Organic Chemistry", author: "Jonathan Clayden, Nick Greeves & Stuart Warren", format: "textbook", pages: null,
        url: "https://www.goodreads.com/book/show/1957892.Organic_Chemistry" },
      { title: "The Practice of Medicinal Chemistry", author: "Camille Georges Wermuth (ed.)", format: "textbook", pages: null,
        url: "https://www.goodreads.com/book/show/5291380-the-practice-of-medicinal-chemistry" },
      { title: "Chemoinformatics: A Textbook", author: "Johann Gasteiger & Thomas Engel", format: "textbook", pages: null,
        url: null },
      { title: "Applied Chemoinformatics", author: "Thomas Engel & Johann Gasteiger", format: "textbook", pages: null,
        url: null },
      { title: "An Introduction to Chemoinformatics", author: "Andrew R. Leach & Valerie J. Gillet", format: "textbook", pages: null,
        url: "https://www.goodreads.com/book/show/884363" },
      { title: "Molecular Descriptors for Chemoinformatics", author: "Roberto Todeschini & Viviana Consonni", format: "textbook", pages: null,
        url: null },
      { title: "Chemoinformatics for Drug Discovery", author: "J\u00fcrgen Bajorath (ed.)", format: "textbook", pages: null,
        url: null },
      { title: "General Chemistry", author: "Donald A. McQuarrie, Peter A. Rock & Ethan B. Gallogly", format: "textbook", pages: null,
        url: "https://www.goodreads.com/book/show/25228577" }
    ]
  }
];

/* Second shelf, kept for later:
  {
    id: "everything-else",
    label: "Everything else",
    books: [
      { title: "To Kill a Mockingbird", author: "Harper Lee", format: "trade", pages: null,
        url: "https://www.goodreads.com/book/show/2657.To_Kill_a_Mockingbird" },
      { title: "Martin Eden", author: "Jack London", format: "trade", pages: null,
        url: "https://www.goodreads.com/book/show/929782.Martin_Eden" },
      { title: "Pride and Prejudice", author: "Jane Austen", format: "trade", pages: null,
        url: "https://www.goodreads.com/book/show/1885.Pride_and_Prejudice" },
      { title: "Tuesdays with Morrie", author: "Mitch Albom", format: "pocket", pages: null, url: null },
      { title: "The Almanack of Naval Ravikant", author: "Eric Jorgenson", format: "trade", pages: null,
        url: "https://www.goodreads.com/book/show/54898389" },
      { title: "Skin in the Game", author: "Nassim Nicholas Taleb", format: "trade", pages: null,
        url: "https://www.goodreads.com/book/show/36064445-skin-in-the-game" },
      { title: "1984", author: "George Orwell", format: "trade", pages: null,
        url: "https://www.goodreads.com/book/show/5470" }
    ]
  }
*/


/* Covers are typographic, so the palette comes from the peptide artwork in
   the featured-work band: indigo, light blue, turquoise, magenta, yellow. */
const PALETTE = [
  { bg: "#1b3a6b", ink: "#e8eefb" },  // deep indigo
  { bg: "#f0c419", ink: "#2a2205" },  // yellow
  { bg: "#14624f", ink: "#e6f3ed" },  // deep green
  { bg: "#a8243a", ink: "#fbe9ec" },  // crimson
  { bg: "#8fc3e8", ink: "#10293a" },  // light blue
  { bg: "#7d9a2b", ink: "#f8fbe9" },  // grass green
  { bg: "#1a1a1f", ink: "#ecebe8" },  // near black
  { bg: "#3f6d8e", ink: "#eef5fa" },  // slate blue
  { bg: "#c75a1c", ink: "#fff0e2" },  // orange
  { bg: "#efede8", ink: "#232326" },  // off white
  { bg: "#6a2b63", ink: "#f8ecf6" },  // plum
  { bg: "#108a8f", ink: "#e9f8f8" }   // teal
];

/* Flat, wide spines: the height and width vary per book the way a real row of
   books does, so the tops make an uneven skyline. */
const FORMATS = {
  textbook: { h: 320, spread: 90, ratio: 0.70 },
  trade:    { h: 280, spread: 70, ratio: 0.66 },
  pocket:   { h: 250, spread: 50, ratio: 0.64 }
};

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/* Restrained nonlinear growth: a 1200-page tome is thick, not four times a
   300-page one. Without a page count, stay stable per title instead. */
function thickness(book) {
  if (book.pages) {
    return Math.round(Math.min(92, Math.max(46, 34 + 58 * Math.pow(book.pages / 1200, 0.62))));
  }
  return 50 + (hash(book.title + "t") % 30);
}

function build(book, index) {
  const fmt = FORMATS[book.format] || FORMATS.trade;
  const h = fmt.h + (hash(book.title + "h") % fmt.spread);
  const w = Math.round(h * fmt.ratio);
  const t = thickness(book);
  const skin = PALETTE[index % PALETTE.length];

  const slot = document.createElement("div");
  slot.className = "book-slot";
  slot.style.cssText = `--wn:${w}; --hn:${h}; --tn:${t};`;

  const el = document.createElement("button");
  el.type = "button";
  el.className = "book";
  el.dataset.state = "rest";
  el.style.cssText = `--spine:${skin.bg}; --ink:${skin.ink}; --pulln:${Math.round(w / 2 + 150)};`;
  el.setAttribute("aria-label", `${book.title} by ${book.author}`);
  el.innerHTML = `
    <span class="face face--spine">
      <span class="spine__text">
        <span class="spine__author">${esc(book.author)}</span>
        <span class="spine__title">${esc(book.title)}</span>
      </span>
    </span>
    <span class="face face--front">
      <span class="cover__title">${esc(book.title)}</span>
      <span>
        <span class="cover__rule"></span>
        <span class="cover__author">${esc(book.author)}</span>
      </span>
    </span>
    <span class="face face--back"></span>
    <span class="face face--pages"></span>
    <span class="face face--top"></span>`;

  slot.appendChild(el);
  return { slot, el, book };
}

function esc(s) {
  return s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

/* One animation object per book, owned here. CSS classes plus keyframes could
   leave a stale animation running — throttled in a background tab, say — which
   then replayed the turn when the page came back. This cannot: starting a new
   move cancels the old one outright, and when a move finishes its end state is
   written as a plain transform with no animation left behind. */
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)");

const poseRest = () => "translateX(0) translateZ(0) rotateY(90deg)";
const poseOut = (shift, pull, deg) =>
  `translateX(${shift}px) translateZ(${pull}px) rotateY(${deg}deg)`;

function move(el, frames, ms, settle, done) {
  if (el._move) { el._move.cancel(); el._move = null; }

  if (REDUCED.matches) { el.style.transform = settle; done?.(); return; }

  const anim = el.animate(frames, { duration: ms, easing: "ease", fill: "both" });
  el._move = anim;
  anim.finished.then(() => {
    if (el._move !== anim) return;        // superseded by a later click
    el.style.transform = settle;         // hold the pose without an animation
    anim.cancel();
    el._move = null;
    done?.();
  }).catch(() => {});                     // cancelled, nothing to settle
}

function takeOut(el, shift, pull) {
  el.parentElement.classList.add("is-busy");   // no hover nudge while it is out
  el.style.transform = "";
  move(el, [
    { transform: poseRest(),               offset: 0 },
    { transform: poseOut(shift, pull, 90), offset: 0.55 },
    { transform: poseOut(shift, pull, 0),  offset: 1 }
  ], 1150, poseOut(shift, pull, 0));
}

function putAway(el, shift, pull) {
  move(el, [
    { transform: poseOut(shift, pull, 0),  offset: 0 },
    { transform: poseOut(shift, pull, 90), offset: 0.55 },
    { transform: poseRest(),               offset: 1 }
  ], 820, "", () => el.parentElement.classList.remove("is-busy"));
}


function initShelf(shelf, host) {
  const section = document.createElement("div");
  section.className = "shelf";
  section.innerHTML = `
    <p class="shelf__label">${esc(shelf.label)}</p>
    <div class="shelf__stage">
      <div class="shelf__unit">
        <div class="shelf__row"></div>
 </div>
    </div>
    <p class="shelf__caption" aria-live="polite"></p>`;

  const row = section.querySelector(".shelf__row");
  const caption = section.querySelector(".shelf__caption");
  const entries = shelf.books.map((book, i) => build(book, i));
  entries.forEach(e => row.appendChild(e.slot));

  let open = null;   // the entry currently off the shelf

  const putBack = (entry) => {
    putAway(entry.el, entry.shift || 0, entry.pull || 0);
    entry.el.dataset.state = "rest";
  };

  /* Coming forward magnifies the book and pushes it outward from the centre of
     the stage, so one near either end would hang off the page. Worked out ahead
     of time (on load and on resize) rather than on click: measuring during the
     click forced a synchronous layout, which is the hitch you could feel.

     A point at depth `pull` projects away from the perspective origin by
     `grow`, so for a book centred at cx with half-width hw:
         projected edge = origin + (cx + shift - origin) * grow  ±  hw * grow
     Solving that for the left and right bounds gives the shift below. */
  const measure = (entry) => {
    const PERSPECTIVE = 3400;
    /* reads */
    const stage = section.querySelector(".shelf__stage").getBoundingClientRect();
    const slot = entry.slot.getBoundingClientRect();
    const k = Number(getComputedStyle(section).getPropertyValue("--k")) || 1;
    const pull = Number(entry.el.style.getPropertyValue("--pulln")) * k;
    const grow = PERSPECTIVE / (PERSPECTIVE - pull);
    const hw = (Number(entry.slot.style.getPropertyValue("--wn")) * k * grow) / 2;

    const origin = stage.left + stage.width / 2;      // perspective-origin: 50%
    const cx = slot.left + slot.width / 2;
    const margin = 14;
    const L = margin, R = window.innerWidth - margin;

    const lo = (L - origin) / grow + hw + origin - cx;   // shift must be >= this
    const hi = (R - origin) / grow - hw + origin - cx;   // and <= this
    const shift = lo > 0 ? lo : (hi < 0 ? hi : 0);

    entry.shift = Math.round(shift);
    entry.pull = Math.round(pull);
  };

  const describe = (entry) => {
    if (!entry) { caption.innerHTML = ""; return; }
    const { title, author, url } = entry.book;
    caption.innerHTML = `<strong>${esc(title)}</strong> &middot; ${esc(author)}` +
      (url ? ` <a href="${url}" target="_blank" rel="noopener">Goodreads <i data-lucide="arrow-up-right"></i></a>` : "");
    if (window.lucide) lucide.createIcons();
  };

  entries.forEach(entry => {
    entry.el.addEventListener("click", () => {
      /* Ignore the click that ends a drag, but only for a moment: a stale flag
         would otherwise swallow a later click and strand a book out of line. */
      const stage = section.querySelector(".shelf__stage");
      const draggedAt = Number(stage.dataset.draggedAt || 0);
      if (draggedAt && performance.now() - draggedAt < 180) return;

      const state = entry.el.dataset.state;

      if (open && open !== entry) putBack(open);
      /* belt and braces: nothing else may be left standing out */
      entries.forEach(other => {
        if (other !== entry && other.el.dataset.state !== "rest") putBack(other);
      });

      if (state === "rest") {
        takeOut(entry.el, entry.shift, entry.pull);
        entry.el.dataset.state = "front";
        open = entry;
        describe(entry);
      } else {
        putBack(entry);
        open = null;
        describe(null);
      }
    });
  });

  host.appendChild(section);

  const measureAll = () => entries.forEach(measure);
  requestAnimationFrame(measureAll);
  addEventListener("resize", measureAll);
  section.addEventListener("shelf:panned", measureAll);
}

/* A shelf that scrolls has to clip, and a clipped stage swallows any book
   that travels toward the reader. So the books are scaled to fit instead. */
/* The row is never clipped: a stage with overflow would swallow a book coming
   toward the reader. So a row wider than the page is panned by hand instead,
   with wheel and drag, exactly as far as there is row to see. */
function pannable(shelf) {
  const stage = shelf.querySelector(".shelf__stage");
  const unit = shelf.querySelector(".shelf__unit");
  let x = 0;

  const limit = () => Math.min(0, stage.clientWidth - unit.offsetWidth - 8);
  const apply = () => { unit.style.transform = `translateX(${x}px)`; };
  const pan = (dx) => {
    const min = limit();
    x = Math.max(min, Math.min(0, x + dx));
    apply();
  };

  const sync = () => {
    const min = limit();
    stage.classList.toggle("is-pannable", min < 0);
    if (min === 0) { x = 0; } else { x = Math.max(min, Math.min(0, x)); }
    apply();
  };
  sync();
  addEventListener("resize", sync);

  stage.addEventListener("wheel", (e) => {
    if (limit() === 0) return;
    const dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
    if (!dx) return;
    e.preventDefault();
    pan(-dx);
  }, { passive: false });

  let from = null;
  stage.addEventListener("pointerdown", (e) => {
    if (limit() === 0 || e.button !== 0) return;
    from = { px: e.clientX, x, moved: false, id: e.pointerId };
    /* No pointer capture yet: capturing here would redirect the click to the
       stage and a book would never hear it. Capture only once this is clearly
       a drag rather than a click. */
  });
  stage.addEventListener("pointermove", (e) => {
    if (!from) return;
    const dx = e.clientX - from.px;
    if (!from.moved && Math.abs(dx) > 4) {
      from.moved = true;
      stage.setPointerCapture(from.id);
      stage.classList.add("is-dragging");
    }
    if (!from.moved) return;
    x = Math.max(limit(), Math.min(0, from.x + dx));
    apply();
  });
  const release = () => {
    if (from && from.moved) {
      stage.dataset.draggedAt = String(performance.now());
      shelf.dispatchEvent(new CustomEvent("shelf:panned"));
    }
    from = null;
    stage.classList.remove("is-dragging");
  };
  stage.addEventListener("pointerup", release);
  stage.addEventListener("pointercancel", release);
}

/* Scroll-driven tilt: the row pivots on its baseline as the section travels
   through the viewport, so the books lean back on the way in, stand upright as
   they reach the middle, and lean the other way on the way out. */
function tilt(shelf) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const row = shelf.querySelector(".shelf__row");
  const MAX = 11;                       // degrees at the extremes
  let queued = false;

  let last = null;
  const update = () => {
    queued = false;
    if (shelf.querySelector('.book:not([data-state="rest"])')) return;  // a book is out
    const r = shelf.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;                    // off screen
    const centre = r.top + r.height / 2;
    const offset = (centre - innerHeight / 2) / innerHeight;   // -1 above … +1 below
    const deg = Math.max(-1, Math.min(1, offset * 1.6)) * MAX;
    const rounded = deg.toFixed(1);
    if (rounded === last) return;
    last = rounded;
    row.style.setProperty("--tilt", `${rounded}deg`);
  };

  const onScroll = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  };

  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  update();
}

const host = document.getElementById("shelves");
if (host) {
  SHELVES.forEach(shelf => initShelf(shelf, host));
  document.querySelectorAll(".shelf").forEach(shelf => { pannable(shelf); tilt(shelf); });
}
