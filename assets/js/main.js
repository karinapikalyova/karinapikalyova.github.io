lucide.createIcons();

document.getElementById("year").textContent = new Date().getFullYear();

// Dark / light toggle (remembers the choice)
const root = document.documentElement;
document.getElementById("theme-toggle").addEventListener("click", () => {
  const isDark = root.dataset.theme
    ? root.dataset.theme === "dark"
    : matchMedia("(prefers-color-scheme: dark)").matches;
  root.dataset.theme = isDark ? "light" : "dark";
  try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
});

// Mobile menu
const links = document.getElementById("nav-links");
const menuBtn = document.getElementById("menu-toggle");
menuBtn.addEventListener("click", () => {
  const open = links.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", open);
});
links.addEventListener("click", (e) => {
  if (e.target.tagName === "A") links.classList.remove("open");
});

// Highlight the nav link for the section in view
const navLinks = [...links.querySelectorAll("a")];
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id));
  });
}, { rootMargin: "-40% 0px -55% 0px" });
document.querySelectorAll("main section[id]").forEach((s) => observer.observe(s));

/* Hover colour: the pastel chips, handed out in a shuffled order. Each pair is
   the pastel itself (used to fill buttons) and a brighter version of the same
   hue, which is what coloured text switches to so it stays readable. */
const PILLS = [
  { fill: "#f7c6a6", text: "#e5884a" },   // peach
  { fill: "#e8d6f7", text: "#a870dd" },   // lilac
  { fill: "#d4dff8", text: "#6b92e3" },   // periwinkle
  { fill: "#fbf1c7", text: "#d9a81f" },   // cream
  { fill: "#ddefd6", text: "#6cae54" }    // mint
];

(function paintHovers() {
  const targets = document.querySelectorAll(
    ".nav__links a, .links a, .chip, .social, .more, .banner__links a, .footer a, .btn, .icon-btn, .pub__title a, .entries a"
  );

  /* Deal within each group (the links under the intro, one paper's chips, the
     nav) so neighbours never share a colour: GitHub, LinkedIn and Email each
     get their own. */
  const groups = new Map();
  targets.forEach(el => {
    const key = el.parentElement;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(el);
  });

  const shuffled = () => {
    const a = [...PILLS];
    for (let j = a.length - 1; j > 0; j--) {
      const k = Math.floor(Math.random() * (j + 1));
      [a[j], a[k]] = [a[k], a[j]];
    }
    return a;
  };

  groups.forEach(group => {
    let bag = shuffled();
    let last = null;
    group.forEach(el => {
      if (!bag.length) {
        bag = shuffled();
        if (bag[bag.length - 1] === last) bag.unshift(bag.pop());
      }
      const pick = bag.pop();
      last = pick;
      el.style.setProperty("--pill", pick.fill);
      el.style.setProperty("--pill-text", pick.text);
    });
  });
})();

/* In-page links scroll without writing #section into the address bar, so the
   address always reads https://karinapikalyova.github.io */
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
  const id = a.getAttribute("href").slice(1);
  const target = id ? document.getElementById(id) : null;
  if (!target) return;
  e.preventDefault();
  target.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  if (location.hash || location.search) history.replaceState(null, "", location.pathname);
});

/* someone arriving on an old link with #section still lands there, then the
   address is tidied */
if (location.hash) {
  addEventListener("load", () => history.replaceState(null, "", location.pathname));
}
