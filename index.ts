// ============================================================================
// Curious — registration alert function (RUNS ON THE SERVER, NOT THE BROWSER)
// ----------------------------------------------------------------------------
// This is where the admin email lives. It is read from an environment
// variable (ADMIN_EMAIL) that you set in the Supabase dashboard — it is NEVER
// shipped to the browser and NEVER committed to git.
//
// Deploy:  supabase functions deploy notify-registration
// Secrets: supabase secrets set ADMIN_EMAIL=bhavcurious@gmail.com \
//                               RESEND_API_KEY=your_email_provider_key
// ============================================================================

import { serve } from "https://deno.land/std@0.208.0/http/server.ts";

serve(async (req) => {
  // CORS for browser calls
  const cors = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });

  try {
    const { displayName, email, country, city, registeredAt } = await req.json();

    // Secrets — server-side only. Never exposed to users.
    const ADMIN_EMAIL = Deno.env.get("ADMIN_EMAIL");        // e.g. bhavcurious@gmail.com
    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");  // email provider key
    if (!ADMIN_EMAIL || !RESEND_API_KEY) {
      return new Response(JSON.stringify({ error: "Server not configured" }),
        { status: 500, headers: { ...cors, "content-type": "application/json" } });
    }

    // Compose the alert. Uses Resend (https://resend.com) as an example provider;
    // swap for SendGrid/Mailgun/SMTP as you prefer.
    const html = `
      <h2>New Curious registration</h2>
      <p><strong>Display name:</strong> ${escape(displayName)}</p>
      <p><strong>Email (for management):</strong> ${escape(email)}</p>
      <p><strong>Country:</strong> ${escape(country)}</p>
      <p><strong>City:</strong> ${escape(city)}</p>
      <p><strong>Registered at:</strong> ${escape(registeredAt)}</p>`;

    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${RESEND_API_KEY}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        from: "Curious <alerts@yourdomain.com>", // your verified sender
        to: [ADMIN_EMAIL],                        // the private admin inbox
        subject: `New member: ${displayName} (${country})`,
        html,
      }),
    });

    if (!r.ok) {
      return new Response(JSON.stringify({ error: "Email send failed" }),
        { status: 502, headers: { ...cors, "content-type": "application/json" } });
    }
    return new Response(JSON.stringify({ ok: true }),
      { headers: { ...cors, "content-type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }),
      { status: 400, headers: { ...cors, "content-type": "application/json" } });
  }
});

function escape(s: unknown) {
  return String(s ?? "").replace(/[<>&]/g, (c) =>
    ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" }[c] as string));
}
