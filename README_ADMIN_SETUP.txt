SKILLSTOJOB DATABASE AND ADMIN SETUP

Requirements: Java 21 (or compatible), PostgreSQL, pgAdmin, and
lib/postgresql-42.7.14.jar.

Database: JobData
Existing job table columns expected:
job_id (generated identity/serial), company_name, industry_sector, job_title,
required_skills, location, official_career_page_link, is_active.

For user registration and saved jobs, run setup_user_accounts.sql once in the
JobData database using pgAdmin Query Tool. This creates stj_user and stj_shortlist.

PowerShell environment variables:
$env:SKILLSTOJOB_DB_PASSWORD = Read-Host "PostgreSQL password"
$env:SKILLSTOJOB_ADMIN_USERNAME = "admin@skillstojob.com"
$env:SKILLSTOJOB_ADMIN_PASSWORD = Read-Host "Set admin password"

Compile and run:
javac -cp ".;lib\postgresql-42.7.14.jar" JobMatcher.java
java -cp ".;lib\postgresql-42.7.14.jar" JobMatcher

Open http://localhost:8080. Admin login: /login.html?admin=1.
User login/registration: /user-login.html. Public job search: /home.html.
Admin add/deactivate operations write to PostgreSQL. Deactivation sets
is_active=FALSE rather than permanently deleting records.

Security note: this is intended for local development. Public deployment needs
HTTPS, session expiry, rate limiting, CSRF protection, and a least-privilege DB user.
