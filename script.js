const header = document.querySelector(".site-header");
const navLinks = document.querySelectorAll(".site-nav a");
const sections = document.querySelectorAll("section");
const revealItems = document.querySelectorAll(".post-card, .journal, .topic-card, .hero-card");
const searchInput = document.querySelector("#post-search");
const searchCount = document.querySelector("#search-count");
const postCards = document.querySelectorAll(".post-card");
const editableLists = document.querySelectorAll(".editable-list");
const journalStatus = document.querySelector("#journal-status");
const journalReset = document.querySelector("#journal-reset");

const journalDefaults = {};
editableLists.forEach((list) => {
  const key = list.closest(".journal")?.dataset.journal;
  if (!key) return;
  journalDefaults[key] = list.innerHTML.trim();
});

const scrollTop = () => window.scrollY || document.documentElement.scrollTop;

const updateHeader = () => {
  if (!header) return;
  header.classList.toggle("is-scrolled", scrollTop() > 24);
};

const smoothScroll = (event) => {
  const target = event.currentTarget.getAttribute("href");
  if (!target || !target.startsWith("#")) return;
  const section = document.querySelector(target);
  if (!section) return;
  event.preventDefault();
  section.scrollIntoView({ behavior: "smooth", block: "start" });
};

const updateActiveNav = () => {
  if (!sections.length || !navLinks.length) return;
  let currentId = "";
  const offset = 140;
  sections.forEach((section) => {
    const top = section.getBoundingClientRect().top + scrollTop();
    if (scrollTop() >= top - offset) {
      currentId = section.id;
    }
  });

  navLinks.forEach((link) => {
    const href = link.getAttribute("href");
    if (!href || !href.startsWith("#")) return;
    link.classList.toggle("is-active", href === `#${currentId}`);
  });
};

const revealOnScroll = () => {
  revealItems.forEach((item) => {
    const rect = item.getBoundingClientRect();
    const isVisible = rect.top < window.innerHeight - 80;
    if (isVisible) {
      item.classList.add("is-visible");
    }
  });
};

const updateSearchCount = (visibleCount) => {
  if (!searchCount) return;
  const total = postCards.length;
  searchCount.textContent = `${visibleCount} / ${total} 篇`;
};

const filterPosts = () => {
  if (!searchInput) return;
  const keyword = searchInput.value.trim().toLowerCase();
  let visible = 0;
  postCards.forEach((card) => {
    const title = card.dataset.title || "";
    const tags = card.dataset.tags || "";
    const content = card.textContent || "";
    const haystack = `${title} ${tags} ${content}`.toLowerCase();
    const match = haystack.includes(keyword);
    card.classList.toggle("is-hidden", !match);
    if (match) visible += 1;
  });
  updateSearchCount(visible);
};

const setJournalStatus = (text) => {
  if (!journalStatus) return;
  journalStatus.textContent = text;
};

const saveJournal = () => {
  editableLists.forEach((list) => {
    const key = list.closest(".journal")?.dataset.journal;
    if (!key) return;
    localStorage.setItem(`journal-${key}`, list.innerHTML.trim());
  });
  setJournalStatus("已保存");
};

const loadJournal = () => {
  editableLists.forEach((list) => {
    const key = list.closest(".journal")?.dataset.journal;
    if (!key) return;
    const stored = localStorage.getItem(`journal-${key}`);
    if (stored) {
      list.innerHTML = stored;
    }
  });
};

const resetJournal = () => {
  Object.entries(journalDefaults).forEach(([key, html]) => {
    localStorage.setItem(`journal-${key}`, html);
    const list = document.querySelector(`.journal[data-journal="${key}"] .editable-list`);
    if (list) list.innerHTML = html;
  });
  setJournalStatus("已恢复默认");
};

navLinks.forEach((link) => link.addEventListener("click", smoothScroll));
window.addEventListener("scroll", () => {
  updateHeader();
  updateActiveNav();
  revealOnScroll();
});

if (searchInput) {
  searchInput.addEventListener("input", filterPosts);
}

editableLists.forEach((list) => {
  list.addEventListener("input", () => {
    setJournalStatus("保存中...");
    saveJournal();
  });
});

if (journalReset) {
  journalReset.addEventListener("click", resetJournal);
}

loadJournal();
updateHeader();
updateActiveNav();
revealOnScroll();
filterPosts();
