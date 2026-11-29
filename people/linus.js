(() => {
  const snapshotLink = document.querySelector(".snapshot-link");
  const snapshotDialog = document.querySelector(".snapshot-dialog");

  if (typeof snapshotDialog.showModal === "function") {
    snapshotLink.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      snapshotDialog.querySelector("img").src = snapshotLink.href;
      snapshotDialog.showModal();
    });
  }

  if (!window.gsap || !window.ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);
  const media = gsap.matchMedia();

  media.add("(min-width: 860px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)", () => {
    const hero = document.querySelector(".hero-stage");
    const portrait = hero.querySelector(".hero-portrait");
    const desiredPortraitCenter = () => hero.clientWidth * .29;
    const horizontalShift = () => desiredPortraitCenter() - portrait.offsetLeft - portrait.offsetWidth / 2;

    // Move the same portrait from the opening composition into the reading layout.
    gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: hero,
        start: "top top",
        end: () => "+=" + Math.min(720, hero.offsetHeight * .8),
        pin: true,
        scrub: .32,
        invalidateOnRefresh: true
      }
    })
      .to(".hero-copy", { autoAlpha: 0, x: -22, duration: .35 }, 0)
      .to(".hero-emblems, .hero-code, .portrait-note", { autoAlpha: 0, duration: .34 }, 0)
      .to(portrait, { x: horizontalShift, scale: .78, yPercent: -10, duration: 1 }, 0)
      .to(".stage-light, .stage-grid", { opacity: .2, duration: .85 }, .04)
      .fromTo(".handoff-projection", { autoAlpha: 0, y: 18 }, { autoAlpha: .84, y: 0, duration: .58 }, .25)
      .fromTo(".handoff", { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: .53 }, .40);
  });

  media.add("(prefers-reduced-motion: no-preference)", () => {
    const quote = document.querySelector(".terminal-quote");
    const quoteText = Array.from(quote.childNodes).find((node) => (
      node.nodeType === Node.TEXT_NODE && node.textContent.trim()
    ));
    const terminal = gsap.timeline({ paused: true });

    let accessibleQuote;
    let typedQuote;
    if (quoteText) {
      accessibleQuote = document.createElement("span");
      accessibleQuote.style.cssText = "position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap";
      typedQuote = document.createElement("span");
      typedQuote.className = "terminal-typed";
      typedQuote.setAttribute("aria-hidden", "true");

      // Keep every glyph in the line box while the screen reader sees the intact quote.
      const glyphs = [];
      for (const character of quoteText.data) {
        if (/\s/u.test(character)) {
          typedQuote.append(character);
        } else {
          const glyph = document.createElement("span");
          glyph.textContent = character;
          glyphs.push(glyph);
          typedQuote.append(glyph);
        }
      }
      quoteText.replaceWith(accessibleQuote, typedQuote);
      accessibleQuote.append(quoteText);

      const cursor = quote.querySelector(".cursor");
      gsap.set([...glyphs, cursor], { opacity: 0 });
      terminal
        .to(glyphs, { opacity: 1, duration: .05, stagger: .025, ease: "none" })
        .to(cursor, { opacity: 1, duration: .13 });
    }

    gsap.set(".terminal-release", { opacity: 0, y: 10 });
    terminal.to(".terminal-release", { opacity: 1, y: 0, duration: .35, ease: "power2.out" });

    gsap.set(".license-rule", { scaleX: 0 });
    gsap.set(".license-shift strong", { opacity: 0, y: 14 });
    gsap.set(".license-actions li", { opacity: .25, y: 8 });
    const license = gsap.timeline({
      paused: true,
      defaults: { ease: "power2.out" }
    })
      .to(".license-rule", { scaleX: 1, duration: .26 })
      .to(".license-shift strong", { opacity: 1, y: 0, duration: .38 }, "-=.12")
      .to(".license-actions li", { opacity: 1, y: 0, duration: .32, stagger: .17 }, "-=.04");

    gsap.set(".commit-dot, .merge-label", { opacity: 0 });
    gsap.set(".main-track, .side-track", { scaleX: 0 });
    gsap.set(".fork-track", { clipPath: "polygon(10% 0, 10.8% 0, 10.8% 0, 10% 0)" });
    gsap.set(".join-track", { clipPath: "polygon(73.5% 100%, 74.5% 100%, 74.5% 100%, 73.5% 100%)" });
    const merge = gsap.timeline({ paused: true, defaults: { ease: "power1.out" } })
      .from(".git-watermark", { opacity: .02, duration: .62, immediateRender: true }, 0)
      .to(".main-track", { scaleX: 1, duration: .78 }, 0)
      .to(".dot-start", { opacity: 1, duration: .20 }, 0)
      .to(".dot-main", { opacity: 1, duration: .22 }, .45)
      .to(".fork-track", { clipPath: "polygon(10% 0, 10.8% 0, 30% 100%, 29% 100%)", duration: .28 }, .16)
      .to(".side-track", { scaleX: 1, duration: .6 }, .44)
      .to(".dot-side-first, .dot-side-last", { opacity: 1, duration: .23, stagger: .26 }, .62)
      .to(".join-track", { clipPath: "polygon(73.5% 100%, 74.5% 100%, 88% 0, 87% 0)", duration: .32 }, 1)
      .to(".dot-merge, .merge-label", { opacity: 1, duration: .29 }, 1.30);

    gsap.set(".snapshot-sweep", { xPercent: -115, opacity: 0 });
    const contributions = gsap.timeline({ paused: true })
      .to(".snapshot-sweep", { opacity: 1, duration: .18 }, 0)
      .to(".snapshot-sweep", { xPercent: 115, duration: .94, ease: "power1.inOut" }, 0)
      .to(".snapshot-sweep", { opacity: 0, duration: .22 }, .72);

    const chapters = Array.from(document.querySelectorAll(".story > article"));
    const animations = { linux: terminal, gpl: license, git: merge, contributions };
    const readingTop = parseFloat(getComputedStyle(chapters[0]).scrollMarginTop);
    const desktopSnap = matchMedia("(min-width: 860px)");
    const snapInterruptions = ["wheel", "pointerdown", "keydown"];
    let activeChapter = null;
    let snapTween = null;
    let settledY = window.scrollY;

    function resetChapter() {
      if (!activeChapter) return;
      animations[activeChapter.id]?.pause(0);
      activeChapter = null;
    }

    function playSettledChapter() {
      const viewportBottom = document.documentElement.clientHeight;
      let nextChapter = null;
      let longestVisible = 0;

      for (const chapter of chapters) {
        const { top, bottom } = chapter.getBoundingClientRect();
        // Short chapters may share a viewport. Give an aligned heading priority.
        if (Math.abs(top - readingTop) <= 2 && bottom > readingTop) {
          nextChapter = chapter;
          break;
        }
        const visible = Math.min(bottom, viewportBottom) - Math.max(top, readingTop);
        if (visible > longestVisible) {
          longestVisible = visible;
          nextChapter = chapter;
        }
      }

      if (nextChapter === activeChapter) return;
      resetChapter();
      activeChapter = nextChapter;
      if (activeChapter) animations[activeChapter.id]?.restart();
    }

    function resetOffscreenChapter() {
      if (!activeChapter) return;
      const { top, bottom } = activeChapter.getBoundingClientRect();
      if (bottom <= readingTop || top >= document.documentElement.clientHeight) resetChapter();
    }

    function cancelSnap() {
      if (!snapTween) return;
      snapTween.kill();
      snapTween = null;
      settledY = window.scrollY;
    }

    function onScrollEnd() {
      if (snapTween) return;
      const from = settledY;
      const current = window.scrollY;
      settledY = current;

      if (desktopSnap.matches && Math.abs(current - from) > 2 && !snapshotDialog.open) {
        const scrollRoot = document.scrollingElement;
        const limit = scrollRoot.scrollHeight - scrollRoot.clientHeight;
        const direction = Math.sign(current - from);
        let target = null;
        let nearest = Math.min(150, scrollRoot.clientHeight * .18);

        for (const chapter of chapters) {
          const offset = chapter.getBoundingClientRect().top - readingTop;
          const position = Math.min(limit, Math.max(0, current + offset));
          const distance = Math.abs(position - current);
          // A wheel movement into an essay should not pull back to its own heading.
          if ((position - from) * direction > 2 && distance < nearest) {
            target = position;
            nearest = distance;
          }
        }

        if (target !== null && nearest > 2) {
          const position = { y: current };
          snapTween = gsap.to(position, {
            y: target,
            duration: .44 + nearest * .0016,
            ease: "sine.inOut",
            onUpdate: () => window.scrollTo({ top: position.y, behavior: "instant" }),
            onComplete: () => {
              snapTween = null;
              settledY = window.scrollY;
              playSettledChapter();
            }
          });
          return;
        }
      }

      playSettledChapter();
    }

    const settleSource = "onscrollend" in document ? document : ScrollTrigger;
    const settleEvent = settleSource === document ? "scrollend" : "scrollEnd";
    settleSource.addEventListener(settleEvent, onScrollEnd);
    window.addEventListener("scroll", resetOffscreenChapter, { passive: true });
    for (const event of snapInterruptions) window.addEventListener(event, cancelSnap, { passive: true });
    const initialFrame = requestAnimationFrame(playSettledChapter);

    return () => {
      cancelAnimationFrame(initialFrame);
      cancelSnap();
      settleSource.removeEventListener(settleEvent, onScrollEnd);
      window.removeEventListener("scroll", resetOffscreenChapter);
      for (const event of snapInterruptions) window.removeEventListener(event, cancelSnap);
      if (typedQuote) {
        accessibleQuote.replaceWith(quoteText);
        typedQuote.remove();
      }
    };
  });
})();
