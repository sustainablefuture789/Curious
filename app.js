/* ==========================================================================
   Curious — app screens logic (demo data + interactions)
   In production these render from Supabase queries. Here we use sample data
   so the frontend is fully browsable before you connect a backend.
   ========================================================================== */

const SAMPLE = [
  { id:1, name:"Amara",  age:27, country:"Kenya",       city:"Nairobi",  online:true,  tags:["Photography","Hiking","Jazz"],   img:"images/avatar-1.svg" },
  { id:2, name:"Léo",    age:31, country:"France",      city:"Lyon",     online:false, tags:["Cooking","Cinema","Cycling"],    img:"images/avatar-2.svg" },
  { id:3, name:"Sofia",  age:24, country:"Brazil",      city:"Recife",   online:true,  tags:["Dance","Travel","Languages"],    img:"images/avatar-3.svg" },
  { id:4, name:"Noah",   age:29, country:"Canada",      city:"Toronto",  online:true,  tags:["Gaming","Coffee","Startups"],    img:"images/avatar-4.svg" },
  { id:5, name:"Yuki",   age:26, country:"Japan",       city:"Osaka",    online:false, tags:["Art","Ramen","Running"],         img:"images/avatar-5.svg" },
  { id:6, name:"Priya",  age:30, country:"India",       city:"Pune",     online:true,  tags:["Books","Yoga","Volunteering"],   img:"images/avatar-6.svg" },
];

/* ---------- Discover ---------- */
function renderDiscover() {
  const grid = document.getElementById("profile-grid");
  if (!grid) return;
  grid.innerHTML = SAMPLE.map(p => `
    <article class="pcard">
      <div class="photo">
        <img src="${p.img}" alt="${p.name}">
        <span class="live">${statusHTML(p.online)}</span>
        <span class="wm">Curious</span>
      </div>
      <div class="body">
        <div class="nm">${p.name} <span class="muted" style="font-size:.85rem;font-weight:400">${p.age}</span></div>
        <div class="meta">${p.city}, ${p.country}</div>
        <div class="tags">${p.tags.map(t => `<span class="pill">${t}</span>`).join("")}</div>
        <div class="acts">
          <button class="btn btn-primary btn-sm" onclick="location.href='messages.html'">Message</button>
          <button class="btn btn-ghost btn-sm" onclick="location.href='profile.html'">View</button>
          <button class="icon-btn" title="Report or block" onclick="openReport('${p.name}')">⚑</button>
        </div>
      </div>
    </article>`).join("");
}

function statusHTML(online) {
  return online
    ? `<span class="status online"><span class="pip"></span>Online</span>`
    : `<span class="status offline"><span class="pip"></span>Offline</span>`;
}

/* ---------- Messages ---------- */
function renderMessages() {
  const threads = document.getElementById("threads");
  if (!threads) return;
  threads.innerHTML = SAMPLE.slice(0,5).map((p,i) => `
    <div class="thread ${i===0?'active':''}" onclick="openThread(${p.id}, this)">
      <img class="avatar" src="${p.img}" alt="${p.name}">
      <div class="tmeta">
        <div class="nm">${p.name}</div>
        <div class="last">${i===0?'Typing…':'Say hi 👋'}</div>
      </div>
    </div>`).join("");

  const send = document.getElementById("chat-send");
  const input = document.getElementById("chat-input");
  const body = document.getElementById("chat-body");
  function push(text, me=true) {
    const b = document.createElement("div");
    b.className = "bubble " + (me ? "me" : "them");
    const ts = new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
    b.innerHTML = `${text}<span class="ts">${ts}${me?' ✓✓':''}</span>`;
    body.appendChild(b);
    body.scrollTop = body.scrollHeight;
  }
  function submit() {
    const v = input.value.trim();
    if (!v) return;
    push(v, true);
    input.value = "";
    setTimeout(() => push("Got it! 🙂", false), 900);
  }
  send?.addEventListener("click", submit);
  input?.addEventListener("keydown", e => { if (e.key === "Enter") submit(); });
}
function openThread(id, el) {
  document.querySelectorAll(".thread").forEach(t => t.classList.remove("active"));
  el.classList.add("active");
}

/* ---------- Connections ---------- */
function renderConnections() {
  const list = document.getElementById("conn-list");
  if (!list) return;
  const state = { current: "friends" };
  const data = {
    friends: SAMPLE.slice(0,3),
    requests: SAMPLE.slice(3,5),
    sent: SAMPLE.slice(5,6),
  };
  function draw() {
    const rows = data[state.current];
    list.innerHTML = rows.map(p => `
      <div class="conn-row">
        <img class="avatar" src="${p.img}" alt="${p.name}">
        <div class="grow">
          <div class="nm" style="font-weight:600">${p.name}, ${p.age}</div>
          <div class="muted" style="font-size:.85rem">${p.city}, ${p.country}</div>
        </div>
        <div class="acts">${actionsFor(state.current)}</div>
      </div>`).join("") || `<p class="muted">Nothing here yet.</p>`;
  }
  function actionsFor(tab) {
    if (tab === "requests") return `<button class="btn btn-primary btn-sm">Accept</button><button class="btn btn-ghost btn-sm">Decline</button>`;
    if (tab === "sent") return `<button class="btn btn-ghost btn-sm">Cancel</button>`;
    return `<button class="btn btn-ghost btn-sm" onclick="location.href='messages.html'">Message</button><button class="icon-btn" onclick="openReport('${'member'}')">⚑</button>`;
  }
  document.querySelectorAll(".conn-tabs button").forEach(b => {
    b.addEventListener("click", () => {
      document.querySelectorAll(".conn-tabs button").forEach(x => x.classList.remove("active"));
      b.classList.add("active");
      state.current = b.dataset.tab;
      draw();
    });
  });
  draw();
}

/* ---------- Report / Block modal ---------- */
function openReport(name) {
  const who = document.getElementById("report-who");
  if (who) who.textContent = name;
  openModal("report-modal");
}
function submitReport() {
  closeModal("report-modal");
  showPrivacyToast?.("Thanks — our safety team will review this report.");
}
window.openReport = openReport;
window.submitReport = submitReport;
window.openThread = openThread;

/* ---------- Video/audio call (placeholder for WebRTC) ---------- */
function startCall(kind) {
  openModal("call-modal");
  const t = document.getElementById("call-kind");
  if (t) t.textContent = kind === "audio" ? "Audio call" : "Video call";
}
window.startCall = startCall;

document.addEventListener("DOMContentLoaded", function () {
  renderDiscover();
  renderMessages();
  renderConnections();
});
