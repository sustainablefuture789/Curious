/* ==========================================================================
   Curious — image privacy helpers
   --------------------------------------------------------------------------
   HONEST LIMITATION (do not remove this note or the on-screen notice):
   A website CANNOT fully prevent screenshots. Operating systems and phones
   take screenshots at the device level, and nothing stops someone pointing
   a second camera at the screen. These measures RAISE FRICTION for casual
   copying only. Do not advertise "100% screenshot protection" to users —
   that would be false. We instead show an honest privacy notice.
   ========================================================================== */

(function () {
  // Deter right-click / drag-save on profile & chat images.
  document.addEventListener("contextmenu", function (e) {
    if (e.target && e.target.closest && e.target.closest(".photo, .gallery, .avatar-lg")) {
      e.preventDefault();
      showPrivacyToast("Images here are protected. Please respect others' privacy.");
    }
  });

  document.addEventListener("dragstart", function (e) {
    if (e.target && e.target.tagName === "IMG") e.preventDefault();
  });

  // Discourage the common Ctrl/Cmd+S save shortcut on media-heavy pages.
  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && (e.key === "s" || e.key === "S")) {
      if (document.querySelector(".photo, .gallery")) {
        e.preventDefault();
        showPrivacyToast("Saving page media is disabled to protect members.");
      }
    }
  });

  function showPrivacyToast(msg) {
    let t = document.getElementById("privacy-toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "privacy-toast";
      t.style.cssText =
        "position:fixed;left:50%;bottom:28px;transform:translateX(-50%);" +
        "background:#251a45;border:1px solid #43356e;color:#efeaff;" +
        "padding:.7rem 1.1rem;border-radius:999px;font-size:.85rem;z-index:999;" +
        "box-shadow:0 12px 30px -10px rgba(0,0,0,.6);opacity:0;transition:opacity .2s;";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    requestAnimationFrame(() => (t.style.opacity = "1"));
    clearTimeout(t._h);
    t._h = setTimeout(() => (t.style.opacity = "0"), 2600);
  }

  window.showPrivacyToast = showPrivacyToast;
})();
