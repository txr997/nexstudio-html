/*
	Template Name: Nexstudio - Digital Agency HTML Template
	Author: https://themexriver.com/
	Version: 1.0
*/


(function ($) {
"use strict";


// 	lenis-smooth-scroll-activation
const nsExpoOut = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));
const lenis = new Lenis({
	lerp: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : .085,
	orientation: 'vertical',
	wheelMultiplier: .9,
	touchMultiplier: 1.4,
	smoothWheel: true,
});

// one clock for lenis + gsap so ScrollTrigger scenes move in step with the scroll
window.nsLenis = lenis; // main.js scrolls to a step with it (service-2 names)
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

$('a[href^="#"]').on('click', function (e) {
	e.preventDefault();
	const href = this.getAttribute('href');
	if (href.length < 2) return;

	const target = $(href);
	if (target.length) {
		lenis.scrollTo(target[0], {
			duration: 1.6,
			easing: nsExpoOut,
		});
	}
});


CustomEase.create("ease1", "0.16,1,0.3,1");
gsap.registerPlugin(
	ScrollTrigger,
	CustomEase,
	SplitText
);
gsap.config({
	nullTargetWarn: false,
});

// sticky-header-function
function waStickyHeader() {
    var $window = $(window);
    var lastScrollTop = 0;
    var $header = $('.wa_sticky_header');
    var headerHeight = $header.outerHeight() + 30;

    $window.scroll(function () {
      var windowTop = $window.scrollTop();

      if (windowTop >= headerHeight) {
        $header.addClass('wa_sticky');
      } else {
        $header.removeClass('wa_sticky');
        $header.removeClass('wa_sticky_show');
      }

      if ($header.hasClass('wa_sticky')) {
        if (windowTop < lastScrollTop) {
          $header.addClass('wa_sticky_show');
        } else {
          $header.removeClass('wa_sticky_show');
        }
      }

      lastScrollTop = windowTop;
    });
}
waStickyHeader();


// wa_countdown: data-wa-countdown="2026-12-31T23:59:59" fills the [data-unit] days / hours / minutes / seconds
function waCountdown() {
    $('.wa_countdown').each(function () {
        var $box = $(this);
        var end = new Date($box.data('wa-countdown')).getTime();
        if (isNaN(end)) return;

        var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
        var tick = function () {
            var left = Math.max(0, Math.floor((end - Date.now()) / 1000));
            $box.find('[data-unit="days"]').text(pad(Math.floor(left / 86400)));
            $box.find('[data-unit="hours"]').text(pad(Math.floor(left % 86400 / 3600)));
            $box.find('[data-unit="minutes"]').text(pad(Math.floor(left % 3600 / 60)));
            $box.find('[data-unit="seconds"]').text(pad(left % 60));
        };

        tick();
        setInterval(tick, 1000);
    });
}
waCountdown();




// 	offcanvas-function
$('.offcanvas_toggle').on('click', function() {
    $('.wa-overly, .offcanvas_box_active').addClass('active');
});

$('.wa-overly, .offcanvas_box_close').on('click', function() {
    $('.offcanvas_box_active').removeClass('active');
    $('.wa-overly').removeClass('active');
});

$(document).on('keydown', function(event) {
    if (event.key === 'Escape') {
        $('.offcanvas_box_active').removeClass('active');
        $('.wa-overly').removeClass('active');
    }
});

$('.offcanvas_box_active a').on('click', function() {
    $('.offcanvas_box_active').removeClass('active'); 
    $('.wa-overly').removeClass('active'); 
});




/* 
	mobile menu dropdown function
*/
jQuery(".mobile-main-navigation li.dropdown").append(
  '<span class="dropdown-btn"><i class="flaticon flaticon-add"></i></span>'
);
jQuery(".mobile-main-navigation li .dropdown-btn").on("click", function () {
  const $btn = jQuery(this);
  const $dropdownMenu = $btn.parent().find("> .dropdown-menu");

  if ($btn.hasClass("active")) {
    $btn.removeClass("active");
    $dropdownMenu.removeClass("active").slideUp();
  } else {
    const $parentUl = $btn.closest("ul");
    $parentUl.find(".dropdown-btn.active").removeClass("active");
    $parentUl.find(".dropdown-menu.active").removeClass("active").slideUp();

    // Open this one
    $btn.addClass("active");
    $dropdownMenu.addClass("active").slideDown();
  }
});


// search-popup-function
$('.search_btn_toggle').on('click', function() {
    $('.wa-overly, .search_box_active').addClass('active');
});

$('.wa-overly, .search_box_close').on('click', function() {
    $('.search_box_active').removeClass('active');
    $('.wa-overly').removeClass('active');
});

$(document).on('keydown', function(event) {
    if (event.key === 'Escape') {
        $('.search_box_active').removeClass('active');
        $('.wa-overly').removeClass('active');
    }
});


// current-year-function
if ($('.wa_current_year').length) {
    const currentYear = new Date().getFullYear();
    $('.wa_current_year').text(currentYear);
}


// marquee-activation
$('.wa_marquee').each(function () {

	let $this = $(this);

	let speed = $this.data('speed') || 20;
	let direction = $this.data('direction') || 'left';
	let pauseOnHover = $this.data('pause');

	if (pauseOnHover === undefined) {
		pauseOnHover = false;
	}

	$this.marquee({
		speed: speed,
		gap: 0,
		delayBeforeStart: 0,
		startVisible: true,
		direction: direction,
		duplicated: true,
		pauseOnHover: pauseOnHover,
	});

});

// marquee-down-top
if ($(".wa_marquee_down_top").length) {
  document.querySelectorAll(".wa_marquee_down_top").forEach((waMarqueeTop) => {
    const waMarqueeClone = waMarqueeTop.cloneNode(true);
    waMarqueeTop.parentNode.appendChild(waMarqueeClone);

    const waMarqueeTotalHeight = waMarqueeTop.offsetHeight;

    gsap.to([waMarqueeTop, waMarqueeClone], {
      y: `-${waMarqueeTotalHeight}px`,
      ease: "none",
      duration: 40,
      repeat: -1,
      modifiers: {
        y: gsap.utils.unitize((waY) => parseFloat(waY) % waMarqueeTotalHeight),
      },
    });
  });
}


// marquee-top-down
if ($(".wa_marquee_top_down").length) { 
	const waMarqueeTopDown = document.querySelector('.wa_marquee_top_down');
	const waMarqueeTopDownClone = waMarqueeTopDown.cloneNode(true);
	waMarqueeTopDown.parentNode.appendChild(waMarqueeTopDownClone);
	
	const waMarqueeTopDownHeight = waMarqueeTopDown.offsetHeight;
	
	gsap.to(".wa_marquee_top_down", {
	  y: `${waMarqueeTopDownHeight}px`, 
	  ease: "none",
	  duration: 40,
	  repeat: -1,
	  modifiers: {
		y: gsap.utils.unitize(waY => parseFloat(waY) % waMarqueeTopDownHeight)
	  }
	});
}



// faqs-active-class
$(document).on('click', '.wa_accordion_item', function () {

	if ($(this).hasClass('active')) {
		$(this).removeClass('active');
	} else {
		$(this).addClass('active').siblings().removeClass('active');
	}

});


// placeholder-typing
document.querySelectorAll(".wa_placeholder").forEach(waPlaceholderInput => {
	const waPlaceholderText = waPlaceholderInput.placeholder; 
	const waStartDelay = waPlaceholderInput.dataset.startDelay ? parseInt(waPlaceholderInput.dataset.startDelay) : 0; 
	let waPlaceholderIndex = 0;
	waPlaceholderInput.placeholder = "";

	const waPlaceholderObserver = new IntersectionObserver(entries => {
		entries.forEach(entry => {
			if (entry.isIntersecting) {
				waPlaceholderType();
				waPlaceholderObserver.unobserve(waPlaceholderInput);
			}
		});
	}, { threshold: 0.5 });

	setTimeout(() => {
		waPlaceholderObserver.observe(waPlaceholderInput);
	}, waStartDelay);

	function waPlaceholderType() {
		if (waPlaceholderIndex < waPlaceholderText.length) {
			waPlaceholderInput.placeholder += waPlaceholderText.charAt(waPlaceholderIndex);
			waPlaceholderIndex++;
			setTimeout(waPlaceholderType, 70); 
		}
	}
});

// bootstrap-tooltip-activation
$(function () {
	$('[data-toggle="tooltip"]').tooltip()
})

// back-to-top-button-function
if ($('.wa_backToTop').length) {
    var scrollTopbtn = document.querySelector('.wa_backToTop');
    var offset = 500; 
    var duration = 1000; 

    $(window).on('scroll', function () {
        if ($(this).scrollTop() > offset) {
            $(scrollTopbtn).addClass('active');
        } else {
            $(scrollTopbtn).removeClass('active');
        }
    });

    $(scrollTopbtn).on('click', function (event) {
        event.preventDefault();

        // css has `scroll-behavior: smooth`, which delays every scrollTop we set
        // during the animation, so turn it off while we drive the scroll ourselves
        var rootEl = document.documentElement;
        var prevScrollBehavior = rootEl.style.scrollBehavior;
        rootEl.style.scrollBehavior = 'auto';

        $('html, body').stop(true);

        var startY = window.pageYOffset || rootEl.scrollTop;
        var startTime = null;

        function waScrollStep(now) {
            if (startTime === null) startTime = now;
            var progress = Math.min((now - startTime) / duration, 1);
            // easeOutCubic: moves immediately on click, then eases into the top
            var eased = 1 - Math.pow(1 - progress, 3);

            window.scrollTo(0, Math.round(startY * (1 - eased)));

            if (progress < 1) {
                requestAnimationFrame(waScrollStep);
            } else {
                rootEl.style.scrollBehavior = prevScrollBehavior;
            }
        }

        requestAnimationFrame(waScrollStep);
    });
}

// popup-video-activation
if($('.popup_video').length) {
	$('.popup_video').magnificPopup({
		type: 'iframe'
	});
}

// popup-image-activation
if($('.popup_img').length) {
	$('.popup_img').magnificPopup({
		type: 'image',
		gallery: {
			enabled: true,
		},
	});
}


// nice-selector-activation
if($('.nice-select').length) {
	$('.nice-select select').niceSelect();
}


// background-image-function
$("[data-background]").each(function(){
	$(this).css("background-image","url("+$(this).attr("data-background") + ") ")
})

// data-mask-image
$('[data-mask-image]').each(function() {
    $(this).css({
        'mask-image': 'url('+ $(this).attr('data-mask-image') + ')',
        '-webkit-mask-image': 'url('+ $(this).attr('data-mask-image') + ')'
    });
});



// odomater-activation
$('.odometer').appear(function () {
    var $this = $(this); 
    var countNumber = $this.attr("data-count");
    $this.html(countNumber);
});


// current-year-function
if ($('.wa_current_year').length) {
    const currentYear = new Date().getFullYear();
    $('.wa_current_year').text(currentYear);
}

// get-height
if ($(".wa_height_set").length) { 
	const wa_height_set = document.querySelector('.wa_height_set');
	const wa_height_get = document.querySelector('.wa_height_get');
	function setDynamicHeight() {
	if (wa_height_get && wa_height_set) {
		wa_height_set.style.height = wa_height_get.offsetHeight + 'px';
	}
	}
	setDynamicHeight();
	window.addEventListener('resize', setDynamicHeight);
}


if ($(".wa_cursor_magnetic_1").length) {
    var waMagnets3 = document.querySelectorAll('.wa_cursor_magnetic_1');
    var waStrength3 = 100;

    waMagnets3.forEach((magnet) => {
        magnet.addEventListener('mousemove', moveMagnet3);
        magnet.addEventListener('mouseout', function(event) {
            const innerElements = event.currentTarget.querySelectorAll('.wa_cursor_magnetic_1_elm');
            innerElements.forEach((elm) => {
                gsap.to(elm, {
                    x: 0,
                    y: 0,
                    duration: 1,
                    ease: "elastic.out(1, 0.3)"
                });
            });
        });
    });

    function moveMagnet3(event) {
        var magnetButton = event.currentTarget;
        var bounding = magnetButton.getBoundingClientRect();
        const innerElements = magnetButton.querySelectorAll('.wa_cursor_magnetic_1_elm');

        const xMove = (((event.clientX - bounding.left) / magnetButton.offsetWidth) - 0.5) * waStrength3;
        const yMove = (((event.clientY - bounding.top) / magnetButton.offsetHeight) - 0.5) * waStrength3;

        innerElements.forEach((elm) => {
            gsap.to(elm, {
                x: xMove,
                y: yMove,
                duration: 1,
                ease: "elastic.out(1, 0.3)"
            });
        });
    }
}

if ($(".wa_cursor_magnetic_2").length) {
    var waMagnets4 = document.querySelectorAll('.wa_cursor_magnetic_2');
	// data-strength="100"
    waMagnets4.forEach((magnet) => {
        magnet.addEventListener('mousemove', moveMagnet4);
        magnet.addEventListener('mouseout', function(event) {
            const innerElements = event.currentTarget.querySelectorAll('.wa_cursor_magnetic_2_elm');
            innerElements.forEach((elm) => {
                gsap.to(elm, {
                    x: 0,
                    y: 0,
                    duration: 1,
                    ease: "elastic.out(1, 0.3)"
                });
            });
        });
    });

    function moveMagnet4(event) {
        var magnetButton = event.currentTarget;
        var bounding = magnetButton.getBoundingClientRect();
        const innerElements = magnetButton.querySelectorAll('.wa_cursor_magnetic_2_elm');

        var waStrength4 = parseFloat(magnetButton.dataset.strength) || 100;

        const xMove = (((event.clientX - bounding.left) / magnetButton.offsetWidth) - 0.5) * waStrength4;
        const yMove = (((event.clientY - bounding.top) / magnetButton.offsetHeight) - 0.5) * waStrength4;

        innerElements.forEach((elm) => {
            gsap.to(elm, {
                x: xMove,
                y: yMove,
                duration: 1,
                ease: "elastic.out(1, 0.3)"
            });
        });
    }
}



// progress-animation
const wa_progress_ani = document.querySelectorAll('.wa_progress_ani');
wa_progress_ani.forEach((elm) => {
	gsap.from(elm, {
		width: "0",
		duration: 2,
		ease: "power1.inOut",

		scrollTrigger: {
			trigger: elm,
			start: "top 90%",   
			toggleActions: "play none none none",
		}
	});
});


// hover-toggle-class
if($(".wa_hover_class_toggle").length) {
    const wa_hover_class = document.querySelectorAll(".wa_hover_class_toggle");
    const defaultActive = document.querySelector(".wa_hover_class_toggle.active");
    wa_hover_class.forEach(card => {
        card.addEventListener("mouseenter", function () {
            wa_hover_class.forEach(c => c.classList.remove("active"));
            this.classList.add("active");
        });
        card.addEventListener("mouseleave", function () {
            wa_hover_class.forEach(c => c.classList.remove("active"));
            if (defaultActive) {
                defaultActive.classList.add("active");
            }

        });
    });
};

// hover-toggle-class for .wa_hover_class_toggle2
if($(".wa_hover_class_toggle2").length) {
    const wa_hover_class2 = document.querySelectorAll(".wa_hover_class_toggle2");
    const defaultActive2 = document.querySelector(".wa_hover_class_toggle2.active");
    wa_hover_class2.forEach(card => {
        card.addEventListener("mouseenter", function () {
            wa_hover_class2.forEach(c => c.classList.remove("active"));
            this.classList.add("active");
        });
        card.addEventListener("mouseleave", function () {
            wa_hover_class2.forEach(c => c.classList.remove("active"));
            if (defaultActive2) {
                defaultActive2.classList.add("active");
            }

        });
    });
};

// hover-toggle-class for .wa_hover_class_toggle3
if($(".wa_hover_class_toggle3").length) {
    const wa_hover_class3 = document.querySelectorAll(".wa_hover_class_toggle3");
    const defaultActive3 = document.querySelector(".wa_hover_class_toggle3.active");
    wa_hover_class3.forEach(card => {
        card.addEventListener("mouseenter", function () {
            wa_hover_class3.forEach(c => c.classList.remove("active"));
            this.classList.add("active");
        });
        card.addEventListener("mouseleave", function () {
            wa_hover_class3.forEach(c => c.classList.remove("active"));
            if (defaultActive3) {
                defaultActive3.classList.add("active");
            }

        });
    });
};


// wa-bg-parallax
gsap.utils.toArray(".wa_parallax_bg").forEach(element => {
	gsap.fromTo(
		element,
		{ backgroundPosition: "50% 0%" }, 
		{ 
			backgroundPosition: "50% 100%", 
			ease: "none",
			scrollTrigger: {
				trigger: element,
				scrub: 1,    
				markers: false,  
			},
		}
	);
});

// wa-parallax-img
gsap.utils.toArray(".wa_parallax_img").forEach(element => {
	gsap.fromTo(
		element,
		{ objectPosition: "50% 110%" }, 
		{ 
			objectPosition: "50% 0%", 
			ease: "none",
			scrollTrigger: {
				trigger: element,
				scrub: true,    
				markers: false,     
			},
		}
	);
});

// wa_zoomOut_img
gsap.utils.toArray(".wa_zoomOut_img").forEach(wa_zoomOut_img => {
	gsap.fromTo(
		wa_zoomOut_img,
		{ scale: 1.15 }, 
		{ 
			scale: 1, 
			ease: "power1.inOut",
			duration: .5,
			scrollTrigger: {
				trigger: wa_zoomOut_img,
				start: "top 70%",
				markers: false,     
			},
		}
	);
});

	

// wa_text_effect
// the text tips up around its horizontal axis (rotationX) while a soft mask edge wipes over it from left to right,
// a mask instead of a coloured cover so it fits any background
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
	const waTextEffects = [];
	// a title with data-wa-text-wait stays parked and does not play on its own (the hero sits behind the preloader),
	// afterPreloader in main.js plays these
	window.waTextEffectWaiting = [];

	gsap.utils.toArray(".wa_text_effect").forEach(function (waTextEffect) {

		waTextEffect.classList.add("wa_text_effect_parked");
		gsap.set(waTextEffect, { rotationX: 51, rotationY: -1, rotationZ: -1, skewX: 8, skewY: 2 });

		const waTextEffectWait = waTextEffect.hasAttribute("data-wa-text-wait");

		const waTextEffectTl = gsap.timeline({
			paused: waTextEffectWait,
			scrollTrigger: waTextEffectWait ? null : {
				trigger: waTextEffect,
				start: "top 88%",
				once: true,
			},
			onComplete: function () {
				waTextEffect.classList.remove("wa_text_effect_parked");
				gsap.set(waTextEffect, { clearProps: "transform" });
			},
		})
		.to(waTextEffect, { rotationX: 0, rotationY: 0, rotationZ: 0, skewX: 0, skewY: 0, duration: 2, ease: "power1.out" }, 0)
		.fromTo(waTextEffect, { "--wa-text-reveal": 6.4 }, { "--wa-text-reveal": 113, duration: 1.8, ease: "power1.out" }, 0);

		if (waTextEffectWait) {
			window.waTextEffectWaiting.push(waTextEffectTl);
		} else {
			waTextEffects.push({ el: waTextEffect, tl: waTextEffectTl });
		}
	});

	// a title that is already above its trigger line when the page loads or is measured again (a reload half-way
	// down the page) must not stay parked: play it if its trigger did not
	ScrollTrigger.addEventListener("refresh", function () {
		waTextEffects.forEach(function (item) {
			if (
				item.el.classList.contains("wa_text_effect_parked") &&
				item.tl.progress() === 0 &&
				!item.tl.isActive() &&
				item.el.getBoundingClientRect().top < window.innerHeight * 0.88
			) {
				item.tl.play();
			}
		});
	});
}


// wa_char_rise — the hero-1 title reveal for any title: letters rise out of their word's mask, tipping up from a 3d lean,
// blurred to sharp (ease1), when it scrolls into view. A .wa_char_rise_item inside (e.g. an image pill) blurs / scales in with them
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
	gsap.utils.toArray(".wa_char_rise").forEach(function (waCharRise) {

		const waCharRiseSplit = new SplitText(waCharRise, { type: "words,chars", wordsClass: "wa_char_rise_word", charsClass: "wa_char_rise_char" });
		const waCharRiseItems = waCharRise.querySelectorAll(".wa_char_rise_item");

		gsap.set(waCharRiseSplit.chars, { opacity: 0, yPercent: 110, rotateX: -75, filter: "blur(10px)", transformOrigin: "50% 100%" });
		gsap.set(waCharRiseItems, { opacity: 0, scale: .6, filter: "blur(10px)" });

		gsap.timeline({
			scrollTrigger: {
				trigger: waCharRise,
				start: "top 85%",
				once: true,
			},
			onComplete: function () {
				gsap.set(waCharRiseSplit.chars.concat(Array.from(waCharRiseItems)), { clearProps: "filter" });
			},
		})
		.to(waCharRiseSplit.chars, { opacity: 1, yPercent: 0, rotateX: 0, filter: "blur(0px)", duration: 1.4, stagger: .025, ease: "ease1" }, 0)
		.to(waCharRiseItems, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 1.4, ease: "ease1" }, .3);
	});
}


// wa_blinds_text
// a title is seen through window blinds: a mask of slats that open (wa_blinds_text_parked in _utility.scss). Only the slats move,
// the letters stand still, so nothing trembles. It plays when the title scrolls into view; data-wa-text-wait parks it for
// afterPreloader in main.js (the same list as wa_text_effect), data-wa-text-delay="0.9" (seconds) holds it back a little after that
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
	const waBlindsTexts = [];
	window.waTextEffectWaiting = window.waTextEffectWaiting || [];

	gsap.utils.toArray(".wa_blinds_text").forEach(function (waBlindsText) {

		const waBlindsTextWait = waBlindsText.hasAttribute("data-wa-text-wait");
		const waBlindsTextDelay = parseFloat(waBlindsText.getAttribute("data-wa-text-delay")) || 0;

		waBlindsText.classList.add("wa_blinds_text_parked");

		const waBlindsTextTl = gsap.timeline({
			paused: waBlindsTextWait,
			scrollTrigger: waBlindsTextWait ? null : {
				trigger: waBlindsText,
				start: "top 88%",
				once: true,
			},
			onComplete: function () {
				waBlindsText.classList.remove("wa_blinds_text_parked");
				waBlindsText.style.removeProperty("--wa-blinds-open");
			},
		})
		.fromTo(waBlindsText, { "--wa-blinds-open": "0px" }, { "--wa-blinds-open": "9px", duration: 1.1, ease: "power1.inOut" }, waBlindsTextDelay);

		if (waBlindsTextWait) {
			window.waTextEffectWaiting.push(waBlindsTextTl);
		} else {
			waBlindsTexts.push({ el: waBlindsText, tl: waBlindsTextTl });
		}
	});

	// same as wa_text_effect: a title that is already above its trigger line when the page is measured again must not stay parked
	ScrollTrigger.addEventListener("refresh", function () {
		waBlindsTexts.forEach(function (item) {
			if (
				item.el.classList.contains("wa_blinds_text_parked") &&
				item.tl.progress() === 0 &&
				!item.tl.isActive() &&
				item.el.getBoundingClientRect().top < window.innerHeight * 0.88
			) {
				item.tl.play();
			}
		});
	});
}


// wa_title_fly — a section title takes off word by word, like a plane leaving the runway; plays once on scroll
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
	gsap.utils.toArray(".wa_title_fly").forEach(function (waTitleFly) {
		const waTitleFlySplit = new SplitText(waTitleFly, { type: "words", wordsClass: "wa-fly-word" });

		gsap.from(waTitleFlySplit.words, {
			x: -48,
			y: 56,
			rotation: -7,
			opacity: 0,
			transformOrigin: "0% 100%",
			duration: 1.1,
			stagger: 0.07,
			ease: "power3.out",
			scrollTrigger: {
				trigger: waTitleFly,
				start: "top 88%",
				once: true,
			},
			// the plain text comes back, so a resize re-wraps it
			onComplete: function () {
				waTitleFlySplit.revert();
			},
		});
	});
}


// wa_parallax_elm
if($(".wa_parallax_elm").length) {
	document.addEventListener("mousemove", wa_parallax_handler);
	function wa_parallax_handler(e) {
		const items = document.querySelectorAll(".wa_parallax_elm");
	
		items.forEach((el) => {
			const speed = parseFloat(el.getAttribute("data-value")) || 0;
			const x = (e.clientX * speed) / 250;
			const y = (e.clientY * speed) / 250;
	
			el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
		});
	}
}




})(jQuery);