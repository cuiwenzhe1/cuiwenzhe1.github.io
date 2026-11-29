(() => {
  const linusChapter = /^#(?:why|linux|gpl|git|maintenance|contributions)$/;

  function openLegacyChapter() {
    if (!linusChapter.test(window.location.hash)) return false;
    window.location.replace("./linus/index.html" + window.location.hash);
    return true;
  }

  if (openLegacyChapter()) return;
  window.addEventListener("hashchange", openLegacyChapter);

  if (!("IntersectionObserver" in window)) return;

  const visibleEnough = .35;
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.intersectionRatio >= visibleEnough) {
        entry.target.classList.add("is-in-view");
      } else if (!entry.isIntersecting) {
        entry.target.classList.remove("is-in-view");
      }
    }
  }, { threshold: [0, visibleEnough] });

  for (const poster of document.querySelectorAll(".poster")) observer.observe(poster);
})();
