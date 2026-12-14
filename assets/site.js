(function () {
  var btn = document.querySelector("header button.mb");
  var header = document.querySelector("header");
  var nav = document.getElementById("site-nav");
  if (btn && header && nav) {
    btn.addEventListener("click", function () {
      var open = header.classList.toggle("nav-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && header.classList.contains("nav-open")) {
        header.classList.remove("nav-open");
        btn.setAttribute("aria-expanded", "false");
        btn.focus();
      }
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        header.classList.remove("nav-open");
        btn.setAttribute("aria-expanded", "false");
      }
    });
  }

  document.querySelectorAll(".quotes").forEach(function (el) {
    if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "0");
    if (!el.hasAttribute("role")) el.setAttribute("role", "region");
    if (!el.hasAttribute("aria-label")) el.setAttribute("aria-label", "What parents say");
    el.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") {
        el.scrollBy({ left: 280, behavior: "smooth" });
        e.preventDefault();
      } else if (e.key === "ArrowLeft") {
        el.scrollBy({ left: -280, behavior: "smooth" });
        e.preventDefault();
      }
    });
  });

  var path = location.pathname.replace(/\.html$/, "");
  if (path.length > 1 && path.endsWith("/")) path = path.slice(0, -1);
  if (path === "") path = "/";

  var noChat = {
    "/check-your-benefits": true,
    "/thank-you": true,
    "/lp-harbor-academy": true,
    "/lp-dir-floortime": true,
    "/lp-harbor-academy-thank-you": true,
    "/lp-dir-floortime-thank-you": true,
    "/fairfield-thank-you": true
  };
  if (noChat[path]) return;

  var quiet = path === "/book" || path === "/fairfield";
  var mobileQuery = window.matchMedia("(max-width: 760px)");
  var allowExpand = false;
  var loadedAt = 0;
  var sawOpen = false;

  function container() {
    return document.getElementById("chatbot-iframe-container");
  }

  function place(div) {
    var sticky = document.querySelector(".sticky");
    var stickyOn = sticky && getComputedStyle(sticky).display !== "none";
    div.style.bottom = stickyOn ? "88px" : "0";
    div.style.right = "0";
  }

  function px(value) {
    if (value == null || value === "") return 0;
    return parseInt(value, 10) || 0;
  }

  function loadFrame() {
    if (container()) return;
    var div = document.createElement("div");
    div.id = "chatbot-iframe-container";
    div.style.position = "fixed";
    div.style.right = "0";
    div.style.bottom = "0";
    div.style.width = "100px";
    div.style.height = "200px";
    div.style.maxWidth = "100%";
    div.style.zIndex = "50";
    div.style.overflow = "hidden";
    div.style.background = "transparent";
    div.style.border = "0";
    place(div);
    var iframe = document.createElement("iframe");
    iframe.id = "chatbot-iframe";
    iframe.title = "Chat with our Family Assistant";
    iframe.src = "https://chatbot.prospectconnect.ai/chatbot/6af49f743ee26ae57aba18cd";
    iframe.setAttribute("allow", "microphone");
    iframe.style.border = "0";
    iframe.style.width = "100%";
    iframe.style.height = "100%";
    iframe.style.background = "transparent";
    iframe.style.display = "block";
    div.appendChild(iframe);
    document.body.appendChild(div);
    loadedAt = Date.now();
  }

  function setBox(div, width, height) {
    div.style.width = Math.min(width, window.innerWidth) + "px";
    div.style.height = Math.min(height, Math.round(window.innerHeight * 0.86)) + "px";
    div.style.maxWidth = "100%";
    place(div);
  }

  function applySize(data) {
    var div = container();
    if (!div) return;
    var width = px(data.width);
    var height = px(data.height);
    if (!width || !height) return;
    var small = width <= 140;
    var burst = Date.now() - loadedAt < 1500;
    if (small && sawOpen) {
      setBox(div, width, height);
      sessionStorage.setItem("cfd-chat-dismissed", "1");
      return;
    }
    if (!allowExpand && (small || burst)) {
      // The vendor pops its panel as soon as the frame loads. Hold a tight
      // box on the robot so that panel does not cover the page.
      setBox(div, 64, 100);
      return;
    }
    if (!small) sawOpen = true;
    setBox(div, width, height);
  }

  window.addEventListener("message", function (event) {
    if (event.origin !== "https://chatbot.prospectconnect.ai") return;
    var data = event.data || {};
    if (!data.type) return;
    var iframe = document.getElementById("chatbot-iframe");
    if (iframe && !iframe.title) iframe.title = "Chat with our Family Assistant";
    if (data.type === "hide") {
      sessionStorage.setItem("cfd-chat-dismissed", "1");
      applySize({ width: "100px", height: "200px" });
      return;
    }
    if (data.type === "replay") applySize(data);
  });

  loadFrame();

  function autoOpen() {
    if (mobileQuery.matches || quiet) return;
    if (sessionStorage.getItem("cfd-chat-dismissed") === "1") return;
    if (sessionStorage.getItem("cfd-chat-auto") === "1") return;
    var armed = false;
    function go() {
      if (armed || sessionStorage.getItem("cfd-chat-dismissed") === "1") return;
      armed = true;
      allowExpand = true;
      sessionStorage.setItem("cfd-chat-auto", "1");
      var iframe = document.getElementById("chatbot-iframe");
      if (!iframe) return;
      loadedAt = Date.now();
      iframe.src = iframe.src;
    }
    setTimeout(go, 20000);
    window.addEventListener("scroll", function () {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY / max >= 0.5) go();
    }, { passive: true });
  }
  autoOpen();
  window.addEventListener("resize", function () {
    var div = container();
    if (div) place(div);
  });
})();
