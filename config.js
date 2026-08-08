/* ==========================================================================
   Curious — frontend configuration
   --------------------------------------------------------------------------
   SECURITY NOTE (read this):
   This file ships to every visitor's browser. Anything here is PUBLIC.
   Therefore it must NEVER contain:
     - the admin email (your private notification inbox)
     - database passwords / service-role keys
     - SMTP or email-provider credentials
   Those live ONLY on the backend as environment variables (see /backend).

   The values below are the *only* keys that are safe to expose publicly:
   Supabase's URL and its "anon" public key are designed to be client-side,
   and are protected by Row Level Security policies on the server.
   Leave them blank until you create your project — see README.md.
   ========================================================================== */

window.CURIOUS = {
  // Fill these in from your Supabase project settings (Settings → API).
  // The anon key is meant to be public; never paste the service_role key here.
  SUPABASE_URL: "",
  SUPABASE_ANON_KEY: "",

  // Backend function that sends the admin registration alert.
  // This is just a URL; the secret email + credentials live server-side.
  NOTIFY_ENDPOINT: "/functions/v1/notify-registration",

  MIN_AGE: 18,
  APP_NAME: "Curious",
};
