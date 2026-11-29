# Christ Alone — website starter

A responsive, cinematic first version of **Christ Alone — The Centre of Everything**.

## Preview locally

Open `index.html` in a browser. For best results, use a small local web server (for example, VS Code Live Server).

## Important: what this version does and does not do

- The landing page, navigation, Scripture sections, community standards and responsive styling are implemented.
- Prayer and testimony forms are **preview-only**. They save entries in the visitor's own browser using local storage. They do not reach other visitors and must not be presented as a live shared prayer wall.
- There is no admin dashboard, authentication, database, spam protection or live Bible API connected yet.
- The page uses remote Unsplash photography and Google Fonts; an internet connection is needed for those assets.

## Next step: connect a shared Supabase backend

1. Create a Supabase project.
2. In the SQL editor, run `supabase-schema.sql`.
3. Add the project's **Project URL** and **anon/public key** to a small configuration file and connect the forms to Supabase.
4. Never place the Supabase `service_role` key in browser code.
5. Create an admin user in Supabase Auth and add that user's UUID to `community_admins`.
6. Before launch, add CAPTCHA/rate limiting, a privacy notice, moderation workflow and a process for reporting harmful content.

The SQL sets new submissions to `pending` and makes only approved entries publicly readable. Admin review is through Supabase's dashboard in this starter; a custom in-site admin dashboard is a separate build step.

## Publish free, then connect a domain later

The static front end can be hosted on a free tier such as Netlify, Cloudflare Pages or Vercel. Upload this folder or connect its Git repository. You can use the free host-provided subdomain first, then connect `christalone.org` later if the domain is available and registered.

## Bible translations

Do not copy full modern Bible translations into the site without permission. Connect a licensed Bible API or use translations whose terms permit your intended use. Confirm translation attribution and usage rights before launch.
