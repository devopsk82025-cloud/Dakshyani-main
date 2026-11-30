const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];

const sampleProjects = [
  {id:1,title:"Modern SaaS landing page",skill:"UI/UX · React",budget:"₹18,000 – ₹25,000",time:"2–3 weeks",company:"BrightLabs"},
  {id:2,title:"E-commerce website refresh",skill:"HTML · CSS · JavaScript",budget:"₹25,000 – ₹40,000",time:"3–4 weeks",company:"Nova Retail"},
  {id:3,title:"Mobile app product design",skill:"Figma · UI/UX",budget:"₹15,000 – ₹22,000",time:"2 weeks",company:"Orbit Digital"}
];

const talent = [
  {name:"Maya Sharma",title:"UI/UX Designer",skills:["Figma","Prototyping","Design systems"],initial:"M"},
  {name:"Arjun Rao",title:"Frontend Developer",skills:["React","JavaScript","CSS"],initial:"A"},
  {name:"Zoya Khan",title:"Full-stack Developer",skills:["Node.js","MongoDB","React"],initial:"Z"},
  {name:"Rohan Das",title:"Motion Designer",skills:["After Effects","Lottie","3D"],initial:"R"},
  {name:"Nisha Patel",title:"Content Strategist",skills:["SEO","Research","Writing"],initial:"N"}
];

let currentRole = "freelancer";
let selectedRole = "";

let applications = JSON.parse(localStorage.getItem("deekshaConsultancyApplications") || "[]");
let postedProjects = JSON.parse(localStorage.getItem("deekshaConsultancyProjects") || "[]");
let shortlisted = JSON.parse(localStorage.getItem("deekshaConsultancyShortlist") || "[]");

window.addEventListener("load", () => {
  const loader = $("#loader");
  if (loader) setTimeout(() => loader.classList.add("done"), 700);
});

window.addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  const progress = $("#scrollProgress");
  if (progress) progress.style.width = (max > 0 ? scrollY / max * 100 : 0) + "%";
});

// Theme
const themeToggle = $("#themeToggle");

function applyTheme(theme) {
  const isDark = theme === "dark";

  document.body.classList.toggle("dark-ui", isDark);

  if (themeToggle) {
    themeToggle.textContent = isDark ? "☀" : "☾";
    themeToggle.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
    themeToggle.setAttribute("aria-pressed", String(isDark));
    themeToggle.title = isDark ? "Switch to light theme" : "Switch to dark theme";
  }
}

let savedTheme = "light";

try {
  savedTheme = localStorage.getItem("deekshaTheme") || "light";
} catch (_) {}

applyTheme(savedTheme);

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const nextTheme = document.body.classList.contains("dark-ui") ? "light" : "dark";
    applyTheme(nextTheme);

    try {
      localStorage.setItem("deekshaTheme", nextTheme);
    } catch (_) {}
  });
}

// Background particles
const field = $("#particleField");

if (field) {
  for (let i = 0; i < 35; i++) {
    const p = document.createElement("i");
    p.className = "particle";
    p.style.left = Math.random() * 100 + "%";
    p.style.top = (40 + Math.random() * 60) + "%";
    p.style.animationDelay = (-Math.random() * 9) + "s";
    p.style.animationDuration = (6 + Math.random() * 8) + "s";
    field.append(p);
  }
}

// Scroll reveal
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        observer.unobserve(e.target);
      }
    });
  }, {threshold:0.12});

  $$(".reveal").forEach(el => observer.observe(el));
}

// Notifications
function toast(message) {
  const t = $("#toast");
  if (!t) {
    console.log(message);
    return;
  }

  t.textContent = message;
  t.classList.add("show");

  clearTimeout(window.toastTimer);

  window.toastTimer = setTimeout(() => {
    t.classList.remove("show");
  }, 2600);
}

// Authentication state
let authMode = "login";
let supabaseClient = null;
let activeProfile = null;

function openAuth(mode="login", role="") {
  authMode = mode === "signup" ? "signup" : "login";

  $("#authModal").classList.remove("hidden");
  $("#nameField").classList.toggle("hidden", authMode !== "signup");

  $("#authTitle").textContent =
    authMode === "signup" ? "Create your account." : "Sign in to your account.";

  $("#authSubtitle").textContent =
    authMode === "signup"
      ? "Register as a freelancer, partner or company/factory."
      : "Use your registered email and password.";

  $("#authSubmit").textContent =
    authMode === "signup" ? "Create account ↗" : "Log in ↗";

  $("#loginMode").classList.toggle("active", authMode === "login");
  $("#signupMode").classList.toggle("active", authMode === "signup");

  if (role && ["freelancer", "partner", "factory"].includes(role)) {
    $("#authRole").value = role;
  }
}

function closeAuth() {
  $("#authModal").classList.add("hidden");
}

$$("[data-open-auth]").forEach(b => {
  b.addEventListener("click", () => openAuth("login"));
});

$$("[data-admin-entry]").forEach(b => {
  b.addEventListener("click", () => {
    location.href = "admin-login.html";
  });
});

$("#closeModal").addEventListener("click", closeAuth);

$("#authModal").addEventListener("click", e => {
  if (e.target.id === "authModal") closeAuth();
});

$("#loginMode").addEventListener("click", () => openAuth("login"));
$("#signupMode").addEventListener("click", () => openAuth("signup"));

// Supabase client
function getSupabase() {
  if (supabaseClient) return supabaseClient;

  const cfg = window.DEEKSHA_SUPABASE || {};

  if (
    !window.supabase ||
    !cfg.url ||
    !cfg.anonKey ||
    cfg.url.includes("YOUR_") ||
    cfg.anonKey.includes("YOUR_")
  ) {
    throw new Error(
      "Supabase setup is incomplete. Add your Project URL and Publishable key in supabase-config.js."
    );
  }

  supabaseClient = window.supabase.createClient(cfg.url, cfg.anonKey);

  return supabaseClient;
}

// Login and registration
$("#supabaseAuthForm").addEventListener("submit", async e => {
  e.preventDefault();

  const submit = $("#authSubmit");
  submit.disabled = true;
  submit.textContent = "Please wait…";

  try {
    const sb = getSupabase();
    const email = $("#authEmail").value.trim();
    const password = $("#authPassword").value;

    if (authMode === "signup") {
      const role = $("#authRole").value;
      const full_name = $("#authName").value.trim();

      if (!full_name) {
        throw new Error("Please enter your full name.");
      }

      const {data, error} = await sb.auth.signUp({
        email,
        password,
        options: {
          data: {full_name, role}
        }
      });

      if (error) throw error;

      closeAuth();

      toast(
        data.session
          ? "Account created. Please wait for admin approval."
          : "Registration received. Check your email to confirm your account."
      );

      return;
    }

    const requestedRole = $("#authRole").value;

    const {data, error} = await sb.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;

    await loadPortal(data.user, requestedRole);
    closeAuth();

  } catch (err) {
    toast(err.message || "Unable to complete authentication.");

  } finally {
    submit.disabled = false;
    submit.textContent =
      authMode === "signup" ? "Create account ↗" : "Log in ↗";
  }
});

// Password reset
$("#resetPassword").addEventListener("click", async () => {
  try {
    const email = $("#authEmail").value.trim();

    if (!email) {
      throw new Error("Enter your email address first.");
    }

    const {error} = await getSupabase().auth.resetPasswordForEmail(
      email,
      {redirectTo:location.origin}
    );

    if (error) throw error;

    toast("Password reset email sent if the account exists.");

  } catch (err) {
    toast(err.message);
  }
});

// Load authenticated user profile
async function loadPortal(user, expectedRole=null) {
  const sb = getSupabase();

  const {data:profile, error} = await sb
    .from("profiles")
    .select("id,full_name,email,role,account_status")
    .eq("id", user.id)
    .single();

  if (error) throw error;

  if (expectedRole && profile.role !== expectedRole) {
    await sb.auth.signOut();

    throw new Error(
      `This account is registered as ${roleLabel(profile.role)}. Choose the matching account type.`
    );
  }

  if (profile.account_status !== "approved") {
    await sb.auth.signOut();

    throw new Error(
      "Your account is pending approval. Please contact Deeksha Consultancy."
    );
  }

  activeProfile = profile;
  renderPortal();
}

// Portal navigation
function portalNav(items) {
  $("#portalNav").innerHTML = items.map((x, i) => `
    <button class="side-link ${i === 0 ? "active" : ""}" data-portal-tab="${x.id}">
      ▦ <span>${x.label}</span>
    </button>
  `).join("");

  $$("[data-portal-tab]").forEach(b => {
    b.addEventListener("click", () => showPortalTab(b.dataset.portalTab));
  });
}

function portalPanel(title, desc, body) {
  return `
    <div class="content-card">
      <div class="card-heading">
        <div>
          <h3>${title}</h3>
          <p>${desc}</p>
        </div>
      </div>
      ${body}
    </div>
  `;
}

function showPortalTab(tab) {
  $$("[data-portal-tab]").forEach(b => {
    b.classList.toggle("active", b.dataset.portalTab === tab);
  });

  const node = document.querySelector(`[data-portal-section="${tab}"]`);

  $$("[data-portal-section]").forEach(x => {
    x.classList.add("hidden");
  });

  if (node) node.classList.remove("hidden");
}

function renderPortal() {
  const p = activeProfile;
  const role = p.role;
  const name = p.full_name || p.email || "User";

  document.body.classList.toggle("engineer-template-mode", role === "freelancer");

  $("#landing").classList.add("hidden");
  $("#siteHeader")?.classList.add("hidden");
  $("#freelancerDashboard")?.classList.add("hidden");
  $("#companyDashboard")?.classList.add("hidden");
  $("#portalDashboard").classList.remove("hidden");

  $("#portalGreeting").textContent = `Welcome, ${name} 👋`;
  $("#portalUserName").textContent = name;
  $("#portalAvatar").textContent = name.charAt(0).toUpperCase();
  $("#portalUserRole").textContent = roleLabel(role);
  $("#portalRoleLabel").textContent = roleLabel(role).toUpperCase() + " WORKSPACE";
  $("#portalStatus").textContent = "Your account is connected to Supabase.";

  let items =
    role === "admin"
      ? [
          {id:"overview",label:"Overview"},
          {id:"users",label:"User accounts"},
          {id:"rankings",label:"Freelancer rankings"},
          {id:"engineers",label:"Freelancer management"},
          {id:"jobs",label:"Jobs"},
          {id:"requests",label:"Manpower requests"},
          {id:"partners",label:"Partner referrals"}
        ]
      : role === "factory"
      ? [
          {id:"overview",label:"Overview"},
          {id:"jobs",label:"Post a project"},
          {id:"applications",label:"Project applications"},
          {id:"talent",label:"Suggested freelancers"},
          {id:"requests",label:"Manpower requests"}
        ]
      : role === "partner"
      ? [
          {id:"overview",label:"Overview"},
          {id:"suggested",label:"Suggested opportunities"},
          {id:"referrals",label:"Submit referral"},
          {id:"candidates",label:"Submit candidate"},
          {id:"commissions",label:"Commissions"}
        ]
      : [
          {id:"overview",label:"Overview"},
          {id:"engineerProjects",label:"My projects"},
          {id:"engineerTasks",label:"My tasks"},
          {id:"analytics",label:"Performance analytics"},
          {id:"jobs",label:"Available projects"},
          {id:"engineerEarnings",label:"My earnings"},
          {id:"profile",label:"My profile & skills"}
        ];

  portalNav(items);

  let html = "";

  for (const it of items) {
    let body = "";

    if (it.id === "overview") {
      if (role === "freelancer") {
        body = `
          <section class="freelancer-welcome">
            <div>
              <span class="freelancer-kicker">FREELANCER WORKSPACE</span>
              <h2>Your work. Your growth.</h2>
              <p>Track projects assigned by Admin, update tasks and follow your performance.</p>
              <button class="mini-btn" type="button" data-jump-tab="profile">
                Complete my profile
              </button>
            </div>
            <div class="freelancer-welcome-mark">✦</div>
          </section>

          <div class="metric-grid portal-metrics freelancer-metrics">
            <div class="metric-card">
              <span>Assigned projects</span>
              <strong id="engineerOverviewTotal">—</strong>
              <small>Projects assigned by Admin</small>
            </div>
            <div class="metric-card">
              <span>In progress</span>
              <strong id="engineerOverviewActive">—</strong>
              <small>Projects currently underway</small>
            </div>
            <div class="metric-card">
              <span>Completed projects</span>
              <strong id="engineerOverviewCompleted">—</strong>
              <small>Projects with all tasks completed</small>
            </div>
            <div class="metric-card">
              <span>Admin rank score</span>
              <strong id="freelancerRankScore">—</strong>
              <small id="freelancerRankLabel">Assigned by admin</small>
            </div>
          </div>

          <div class="freelancer-overview-grid">
            <div class="content-card rank-summary">
              <div class="card-heading">
                <div>
                  <h3>Your current rank</h3>
                  <p>Assigned and updated by Deeksha admin</p>
                </div>
                <span class="rank-medal" id="freelancerRankMedal">★</span>
              </div>
              <div class="rank-name" id="freelancerRank">Not ranked</div>
              <div class="rank-progress-track">
                <i id="freelancerRankProgress" style="width:0%"></i>
              </div>
              <div class="rank-foot">
                <span>0</span>
                <b id="freelancerRankScoreFoot">0 / 100</b>
                <span>100</span>
              </div>
              <p class="rank-readonly-note">
                Your rank is read-only. Contact the administrator if you have a question about your score.
              </p>
            </div>

            <div class="content-card profile-strength">
              <div class="card-heading">
                <div>
                  <h3>Profile strength</h3>
                  <p>Complete your details to improve your visibility</p>
                </div>
                <strong id="freelancerProfilePercent">0%</strong>
              </div>
              <div class="rank-progress-track">
                <i id="freelancerProfileProgress" style="width:0%"></i>
              </div>
              <div id="freelancerProfileHint" class="form-note">
                Add your professional details and skills.
              </div>
              <div class="profile-strength-meta">
                <span>Hourly rate</span>
                <b id="freelancerRate">Not set</b>
              </div>
            </div>
          </div>

          <div class="content-card freelancer-chart-card">
            <div class="card-heading">
              <div>
                <h3>Project progress</h3>
                <p>Progress is calculated from your assigned tasks</p>
              </div>
              <button class="mini-btn" type="button" data-jump-tab="engineerProjects">
                View projects
              </button>
            </div>
            <div id="engineerOverviewProjectProgress" class="engineer-project-grid"></div>
          </div>

          <div class="freelancer-overview-grid">
            <div class="content-card">
              <div class="card-heading">
                <div>
                  <h3>My skills</h3>
                  <p>Skills shown on your freelancer profile</p>
                </div>
                <button class="mini-btn" type="button" data-jump-tab="profile">
                  Edit skills
                </button>
              </div>
              <div id="engineerOverviewSkills" class="skill-tags engineer-skill-tags"></div>
            </div>

            <div class="content-card">
              <div class="card-heading">
                <div>
                  <h3>GitHub & portfolio</h3>
                  <p>Your code and project work</p>
                </div>
                <button class="mini-btn" type="button" data-jump-tab="profile">
                  Update links
                </button>
              </div>
              <div id="engineerOverviewGithub" class="github-project-list"></div>
            </div>
          </div>

          <div class="content-card">
            <div class="card-heading">
              <div>
                <h3>Recommended opportunities</h3>
                <p>Published company jobs you can apply for</p>
              </div>
              <button type="button" class="mini-btn" data-jump-tab="jobs">
                View available projects
              </button>
            </div>
            <div id="freelancerSuggested" class="project-list"></div>
          </div>
        `;
      } else if (role === "partner") {
        body = `
          <div class="metric-grid portal-metrics">
            <div class="metric-card">
              <span>Referrals submitted</span>
              <strong id="partnerReferralCount">—</strong>
              <small>Your submitted business leads</small>
            </div>
            <div class="metric-card">
              <span>Candidates submitted</span>
              <strong id="partnerCandidateCount">—</strong>
              <small>Your candidate pipeline</small>
            </div>
            <div class="metric-card">
              <span>Commission earned</span>
              <strong id="partnerCommissionTotal">—</strong>
              <small>Approved and paid amounts</small>
            </div>
          </div>
          <div class="content-card">
            <div class="card-heading">
              <div>
                <h3>Suggested opportunities</h3>
                <p>Published opportunities you can refer candidates for</p>
              </div>
            </div>
            <div id="partnerSuggested" class="project-list"></div>
          </div>
        `;
      } else if (role === "factory") {
        body = `
          <div class="metric-grid portal-metrics">
            <div class="metric-card">
              <span>Projects posted</span>
              <strong id="companyJobsCount">—</strong>
              <small>Your published and draft jobs</small>
            </div>
            <div class="metric-card">
              <span>Manpower requests</span>
              <strong id="companyRequestsCount">—</strong>
              <small>Requests submitted</small>
            </div>
            <div class="metric-card">
              <span>Suggested freelancers</span>
              <strong id="companyTalentCount">—</strong>
              <small>Profiles matching the portal</small>
            </div>
          </div>
          <div class="content-card">
            <div class="card-heading">
              <div>
                <h3>Suggested freelancers</h3>
                <p>Discover talent profiles available in the portal</p>
              </div>
            </div>
            <div id="companySuggestedTalent" class="talent-grid"></div>
          </div>
        `;
      } else {
        body = `
          <div class="metric-grid portal-metrics">
            <div class="metric-card">
              <span>Registered accounts</span>
              <strong id="adminUserCount">—</strong>
              <small>All portal users</small>
            </div>
            <div class="metric-card">
              <span>Pending approvals</span>
              <strong id="adminPendingCount">—</strong>
              <small>Awaiting review</small>
            </div>
            <div class="metric-card">
              <span>Published projects</span>
              <strong id="adminJobCount">—</strong>
              <small>Open opportunities</small>
            </div>
          </div>
          <p>Manage account approvals, project listings, manpower requests and partner referrals from the menu.</p>
        `;
      }
    }

    else if (it.id === "users") {
      body = '<div id="adminUsers" class="project-list">Loading accounts…</div>';
    }

    else if (it.id === "rankings") {
      body = `
        <p class="form-note rank-admin-intro">
          Assign a score from 0 to 100. Rank labels are calculated automatically and shown in each freelancer dashboard. Only administrators can change scores.
        </p>
        <input class="search-input" id="rankSearch" placeholder="Search freelancers by name or email">
        <div id="adminRankings" class="project-list rank-admin-list">Loading freelancer rankings…</div>
      `;
    }

    else if (it.id === "engineers" && role === "admin") {
      body = `
        <div class="engineer-admin-grid">

          <form id="adminEngineerProjectForm" class="project-form">
            <h3>Create and assign project</h3>

            <label>Project title
              <input name="title" required maxlength="180">
            </label>

            <label>Freelancer
              <select name="engineer_id" id="adminEngineerSelect" required>
                <option value="">Loading approved freelancers…</option>
              </select>
            </label>

            <label>Description
              <textarea name="description" rows="3"></textarea>
            </label>

            <div class="form-row">
              <label>Start date
                <input name="start_date" type="date">
              </label>
              <label>Due date
                <input name="due_date" type="date">
              </label>
            </div>

            <label>Project status
              <select name="status">
                <option value="assigned">Assigned</option>
                <option value="in_progress">In progress</option>
                <option value="on_hold">On hold</option>
                <option value="completed">Completed</option>
              </select>
            </label>

            <button class="btn btn-primary">Create project</button>
          </form>

          <form id="adminEngineerTaskForm" class="project-form">
            <h3>Create and assign task</h3>

            <label>Project
              <select name="project_id" id="adminEngineerProjectSelect" required>
                <option value="">Create a project first</option>
              </select>
            </label>

            <label>Task title
              <input name="title" required maxlength="180">
            </label>

            <label>Instructions
              <textarea name="description" rows="3"></textarea>
            </label>

            <label>Due date
              <input name="due_date" type="date">
            </label>

            <label>Priority
              <select name="priority">
                <option value="medium">Medium</option>
                <option value="low">Low</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </label>

            <button class="btn btn-primary">Assign task</button>
          </form>

          <form id="adminEngineerPaymentForm" class="project-form">
            <h3>Add payment / earnings</h3>

            <label>Freelancer
              <select name="engineer_id" class="admin-engineer-select" required>
                <option value="">Loading freelancers…</option>
              </select>
            </label>

            <label>Project
              <select name="project_id" class="admin-project-select">
                <option value="">Optional</option>
              </select>
            </label>

            <div class="form-row">
              <label>Amount
                <input name="amount" type="number" min="0.01" step="0.01" required>
              </label>
              <label>Currency
                <select name="currency">
                  <option>INR</option>
                  <option>USD</option>
                </select>
              </label>
            </div>

            <label>Payment status
              <select name="status">
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="paid">Paid</option>
              </select>
            </label>

            <label>Notes
              <textarea name="notes"></textarea>
            </label>

            <button class="btn btn-primary">Save payment record</button>
          </form>
        </div>

        <h3>Assigned freelancer projects</h3>
        <div id="adminEngineerProjects" class="project-list">Loading…</div>

        <h3>Assigned freelancer tasks</h3>
        <div id="adminEngineerTasks" class="project-list">Loading…</div>

        <h3>Payment records</h3>
        <div id="adminEngineerPayments" class="project-list">Loading…</div>
      `;
    }

    else if (it.id === "jobs" && role === "factory") {
      body = `
        <form id="createJobForm" class="project-form">
          <label>Project / job title
            <input name="title" required>
          </label>

          <label>Job type
            <select name="job_type">
              <option value="freelance">Freelance project</option>
              <option value="permanent">Permanent</option>
              <option value="temporary">Temporary</option>
              <option value="contract">Contract</option>
            </select>
          </label>

          <label>Description
            <textarea name="description" rows="3"></textarea>
          </label>

          <label>Skills (comma separated)
            <input name="skills">
          </label>

          <div class="form-row">
            <label>Location
              <input name="location">
            </label>
            <label>Vacancies
              <input name="vacancies" type="number" min="1" value="1">
            </label>
          </div>

          <div class="form-row">
            <label>Minimum budget (₹)
              <input name="salary_min" type="number" min="0">
            </label>
            <label>Maximum budget (₹)
              <input name="salary_max" type="number" min="0">
            </label>
          </div>

          <button class="btn btn-primary">Publish project</button>
        </form>
        <div id="factoryJobs" class="project-list"></div>
      `;
    }

    else if (it.id === "jobs" && role === "admin") {
      body = '<div id="adminJobs" class="project-list">Loading jobs…</div>';
    }

    else if (it.id === "jobs") {
      body = '<div id="availableJobs" class="project-list">Loading projects…</div>';
    }

    else if (it.id === "applications" && role === "factory") {
      body = '<div id="companyApplications" class="project-list">Loading project applications…</div>';
    }

    else if (it.id === "analytics" && role === "freelancer") {
      body = `
        <div class="metric-grid portal-metrics">
          <div class="metric-card">
            <span>Total assigned projects</span>
            <strong id="analyticsProjectsTotal">—</strong>
            <small>Projects assigned by Admin</small>
          </div>
          <div class="metric-card">
            <span>Completed projects</span>
            <strong id="analyticsProjectsCompleted">—</strong>
            <small>All assigned tasks completed</small>
          </div>
          <div class="metric-card">
            <span>Task completion rate</span>
            <strong id="analyticsTaskCompletion">—</strong>
            <small>Completed tasks divided by all tasks</small>
          </div>
        </div>

        <div class="content-card freelancer-chart-card">
          <div class="card-heading">
            <div>
              <h3>Project completion</h3>
              <p>Completion percentage calculated from completed tasks in each project</p>
            </div>
          </div>
          <div id="engineerAnalyticsChart" class="engineer-analytics-chart"></div>
          <div id="engineerAnalyticsProjectProgress" class="engineer-project-grid"></div>
        </div>

        <div class="content-card">
          <div class="card-heading">
            <div>
              <h3>Task status breakdown</h3>
              <p>Live status of tasks assigned to you</p>
            </div>
          </div>
          <div id="engineerTaskStatusBreakdown" class="status-breakdown"></div>
        </div>
      `;
    }

    else if (it.id === "applications" && role === "freelancer") {
      body = `
        <h3>Projects assigned by Admin</h3>
        <div id="engineerMyProjectsOverview" class="project-list">Loading assigned projects…</div>

        <h3 style="margin-top:24px">Company job applications</h3>
        <div id="myPortalApplications" class="project-list">Loading applications…</div>
      `;
    }

    else if (it.id === "applications") {
      body = '<div id="myPortalApplications" class="project-list">Loading applications…</div>';
    }

    else if (it.id === "requests") {
      body = role === "factory"
        ? `
          <form id="manpowerRequestForm" class="project-form">
            <label>Facility / company name
              <input name="facility_name" required>
            </label>
            <label>Industry
              <input name="industry">
            </label>
            <label>Contact person
              <input name="contact_person" required>
            </label>
            <label>Contact email
              <input name="contact_email" type="email" required>
            </label>
            <label>Phone
              <input name="contact_phone">
            </label>
            <label>Roles required
              <input name="roles_required" required>
            </label>
            <div class="form-row">
              <label>Headcount
                <input name="headcount" type="number" min="1" required>
              </label>
              <label>Location
                <input name="location" required>
              </label>
            </div>
            <label>Employment type
              <select name="employment_type">
                <option value="temporary">Temporary</option>
                <option value="permanent">Permanent</option>
                <option value="contract">Contract</option>
              </select>
            </label>
            <label>Notes
              <textarea name="notes"></textarea>
            </label>
            <button class="btn btn-primary">Submit manpower request</button>
          </form>
          <div id="factoryRequests" class="project-list"></div>
        `
        : '<div id="adminRequests" class="project-list">Loading requests…</div>';
    }

    else if (it.id === "referrals") {
      body = `
        <form id="referralForm" class="project-form">
          <label>Contact name
            <input name="contact_name" required>
          </label>
          <label>Company name
            <input name="company_name">
          </label>
          <label>Contact email
            <input name="contact_email" type="email">
          </label>
          <label>Contact phone
            <input name="contact_phone">
          </label>
          <label>Opportunity notes
            <textarea name="opportunity_notes"></textarea>
          </label>
          <button class="btn btn-primary">Submit referral</button>
        </form>
      `;
    }

    else if (it.id === "candidates") {
      body = `
        <form id="candidateForm" class="project-form">
          <label>Candidate name
            <input name="candidate_name" required>
          </label>
          <label>Candidate email
            <input name="candidate_email" type="email">
          </label>
          <label>Phone
            <input name="candidate_phone">
          </label>
          <label>Professional title
            <input name="candidate_title">
          </label>
          <label>Skills (comma separated)
            <input name="skills">
          </label>
          <label>Experience years
            <input name="experience_years" type="number" min="0" step="0.5">
          </label>
          <label>Notes
            <textarea name="notes"></textarea>
          </label>
          <button class="btn btn-primary">Submit candidate</button>
        </form>
      `;
    }

    else if (it.id === "engineerProjects" && role === "freelancer") {
      body = `
        <div class="engineer-project-toolbar">
          <span class="form-note">Projects assigned to you by the administrator</span>
          <span id="engineerProjectCount" class="status">0 projects</span>
        </div>
        <div id="engineerMyProjects" class="engineer-project-grid">Loading assigned projects…</div>
      `;
    }

    else if (it.id === "engineerTasks" && role === "freelancer") {
      body = `
        <div class="engineer-task-toolbar">
          <p class="form-note">Move your tasks forward by updating their status. Changes refresh project completion and analytics.</p>
          <input id="engineerTaskSearch" class="search-input" placeholder="Search tasks or projects…">
        </div>
        <div id="engineerMyTasks" class="engineer-task-board">Loading assigned tasks…</div>
      `;
    }

    else if (it.id === "engineerEarnings" && role === "freelancer") {
      body = '<div id="engineerMyEarnings" class="project-list">Loading earnings…</div>';
    }

    else if (it.id === "profile") {
      body = `
        <form id="freelancerProfileSupabase" class="project-form">
          <label>Professional title
            <input name="professional_title" placeholder="e.g. Frontend Developer">
          </label>
          <label>Skills (comma separated)
            <input name="skills" placeholder="HTML, CSS, JavaScript">
          </label>
          <label>About you
            <textarea name="bio" rows="4"></textarea>
          </label>
          <label>Portfolio URL
            <input name="portfolio_url" type="url" placeholder="https://your-portfolio.example">
          </label>
          <label>GitHub profile URL
            <input name="github_url" type="url" placeholder="https://github.com/yourname">
          </label>
          <label>GitHub projects (one per line: Project name | URL | short description)
            <textarea name="github_projects_text" rows="5" placeholder="Portfolio site | https://github.com/you/project | Responsive portfolio
Task manager | https://github.com/you/task-manager | Full-stack task app"></textarea>
          </label>
          <label>Experience years
            <input name="experience_years" type="number" min="0" step="0.5">
          </label>
          <div class="form-row">
            <label>Expected hourly rate (₹)
              <input name="hourly_rate" type="number" min="0" step="1" placeholder="e.g. 800">
            </label>
            <label>Rate currency
              <select name="rate_currency">
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
              </select>
            </label>
          </div>
          <p class="form-note">Your rank is assigned by the Deeksha administrator and cannot be changed here.</p>
          <button class="btn btn-primary">Save profile</button>
        </form>
      `;
    }

    else if (it.id === "partners") {
      body = '<div id="adminReferrals" class="project-list">Loading referrals…</div>';
    }

    else if (it.id === "suggested") {
      body = '<div id="partnerSuggestedList" class="project-list">Loading suggested opportunities…</div>';
    }

    else if (it.id === "talent") {
      body = '<div id="factorySuggestedList" class="talent-grid">Loading suggested freelancers…</div>';
    }

    else if (it.id === "commissions") {
      body = '<div id="partnerCommissions" class="project-list">Loading commissions…</div>';
    }

    html += `
      <div class="dash-panel ${it.id === "overview" ? "" : "hidden"}"
           data-portal-section="${it.id}">
        ${portalPanel(it.label, "Manage this area securely.", body)}
      </div>
    `;
  }

  $("#portalContent").innerHTML = html;

  wirePortalForms();

  $$("[data-jump-tab]").forEach(b => {
    b.addEventListener("click", () => showPortalTab(b.dataset.jumpTab));
  });

  loadPortalData().catch(e => toast(e.message));
  showPortalTab("overview");
}

function roleLabel(r) {
  return ({
    freelancer: "Freelancer",
    partner: "Partner / Agency",
    factory: "Company / Factory",
    admin: "Administrator"
  })[r] || r;
}

function rankLabel(score) {
  const n = Number(score) || 0;
  if (n >= 95) return "Platinum";
  if (n >= 80) return "Gold";
  if (n >= 60) return "Silver";
  if (n >= 40) return "Bronze";
  return "Beginner";
}

function profileCompletion(profile) {
  if (!profile) return 0;

  const checks = [
    !!profile.professional_title,
    Array.isArray(profile.skills) && profile.skills.length > 0,
    !!profile.bio,
    !!profile.portfolio_url,
    profile.experience_years !== null && profile.experience_years !== undefined,
    profile.hourly_rate !== null && profile.hourly_rate !== undefined
  ];

  return Math.round(checks.filter(Boolean).length / checks.length * 100);
}

function makeActivityChart(apps) {
  const now = new Date();
  const buckets = [];

  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);

    buckets.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
      label: d.toLocaleDateString(undefined, {month:"short"}),
      count: 0
    });
  }

  for (const a of apps) {
    if (!a.created_at) continue;

    const d = new Date(a.created_at);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const b = buckets.find(x => x.key === key);

    if (b) b.count++;
  }

  const max = Math.max(1, ...buckets.map(x => x.count));
  const pts = buckets.map((b, i) => `${30 + i * 104},${130 - (b.count / max) * 95}`).join(" ");

  return `
    <svg class="freelancer-chart" viewBox="0 0 560 170"
         role="img" aria-label="Applications submitted over the last six months">
      <line x1="25" y1="135" x2="540" y2="135"/>
      <line x1="25" y1="85" x2="540" y2="85"/>
      <line x1="25" y1="35" x2="540" y2="35"/>
      <polyline points="${pts}"/>
      <g>
        ${buckets.map((b, i) => `
          <circle cx="${30 + i * 104}" cy="${130 - (b.count / max) * 95}" r="4"/>
          <text x="${30 + i * 104}" y="158" text-anchor="middle">${b.label}</text>
        `).join("")}
      </g>
    </svg>
  `;
}

function formObject(form) {
  return Object.fromEntries(new FormData(form).entries());
}
function engineerProjectPercent(project, tasks) {
  const projectTasks = tasks.filter(t => t.project_id === project.id);

  if (!projectTasks.length) {
    return project.status === "completed" ? 100 : 0;
  }

  const completed = projectTasks.filter(t => t.status === "done").length;

  return Math.round((completed / projectTasks.length) * 100);
}

function renderEngineerProjectCards(projectRows, taskRows) {
  if (!projectRows.length) {
    return '<div class="empty-state">No projects assigned yet.</div>';
  }

  return projectRows.map(project => {
    const relatedTasks = taskRows.filter(
      task => task.project_id === project.id
    );

    const completedTasks = relatedTasks.filter(
      task => task.status === "done"
    ).length;

    const percent = engineerProjectPercent(project, taskRows);

    const status = (project.status || "assigned").replaceAll("_", " ");

    return `
      <article class="engineer-project-card">
        <div class="engineer-project-card-top">
          <span class="engineer-project-icon">▦</span>
          <span class="engineer-status-pill status-${escapeHTML(project.status || "assigned")}">
            ${escapeHTML(status)}
          </span>
        </div>

        <h3>${escapeHTML(project.title)}</h3>

        <p class="engineer-project-description">
          ${escapeHTML(project.description || "No project description provided.")}
        </p>

        <div class="engineer-project-progress-head">
          <span>Project completion</span>
          <b>${percent}%</b>
        </div>

        <div class="rank-progress-track">
          <i style="width:${percent}%"></i>
        </div>

        <div class="engineer-project-card-foot">
          <span>${completedTasks}/${relatedTasks.length} tasks done</span>
          <span>Due ${escapeHTML(project.due_date || "Not set")}</span>
        </div>
      </article>
    `;
  }).join("");
}

function renderEngineerAnalyticsChart(projectRows, taskRows) {
  const host = $("#engineerAnalyticsChart");

  if (!host) return;

  if (!projectRows.length) {
    host.innerHTML = `
      <div class="empty-state">
        Your project completion graph will appear when an administrator assigns a project.
      </div>
    `;
    return;
  }

  const width = 760;
  const rowHeight = 58;
  const left = 210;
  const right = 70;
  const top = 28;
  const height = top + projectRows.length * rowHeight + 28;
  const plotWidth = width - left - right;

  const grid = [0, 25, 50, 75, 100].map(value => {
    const x = left + plotWidth * value / 100;

    return `
      <line
        x1="${x}"
        y1="${top - 8}"
        x2="${x}"
        y2="${height - 20}"
        class="analytics-grid-line"
      />

      <text
        x="${x}"
        y="${height - 4}"
        text-anchor="middle"
        class="analytics-axis-label"
      >
        ${value}%
      </text>
    `;
  }).join("");

  const bars = projectRows.map((project, index) => {
    const y = top + index * rowHeight;

    const percent = engineerProjectPercent(project, taskRows);

    const projectTasks = taskRows.filter(
      task => task.project_id === project.id
    );

    const completed = projectTasks.filter(
      task => task.status === "done"
    ).length;

    const total = projectTasks.length;

    const projectName = project.title.length > 27
      ? project.title.slice(0, 26) + "…"
      : project.title;

    return `
      <text
        x="${left - 14}"
        y="${y + 18}"
        text-anchor="end"
        class="analytics-project-label"
      >
        ${escapeHTML(projectName)}
      </text>

      <rect
        x="${left}"
        y="${y}"
        width="${plotWidth}"
        height="18"
        rx="9"
        class="analytics-bar-track"
      />

      <rect
        x="${left}"
        y="${y}"
        width="${plotWidth * percent / 100}"
        height="18"
        rx="9"
        class="analytics-bar-fill"
      />

      <text
        x="${left + plotWidth + 12}"
        y="${y + 14}"
        class="analytics-value-label"
      >
        ${percent}%
      </text>

      <text
        x="${left}"
        y="${y + 35}"
        class="analytics-sub-label"
      >
        ${completed} of ${total} tasks completed
      </text>
    `;
  }).join("");

  host.innerHTML = `
    <div class="engineer-chart-scroll">
      <svg
        class="engineer-progress-svg"
        viewBox="0 0 ${width} ${height}"
        role="img"
        aria-label="Freelancer project completion graph"
      >
        ${grid}
        ${bars}
      </svg>
    </div>
  `;
}

async function loadEngineerWorkspaceData(sb, id) {
  const [projects, tasks, payments] = await Promise.all([
    sb
      .from("engineer_projects")
      .select("id,title,description,status,start_date,due_date")
      .eq("assigned_engineer_id", id)
      .order("created_at", {ascending:false}),

    sb
      .from("engineer_tasks")
      .select("id,title,description,status,priority,due_date,project_id,engineer_projects(title)")
      .eq("assigned_to", id)
      .order("created_at", {ascending:false}),

    sb
      .from("engineer_payments")
      .select("id,amount,currency,status,notes,created_at,engineer_projects(title)")
      .eq("engineer_id", id)
      .order("created_at", {ascending:false})
  ]);

  for (const result of [projects, tasks, payments]) {
    if (result.error) throw result.error;
  }

  const projectRows = projects.data || [];
  const taskRows = tasks.data || [];
  const paymentRows = payments.data || [];

  const completedProjects = projectRows.filter(
    project => project.status === "completed"
  ).length;

  const activeProjects = projectRows.filter(
    project => ["in_progress", "active"].includes(project.status)
  ).length;

  const completedTasks = taskRows.filter(
    task => task.status === "done"
  ).length;

  const taskRate = taskRows.length
    ? Math.round(completedTasks / taskRows.length * 100)
    : 0;

  const put = (elementId, value) => {
    const node = document.getElementById(elementId);
    if (node) node.textContent = String(value);
  };

  put("engineerOverviewTotal", projectRows.length);
  put("engineerOverviewActive", activeProjects);
  put("engineerOverviewCompleted", completedProjects);

  put("analyticsProjectsTotal", projectRows.length);
  put("analyticsProjectsCompleted", completedProjects);
  put("analyticsTaskCompletion", `${taskRate}%`);

  const cards = renderEngineerProjectCards(projectRows, taskRows);

  const overviewProgress = $("#engineerOverviewProjectProgress");

  if (overviewProgress) {
    overviewProgress.innerHTML = cards;
  }

  const projectsHost = $("#engineerMyProjects");

  if (projectsHost) {
    projectsHost.innerHTML = cards;
  }

  put(
    "engineerProjectCount",
    `${projectRows.length} project${projectRows.length === 1 ? "" : "s"}`
  );

  renderRows(
    "engineerMyProjectsOverview",
    projectRows.map(project => `
      <article class="project-item">
        <div>
          <b>${escapeHTML(project.title)}</b>
          <p>
            ${escapeHTML((project.status || "").replaceAll("_", " "))}
            · Due ${escapeHTML(project.due_date || "—")}
          </p>
        </div>
      </article>
    `)
  );

  renderEngineerAnalyticsChart(projectRows, taskRows);

  const analyticsProgress = $("#engineerAnalyticsProjectProgress");

  if (analyticsProgress) {
    analyticsProgress.innerHTML = cards;
  }

  // Freelancer skills
  const skillHost = $("#engineerOverviewSkills");

  if (skillHost) {
    const skills = window.__engineerProfileSkills || [];

    skillHost.innerHTML = skills.length
      ? skills.map(skill => `<span>${escapeHTML(skill)}</span>`).join("")
      : '<span class="form-note">Add your skills in My profile & skills.</span>';
  }

  // GitHub profile and projects
  const githubHost = $("#engineerOverviewGithub");

  if (githubHost) {
    const profile = window.__engineerProfileData || {};
    const repositories = profile.github_projects || [];

    githubHost.innerHTML =
      (
        profile.github_url
          ? `<a class="github-profile-link" href="${escapeHTML(profile.github_url)}" target="_blank" rel="noopener noreferrer">↗ Open GitHub profile</a>`
          : ""
      ) +
      (
        repositories.length
          ? repositories.map(repo => `
              <a
                class="github-project-item"
                href="${escapeHTML(repo.url)}"
                target="_blank"
                rel="noopener noreferrer"
              >
                <b>${escapeHTML(repo.name || "GitHub project")}</b>
                <small>${escapeHTML(repo.description || repo.url)}</small>
              </a>
            `).join("")
          : '<span class="form-note">Add GitHub projects in My profile & skills.</span>'
      );
  }

  // Task status breakdown
  const statusKeys = [
    ["todo", "To Do"],
    ["in_progress", "In Progress"],
    ["review", "Checking"],
    ["done", "Done"]
  ];

  const statusNode = $("#engineerTaskStatusBreakdown");

  if (statusNode) {
    statusNode.innerHTML = statusKeys.map(([key, label]) => {
      const count = taskRows.filter(task => task.status === key).length;

      const percentage = taskRows.length
        ? count / taskRows.length * 100
        : 0;

      return `
        <div class="status-breakdown-row">
          <span>${label}</span>
          <div class="status-track">
            <i style="width:${percentage}%"></i>
          </div>
          <b>${count}</b>
        </div>
      `;
    }).join("");
  }

  // Task board
  const taskColumns = [
    ["todo", "To Do"],
    ["in_progress", "In Progress"],
    ["review", "Checking"],
    ["done", "Done"]
  ];

  const tasksHost = $("#engineerMyTasks");

  if (tasksHost) {
    tasksHost.innerHTML = taskColumns.map(([key, label]) => {
      const rows = taskRows.filter(task => task.status === key);

      return `
        <section class="engineer-task-column">
          <header>
            <h3>${label}</h3>
            <span>${rows.length}</span>
          </header>

          <div class="engineer-task-column-body">
            ${
              rows.length
                ? rows.map(task => `
                    <article class="engineer-task-card">
                      <div class="engineer-task-card-meta">
                        <span class="task-priority priority-${escapeHTML(task.priority || "medium")}">
                          ${escapeHTML(task.priority || "medium")}
                        </span>
                        <small>${escapeHTML(task.due_date || "No due date")}</small>
                      </div>

                      <h4>${escapeHTML(task.title)}</h4>

                      <p>${escapeHTML(task.engineer_projects?.title || "Project")}</p>

                      ${
                        task.description
                          ? `<small class="engineer-task-description">${escapeHTML(task.description)}</small>`
                          : ""
                      }

                      <label class="engineer-task-update">
                        Update status

                        <select
                          data-engineer-task-status="${task.id}"
                          data-previous-status="${task.status}"
                        >
                          <option value="todo" ${task.status === "todo" ? "selected" : ""}>To Do</option>
                          <option value="in_progress" ${task.status === "in_progress" ? "selected" : ""}>In Progress</option>
                          <option value="review" ${task.status === "review" ? "selected" : ""}>Checking</option>
                          <option value="done" ${task.status === "done" ? "selected" : ""}>Done</option>
                        </select>
                      </label>
                    </article>
                  `).join("")
                : '<div class="engineer-task-empty">No tasks</div>'
            }
          </div>
        </section>
      `;
    }).join("");
  }

  // Task search
  const taskSearch = $("#engineerTaskSearch");

  if (taskSearch && tasksHost) {
    taskSearch.oninput = () => {
      const query = taskSearch.value.toLowerCase();

      tasksHost.querySelectorAll(".engineer-task-card").forEach(card => {
        card.classList.toggle(
          "hidden",
          !card.textContent.toLowerCase().includes(query)
        );
      });
    };
  }

  // Save task status
  $$("[data-engineer-task-status]").forEach(select => {
    select.addEventListener("change", async () => {
      const previous = select.dataset.previousStatus || select.value;
      const newStatus = select.value;

      select.disabled = true;

      const {error} = await sb
        .from("engineer_tasks")
        .update({status:newStatus})
        .eq("id", select.dataset.engineerTaskStatus)
        .eq("assigned_to", id);

      if (error) {
        toast(error.message);
        select.value = previous;
        select.disabled = false;
        return;
      }

      toast("Task status saved. Refreshing project progress…");

      try {
        await loadPortalData();
      } catch (refreshError) {
        toast(`Task saved, but refresh failed: ${refreshError.message}`);
        select.disabled = false;
      }
    });
  });

  // Payment records
  renderRows(
    "engineerMyEarnings",
    paymentRows.map(payment => `
      <article class="project-item">
        <div>
          <b>${escapeHTML(payment.currency || "INR")} ${Number(payment.amount).toLocaleString()}</b>
          <p>
            ${escapeHTML(payment.engineer_projects?.title || "General payment")}
            · ${escapeHTML(payment.notes || "")}
          </p>
        </div>
        <span class="status">${escapeHTML(payment.status)}</span>
      </article>
    `)
  );
}
async function loadAdminEngineerData(sb) {
  const [users, projects, tasks, payments] = await Promise.all([
    sb.from("profiles")
      .select("id,full_name,email")
      .eq("role", "freelancer")
      .eq("account_status", "approved")
      .order("full_name"),

    sb.from("engineer_projects")
      .select("id,title,description,status,start_date,due_date,assigned_engineer_id,profiles!engineer_projects_assigned_engineer_id_fkey(full_name,email)")
      .order("created_at", {ascending:false}),

    sb.from("engineer_tasks")
      .select("id,title,status,priority,due_date,project_id,engineer_projects(title)")
      .order("created_at", {ascending:false}),

    sb.from("engineer_payments")
      .select("id,amount,currency,status,notes,created_at,profiles!engineer_payments_engineer_id_fkey(full_name,email)")
      .order("created_at", {ascending:false})
  ]);

  for (const result of [users, projects, tasks, payments]) {
    if (result.error) throw result.error;
  }

  // Populate freelancer selection
  const freelancerOptions = (users.data || []).map(user => `
    <option value="${user.id}">
      ${escapeHTML(user.full_name || user.email)}
      · ${escapeHTML(user.email || "")}
    </option>
  `).join("");

  const engineerSelect = $("#adminEngineerSelect");

  if (engineerSelect) {
    engineerSelect.innerHTML =
      '<option value="">Choose freelancer</option>' + freelancerOptions;
  }

  $$(".admin-engineer-select").forEach(select => {
    select.innerHTML =
      '<option value="">Choose freelancer</option>' + freelancerOptions;
  });

  // Populate project selection
  const projectOptions = (projects.data || []).map(project => `
    <option value="${project.id}">
      ${escapeHTML(project.title)}
    </option>
  `).join("");

  const projectSelect = $("#adminEngineerProjectSelect");

  if (projectSelect) {
    projectSelect.innerHTML =
      '<option value="">Choose project</option>' + projectOptions;
  }

  $$(".admin-project-select").forEach(select => {
    select.innerHTML =
      '<option value="">Optional project</option>' + projectOptions;
  });

  // Admin project list
  renderRows(
    "adminEngineerProjects",
    (projects.data || []).map(project => `
      <article class="project-item">
        <div>
          <b>${escapeHTML(project.title)}</b>

          <p>
            Freelancer:
            ${escapeHTML(project.profiles?.full_name || "Freelancer")}
          </p>

          <p>
            Status:
            <span class="status">
              ${escapeHTML((project.status || "assigned").replaceAll("_", " "))}
            </span>
          </p>

          <p>
            Due date: ${escapeHTML(project.due_date || "Not set")}
          </p>

          <p>${escapeHTML(project.description || "")}</p>
        </div>
      </article>
    `)
  );

  // Admin task list
  renderRows(
    "adminEngineerTasks",
    (tasks.data || []).map(task => {
      const labels = {
        todo: "To Do",
        in_progress: "In Progress",
        review: "Checking",
        done: "Done"
      };

      return `
        <article class="project-item">
          <div>
            <b>${escapeHTML(task.title)}</b>

            <p>
              Project:
              ${escapeHTML(task.engineer_projects?.title || "Project")}
            </p>

            <p>
              Task status:
              <span class="status">
                ${escapeHTML(labels[task.status] || task.status)}
              </span>
            </p>

            <p>
              Priority: ${escapeHTML(task.priority || "medium")}
              · Due: ${escapeHTML(task.due_date || "Not set")}
            </p>
          </div>
        </article>
      `;
    })
  );

  // Admin payment list
  renderRows(
    "adminEngineerPayments",
    (payments.data || []).map(payment => `
      <article class="project-item">
        <div>
          <b>
            ${escapeHTML(payment.profiles?.full_name || "Freelancer")}
            · ${escapeHTML(payment.currency || "INR")}
            ${Number(payment.amount || 0).toLocaleString()}
          </b>

          <p>
            Status: ${escapeHTML(payment.status || "pending")}
          </p>

          <p>${escapeHTML(payment.notes || "")}</p>
        </div>
      </article>
    `)
  );
}