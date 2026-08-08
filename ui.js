/* ==========================================================================
   Curious — shared UI helpers (nav, modals, age math)
   ========================================================================== */

// Mobile nav toggle
document.addEventListener("click", function (e) {
  if (e.target.closest(".nav-toggle")) {
    document.querySelector(".nav")?.classList.toggle("open");
  }
});

/* Calculate age from a YYYY-MM-DD date string. Used by the age gate. */
function calcAge(dobString) {
  if (!dobString) return null;
  const dob = new Date(dobString);
  if (isNaN(dob)) return null;
  const now = new Date();
  let age = now.getFullYear() - dob.getFullYear();
  const m = now.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < dob.getDate())) age--;
  return age;
}
window.calcAge = calcAge;

/* Modal open/close by id */
function openModal(id) { document.getElementById(id)?.classList.add("open"); }
function closeModal(id) { document.getElementById(id)?.classList.remove("open"); }
window.openModal = openModal;
window.closeModal = closeModal;

document.addEventListener("click", function (e) {
  if (e.target.classList?.contains("modal-back")) e.target.classList.remove("open");
  if (e.target.dataset?.close) closeModal(e.target.dataset.close);
});

/* Highlight current nav link */
document.addEventListener("DOMContentLoaded", function () {
  const page = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav a").forEach(a => {
    if (a.getAttribute("href") === page) a.classList.add("active");
  });
});
