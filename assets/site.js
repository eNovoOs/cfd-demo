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
    "/lp-dir-floortime-thank-you": true
  };
  if (noChat[path]) return;

  var quiet = path === "/book";
  var launcher = document.createElement("button");
  launcher.type = "button";
  launcher.className = "chat-launcher";
  launcher.setAttribute("aria-label", "Open chat with our Family Assistant");
  launcher.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z"></path></svg>';
  document.body.appendChild(launcher);

  var openedByUser = false;
  var loaded = false;

  function frame() {
    return document.getElementById("chatbot-iframe");
  }

  function loadChat(fromUser) {
    openedByUser = fromUser || openedByUser;
    var existing = document.getElementById("chatbot-iframe-container");
    if (existing) {
      existing.style.display = "block";
      launcher.hidden = true;
      var live = frame();
      if (live && fromUser) {
        live.tabIndex = 0;
        live.focus();
      }
      return;
    }
    if (loaded) return;
    loaded = true;
    var div = document.createElement("div");
    div.id = "chatbot-iframe-container";
    div.style.position = "fixed";
    div.style.right = "0";
    div.style.bottom = "0";
    div.style.width = "min(400px, 100%)";
    div.style.height = "min(640px, 86vh)";
    div.style.zIndex = "50";
    div.style.overflow = "hidden";
    div.style.background = "transparent";
    var iframe = document.createElement("iframe");
    iframe.id = "chatbot-iframe";
    iframe.title = "Chat with our Family Assistant";
    iframe.src = "https://chatbot.prospectconnect.ai/chatbot/6af49f743ee26ae57aba18cd";
    iframe.setAttribute("allow", "microphone");
    iframe.style.border = "0";
    iframe.style.width = "100%";
    iframe.style.height = "100%";
    iframe.style.background = "transparent";
    if (!fromUser) iframe.tabIndex = -1;
    div.appendChild(iframe);
    document.body.appendChild(div);
    launcher.hidden = true;
    if (!fromUser) {
      sessionStorage.setItem("cfd-chat-auto", "1");
      setTimeout(function () {
        if (document.activeElement === iframe) iframe.blur();
      }, 300);
    }
  }

  window.addEventListener("message", function (event) {
    if (event.origin !== "https://chatbot.prospectconnect.ai") return;
    var data = event.data || {};
    var div = document.getElementById("chatbot-iframe-container");
    var iframe = frame();
    if (iframe && !iframe.title) iframe.title = "Chat with our Family Assistant";
    if (!div || !data.type) return;
    if (data.type === "hide") {
      sessionStorage.setItem("cfd-chat-dismissed", "1");
      div.style.display = "none";
      launcher.hidden = false;
      launcher.focus();
      return;
    }
    if (data.type === "replay" && openedByUser) {
      if (data.height) div.style.maxHeight = data.height;
      if (data.minHeight) div.style.minHeight = data.minHeight;
      if (data.width) div.style.maxWidth = data.width;
      div.style.width = "100%";
      div.style.height = "100%";
      div.style.right = "0";
      div.style.bottom = "0";
    }
  });

  launcher.addEventListener("click", function () {
    sessionStorage.removeItem("cfd-chat-dismissed");
    loadChat(true);
  });

  var mobile = window.matchMedia("(max-width: 760px)").matches;
  if (!mobile && !quiet && sessionStorage.getItem("cfd-chat-dismissed") !== "1" && sessionStorage.getItem("cfd-chat-auto") !== "1") {
    var armed = false;
    function auto() {
      if (armed || sessionStorage.getItem("cfd-chat-dismissed") === "1") return;
      armed = true;
      loadChat(false);
    }
    setTimeout(auto, 20000);
    window.addEventListener("scroll", function () {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY / max >= 0.5) auto();
    }, { passive: true });
  }
})();
