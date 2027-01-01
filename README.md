# Vapiria — Helper Recruitment

This repository is replaced with the Vapiria Minecraft Helper recruitment site.

## Current state
The responsive recruitment landing page and sample quiz are in place. The quiz calculates a local preview only. Applications, Google sign-in, admin decisions, notifications and CAPTCHA are **not live yet**.

## Production setup
1. Create a Supabase project and run `supabase/schema.sql`.
2. Configure Google OAuth in Supabase Authentication and add the GitHub Pages URL as an allowed redirect.
3. Set the administrator's trusted email through Supabase Auth `app_metadata.role=admin` using a secure server-side admin process. Never set admin role from the browser or user-editable metadata.
4. Add server-side CAPTCHA verification (Cloudflare Turnstile or reCAPTCHA) before accepting applications.
5. Connect a server-side submission endpoint / Supabase Edge Function to validate answers, calculate scores, and insert applications. Do not send correct answers to public clients in production.
6. Configure email and web-push providers and secrets before enabling notifications.

GitHub Pages: Settings → Pages → Deploy from branch → main / root.
