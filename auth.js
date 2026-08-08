/* ==========================================================================
   Curious — authentication & registration
   --------------------------------------------------------------------------
   This file wires the registration/login FORMS to your backend.
   It does the client-side 18+ age gate and basic validation, then hands off
   to Supabase Auth (recommended) which hashes passwords server-side.

   Passwords are NEVER stored or logged in the frontend. We pass them straight
   to Supabase Auth, which salts + hashes them for you. Do not build your own
   password storage.
   ========================================================================== */

/* ---- Registration ---- */
function handleRegister(e) {
  e.preventDefault();
  const f = e.target;
  const data = Object.fromEntries(new FormData(f).entries());
  const msg = document.getElementById("form-msg");
  const ok = (t) => { msg.style.color = "var(--mint)"; msg.textContent = t; };
  const err = (t) => { msg.style.color = "var(--rose)"; msg.textContent = t; };

  // --- 18+ age gate (enforced again on the backend; never trust the client alone) ---
  const age = calcAge(data.dob);
  if (age === null) return err("Please enter a valid date of birth.");
  if (age < (window.CURIOUS?.MIN_AGE || 18)) {
    return err("You must be 18 or older to join Curious. Registration blocked.");
  }
  if (data.password && data.password.length < 8) {
    return err("Password must be at least 8 characters.");
  }
  if (!data.agree) return err("Please accept the Terms and Privacy Policy.");

  ok("Creating your account…");
  registerUser(data, age).then((result) => {
    if (result.error) return err(result.error);
    // Fire the admin alert (server-side function keeps the admin email secret)
    notifyAdminOfRegistration({
      displayName: data.displayName,
      email: data.email,
      country: data.country,
      city: data.city,
      registeredAt: new Date().toISOString(),
    });
    ok("Account created! Redirecting to your profile…");
    setTimeout(() => (location.href = "discover.html"), 1200);
  });
}

/* Talks to Supabase Auth if configured; otherwise runs in demo mode. */
async function registerUser(data, age) {
  const cfg = window.CURIOUS || {};
  if (!cfg.SUPABASE_URL || !cfg.SUPABASE_ANON_KEY || !window.supabase) {
    console.info("[Curious] Demo mode: no Supabase configured. See README.md.");
    return { ok: true, demo: true };
  }
  try {
    const sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
    // 1) Create the auth user (password hashed by Supabase, never by us)
    const { data: signUp, error } = await sb.auth.signUp({
      email: data.email,
      password: data.password,
    });
    if (error) return { error: error.message };
    // 2) Store the PUBLIC profile row (no password, no admin data)
    await sb.from("profiles").insert({
      id: signUp.user?.id,
      display_name: data.displayName,
      age: age,                 // store computed age, not necessarily raw DOB
      country: data.country,
      city: data.city,
      bio: data.bio || "",
      interests: (data.interests || "").split(",").map(s => s.trim()).filter(Boolean),
      languages: (data.languages || "").split(",").map(s => s.trim()).filter(Boolean),
      show_online: true,
      show_city: true,
    });
    return { ok: true };
  } catch (e) {
    return { error: e.message || "Registration failed. Try again." };
  }
}

/* Calls the backend function that emails the admin. The admin email address
   is NOT here — it lives in a server-side environment variable. */
async function notifyAdminOfRegistration(payload) {
  const cfg = window.CURIOUS || {};
  try {
    await fetch(cfg.NOTIFY_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch (e) {
    // Non-fatal: the user still registered even if the alert failed.
    console.warn("[Curious] Admin alert could not be sent (backend not connected yet).");
  }
}

/* ---- Login ---- */
function handleLogin(e) {
  e.preventDefault();
  const f = e.target;
  const data = Object.fromEntries(new FormData(f).entries());
  const msg = document.getElementById("form-msg");
  const cfg = window.CURIOUS || {};

  if (!cfg.SUPABASE_URL || !window.supabase) {
    msg.style.color = "var(--mint)";
    msg.textContent = "Demo mode — signing you in…";
    return setTimeout(() => (location.href = "discover.html"), 900);
  }
  const sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
  sb.auth.signInWithPassword({ email: data.email, password: data.password })
    .then(({ error }) => {
      if (error) { msg.style.color = "var(--rose)"; msg.textContent = error.message; }
      else location.href = "discover.html";
    });
}

/* Wire up forms if present */
document.addEventListener("DOMContentLoaded", function () {
  document.getElementById("register-form")?.addEventListener("submit", handleRegister);
  document.getElementById("login-form")?.addEventListener("submit", handleLogin);

  // Live age preview on the register page
  const dob = document.getElementById("dob");
  const preview = document.getElementById("age-preview");
  if (dob && preview) {
    dob.addEventListener("change", () => {
      const a = calcAge(dob.value);
      if (a === null) { preview.textContent = ""; return; }
      preview.textContent = a >= 18 ? `Age ${a} ✓` : `Age ${a} — under 18, cannot register`;
      preview.style.color = a >= 18 ? "var(--mint)" : "var(--rose)";
    });
  }
});
