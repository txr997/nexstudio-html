/*
	Template Name: Nexstudio - Digital Agency HTML Template
	Author: https://themexriver.com/
	Version: 1.0
*/

(function ($) {
"use strict";

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;


/*
	preloader-1 — the brand word fills in a loop while the page loads, then it fades out
*/
function nsPreloaderInit() {

	var loader = document.querySelector(".ns-preloader-1");
	if (!loader) return null;

	if (prefersReducedMotion()) {
		return {
			done: function () {
				loader.remove();
				afterPreloader();
			}
		};
	}

	var root = document.documentElement;
	root.classList.add("ns-preloading");

	var finishing = false;

	function finish() {
		finishing = true;

		gsap.timeline({
			onComplete: function () {
				loader.remove();
				root.classList.remove("ns-preloading");
			}
		})
			.to(loader.children, { opacity: 0, y: -20, duration: .4, stagger: .05, ease: "power2.in" }, 0)
			.to(loader, { opacity: 0, duration: .6, ease: "power1.out" }, .3)
			.add(afterPreloader, .5);
	}

	function done() {
		if (!finishing) finish();
	}

	// safety: a page that never loads does not keep the preloader
	gsap.delayedCall(15, done);

	return {
		done: done
	};
}

var nsPreloader = nsPreloaderInit();


/*
	hero-1 — a fade slider; each slide's parts leave blurred and rise in sharp, apple style (ease1 = expo out). Parked until afterPreloader
*/
function nsHero1Slider() {

	var area = document.querySelector(".ns-hero-1-area");
	if (!area || typeof Swiper === "undefined") return null;

	var calm = prefersReducedMotion();
	var started = false;

	// the title words and the outline split into letters once, each word clips its own letters
	function chars(slide) {
		if (!slide._nsChars) {
			var out = [];
			slide.querySelectorAll(".ns-hero-1-title span, .ns-hero-1-outline").forEach(function (el) {
				out = out.concat(new SplitText(el, { type: "chars", charsClass: "ns-hero-1-char" }).chars);
			});
			slide._nsChars = out;
		}
		return slide._nsChars;
	}

	// the parts of one slide, by how they move
	function parts(slide) {
		return {
			woman: slide.querySelector(".ns-hero-1-woman"),
			words: chars(slide),
			sides: slide.querySelectorAll(".ns-hero-1-services li, .ns-hero-1-content > *, .ns-hero-1-award"),
			card: slide.querySelector(".ns-hero-1-card"),
			cardIn: slide.querySelectorAll(".ns-hero-1-card > *")
		};
	}

	function all(p) {
		return [p.woman, p.card].concat(p.words, Array.prototype.slice.call(p.sides), Array.prototype.slice.call(p.cardIn));
	}

	// waiting state: nothing shows until it is played in
	function park(slide) {
		var p = parts(slide);
		gsap.set(p.woman, { opacity: 0, scale: 1.08, y: 180, filter: "blur(24px)" });
		gsap.set(p.words, { opacity: 0, yPercent: 110, rotateX: -75, filter: "blur(10px)", transformOrigin: "50% 100%" });
		gsap.set(p.sides, { opacity: 0, y: 24, filter: "blur(10px)" });
		// the card keeps its css scale: only opacity / blur on it, the move on its two boxes
		gsap.set(p.card, { opacity: 0, filter: "blur(10px)" });
		gsap.set(p.cardIn, { y: 20 });
	}

	function playIn(slide) {
		var p = parts(slide);
		gsap.killTweensOf(all(p));

		return gsap.timeline({
			onComplete: function () {
				gsap.set(all(p), { clearProps: "filter" });
			}
		})
			.to(p.woman, { opacity: 1, scale: 1, y: 0, filter: "blur(0px)", duration: 1.8, ease: "ease1" }, 0)
			// letter by letter out of the mask, tipping up from a 3d lean
			.to(p.words, { opacity: 1, yPercent: 0, rotateX: 0, filter: "blur(0px)", duration: 1.4, stagger: .04, ease: "ease1" }, .1)
			.to(p.sides, { opacity: 1, y: 0, filter: "blur(0px)", duration: 1.2, stagger: .06, ease: "ease1" }, .35)
			.to(p.card, { opacity: 1, filter: "blur(0px)", duration: 1.2, ease: "ease1" }, .5)
			.to(p.cardIn, { y: 0, duration: 1.2, stagger: .08, ease: "ease1" }, .5);
	}

	function playOut(slide) {
		var p = parts(slide);
		gsap.killTweensOf(all(p));

		return gsap.timeline({
			onComplete: function () {
				park(slide);
			}
		})
			.to(p.woman, { opacity: 0, scale: .96, filter: "blur(20px)", duration: .8, ease: "power2.in" }, 0)
			.to(p.words, { opacity: 0, yPercent: -90, rotateX: 60, filter: "blur(8px)", duration: .6, stagger: .02, ease: "power3.in" }, 0)
			.to(p.sides, { opacity: 0, y: -16, filter: "blur(8px)", duration: .6, stagger: .03, ease: "power2.in" }, 0)
			.to(p.card, { opacity: 0, filter: "blur(10px)", duration: .6, ease: "power2.in" }, 0);
	}

	var slides = area.querySelectorAll(".ns-hero-1-slider .swiper-slide");
	if (!calm) slides.forEach(park);

	var swiper = new Swiper(area.querySelector(".ns-hero-1-slider"), {
		effect: "fade",
		fadeEffect: { crossFade: true },
		speed: calm ? 300 : 900,
		rewind: true,
		allowTouchMove: true,
		autoplay: {
			delay: 6500,
			disableOnInteraction: false
		},
		pagination: {
			el: area.querySelector(".ns-hero-1-dots"),
			clickable: true,
			bulletElement: "span",
			bulletClass: "ns-hero-1-dot",
			bulletActiveClass: "is-active",
			modifierClass: "ns-hero-1-dots-"
		},
		on: {
			slideChangeTransitionStart: function (sw) {
				if (calm || !started) return;
				playOut(sw.slides[sw.previousIndex]);
				gsap.delayedCall(.35, function () {
					playIn(sw.slides[sw.activeIndex]);
				});
			}
		}
	});

	// held still behind the preloader
	swiper.autoplay.stop();

	return {
		start: function () {
			if (started) return;
			started = true;
			if (!calm) playIn(swiper.slides[swiper.activeIndex]);
			swiper.autoplay.start();
		}
	};
}

var nsHero1 = nsHero1Slider();

/*
	hero-2 intro — once the preloader leaves: the man rises out of the floor, the title words slide up out of their lines,
	the card and button wipe open, the sticker pops. built paused at load so nothing flashes; "from" tweens end on the css
*/
function nsHero2Intro() {
	var area = document.querySelector(".ns-hero-2-area");
	if (!area || prefersReducedMotion()) return null;

	var q = function (s) { return area.querySelectorAll(s); };

	// title: words slide up inside clipped lines; the split is undone after, so the lines rewrap on resize
	var title = area.querySelector(".ns-hero-2-title");
	var split = title ? new SplitText(title, { type: "lines,words", linesClass: "ns-hero-2-line" }) : null;
	if (split) gsap.set(split.lines, { overflow: "hidden", paddingBottom: ".12em", marginBottom: "-.12em" });

	var bigChars = [];
	q(".ns-hero-2-word.is-nex, .ns-hero-2-word.is-studio").forEach(function (el) {
		bigChars = bigChars.concat(new SplitText(el, { type: "chars" }).chars);
	});

	var tl = gsap.timeline({
		paused: true,
		onComplete: function () {
			if (split) split.revert();
			gsap.set(q(".ns-hero-2-card, .ns-hero-2-btn"), { clearProps: "clipPath" });
		}
	})
		.from(q(".ns-hero-2-bg"), { opacity: 0, duration: .8, ease: "power1.out" }, 0)
		.from(q(".ns-hero-2-bg-img"), { scale: 1.25, duration: 2.2, ease: "ease1" }, 0)
		.from(q(".ns-hero-2-gallery"), { opacity: 0, x: -80, duration: 1.6, ease: "ease1" }, .1)
		.from(q(".ns-hero-2-man img"), { yPercent: 100, duration: 1.7, ease: "ease1" }, .2)
		.from(q(".ns-hero-2-word.is-vertical"), { opacity: 0, yPercent: 60, duration: 1.6, ease: "ease1" }, .3)
		.from(bigChars, { opacity: 0, yPercent: 60, duration: 1.4, stagger: .05, ease: "ease1" }, .35)
		.from(split ? split.words : [], { yPercent: 110, duration: 1.2, stagger: .05, ease: "ease1" }, .5)
		.from(q(".ns-hero-2-text"), { opacity: 0, y: 20, duration: 1.1, ease: "ease1" }, .9)
		.fromTo(q(".ns-hero-2-btn"), { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1, ease: "power3.inOut" }, 1)
		.fromTo(q(".ns-hero-2-card"), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "expo.inOut" }, .6)
		.from(q(".ns-hero-2-card-img img"), { scale: 1.35, duration: 1.8, ease: "ease1" }, .6)
		.from(q(".ns-hero-2-sticker"), { scale: 0, rotation: -120, duration: 1, ease: "back.out(1.6)" }, 1.3)
		.from(q(".ns-hero-2-social > *"), { opacity: 0, scale: .4, duration: .9, stagger: .1, ease: "back.out(1.6)" }, 1.1);

	return {
		start: function () { tl.play(); }
	};
}

var nsHero2 = nsHero2Intro();


/*
	team-1 — deluix-style: the card row pins, the photos open bottom-up one after another (the first is open) while the row
	slides left to bring in the hidden cards; scrubbed to the scroll, off below 1200 where the row is a swipe strip
*/
function nsTeam1Scroll() {
	var stage = document.querySelector(".ns-team-1-stage");
	if (!stage || prefersReducedMotion()) return;

	var track = stage.querySelector(".ns-team-1-track");
	var imgs = Array.prototype.slice.call(stage.querySelectorAll(".ns-team-1-card-img")).slice(1);
	// deluix's timing: each photo opens over .31, starting at these points; the slide runs .187 → 1.85
	var at = [.16, .46, .78, 1.08, 1.38];

	gsap.matchMedia().add("(min-width: 1200px)", function () {
		gsap.set(imgs, { clipPath: "inset(100% 0% 0% 0% round 12px)" });

		var tl = gsap.timeline({
			scrollTrigger: {
				trigger: stage,
				start: "center center",
				end: function () { return "+=" + window.innerHeight * 1.8; },
				pin: true,
				scrub: .8,
				invalidateOnRefresh: true,
				// the pin is made after main-common.js triggers below it (e.g. counter-1 wa_char_rise): refresh it first so they include its spacing
				refreshPriority: 1
			}
		});

		imgs.forEach(function (img, i) {
			tl.to(img, { clipPath: "inset(0% 0% 0% 0% round 12px)", duration: .31, ease: "none" }, at[i] || at[at.length - 1]);
		});

		tl.to(track, {
			x: function () { return -(track.scrollWidth - track.clientWidth); },
			duration: 1.66,
			ease: "none"
		}, .187);

		ScrollTrigger.sort();
		ScrollTrigger.refresh();

		return function () {
			gsap.set(imgs, { clearProps: "clipPath" });
			gsap.set(track, { clearProps: "transform" });
		};
	});
}

nsTeam1Scroll();


// portfolio-1 — the ribbon (agenciex "Ribbon Marquee"): a sine band whose width twists as it rolls; the thumbs ride it at 60px/s,
// tilted to its slope, squashed + dimmed where it turns edge-on
function nsPortfolio1Ribbon() {
	var el = document.querySelector(".ns-portfolio-1-ribbon");
	if (!el) return;

	var band = el.querySelector(".ns-portfolio-1-ribbon-band");
	var src = Array.prototype.slice.call(el.querySelectorAll(".ns-portfolio-1-ribbon-item"));
	var items = src.slice();
	var o = {}, step = 0, scroll = 0, phase = 0, active = false, last = 0;

	// desktop / tablet / phone settings from the reference
	function settings() {
		var w = window.innerWidth;
		if (w < 768) return { ribbon: 48, amp: 40, wave: 600, gap: 50, speed: 60, twist: .6 };
		if (w < 1200) return { ribbon: 66, amp: 70, wave: 1100, gap: 80, speed: 60, twist: .6 };
		return { ribbon: 80, amp: 70, wave: 1100, gap: 80, speed: 60, twist: .6 };
	}

	function measure() {
		o = settings();
		o.w = el.clientWidth || 1;
		o.mid = el.clientHeight / 2;
		o.cw = src[0].offsetWidth;
		o.ch = src[0].offsetHeight;
		o.k = Math.PI * 2 / o.wave;
		step = o.cw + o.gap;

		// enough copies of the set to cover the width plus a card each side
		var need = Math.ceil((o.w + step * 2) / (src.length * step)) * src.length;
		while (items.length < need) {
			var c = src[items.length % src.length].cloneNode(true);
			el.appendChild(c);
			items.push(c);
		}
		items.forEach(function (it, i) { it.style.display = i < need ? "block" : "none"; });
		o.count = need;
		draw();
	}

	function y(x) { return o.mid + o.amp * Math.sin(o.k * x + phase * .35); }
	function turn(x) { return Math.cos(o.k * .75 * x - phase * o.twist * 2); }

	function draw() {
		var top = [], bottom = [], x, i;
		for (x = -20; x <= o.w + 20; x += 8) {
			var half = o.ribbon / 2 * Math.max(.08, Math.abs(turn(x)));
			top.push(x + "," + (y(x) - half).toFixed(1));
			bottom.unshift(x + "," + (y(x) + half).toFixed(1));
		}
		band.setAttribute("d", "M" + top.join(" L") + " L" + bottom.join(" L") + " Z");

		var loop = o.count * step;
		for (i = 0; i < o.count; i++) {
			var px = (i * step - scroll) % loop;
			if (px < -step) px += loop;
			var cx = px + o.cw / 2;
			var tw = Math.abs(turn(cx));
			var angle = Math.atan((y(cx + 1) - y(cx - 1)) / 2) * 180 / Math.PI;
			items[i].style.transform = "translate(" + px.toFixed(1) + "px," + (y(cx) - o.ch / 2).toFixed(1) + "px) rotate(" + angle.toFixed(2) + "deg) scaleY(" + (.35 + .65 * tw).toFixed(3) + ")";
			items[i].style.filter = "brightness(" + (.75 + .25 * tw).toFixed(2) + ")";
		}
	}

	function tick() {
		var now = performance.now();
		var dt = Math.min(.05, Math.max(0, (now - last) / 1000));
		last = now;
		scroll = (scroll + o.speed * dt) % (src.length * step);
		phase += dt;
		draw();
	}

	measure();
	window.addEventListener("resize", measure);
	if (prefersReducedMotion()) return;

	// only rolls while on screen
	ScrollTrigger.create({
		trigger: el,
		start: "top bottom",
		end: "bottom top",
		onToggle: function (self) {
			if (self.isActive && !active) { last = performance.now(); gsap.ticker.add(tick); }
			if (!self.isActive && active) gsap.ticker.remove(tick);
			active = self.isActive;
		}
	});
}

nsPortfolio1Ribbon();


// portfolio-1 — the title's words rise out of their masks one by one, tipping up from a 3d lean, blurred to sharp (ease1);
// whole words, not letters, so the gradient fills (background-clip: text) stay intact
function nsPortfolio1Title() {
	var title = document.querySelector(".ns-portfolio-1-title");
	if (!title || prefersReducedMotion()) return;

	var words = title.querySelectorAll(".ns-portfolio-1-title-word > span");
	gsap.set(words, { yPercent: 115, rotateX: -70, opacity: 0, filter: "blur(12px)", transformOrigin: "50% 100%" });

	gsap.to(words, {
		yPercent: 0,
		rotateX: 0,
		opacity: 1,
		filter: "blur(0px)",
		duration: 1.5,
		stagger: .14,
		ease: "ease1",
		scrollTrigger: { trigger: title, start: "top 85%", once: true },
		onComplete: function () { gsap.set(words, { clearProps: "filter" }); }
	});
}

nsPortfolio1Title();


// pricing-1 — monthly / yearly: the thumb slides, each price drops out and the new one rises in from its data-* value
function nsPricing1Switch() {
	document.querySelectorAll(".ns-pricing-1-area").forEach(function (area) {
		var sw = area.querySelector(".ns-pricing-1-switch");
		if (!sw) return;
		var buttons = sw.querySelectorAll("button");
		var fields = area.querySelectorAll(".ns-pricing-1-plan-price [data-monthly]");

		buttons.forEach(function (btn) {
			btn.addEventListener("click", function () {
				if (btn.classList.contains("is-active")) return;
				var period = btn.getAttribute("data-period");

				buttons.forEach(function (b) {
					b.classList.toggle("is-active", b === btn);
					b.setAttribute("aria-pressed", b === btn ? "true" : "false");
				});
				sw.classList.toggle("is-yearly", period === "yearly");

				if (prefersReducedMotion()) {
					fields.forEach(function (f) { f.textContent = f.getAttribute("data-" + period); });
					return;
				}
				gsap.timeline()
					.to(fields, { yPercent: -60, opacity: 0, filter: "blur(6px)", duration: .25, ease: "power2.in" })
					.add(function () { fields.forEach(function (f) { f.textContent = f.getAttribute("data-" + period); }); })
					.fromTo(fields, { yPercent: 60, opacity: 0, filter: "blur(6px)" }, { yPercent: 0, opacity: 1, filter: "blur(0px)", duration: .6, stagger: .04, ease: "ease1", clearProps: "filter,transform" });
			});
		});
	});
}

nsPricing1Switch();


// process-1 — deluix "work-section": the 4 diamonds wait at 20% scale, 400px out from their places (top above, bottom below,
// sides left / right) and fly together into the grid, scrubbed; like deluix the stage is css-sticky inside a taller wrap (no pin).
// off below 1200
function nsProcess1Cards() {
	var wrap = document.querySelector(".ns-process-1-wrap");
	if (!wrap || prefersReducedMotion()) return;
	var sticky = wrap.querySelector(".ns-process-1-sticky");

	gsap.matchMedia().add("(min-width: 1200px)", function () {
		var q = function (n) { return wrap.querySelector(".ns-process-1-card.is-" + n); };
		var stickTop = function () { return parseFloat(getComputedStyle(sticky).top) || 0; };

		// the extra screen of scroll the stage sticks through
		wrap.classList.add("is-scroll");

		// from the stage coming into view to the end of its sticky hold
		var tl = gsap.timeline({
			scrollTrigger: {
				trigger: wrap,
				start: "top 75%",
				end: function () { return "bottom " + (stickTop() + sticky.offsetHeight) + "px"; },
				scrub: .8
			}
		});

		// fromTo with fixed end values; a fresh end object per card, since gsap stores each tween's start inside it
		var home = function () { return { x: 0, y: 0, scale: 1, ease: "none" }; };
		tl.fromTo(q(1), { x: 0, y: -400, scale: .2 }, home(), 0)
			.fromTo(q(4), { x: 0, y: 400, scale: .2 }, home(), 0)
			.fromTo(q(2), { x: -400, y: 0, scale: .2 }, home(), 0)
			.fromTo(q(3), { x: 400, y: 0, scale: .2 }, home(), 0)
			// empty tail ≈ the extra 40vh: the finished grid holds before the section scrolls away
			.to({}, { duration: .12 });

		// the wrap just grew a screen taller: re-measure every trigger below it
		ScrollTrigger.refresh();

		return function () {
			wrap.classList.remove("is-scroll");
			gsap.set(wrap.querySelectorAll(".ns-process-1-card"), { clearProps: "transform" });
		};
	});
}

nsProcess1Cards();


// gallery-1 — 1) on scroll-in the tiles open upward from the centre out, their photos settling from a zoom;
// 2) ≥1200, pinned + scrubbed: the middle photo grows to the full stage, then shrinks to the right as the form card slides in
function nsGallery1() {
	var area = document.querySelector(".ns-gallery-1-area");
	if (!area || prefersReducedMotion()) return;

	var pin = area.querySelector(".ns-gallery-1-pin");
	var stage = area.querySelector(".ns-gallery-1-stage");
	var hero = area.querySelector(".ns-gallery-1-hero");
	var contact = area.querySelector(".ns-gallery-1-contact");
	var tiles = area.querySelectorAll(".ns-gallery-1-item");
	var boxes = area.querySelectorAll(".ns-gallery-1-item, .ns-gallery-1-hero");
	var photos = area.querySelectorAll(".ns-gallery-1-item-img, .ns-gallery-1-hero-img");

	// 1) intro: clip + zoom, so it never touches the box / opacity the pin timeline drives
	gsap.set(boxes, { clipPath: "inset(100% 0% 0% 0%)" });
	gsap.set(photos, { scale: 1.3 });
	gsap.timeline({ scrollTrigger: { trigger: stage, start: "top 80%", once: true } })
		.to(boxes, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "ease1", stagger: { each: .08, from: "center" } }, 0)
		.to(photos, { scale: 1, duration: 1.6, ease: "ease1", stagger: { each: .08, from: "center" }, clearProps: "transform" }, 0);

	// 2) the grow + split, desktop only
	gsap.matchMedia().add("(min-width: 1200px)", function () {
		area.classList.add("is-anim");

		// where the photo stops: right of the card plus the 12px seams
		var split = function () { return (contact.offsetLeft + contact.offsetWidth + 12) / stage.offsetWidth * 100; };

		var tl = gsap.timeline({
			scrollTrigger: {
				trigger: pin,
				start: "top top",
				end: function () { return "+=" + window.innerHeight * 2.6; },
				pin: true,
				scrub: 1,
				invalidateOnRefresh: true,
				refreshPriority: 1
			}
		});

		// every step is a fromTo with its own objects, so a refresh can't re-record a mid-scroll state as a start
		tl.fromTo(hero, { left: "33.333%", top: "33.544%", width: "33.4375%", height: "33.228%" },
			{ left: "0%", top: "0%", width: "100%", height: "100%", duration: 1, ease: "power2.inOut" }, 0);
		// side tiles are pushed out at the hero's pace: left/right columns sideways, middle ones up/down
		var push = { "is-1": [-104, 0], "is-2": [-104, 0], "is-6": [104, 0], "is-7": [104, 0], "is-3": [0, -104], "is-5": [0, 104] };
		tiles.forEach(function (tile) {
			var d = push[Object.keys(push).filter(function (k) { return tile.classList.contains(k); })[0]] || [0, 0];
			tl.fromTo(tile, { xPercent: 0, yPercent: 0 }, { xPercent: d[0], yPercent: d[1], duration: 1, ease: "power2.inOut" }, 0);
		});
		tl
			.fromTo(hero, { left: "0%", width: "100%" },
				{ left: function () { return split() + "%"; }, width: function () { return (100 - split()) + "%"; }, duration: 1, ease: "power2.inOut", immediateRender: false }, 1.6)
			.fromTo(contact, { xPercent: -110 }, { xPercent: 0, duration: 1, ease: "power2.inOut" }, 1.6);

		ScrollTrigger.sort();
		ScrollTrigger.refresh();

		return function () {
			area.classList.remove("is-anim");
			gsap.set([hero, contact].concat(Array.prototype.slice.call(tiles)), { clearProps: "left,top,width,height,opacity,transform" });
		};
	});
}

nsGallery1();


// testimonial-1 — ≥1200, scrubbed while the card stage sticks mid-screen: each card rises in tilted and blurred onto the stack
function nsTestimonial1() {
	var wrap = document.querySelector(".ns-testimonial-1-wrap");
	if (!wrap || prefersReducedMotion()) return;
	var stage = wrap.querySelector(".ns-testimonial-1-cards");
	var cards = wrap.querySelectorAll(".ns-testimonial-1-card");
	if (cards.length < 2) return;
	var stickTop = function () { return parseFloat(getComputedStyle(stage).top) || 0; };

	gsap.matchMedia().add("(min-width: 1200px)", function () {
		// a screen of scroll per extra card; the stage sticks through it
		wrap.classList.add("is-scroll");

		var tl = gsap.timeline({
			scrollTrigger: {
				trigger: wrap,
				start: function () { return "top " + stickTop() + "px"; },
				end: function () { return "bottom " + (stickTop() + stage.offsetHeight) + "px"; },
				scrub: .8,
				invalidateOnRefresh: true
			}
		});

		// fully opaque, each card rises from just under the screen's bottom edge onto the cards already there
		var below = function () { return window.innerHeight - stickTop(); };
		for (var i = 1; i < cards.length; i++) {
			tl.fromTo(cards[i], { rotateX: -30, rotateY: 10, rotateZ: -2, y: below, filter: "blur(10px)" },
				{ rotateX: 0, rotateY: 0, rotateZ: 0, y: 0, filter: "blur(0px)", duration: 1, ease: "none" }, i - 1);
		}

		// empty tail for the extra 40vh (a card = 1 per screen): the full stack holds before the section scrolls away
		tl.to({}, { duration: .4 });

		// the wrap just grew three screens taller: re-measure every trigger below it
		ScrollTrigger.refresh();

		return function () {
			wrap.classList.remove("is-scroll");
			gsap.set(cards, { clearProps: "transform,filter" });
		};
	});
}

nsTestimonial1();

// service-2 — a name (hover / click) shows its card; the ruler's long tick slides to it, snapped to the 17px tick grid.
// ≥1200 it's scroll-driven instead: the section pins, each step slides the next card in from the bottom-right corner (advero)
// while the tick and the lit name step down the list (voicecall)
function nsService2() {
	document.querySelectorAll(".ns-service-2-area").forEach(function (area) {
		var wrap = area.querySelector(".ns-service-2-wrap");
		var tabs = area.querySelectorAll(".ns-service-2-tab");
		var box = area.querySelector(".ns-service-2-cards");
		var cards = area.querySelectorAll(".ns-service-2-card");
		var ruler = area.querySelector(".ns-service-2-ruler");
		var mark = area.querySelector(".ns-service-2-ruler-mark");
		var scrolling = null;
		var current = -1;

		var moveMark = function (tab) {
			if (!ruler || !ruler.offsetParent) return;
			var r = tab.getBoundingClientRect();
			var y = r.top + r.height / 2 - ruler.getBoundingClientRect().top;
			mark.style.transform = "translateY(" + (Math.round(y / 17) * 17 - 51) + "px)";
		};

		var activate = function (i) {
			current = i;
			tabs.forEach(function (t, k) { t.classList.toggle("is-active", k === i); });
			cards.forEach(function (c, k) { c.classList.toggle("is-active", k === i); });
			moveMark(tabs[i]);
		};

		tabs.forEach(function (tab, i) {
			tab.addEventListener("mouseenter", function () { if (!scrolling) activate(i); });
			tab.addEventListener("click", function () {
				if (!scrolling) return activate(i);
				// scroll to that name's step (mid-hold), the timeline does the rest
				var st = scrolling.scrollTrigger;
				var y = st.start + (st.end - st.start) * i / (cards.length - 1);
				if (window.nsLenis) window.nsLenis.scrollTo(y, { duration: 1.2 });
				else window.scrollTo({ top: y, behavior: "smooth" });
			});
		});

		var start = Array.prototype.findIndex.call(tabs, function (t) { return t.classList.contains("is-active"); });
		activate(start < 0 ? 0 : start);

		if (wrap && box && cards.length > 1 && !prefersReducedMotion()) {
			gsap.matchMedia().add("(min-width: 1200px)", function () {
				var steps = cards.length - 1;
				box.classList.add("is-scroll");
				activate(0);

				// card i waits i corners down-right; each step moves the whole run one card up-left
				cards.forEach(function (c, i) { gsap.set(c, { xPercent: 100 * i, yPercent: 100 * i }); });

				scrolling = gsap.timeline({
					scrollTrigger: {
						// the whole section pins (its side shapes with it); one taller than the screen pins once its bottom is in
						trigger: area,
						start: function () { return area.offsetHeight <= window.innerHeight ? "center center" : "bottom bottom"; },
						end: function () { return "+=" + window.innerHeight * .7 * steps; },
						pin: true,
						scrub: .8,
						invalidateOnRefresh: true,
						onUpdate: function (self) {
							var i = Math.round(self.progress * steps);
							if (i !== current) activate(i);
						}
					}
				});

				// a step = a short hold, the slide, a short hold
				for (var k = 1; k <= steps; k++) {
					cards.forEach(function (c, i) {
						scrolling.to(c, { xPercent: 100 * (i - k), yPercent: 100 * (i - k), duration: .6, ease: "power2.inOut" }, (k - 1) + .2);
					});
				}
				scrolling.to({}, { duration: .2 }, steps - .2);

				return function () {
					scrolling = null;
					box.classList.remove("is-scroll");
					gsap.set(cards, { clearProps: "transform" });
				};
			});
		}

		// fonts and the title split move the list after the first pass, so place the tick again then
		var replace = function () { moveMark(area.querySelector(".ns-service-2-tab.is-active") || tabs[0]); };
		window.addEventListener("resize", replace);
		window.addEventListener("load", replace);
		if (document.fonts) document.fonts.ready.then(replace);
		ScrollTrigger.addEventListener("refresh", replace);
	});
}
nsService2();

// home 2 button (.ns-pr-btn-2) — the tile spins a full turn and dips to half size; hover out spins it back the same way
function nsPrBtn2() {
	document.querySelectorAll(".ns-pr-btn-2").forEach(function (btn) {
		var bg = btn.querySelector(".icon-bg");
		if (!bg) return;
		gsap.set(bg, { transformOrigin: "50% 50%" });

		var spin = function (to) {
			gsap.killTweensOf(bg);
			gsap.timeline()
				.to(bg, { rotation: to, duration: 1.1, ease: "expo.out" }, 0)
				.to(bg, { scale: .5, duration: .35, ease: "power2.out" }, 0)
				.to(bg, { scale: 1, duration: .8, ease: "expo.out" }, .35);
		};

		btn.addEventListener("mouseenter", function () { spin(360); });
		btn.addEventListener("mouseleave", function () { spin(0); });
	});
}

nsPrBtn2();

// portfolio-2 — a card folds down from its top edge (-90deg) as it comes in, tips back 45deg from its bottom edge as it
// leaves (scrubbed); its photo eases in from 1.1 once. 1200+ only, static below
function nsPortfolio2() {
	var items = document.querySelectorAll(".ns-portfolio-2-item");
	if (!items.length || prefersReducedMotion()) return;

	gsap.matchMedia().add("(min-width: 1200px)", function () {
		items.forEach(function (item) {
			gsap.from(item.querySelector(".ns-portfolio-2-card-img img"), {
				scale: 1.1,
				duration: 1.4,
				ease: "power3.out",
				scrollTrigger: { trigger: item, start: "top 70%", once: true },
			});

			// the fold spans the first .5 of 1.77, the tip-back the last .5 (reference timing). Each tween states its hinge
			// on both ends, or scrubbing back hands the fold the bottom hinge and it swings out at the viewer
			var hingeTop = { transformOrigin: "50% 0%", transformPerspective: window.innerHeight };
			var hingeBottom = { transformOrigin: "50% 100%", transformPerspective: window.innerHeight };

			gsap.timeline({
				scrollTrigger: { trigger: item, start: "top 70%", end: "bottom top", scrub: .8, invalidateOnRefresh: true },
			})
			.fromTo(item, Object.assign({ rotationX: -90 }, hingeTop),
				Object.assign({ rotationX: 0, duration: .5, ease: "none" }, hingeTop), 0)
			.fromTo(item, Object.assign({ rotationX: 0 }, hingeBottom),
				Object.assign({ rotationX: 45, duration: .5, ease: "none", immediateRender: false }, hingeBottom), 1.27);
		});

		return function () {
			gsap.set(items, { clearProps: "transform,transformOrigin" });
		};
	});
}
nsPortfolio2();

// video-2 — 1200+: the stage sticks; from 20% to 60% of the scroll the photo grows from 480 x 235 to the screen (less 20
// a side) and settles from 1.4, its button rising in from 35%; the rest holds (elavate cta timing)
function nsVideo2() {
	var area = document.querySelector(".ns-video-2-area");
	if (!area || prefersReducedMotion()) return;

	var wrap = area.querySelector(".ns-video-2-wrap");
	var box = area.querySelector(".ns-video-2-box");
	var img = area.querySelector(".ns-video-2-media img");
	var btn = area.querySelector(".ns-video-2-btn");

	gsap.matchMedia().add("(min-width: 1200px)", function () {
		area.classList.add("is-scroll");
		gsap.set(btn, { xPercent: -50, yPercent: -50, x: 0, y: 0 });

		gsap.timeline({
			scrollTrigger: { trigger: wrap, start: "top top", end: "bottom bottom", scrub: .8, invalidateOnRefresh: true },
		})
		.fromTo(box, { width: 480, height: 235 }, {
			width: function () { return window.innerWidth - 40; },
			height: function () { return window.innerHeight - 40; },
			duration: .4, ease: "none",
		}, .2)
		.fromTo(img, { scale: 1.4 }, { scale: 1, duration: .4, ease: "none" }, .2)
		.fromTo(btn, { autoAlpha: 0, y: 100 }, { autoAlpha: 1, y: 0, duration: .25, ease: "none" }, .35)
		.to({}, { duration: .4 }, .6);

		ScrollTrigger.refresh();

		return function () {
			area.classList.remove("is-scroll");
			gsap.set([box, img, btn], { clearProps: "width,height,transform,opacity,visibility" });
		};
	});
}
nsVideo2();

// testimonial-2 — a thumb click (or every 6s) swaps the photo, the quote and the active bar
function nsTestimonial2() {
	var wrap = document.querySelector(".ns-testimonial-2-wrap");
	if (!wrap) return;

	var thumbs = wrap.querySelectorAll(".ns-testimonial-2-thumb");
	var groups = [thumbs, wrap.querySelectorAll(".ns-testimonial-2-bars span"),
		wrap.querySelectorAll(".ns-testimonial-2-photo-item"), wrap.querySelectorAll(".ns-testimonial-2-slide")];
	var current = 0;
	var timer;

	var show = function (i) {
		current = i;
		groups.forEach(function (list) {
			list.forEach(function (el, j) { el.classList.toggle("is-active", j === i); });
		});
	};

	var play = function () {
		clearInterval(timer);
		if (prefersReducedMotion()) return;
		timer = setInterval(function () { show((current + 1) % thumbs.length); }, 6000);
	};

	thumbs.forEach(function (thumb, i) {
		thumb.addEventListener("click", function () {
			show(i);
			play();
		});
	});

	play();
}
nsTestimonial2();

// faq-2 — a question opens its row and closes the open one; clicking the open one closes it
function nsFaq2() {
	var items = document.querySelectorAll(".ns-faq-2-item");

	items.forEach(function (item) {
		item.querySelector(".ns-faq-2-question").addEventListener("click", function () {
			var open = !item.classList.contains("is-open");
			items.forEach(function (other) {
				other.classList.toggle("is-open", open && other === item);
				other.querySelector(".ns-faq-2-question").setAttribute("aria-expanded", open && other === item);
			});
		});
	});
}
nsFaq2();

// footer-2 word — rises 40% while a mask opens from its foot, once, as the footer comes in
function nsFooter2Word() {
	var word = document.querySelector(".ns-footer-2-word");
	if (!word || prefersReducedMotion()) return;

	gsap.fromTo(word,
		{ yPercent: 40, opacity: 0, clipPath: "inset(100% 0% 0% 0%)" },
		{
			yPercent: 0,
			opacity: 1,
			clipPath: "inset(0% 0% 0% 0%)",
			duration: 1.6,
			ease: "ease1",
			scrollTrigger: { trigger: ".ns-footer-2-area", start: "top 80%", once: true },
		}
	);
}
nsFooter2Word();

// cta-2 — 1200+: the stage sticks; one by one the cards leave the stack in an arc, tilting on the way, and land scattered
// round the running title (scrubbed), then hold. Static below
function nsCta2() {
	var area = document.querySelector(".ns-cta-2-area");
	if (!area || prefersReducedMotion()) return;

	var wrap = area.querySelector(".ns-cta-2-wrap");
	var stage = area.querySelector(".ns-cta-2-stage");
	var cards = gsap.utils.toArray(area.querySelectorAll(".ns-cta-2-card"));

	// where each card lands: centre x / y (share of the stage), scale, angle
	var spots = [
		[.733, .75, .8, 7.5], [.606, .225, .62, -5], [.185, .765, .74, 12], [.856, .15, .5, 23],
		[.088, .18, .56, -18], [.328, .135, .44, 11], [.464, .83, .5, -19], [.922, .845, .43, -13]
	];

	gsap.matchMedia().add("(min-width: 1200px)", function () {
		var w, h;
		var states = cards.map(function (card) { return { p: 0, from: gsap.getProperty(card, "rotation") }; });

		var draw = function (i) {
			var s = states[i], to = spots[i], p = s.p, q = 1 - p;
			var x = (to[0] - .5) * w, y = (to[1] - .5) * h, lift = h * .21;
			var side = x < 0 ? -1 : 1, swing = Math.sin(Math.PI * p);

			// cubic bezier: straight up out of the stack, then down onto the spot from above
			gsap.set(cards[i], {
				x: 3 * q * p * p * (x + side * w * .02) + p * p * p * x,
				y: -3 * q * q * p * lift + 3 * q * p * p * (y - lift) + p * p * p * y,
				rotation: s.from * q + to[3] * p + side * 38 * swing,
				scale: q + to[2] * p + .1 * swing
			});
		};

		var measure = function () {
			w = stage.offsetWidth;
			h = stage.offsetHeight;
			cards.forEach(function (card, i) { draw(i); });
		};

		area.classList.add("is-scroll");
		measure();

		var tl = gsap.timeline({
			scrollTrigger: { trigger: wrap, start: "top top", end: "bottom bottom", scrub: .8, onRefresh: measure }
		});
		states.forEach(function (s, i) {
			tl.to(s, { p: 1, duration: 1, ease: "sine.inOut", onUpdate: draw, onUpdateParams: [i] }, .1 + i * .21);
		});
		tl.to({}, { duration: .6 });

		ScrollTrigger.refresh();

		return function () {
			area.classList.remove("is-scroll");
			gsap.set(cards, { clearProps: "transform" });
		};
	});
}
nsCta2();

// footer-1 brand — the letters rise one by one on scroll
function nsFooter1Brand() {
	var el = document.querySelector(".ns-footer-1-brand");
	if (!el || prefersReducedMotion()) return;
	var chars = new SplitText(el.querySelector(".ns-footer-1-brand-word"), { type: "chars" }).chars;
	gsap.fromTo(chars, { yPercent: 110, opacity: 0 }, {
		yPercent: 0, opacity: 1, duration: 1.2, stagger: .06, ease: "ease1",
		scrollTrigger: { trigger: el, start: "top 85%", once: true }
	});
}
nsFooter1Brand();


/*
	page lifecycle
*/
// client-1 tint + team-1 / counter-1 bottom lines — glow in once scrolled into view (css: is-inview)
function nsClient1Glow() {
	// team-1 + counter-1 glow on their bottom line, so they wait for the section bottom
	document.querySelectorAll(".ns-client-1-area, .ns-team-1-area, .ns-counter-1-area").forEach(function (el) {
		ScrollTrigger.create({
			trigger: el,
			start: el.classList.contains("ns-client-1-area") ? "top 85%" : "bottom 95%",
			once: true,
			onEnter: function () {
				el.classList.add("is-inview");
			}
		});
	});
}

// about-1 — each card opens like a curtain from its bottom edge, left to right, while its icon + copy slide up inside (ease1)
function nsAbout1Features() {
	if (prefersReducedMotion()) return;

	document.querySelectorAll(".ns-about-1-features").forEach(function (wrap) {
		var cards = wrap.querySelectorAll(".ns-about-1-feature");
		var inner = wrap.querySelectorAll(".ns-about-1-feature-icon, .ns-about-1-feature-body");

		gsap.set(cards, { clipPath: "inset(100% 0% 0% 0% round 16px)" });
		gsap.set(inner, { opacity: 0, y: 40 });

		gsap.timeline({
			scrollTrigger: { trigger: wrap, start: "top 85%", once: true },
			onComplete: function () {
				gsap.set(cards, { clearProps: "clipPath" });
				gsap.set(inner, { clearProps: "transform,opacity" });
			}
		})
			.to(cards, { clipPath: "inset(0% 0% 0% 0% round 16px)", duration: 1.3, stagger: .18, ease: "ease1" }, 0)
			.to(inner, { opacity: 1, y: 0, duration: 1.1, stagger: .09, ease: "ease1" }, .25);
	});
}

function afterPreloader() {
	if (nsHero1) nsHero1.start();
	if (nsHero2) nsHero2.start();

	// set up after the preloader so a band already on screen still plays its glow
	nsClient1Glow();
	nsAbout1Features();

	// titles that waited behind the preloader (main-common.js) come in
	(window.waTextEffectWaiting || []).forEach(function (tl) {
		tl.play();
	});
}

function afterPageLoad() {
	if ($(".wow").length) {
		new WOW({
			boxClass: "wow",
			animateClass: "animated",
			offset: 100,
			mobile: true,
			live: true
		}).init();
	}
}

window.addEventListener("load", function () {

	ScrollTrigger.refresh();

	if (nsPreloader) {
		nsPreloader.done();
	} else {
		afterPreloader();
	}

	afterPageLoad();
});

})(jQuery);
