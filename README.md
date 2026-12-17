# SaloneTech Hub - DCOMP 204 Final Project

Multi-page responsive website (HTML5, CSS3, JavaScript) with a login gate: visitors must sign in as User, Team or Admin before they can see any page.

## Pages
login.html (login / sign-up), index.html (Home), about.html, services.html, estimator.html, team.html, contact.html

## Shared files
- style.css - styling, responsive rules, dark mode
- auth.js - login system and page guard (loaded in the <head> of every page)
- script.js - menu, theme, counters, FAQ, service filter, quote request, form validation

## Run locally
Open index.html in a browser.

## Deploy
GitHub: Settings > Pages > Deploy from branch > main / root.

## Added
- projects.html: your real projects (6 categories) with search and filters. The 120 auto-generated sample projects were removed; add real ones in Admin > Projects
- team.html: members (name, ID, class)
- admin.html: admin login, add projects, client impression, mobile-ready stats, add team members. Data is saved in the browser (localStorage) - demo only, not real security.

- services.html: every service card has a "View projects" button linking to its projects (projects.html#uiux, #webdev, #shops, #branding, #classes, #deployment), which pre-selects the matching category. A Deployment category was added.

- admin.html: the 'Total projects' card is now a button that jumps to Project analytics (projects per year, projects by category, recent projects tables, built from live data).

- Projects can have a design image (upload in Add project or Edit). Admin > Projects lists every project (30 at a time, Show more) and each has Edit.
- Admin overview cards open detail lists, also reachable by link after login: admin.html#happy, #mobile, #rate, #team (also #unhappy, #unrated).

## Login system (User / Team / Admin)

Every page except login.html redirects to login.html until someone signs in.

| Role  | How the account is made | Can do |
|-------|-------------------------|--------|
| User  | Anyone can sign up on login.html ("Create a User account") | Browse all pages (view-only) |
| Team  | Created by an Admin (Admin > Accounts) | Everything a User can, plus add and edit projects and team members |
| Admin | Created by an Admin (Admin > Accounts) | Everything, plus delete, the Admin dashboard and account management |

Demo accounts (created automatically in each browser, listed under "Demo accounts for testing" on login.html):

- admin@salonetech.com / Admin@2026
- team@salonetech.com / Team@2026
- user@salonetech.com / User@2026

**Before you present or publish:** sign in as Admin, open Admin > Accounts, change these passwords (Edit) or delete the accounts, then delete the `<details id="demoBox">` block in login.html.
An admin account created with the old admin login is kept and still works (the built-in demo admin is then not created).

Other details: passwords are stored as SHA-256 hashes; 5 wrong attempts lock the form for 30 seconds; "Keep me signed in" keeps the session after the tab is closed; deleting an account signs that person out on their next page load; the last Admin cannot be deleted or demoted, and an Admin cannot delete or demote their own account.

### Important limitation
This site has no server, so accounts and data live in each visitor's own browser (localStorage). This is a working login flow for a class project or demo, **not real security**: an account made on one device does not exist on another, and someone with browser developer tools can bypass the checks. Images and the page source are also publicly downloadable. For real protection, put the site behind a backend (for example Firebase Authentication, Supabase or a Node/PHP server) that checks roles on the server.


## Human touch changes
- estimator.html is now "Get a quote": the sliders are only a rough guide, and the visitor sends a request that a team member answers within one working day. Set QUOTE_EMAIL at the top of the quote block in script.js to your real inbox. Requests are also saved in the visitor's browser only, so without that email a request does not reach you.
- Sample projects removed; old sample data is cleaned from browsers automatically.

## Latest changes
- Home page: the hero now uses the Sierra Leone flag image (images/sierra-leone-flag.jpg) as its background and the coat of arms (images/sierra-leone-coat-of-arms.jpg) beside the welcome text. The site name and all page names are unchanged.
- About page: the Technologies card now shows the technology logos image (images/technology-logos.jpg).
- Admin > Inbox: every message sent from the Contact form or the Get a quote form is saved (sender, email, phone, receiver, date, text) and listed in the Inbox tab with an unread badge. Admins can filter, search, mark read/unread, reply by email and delete. A new "New messages" card is on the Overview tab. Messages sent in another tab of the same browser appear without reloading.
  Limitation: like the rest of this site, messages are stored in the browser (localStorage, key sl_messages). The admin only sees messages sent from the same browser. To receive messages from visitors on other devices you need a backend or a form service (for example Formspree, Firebase or Supabase).
