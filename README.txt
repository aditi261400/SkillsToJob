SKILLSTOJOB - FIELD PROJECT

This project uses Java 21, PostgreSQL, and the PostgreSQL JDBC driver included in lib/.
The existing home page design and job-search UI have been retained. User accounts and
personal shortlists have been added to the existing application.

DATABASE
1. Open pgAdmin and connect to the JobData database.
2. The Java server now creates the user and shortlist tables automatically at startup. You no longer need to run setup_user_accounts.sql manually. Confirm the existing job table has these columns:
   job_id, company_name, industry_sector, job_title, required_skills,
   location, official_career_page_link, is_active.
3. Keep setup_user_accounts.sql as a reference only; startup creates these tables if they do not exist.

RUN ON WINDOWS / POWERSHELL
Open PowerShell in this folder and set the environment variables:
$env:SKILLSTOJOB_DB_PASSWORD = Read-Host "PostgreSQL password"
$env:SKILLSTOJOB_ADMIN_USERNAME = "admin@skillstojob.com"
$env:SKILLSTOJOB_ADMIN_PASSWORD = Read-Host "Set admin password"

Compile:
javac -cp ".;lib\postgresql-42.7.14.jar" JobMatcher.java

Run:
java -cp ".;lib\postgresql-42.7.14.jar" JobMatcher

Open http://localhost:8080 in Chrome.

USER FEATURES
- Continue as User opens the user login page.
- Users can create an account or log in with email and password.
- Passwords are stored as salted PBKDF2-HMAC-SHA256 hashes, not plain text.
- Logged-in users can save jobs using the heart icon.
- My Shortlist shows only the signed-in user's saved jobs.
- Shortlist data is stored in PostgreSQL and remains after browser refresh/restart.
- Users can remove saved jobs and log out.
- Visitors can browse jobs as guests, but must log in to save jobs.

ADMIN FEATURES
- Admin login remains separate at /login.html?admin=1.
- Admin dashboard remains at /admin.html.
- Set the admin username/password in the environment variables above.

IMPORTANT
- Keep the Java server terminal open while using the site.
- Do not open HTML files by double-clicking. Use http://localhost:8080.
- The included jobs.csv is retained as a legacy sample file; current job listings are
  read from PostgreSQL, not from this CSV file.
- User sessions are held in server memory and are cleared when the Java server stops.
- This is a local-development / academic project setup. Before public deployment,
  use HTTPS, session expiry, login rate limiting, CSRF protection, secure production
  cookie settings, and a dedicated least-privilege database account.
