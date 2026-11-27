const searchForm = document.getElementById("searchForm");
const skillSearch = document.getElementById("skillSearch");
const locationSearch = document.getElementById("locationSearch");
const filterButtons = Array.from(document.querySelectorAll(".filter-pill"));
const resultCount = document.getElementById("resultCount");
const emptyState = document.getElementById("emptyState");
const jobGrid = document.getElementById("jobGrid");
const toast = document.getElementById("toast");

let allJobs = [];
let activeFilter = "All";
let toastTimer;
let currentUser = null;
let shortlistIds = new Set();

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function esc(value = "") {
  return String(value).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

function logoClass(index) {
  return ["logo-purple", "logo-green", "logo-orange", "logo-blue", "logo-pink", "logo-yellow"][index % 6];
}

function tags(value = "") {
  return value.split(/[,;|]/).map(s => s.trim()).filter(Boolean);
}

function matchesCategory(job) {
  if (activeFilter === "All") return true;
  const text = `${job.industry || ""} ${job.jobTitle || ""} ${job.requiredSkills || ""}`.toLowerCase();
  if (activeFilter === "Technology") return /software|technology|information technology|\bit\b|developer|programmer|engineer|web development|cyber|network|cloud|devops|technical support/.test(text) && !/data analyst|data scientist|data engineer|database administrator|ui.?ux|graphic design|product design/.test(text);
  if (activeFilter === "Design") return /design|designer|ui.?ux|graphic|visual|figma|illustration|creative/.test(text);
  if (activeFilter === "Data") return /data|analytics|analyst|database|sql|business intelligence|machine learning|data science/.test(text);
  return true;
}

function filterJobs() {
  const query = skillSearch.value.trim().toLowerCase();
  const location = locationSearch.value.trim().toLowerCase();
  const terms = query ? query.split(/[\s,]+/).filter(Boolean) : [];
  const shown = allJobs.filter(job => {
    const skills = tags(job.requiredSkills).map(s => s.toLowerCase());
    const title = (job.jobTitle || "").toLowerCase();
    const industry = (job.industry || "").toLowerCase();
    const matchesSkill = !terms.length || terms.some(term => skills.some(s => s === term || s.includes(term)) || title.includes(term) || industry.includes(term));
    const matchesLocation = !location || (job.location || "").toLowerCase().includes(location);
    return matchesSkill && matchesLocation && matchesCategory(job);
  });
  renderJobs(shown);
}

function renderJobs(jobs) {
  jobGrid.innerHTML = "";
  jobGrid.style.display = jobs.length ? "grid" : "none";
  emptyState.hidden = jobs.length !== 0;
  resultCount.textContent = `${jobs.length} ${jobs.length === 1 ? "opportunity" : "opportunities"}`;
  const terms = skillSearch.value.trim().toLowerCase().split(/[\s,]+/).filter(Boolean);

  jobs.forEach((job, index) => {
    const rowSkills = tags(job.requiredSkills);
    const matchedSkills = rowSkills.filter(skill => terms.some(term => skill.toLowerCase() === term || skill.toLowerCase().includes(term)));
    const visibleSkills = terms.length ? matchedSkills : rowSkills;
    const skillTagsHtml = visibleSkills.map(skill => `<span style="background:#e2f5eb;color:#237d5d;border:1px solid #b9e4ce;font-weight:600;">✓ ${esc(skill)}</span>`).join("");
    const logo = (job.company || "J").trim().split(/\s+/).slice(0, 2).join("").toUpperCase();
    const saved = shortlistIds.has(String(job.jobId));
    const card = document.createElement("article");
    card.className = "job-card";
    card.innerHTML = `
      <div class="job-card-top"><div class="company-logo ${logoClass(index)}">${esc(logo || "J")}</div>
      <button class="save-job ${saved ? "saved" : ""}" type="button" aria-label="${saved ? "Remove from" : "Add to"} shortlist" aria-pressed="${saved}">${saved ? "♥" : "♡"}</button></div>
      <p class="job-type">${esc((job.industry || "OPPORTUNITY").toUpperCase())}</p>
      <h3>${esc(job.jobTitle || "")}</h3><p class="company-name">${esc(job.company || "")}</p>
      <div class="job-meta"><span>⌖ ${esc(job.location || "")}</span></div>
      <div class="skill-tags">${skillTagsHtml || "<span>No matching skill listed</span>"}</div>
      <div class="match-row"><div><span class="match-label">Required skills</span><strong>${terms.length ? `${matchedSkills.length} Matching` : `${rowSkills.length} Skills`}</strong></div></div>
      <button class="job-action" type="button">View opportunity <span>↗</span></button>`;

    card.querySelector(".save-job").addEventListener("click", async event => {
      const button = event.currentTarget;
      if (!currentUser) {
        window.location.href = "/user-login.html?next=%2Fhome.html";
        return;
      }
      const adding = !shortlistIds.has(String(job.jobId));
      button.disabled = true;
      try {
        const response = await fetch(adding ? "/api/user/shortlist" : `/api/user/shortlist?jobId=${encodeURIComponent(job.jobId)}`, {
          method: adding ? "POST" : "DELETE",
          headers: adding ? { "Content-Type": "application/x-www-form-urlencoded" } : {},
          body: adding ? new URLSearchParams({ jobId: job.jobId }) : undefined
        });
        if (response.status === 401) { window.location.href = "/user-login.html?next=%2Fhome.html"; return; }
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not update shortlist");
        if (adding) shortlistIds.add(String(job.jobId)); else shortlistIds.delete(String(job.jobId));
        button.classList.toggle("saved", adding);
        button.textContent = adding ? "♥" : "♡";
        button.setAttribute("aria-pressed", String(adding));
        button.setAttribute("aria-label", `${adding ? "Remove from" : "Add to"} shortlist`);
        showToast(adding ? "Saved to your shortlist." : "Removed from your shortlist.");
        updateAccountLink();
      } catch (error) { showToast(error.message); }
      finally { button.disabled = false; }
    });

    card.querySelector(".job-action").addEventListener("click", () => {
      const url = (job.careerUrl || "").trim();
      if (/^https?:\/\//i.test(url)) window.open(url, "_blank", "noopener,noreferrer");
      else showToast(`Career page not available for ${job.company || "this job"}`);
    });
    jobGrid.appendChild(card);
  });
}

function updateAccountLink() {
  const link = document.getElementById("userAccountLink");
  if (link) {
    link.textContent = currentUser ? `Hi, ${currentUser.name.split(" ")[0]}` : "User login";
    link.href = currentUser ? "/shortlist.html" : "/user-login.html";
  }
  const count = document.getElementById("shortlistCount");
  if (count) count.textContent = currentUser ? `Shortlist (${shortlistIds.size})` : "Shortlist";
}

async function loadUser() {
  try {
    const response = await fetch("/api/user/me");
    const data = await response.json();
    currentUser = data.loggedIn ? data : null;
    if (currentUser) {
      const saved = await fetch("/api/user/shortlist");
      if (saved.ok) shortlistIds = new Set((await saved.json()).map(job => String(job.jobId)));
    }
  } catch (_) { currentUser = null; }
  updateAccountLink();
}

async function loadJobs() {
  try {
    const response = await fetch("/api/jobs");
    if (!response.ok) throw new Error("Could not load jobs");
    allJobs = await response.json();
    filterJobs();
  } catch (_) {
    jobGrid.style.display = "grid";
    jobGrid.innerHTML = '<div class="loading-card">Could not load jobs. Run JobMatcher.java and open localhost:8080.</div>';
    resultCount.textContent = "Unable to load jobs";
  }
}

searchForm.addEventListener("submit", event => { event.preventDefault(); filterJobs(); document.getElementById("jobs").scrollIntoView({ behavior: "smooth" }); });
skillSearch.addEventListener("input", filterJobs);
locationSearch.addEventListener("input", filterJobs);
document.querySelectorAll(".popular-searches button").forEach(button => button.addEventListener("click", () => { skillSearch.value = button.dataset.skill; filterJobs(); document.getElementById("jobs").scrollIntoView({ behavior: "smooth" }); }));
filterButtons.forEach(button => button.addEventListener("click", () => { activeFilter = button.dataset.filter; filterButtons.forEach(item => item.classList.toggle("active", item === button)); filterJobs(); }));
document.getElementById("clearSearch").addEventListener("click", () => { skillSearch.value = ""; locationSearch.value = ""; activeFilter = "All"; filterButtons.forEach(button => button.classList.toggle("active", button.dataset.filter === "All")); filterJobs(); });
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
menuToggle.addEventListener("click", () => { const open = navLinks.classList.toggle("open"); menuToggle.setAttribute("aria-expanded", String(open)); });
navLinks.querySelectorAll("a").forEach(link => link.addEventListener("click", () => navLinks.classList.remove("open")));

(async () => { await loadUser(); await loadJobs(); })();
