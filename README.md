# Isaac Gyamfi — Online Portfolio Starter

This version is structured for a real online portfolio using Supabase for authentication, artwork records and image storage, and static hosting such as Vercel or Netlify.

## Files
- `index.html` — portfolio page and admin interface
- `styles.css` — minimalist contemporary styling
- `app.js` — gallery, filters, login and upload logic
- `config.js` — Supabase project URL, public anon/publishable key and public contact email
- `supabase-schema.sql` — database and storage access policies

## Setup checklist

### 1. Create a Supabase project
Create a project in Supabase. Keep the database password private. In Project Settings / API, copy the Project URL and the public anon/publishable key.

### 2. Configure the website
Open `config.js` and replace:
- `YOUR_SUPABASE_PROJECT_URL`
- `YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY`
- `YOUR_PUBLIC_CONTACT_EMAIL`

Only use the anon/publishable key in this browser app. NEVER put a `service_role` or secret key in `config.js` or any frontend file.

### 3. Create your admin account
In Supabase Dashboard > Authentication > Users, create the email/password account you will use as the site administrator. Use an email you control. Enable email confirmation or set a secure password as appropriate for your project.

### 4. Set up the database and policies
Open Supabase SQL Editor. In `supabase-schema.sql`, replace both occurrences of `YOUR_ADMIN_EMAIL` with the exact admin email address. Run the SQL.

The SQL creates the artwork table, public read access, admin-only write access and a public image bucket with admin-only upload/delete permissions. Review the policies before launch.

### 5. Deploy
Upload these files to a private GitHub repository, then import that repository into Vercel or Netlify and deploy it as a static site. No build command is required; the publish directory is the project root.

### 6. Connect your domain
Buy a domain only after checking availability and spelling. Add it in your hosting provider's domain settings and follow its DNS instructions. `igyamfi.com` is only a suggested name; availability is not confirmed.

## Important security and operational notes
- Never share your Supabase password or service-role key.
- The frontend uses the public anon/publishable key; Row Level Security and Storage policies protect admin write actions.
- The contact email is intentionally configured by you in `config.js`.
- This starter does not yet include artwork editing, password reset UI, contact-form submissions, analytics, or image cropping.
- Test login, upload, public viewing and delete permissions before announcing the site.
- Back up original artwork images separately. The public portfolio bucket is intended for images you have chosen to publish.

## Mobile use
Once deployed, the site works on phones and laptops. Use the Artist login button to add new work from your phone's photo library or from your computer.
