const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];

// Resize uploaded profile photos to reduce download time.
// Original documents such as COI and GST are never passed through this function.
async function resizeProfilePhoto(file, maxSize = 800, quality = 0.78) {
  if (!file || !file.type.startsWith("image/")) {
    return file;
  }

  return new Promise((resolve, reject) => {
    const image = new Image();
    const objectUrl = URL.createObjectURL(file);

    image.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
      const width = Math.round(image.width * scale);
      const height = Math.round(image.height * scale);

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;

      const context = canvas.getContext("2d");

      if (!context) {
        URL.revokeObjectURL(objectUrl);
        reject(new Error("Unable to resize the profile photo."));
        return;
      }

      context.drawImage(image, 0, 0, width, height);

      canvas.toBlob(blob => {
        URL.revokeObjectURL(objectUrl);

        if (!blob) {
          reject(new Error("Unable to process the profile photo."));
          return;
        }

        // Upload the optimized image as JPEG.
        resolve(new File(
          [blob],
          file.name.replace(/\.[^.]+$/, "") + ".jpg",
          { type: "image/jpeg", lastModified: Date.now() }
        ));
      }, "image/jpeg", quality);
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Unable to read the selected profile photo."));
    };

    image.src = objectUrl;
  });
}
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

// Cache private photo URLs during the current browser session.
// This avoids generating new signed URLs every time a dashboard panel opens.
window.dakshyaniPhotoCache = window.dakshyaniPhotoCache || new Map();
let selectedRole = "";
let applications = JSON.parse(localStorage.getItem("dakshyaniTechnologiesApplications") || "[]");
let postedProjects = JSON.parse(localStorage.getItem("dakshyaniTechnologiesProjects") || "[]");
let shortlisted = JSON.parse(localStorage.getItem("dakshyaniTechnologiesShortlist") || "[]");

window.addEventListener("load", () => setTimeout(() => $("#loader").classList.add("done"), 700));
window.addEventListener("scroll", () => {
 const max = document.documentElement.scrollHeight - innerHeight;
 $("#scrollProgress").style.width = (max > 0 ? scrollY/max*100 : 0) + "%";
});
const field = $("#particleField");
for(let i=0;i<35;i++){const p=document.createElement("i");p.className="particle";p.style.left=Math.random()*100+"%";p.style.top=(40+Math.random()*60)+"%";p.style.animationDelay=(-Math.random()*9)+"s";p.style.animationDuration=(6+Math.random()*8)+"s";field.append(p);}
const observer = new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add("visible");observer.unobserve(e.target)}}),{threshold:.12});
$$(".reveal").forEach(el=>observer.observe(el));

function toast(message){const t=$("#toast");t.textContent=message;t.classList.add("show");clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>t.classList.remove("show"),2600)}
function openAuth(mode="signup",role=""){
 $("#authModal").classList.remove("hidden");$("#authForm").classList.add("hidden");$("#changeRole").classList.add("hidden");$(".role-options").classList.remove("hidden");
 $("#authTitle").textContent=mode==="login"?"Welcome back.":"Choose your space.";
 $("#authSubtitle").textContent="Tell us how you want to use the platform.";
 if(role) chooseRole(role);
}
function closeAuth(){$("#authModal").classList.add("hidden")}
$$("[data-open-auth]").forEach(b=>b.addEventListener("click",()=>openAuth(b.dataset.openAuth,b.dataset.role||"")));
$("#closeModal").addEventListener("click",closeAuth);
$("#authModal").addEventListener("click",e=>{if(e.target.id==="authModal")closeAuth()});

function chooseRole(role) {
  console.log("SELECTED LOGIN TYPE:", role);
  selectedRole = role;

  $(".role-options").classList.add("hidden");
  $("#authForm").classList.remove("hidden");
  $("#changeRole").classList.remove("hidden");

  // Always start with Sign In mode.
  authMode = "signin";

  $("#signInMode").classList.add("active");
  $("#signUpMode").classList.remove("active");

  $("#authNameLabel").classList.add("hidden");
  $("#authName").required = false;

  $("#authSubmit").textContent = "Sign In ↗";

  // Admin accounts cannot register through the website.
  if (role === "admin") {
    $("#signUpMode").classList.add("hidden");

    $("#authTitle").textContent = "Admin Login";
    $("#authSubtitle").textContent =
      "Sign in to manage Dakshyani Technologies.";

    $("#authMessage").textContent =
      "Use your existing approved Admin account.";
  } else {
    $("#signUpMode").classList.remove("hidden");

    $("#authTitle").textContent =
      role === "freelancer"
        ? "Your talent journey starts here."
        : role === "factory"
        ? "Let’s build your factory workforce."
        : "Let’s build your team.";

    $("#authSubtitle").textContent =
      role === "freelancer"
        ? "Create your demo freelancer workspace."
        : role === "factory"
        ? "Create your demo factory workspace."
        : "Create your demo company workspace.";

    $("#authMessage").textContent =
      "Sign in using your existing account credentials.";
  }
}

$$("[data-role-choice]").forEach(b=>b.addEventListener("click",()=>chooseRole(b.dataset.roleChoice)));
$("#changeRole").addEventListener("click",()=>{$(".role-options").classList.remove("hidden");$("#authForm").classList.add("hidden");$("#changeRole").classList.add("hidden");$("#authTitle").textContent="Choose your space."});

// ==========================================
// SUPABASE AUTHENTICATION
// Supports Sign In and Create Account.
// Keeps existing database role names.
// ==========================================

// Start in Sign In mode.
let authMode = "signin";

// Get the existing Supabase client.
const authClient = window.deekshaClient;

// Switch the form to Sign In mode.
$("#signInMode").addEventListener("click", () => {
  authMode = "signin";

  $("#signInMode").classList.add("active");
  $("#signUpMode").classList.remove("active");

  $("#authNameLabel").classList.add("hidden");
  $("#authName").required = false;

  $("#authSubmit").textContent = "Sign In ↗";
  $("#authMessage").textContent =
    "Sign in using your existing account credentials.";
});

// Switch the form to Create Account mode.
$("#signUpMode").addEventListener("click", () => {
  authMode = "signup";

  $("#signUpMode").classList.add("active");
  $("#signInMode").classList.remove("active");

  $("#authNameLabel").classList.remove("hidden");
  $("#authName").required = true;

  $("#authSubmit").textContent = "Create Account ↗";
  $("#authMessage").textContent =
    "Your new account will require approval.";
});

// Submit Sign In or Create Account.
$("#authForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  // Make sure Supabase is available.
  if (!authClient || !authClient.auth) {
    $("#authMessage").textContent =
      "Supabase connection is unavailable. Please refresh the page.";
    return;
  }

  const email = $("#authEmail").value.trim();
  const password = $("#authPassword").value;
  const name = $("#authName").value.trim();

  // Convert the website's Factory choice to the existing partner role.
  // Convert Factory to the existing partner database role.
  const databaseRole =
    selectedRole === "factory" ? "partner" : selectedRole;

  // Admin accounts can sign in but cannot register.
  if (authMode === "signup" && selectedRole === "admin") {
    $("#authMessage").textContent =
      "Admin registration is not available.";
    return;
  }

  // Validate the selected account role.
  const allowedRoles =
    authMode === "signup"
      ? ["freelancer", "partner", "company"]
      : ["freelancer", "partner", "company", "admin"];

  if (!allowedRoles.includes(databaseRole)) {
    $("#authMessage").textContent =
      "Please select a valid account type.";
    return;
  }

  // Disable the submit button while Supabase processes the request.
  const submitButton = $("#authSubmit");
  submitButton.disabled = true;
  submitButton.textContent = "Please wait...";

  try {

    // ======================================
    // CREATE ACCOUNT
    // ======================================
    if (authMode === "signup") {

      if (!name) {
        throw new Error("Please enter your name.");
      }

      const { data, error } = await authClient.auth.signUp({
        email,
        password,

        // The existing database trigger reads these metadata values.
        options: {
          data: {
            full_name: name,
            role: databaseRole
          }
        }
      });

      if (error) throw error;

      // Supabase may require email confirmation before sign-in.
      if (!data.session) {
        $("#authMessage").textContent =
          "Account created. Please check your email to confirm your address. Your account will remain pending approval.";
        return;
      }

      // A session exists: load the user's database profile.
      console.log("LOGIN ROLE CHECK:", {
        selectedRole,
        databaseRole,
        authMode,
        email
      });

      await loadAuthenticatedProfile(data.user);
    }

    // ======================================
    // SIGN IN
    // ======================================
    else {

      const { data, error } =
        await authClient.auth.signInWithPassword({
          email,
          password
        });

      if (error) throw error;

      // Load the profile created by the existing signup trigger.
      await loadAuthenticatedProfile(data.user);

    }

  } catch (error) {

    console.error("Authentication error:", error);

    $("#authMessage").textContent =
      error.message || "Authentication failed. Please try again.";

  } finally {

    // Restore the correct button label.
    submitButton.disabled = false;
    submitButton.textContent =
      authMode === "signup" ? "Create Account ↗" : "Sign In ↗";

  }
});


// ==========================================
// LOAD AUTHENTICATED USER PROFILE
// Checks role and approval status before
// opening the existing dashboard.
// ==========================================


// Load the authenticated user's profile and open the correct dashboard.

async function loadAuthenticatedProfile(user, isRestoring = false) {

  const { data: profile, error } = await authClient
    .from("profiles")
    .select("id, full_name, email, role, account_status")
    .eq("id", user.id)
    .single();

  if (error) {
    throw new Error(
      "Your account profile could not be loaded: " + error.message
    );
  }

  // Convert database roles into website dashboard roles.
  const dashboardRole =
    profile.role === "partner" ? "factory" : profile.role;

  // Allow the four supported dashboard roles.
  if (!["freelancer", "company", "factory", "admin"].includes(dashboardRole)) {
    await authClient.auth.signOut();
    throw new Error("This account type is not supported on this website.");
  }

  // Verify the selected login type.
  if (!isRestoring && selectedRole !== dashboardRole) {
    console.log("PROFILE ROLE CHECK:", {
      selectedRole,
      databaseRole: profile.role,
      dashboardRole,
      isRestoring,
      email: profile.email
    });
    await authClient.auth.signOut();
    throw new Error(
      "This account belongs to a different account type. Please select the correct login."
    );
  }

  // Only approved accounts may access dashboards.
  if (profile.account_status !== "approved") {
    await authClient.auth.signOut();
    throw new Error(
      "Your account is awaiting administrator approval. Please contact the administrator."
    );
  }

  const displayName = profile.full_name || user.email || "User";

  localStorage.setItem(
    "dakshyaniTechnologiesUser",
    JSON.stringify({
      id: user.id,
      name: displayName,
      role: dashboardRole
    })
  );

  closeAuth();
  console.log("OPENING DASHBOARD:", dashboardRole);
  await showDashboard(dashboardRole, displayName);
}


async function showDashboard(role, name) {
  currentRole = role;

  $("#landing").classList.add("hidden");

  $("#freelancerDashboard").classList.toggle("hidden", role !== "freelancer");
  $("#companyDashboard").classList.toggle("hidden", role !== "company");
  $("#factoryDashboard").classList.toggle("hidden", role !== "factory");
  $("#adminDashboard").classList.toggle("hidden", role !== "admin");

  if (role === "freelancer") {
    $("#freelancerGreeting").textContent = `Good evening, ${name} 👋`;
    $("#freelancerName").textContent = name;
    $("#profileName").value = name;

    renderProjects();
    renderApplications();
    await Promise.all([
      loadAssignedProjects(),
      loadFreelancerProfile(),
      loadFreelancerFiles()
    ]);

  } else if (role === "company") {
    $("#companyGreeting").textContent = `Welcome back, ${name} 👋`;
    $("#companyName").textContent = name;

    renderTalent();
    renderCompanyProjects();
    renderFeaturedTalent();

  } else if (role === "factory") {
    $("#factoryGreeting").textContent = `Welcome back, ${name} 👋`;
    $("#factoryName").textContent = name;

    renderFactoryRequests();

  } else if (role === "admin") {
    $("#adminGreeting").textContent = `Welcome back, ${name} 👋`;
    $("#adminName").textContent = name;

    loadAdminFreelancers();
  }

  window.scrollTo(0, 0);
}


function goHome(){ $("#landing").classList.remove("hidden");$("#freelancerDashboard").classList.add("hidden");$("#companyDashboard").classList.add("hidden");$("#factoryDashboard").classList.add("hidden");window.scrollTo(0,0); }
$$("[data-home]").forEach(b=>b.addEventListener("click",e=>{e.preventDefault();goHome()}));
$$("[data-logout]").forEach(b=>b.addEventListener("click",()=>{localStorage.removeItem("dakshyaniTechnologiesUser");goHome();toast("You have logged out.")}));



function activatePanel(role, panel) {

  // Select the correct dashboard.
  const prefix =
    role === "freelancer"
      ? "freelancer"
      : role === "factory"
        ? "factory"
        : role === "admin"
          ? "admin"
          : "company";

  const dashboard = $(`#${prefix}Dashboard`);

  if (!dashboard) return;

  // Highlight selected sidebar button.
  dashboard.querySelectorAll(".side-link[data-panel]")
    .forEach(button => {
      button.classList.toggle(
        "active",
        button.dataset.panel === panel
      );
    });

  // Hide all dashboard panels.
  dashboard.querySelectorAll(".dash-panel")
    .forEach(section => {
      section.classList.add("hidden");
    });

  // Show selected panel.
  const target = $(`#${prefix}-${panel}`);

  if (target) {
    target.classList.remove("hidden");
  }

  // Freelancer panels.
  if (role === "freelancer" && panel === "my-projects") {
    loadAssignedProjects();
  }

  if (role === "freelancer" && panel === "applications") {
    renderApplications();
  }

  if (role === "freelancer" && panel === "projects") {
    renderProjects();
  }

  // Freelancer Feedback.
  if (role === "freelancer" && panel === "feedback") {
  loadFreelancerProjectFeedback();
  }

  // Company Manage Projects panel.
  if (role === "company" && panel === "manage") {
    renderCompanyProjects();
  }

  // Company Feedback Requests panel.
  if (role === "company" && panel === "feedback") {
    loadCompanyFeedbackRequests();
  }

  // Factory panels.
  if (role === "factory" && panel === "history") {
    renderFactoryRequests();
  }

  // Load company details when opening either the Profile or Overview.
  // Load company details and assigned engineer count when opening the Overview or Profile.
  if (
    role === "company" &&
    (panel === "profile" || panel === "overview")
  ) {
    loadCompanyProfile();

    // Refresh the assigned engineer count on the Company Overview.
    if (panel === "overview") {
      loadCompanyAssignedEngineerCount();
      loadCompanyAssignedEngineerProfiles();
    }
  }
  // Load the number of engineers assigned directly to this company.
  async function loadCompanyAssignedEngineerCount() {
    const client = window.deekshaClient;
    const countElement = document.getElementById("adminAssignedEngineerCount");

    // Stop if Supabase or the dashboard count element is unavailable.
    if (!client || !countElement) return;

    // Get the logged-in company account.
    const { data: { user }, error: authError } =
      await client.auth.getUser();

    if (authError || !user) {
      console.error("Unable to identify company user:", authError);
      return;
    }

    // Count engineers assigned to this company.
    const { count, error } = await client
      .from("company_engineer_assignments")
      .select("engineer_id", { count: "exact", head: true })
      .eq("company_id", user.id);

    if (error) {
      console.error("Unable to load assigned engineer count:", error);
      countElement.textContent = "0";
      return;
    }

    // Display the total assigned engineers.
    countElement.textContent = count ?? 0;
  }

  // Admin panels.
  // Admin Freelancer Management.
  if (role === "admin" && panel === "freelancers") {
    loadAdminFreelancers();
    loadAdminProjectFreelancers();
    initializeAdminProjectManagement();
    loadAdminProjects();
  }
  // Admin panels.
  // Admin Freelancer Management.
  if (role === "admin" && panel === "freelancers") {
    loadAdminFreelancers();
    loadAdminProjectFreelancers();
    initializeAdminProjectManagement();
    loadAdminProjects();
  }
    // Admin Job Review & Assignment.
  if (role === "admin" && panel === "job-review") {
    loadAdminJobReviews();
  }

  // Admin Feedback Management.
  if (role === "admin" && panel === "feedback-management") {
    loadAdminFreelancerProjectFeedback();
  }

  // Admin Company Management.
  if (role === "admin" && panel === "companies") {
    loadAdminCompanies();
    initAdminCompanyFeedbackRequests();
  }

}

  

$$("[data-panel]").forEach(b=>b.addEventListener("click",()=>activatePanel(currentRole,b.dataset.panel)));

function projectCard(p,showApply=true){
 const applied = applications.some(
  a => String(a.id) === String(p.id)
  );
 return `<article class="project-item"><div><h4>${escapeHTML(p.title)}</h4><p>${escapeHTML(p.company||"Your company")} · ${escapeHTML(p.skill)}</p><div class="project-meta"><span>◷ ${escapeHTML(p.time||"Flexible")}</span><b>${escapeHTML(p.budget||"Budget negotiable")}</b></div></div><div class="project-actions">${showApply?`<button class="mini-btn ${applied?"applied":""}" data-apply="${p.id}" ${applied?"disabled":""}>${applied?"Applied ✓":"Apply now ↗"}</button>`:`<span class="status">Published</span>`}</div></article>`;
}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function allProjectData() {
  return window.supabaseJobProjects || [];
}

async function renderProjects() {
  const client = window.deekshaClient;

  const recommended = document.getElementById("recommendedProjects");
  const allProjectsContainer = document.getElementById("allProjects");
  const applicationCount = document.getElementById("applicationCount");

  try {
    // Load published projects from Supabase.
    const { data: jobs, error } = await client
      .from("jobs")
      .select(`
        id,
        title,
        description,
        skills,
        location,
        salary_min,
        salary_max,
        project_budget,
        job_type,
        status,
        factory_id
      `)
      .eq("status", "published")
      .order("created_at", { ascending: false });

    if (error) throw error;

    // Convert Supabase jobs into the existing project-card format.
    window.supabaseJobProjects = (jobs || []).map(job => ({
      id: job.id,
      title: job.title,
      company: "Company Project",
      skill: Array.isArray(job.skills)
        ? job.skills.join(", ")
        : "",
      budget: job.project_budget != null
        ? "₹" + Number(job.project_budget).toLocaleString("en-IN")
        : "Budget negotiable",
      time: job.job_type || "Flexible",
      description: job.description,
      location: job.location,
      factory_id: job.factory_id
    }));

    const projects = window.supabaseJobProjects;

    const html = projects
      .map(project => projectCard(project))
      .join("");

    if (recommended) {
      recommended.innerHTML = html;
    }

    if (allProjectsContainer) {
      allProjectsContainer.innerHTML = html;
    }

    if (applicationCount) {
      applicationCount.textContent =
        String(applications.length).padStart(2, "0");
    }

    // Apply button handler.
    document.querySelectorAll("[data-apply]").forEach(button => {
      button.addEventListener("click", async () => {
        const jobId = button.dataset.apply;

        if (applications.some(a => String(a.id) === String(jobId))) {
          return;
        }

        const client = window.deekshaClient;

        button.disabled = true;
        button.textContent = "Applying...";

        try {
          const {
            data: { user },
            error: authError
          } = await client.auth.getUser();

          if (authError) throw authError;
          if (!user) throw new Error("Please log in again.");

          const { error: insertError } = await client
            .from("applications")
            .insert({
              job_id: jobId,
              freelancer_id: user.id,
              status: "submitted",
              cover_note: ""
            });

          if (insertError) throw insertError;

          applications.push({ id: jobId });

          localStorage.setItem(
            "dakshyaniTechnologiesApplications",
            JSON.stringify(applications)
          );

          renderProjects();

          toast("Application submitted successfully!");

        } catch (error) {
          console.error("Application submission error:", error);

          button.disabled = false;
          button.textContent = "Apply now ↗";

          toast(error.message || "Unable to submit application.");
        }
      });
    });

  } catch (error) {
    console.error("Freelancer projects loading error:", error);

    if (recommended) {
      recommended.innerHTML = "<p>Unable to load projects.</p>";
    }

    if (allProjectsContainer) {
      allProjectsContainer.innerHTML = "<p>Unable to load projects.</p>";
    }
  }
}




// Load Freelancer Overview statistics from Supabase

async function loadFreelancerOverviewStats() {
  const activeElement = document.getElementById("activeProjectCount");
  const completedElement = document.getElementById("completedProjectCount");

  if (!activeElement || !completedElement) return;

  try {
    const { data: sessionData, error: sessionError } =
      await authClient.auth.getSession();

    if (sessionError) throw sessionError;

    const user = sessionData?.session?.user;

    if (!user) return;

    // Get all projects assigned to this freelancer
    const { data: projects, error } = await authClient
      .from("engineer_projects")
      .select("id, status")
      .eq("assigned_engineer_id", user.id);

    if (error) throw error;

    const allProjects = projects || [];

    // Count assigned and active projects together
    const activeCount = allProjects.filter(project =>
      ["assigned", "active", "in_progress", "planned", "on_hold"]
        .includes(String(project.status || "").toLowerCase())
    ).length;

    // Count completed projects
    const completedCount = allProjects.filter(project =>
      String(project.status || "").toLowerCase() === "completed"
    ).length;

    activeElement.textContent = activeCount;
    completedElement.textContent = completedCount;

  } catch (error) {
    console.error("Freelancer overview statistics error:", error);
  }
}


async function loadAssignedProjects() {
  const container = document.getElementById("assignedProjects");
  if (!container) return;

  container.innerHTML = "<p>Loading your projects...</p>";

  try {
    const { data: sessionData, error: sessionError } =
      await authClient.auth.getSession();

    if (sessionError) throw sessionError;
    if (sessionError) throw sessionError;

    const user = sessionData?.session?.user;
    if (!user) {
      container.innerHTML = "<p>Please sign in again.</p>";
      return;
    }

    const { data: projects, error } = await authClient
      .from("engineer_projects")
      .select("*")
      .eq("assigned_engineer_id", user.id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    const activeElement = document.getElementById("activeProjectCount");
    const completedElement = document.getElementById("completedProjectCount");

    const allProjects = projects || [];

    const activeCount = allProjects.filter(project =>
      ["assigned", "active", "in_progress", "planned", "on_hold"]
        .includes(String(project.status || "").toLowerCase())
    ).length;

    const completedCount = allProjects.filter(project =>
      String(project.status || "").toLowerCase() === "completed"
    ).length;

    if (activeElement) activeElement.textContent = activeCount;
    if (completedElement) completedElement.textContent = completedCount;

    if (!projects?.length) {
      container.innerHTML = "<p>No projects assigned yet.</p>";
      return;
    }


    const projectIds = projects.map(p => p.id);

    const { data: tasks, error: taskError } = await authClient
      .from("engineer_tasks")
      .select("id, project_id, title, description, status, priority, due_date")
      .eq("assigned_to", user.id)
      .in("project_id", projectIds);

    if (taskError) throw taskError;

    const allTasks = tasks || [];

    function normalizeStatus(value) {
      const status = String(value || "").toLowerCase();

      if (["assigned", "pending", "to_do"].includes(status)) return "todo";
      if (["completed", "complete"].includes(status)) return "done";

      return status;
    }

    const columns = [
      { id: "todo", label: "To Do" },
      { id: "in_progress", label: "In Progress" },
      { id: "checking", label: "Checking" },
      { id: "done", label: "Done" }
    ];

    container.innerHTML = projects.map(project => {
      const projectTasks = allTasks.filter(
        task => task.project_id === project.id
      );

      const completed = projectTasks.filter(
        task => normalizeStatus(task.status) === "done"
      ).length;

      const progress =
        String(project.status).toLowerCase() === "completed"
          ? 100
          : projectTasks.length
            ? Math.round(completed / projectTasks.length * 100)
            : 0;

      const taskColumns = columns.map(column => {
        const columnTasks = projectTasks.filter(
          task => normalizeStatus(task.status) === column.id
        );

        return `
          <div class="project-task-column">
            <div class="project-task-heading">
              <strong>${column.label}</strong>
              <span>${columnTasks.length}</span>
            </div>

            ${columnTasks.length
              ? columnTasks.map(task => `
                <article class="project-task-card">
                  <h4>${escapeHTML(task.title || "Untitled task")}</h4>
                  <p>${escapeHTML(task.description || "No description")}</p>

                  <div class="project-task-meta">
                    <span>${escapeHTML(task.priority || "Medium")} priority</span>
                    <span>${escapeHTML(task.due_date || "No deadline")}</span>
                  </div>

                  <select
                    class="project-task-status"
                    data-task-id="${escapeHTML(task.id)}"
                    aria-label="Update task status"
                  >
                    ${columns.map(option => `
                      <option value="${option.id}"
                        ${option.id === column.id ? "selected" : ""}>
                        ${option.label}
                      </option>
                    `).join("")}
                  </select>
                </article>
              `).join("")
              : '<p class="project-task-empty">No tasks</p>'
            }
          </div>
        `;
      }).join("");

      return `
        <article class="assigned-project-card">
          <div class="assigned-project-top">
            <span class="assigned-project-status">
              ${escapeHTML(project.status || "planned")}
            </span>
            <span class="assigned-project-percent">${progress}%</span>
          </div>

          <h3>${escapeHTML(project.title || "Untitled project")}</h3>
          <p class="assigned-project-description">
            ${escapeHTML(project.description || "No description available")}
          </p>

          <div class="assigned-project-progress">
            <div class="assigned-project-progress-heading">
              <span>Project progress</span>
              <strong>${progress}%</strong>
            </div>
            <div class="assigned-project-track">
              <div class="assigned-project-fill"
                style="width:${progress}%"></div>
            </div>
          </div>

          <div class="assigned-project-footer">
            <span>Deadline: ${escapeHTML(project.due_date || "Not specified")}</span>
            <span>${projectTasks.length} tasks</span>
          </div>

          <div class="project-task-board">
            <h4 class="project-task-board-title">Project Tasks</h4>
            <div class="project-task-columns">
              ${taskColumns}
            </div>
          </div>
        </article>
      `;
    }).join("");

    container.querySelectorAll(".project-task-status").forEach(select => {
      select.addEventListener("change", () => {
        updateFreelancerTaskStatus(select);
      });
    });

  } catch (error) {
    console.error("Assigned projects error:", error);
    container.innerHTML = "<p>Unable to load projects. Please refresh.</p>";
  }
}


// ========================================
// FREELANCER TASK BOARD - SUPABASE
// ========================================

async function loadFreelancerTasks() {
  const userResult = await authClient.auth.getUser();

  if (userResult.error) {
    console.error("User error:", userResult.error);
    return;
  }

  const user = userResult.data.user;

  if (!user) return;

  const { data: tasks, error } = await authClient
    .from("engineer_tasks")
    .select("id, project_id, title, description, status, priority, due_date")
    .eq("assigned_to", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Task loading error:", error);
    return;
  }

  renderFreelancerTasks(tasks || []);
}


function renderFreelancerTasks(tasks = []) {
  const columns = {
    todo: document.getElementById("todoTaskList"),
    in_progress: document.getElementById("inProgressTaskList"),
    checking: document.getElementById("checkingTaskList"),
    done: document.getElementById("doneTaskList")
  };

  const counts = {
    todo: "todoTaskCount",
    in_progress: "inProgressTaskCount",
    checking: "checkingTaskCount",
    done: "doneTaskCount"
  };

  // Only render when the Freelancer task board exists.
  const hasTaskBoard = Object.values(columns).some(Boolean);

  if (!hasTaskBoard) return;

  Object.values(columns).forEach(column => {
    if (column) column.innerHTML = "";
  });

  const grouped = {
    todo: [],
    in_progress: [],
    checking: [],
    done: []
  };

  tasks.forEach(task => {
    let status = String(task.status || "").toLowerCase();

    if (["assigned", "pending", "to_do"].includes(status)) {
      status = "todo";
    }

    if (["completed", "complete"].includes(status)) {
      status = "done";
    }

    if (grouped[status]) {
      grouped[status].push(task);
    } else {
      console.warn("Task has an unsupported board status:", task.status);
    }
  });

  Object.keys(grouped).forEach(status => {
    const list = columns[status];

    if (!list) return;

    const items = grouped[status];

    const countElement = document.getElementById(counts[status]);

    if (countElement) {
      countElement.textContent = items.length;
    }

    if (!items.length) {
      list.innerHTML = '<div class="task-empty">No tasks here</div>';
      return;
    }

    list.innerHTML = items.map(task => {
      const priority = String(task.priority || "medium").toLowerCase();
      const deadline = task.due_date || "No deadline";

      return `
        <article class="freelancer-task-card">
          <h4>${escapeHTML(task.title || "Untitled task")}</h4>

          <p>${escapeHTML(
            task.description || "No description available"
          )}</p>

          <div class="freelancer-task-meta">
            <span>Priority: ${escapeHTML(priority)}</span>
            <span>Due: ${escapeHTML(deadline)}</span>
          </div>

          <select
            class="freelancer-task-status"
            data-task-id="${escapeHTML(task.id)}"
            aria-label="Update status for ${escapeHTML(task.title || "task")}"
          >
            <option value="todo" ${status === "todo" ? "selected" : ""}>To Do</option>
            <option value="in_progress" ${status === "in_progress" ? "selected" : ""}>In Progress</option>
            <option value="checking" ${status === "checking" ? "selected" : ""}>Checking</option>
            <option value="done" ${status === "done" ? "selected" : ""}>Done</option>
          </select>
        </article>
      `;
    }).join("");
  });

  const totalElement = document.getElementById("freelancerTaskTotal");

  if (totalElement) {
    totalElement.textContent = `${tasks.length} Tasks`;
  }

  document.querySelectorAll(".freelancer-task-status").forEach(select => {
    select.addEventListener("change", async function () {
      await updateFreelancerTaskStatus(this);
    });
  });
}


loadFreelancerTasks();
// ========================================
// UPDATE TASK STATUS
// ========================================


async function updateFreelancerTaskStatus(select) {
  const taskId = select.dataset.taskId;
  const newStatus = select.value;

  select.disabled = true;

  try {
    const { data, error: sessionError } =
      await authClient.auth.getSession();

    if (sessionError) throw sessionError;

    const user = data?.session?.user;
    if (!user) throw new Error("Please sign in again.");

    const { error } = await authClient
      .from("engineer_tasks")
      .update({
        status: newStatus,
        updated_at: new Date().toISOString()
      })
      .eq("id", taskId)
      .eq("assigned_to", user.id);

    if (error) throw error;

    if (typeof toast === "function") {
      toast("Task status updated.");
    }

    await loadAssignedProjects();

  } catch (error) {
    console.error("Task update error:", error);

    if (typeof toast === "function") {
      toast("Unable to update task: " + error.message);
    }

    await loadAssignedProjects();
  }
}

// Safely display database text as HTML.
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

async function renderApplications() {
  const client = window.deekshaClient;

  const applicationCountElement =
    document.getElementById("applicationCount");

  const applicationsContainer =
    document.getElementById("myApplications");

  if (applicationsContainer) {
    applicationsContainer.innerHTML =
      "<p>Loading applications...</p>";
  }

  try {
    const {
      data: { user },
      error: authError
    } = await client.auth.getUser();

    if (authError) throw authError;
    if (!user) throw new Error("Please log in again.");

    // 1. Fetch the freelancer's applications.
    const { data: applicationRows, error: applicationError } =
      await client
        .from("applications")
        .select("id, job_id, status, cover_note, created_at")
        .eq("freelancer_id", user.id)
        .order("created_at", { ascending: false });

    if (applicationError) throw applicationError;

    const myApplications = applicationRows || [];
    // Load interview schedules for this freelancer's applications.
    const applicationIds = myApplications.map(app => app.id);

    let interviewMap = new Map();

    if (applicationIds.length > 0) {
      const { data: interviews, error: interviewError } =
        await client
          .from("application_interviews")
          .select("*")
          .in("application_id", applicationIds);

      if (interviewError) throw interviewError;

      interviewMap = new Map(
        (interviews || []).map(interview => [
          interview.application_id,
          interview
        ])
      );
    }

    // 2. Fetch the corresponding jobs separately.
    const jobIds = [
      ...new Set(myApplications.map(app => app.job_id))
    ];

    let jobs = [];

    if (jobIds.length) {
      const { data, error } = await client
        .from("jobs")
        .select("id, title, factory_id")
        .in("id", jobIds);

      if (error) throw error;
      jobs = data || [];
    }

    const jobMap = new Map(
      jobs.map(job => [job.id, job])
    );

    // 3. Fetch company names using factory_id.
    const companyIds = [
      ...new Set(jobs.map(job => job.factory_id).filter(Boolean))
    ];

    let companies = [];

    if (companyIds.length) {
      const { data, error } = await client
        .from("company_profiles")
        .select("id, company_name")
        .in("id", companyIds);

      if (error) throw error;
      companies = data || [];
      }

      const companyMap = new Map(
        companies.map(company => [
          company.id,
          company.company_name || ""
        ])
      );

      

    // 4. Update application count.
    if (applicationCountElement) {
      applicationCountElement.textContent =
        String(myApplications.length);
    }

    // 5. Display applications with their latest statuses.
    const statusLabels = {
      submitted: "Submitted",
      reviewing: "Under Review",
      shortlisted: "Shortlisted",
      interview: "Interview",
      selected: "Selected",
      in_progress: "In Progress",
      completed: "Completed",
      rejected: "Rejected",
      withdrawn: "Withdrawn"
    };

    if (applicationsContainer) {
      applicationsContainer.innerHTML = myApplications.length
        ? `<div class="project-list">
            ${myApplications.map(app => {
              const job = jobMap.get(app.job_id) || {};

              const companyName =
                companyMap.get(job.factory_id) || "Company";

              const status = app.status || "submitted";

              return `
                <article class="project-item">
                  <div>
                    <h4>${escapeHTML(job.title || "Project")}</h4>
                    <p>${escapeHTML(companyName)}</p>
                  </div>

                  <div>
                    <span class="status">
                      ${escapeHTML(statusLabels[status] || status)}
                    </span>
                  </div>
                </article>
              `;
            }).join("")}
          </div>`
        : `<div class="empty-state">
            You haven’t applied to any projects yet.
            Explore projects to get started.
          </div>`;
    }
    // 6. Synchronize the existing application array.
    applications.splice(
      0,
      applications.length,
      ...myApplications.map(app => {
        const job = jobMap.get(app.job_id) || {};

        return {
          id: app.job_id,
          application_id: app.id,
          title: job.title || "Project",
          company: companyMap.get(job.factory_id) || "Company",
          status: app.status
        };
      })
    );

  } catch (error) {
    console.error("Freelancer applications loading error:", error);

    if (applicationsContainer) {
      applicationsContainer.innerHTML =
        "<p>Unable to load your applications. Please refresh.</p>";
    }
  }
}

$("#projectSearch").addEventListener("input",e=>{$("#allProjects").innerHTML=allProjectData().filter(p=>(p.title+" "+p.skill+" "+p.company).toLowerCase().includes(e.target.value.toLowerCase())).map(p=>projectCard(p)).join("")||'<div class="empty-state">No matching projects found.</div>';bindApplyButtons()});
function bindApplyButtons(){$$("[data-apply]").forEach(b=>b.addEventListener("click",()=>{const p=allProjectData().find(x=>x.id===Number(b.dataset.apply));if(p&&!applications.some(a=>a.id===p.id)){applications.push(p);localStorage.setItem("dakshyaniTechnologiesApplications",JSON.stringify(applications));renderProjects();toast("Application submitted in this demo.");}}))}

$("#freelancerProfileForm").addEventListener("submit", async e => {
  e.preventDefault();

  try {
    const user = await getFreelancerUser();

    const profileData = {
      full_name: document.getElementById("profileName").value.trim(),
      professional_title: document.getElementById("profileTitle").value.trim(),
      skills: document.getElementById("profileSkills").value.trim(),
      about: document.getElementById("profileAbout").value.trim(),
      github_url: document.getElementById("githubUrl").value.trim(),
      updated_at: new Date().toISOString()
    };

    const linkedinUrl = document.getElementById("linkedinUrl").value.trim();
    const portfolioUrl = document.getElementById("portfolioUrl").value.trim();

    const validateHttpsUrl = (value, label, allowedHosts) => {
      let parsed;
      try {
        parsed = new URL(value);
      } catch {
        throw new Error(`Enter a valid ${label} URL.`);
      }

      if (parsed.protocol !== "https:" ||
          (allowedHosts && !allowedHosts(parsed.hostname.toLowerCase()))) {
        throw new Error(`Enter a valid HTTPS ${label} URL.`);
      }
    };

    validateHttpsUrl(
      profileData.github_url,
      "GitHub profile",
      host => host === "github.com" || host === "www.github.com"
    );

    validateHttpsUrl(
      linkedinUrl,
      "LinkedIn profile",
      host => host === "linkedin.com" || host.endsWith(".linkedin.com")
    );

    if (portfolioUrl) {
      validateHttpsUrl(portfolioUrl, "Portfolio Website");
    }

    if (!freelancerPhotoUploaded) {
      throw new Error("Please upload your profile photo before saving.");
    }

    if (!freelancerResumeUploaded) {
      throw new Error("Please upload your resume before saving.");
    }

    const { error: profileError } = await authClient
      .from("profiles")
      .update(profileData)
      .eq("id", user.id);

    if (profileError) throw profileError;

    const { error: extendedProfileError } = await authClient
      .from("freelancer_profiles")
      .upsert({
        user_id: user.id,
        professional_title: profileData.professional_title,
        skills: profileData.skills.split(",").map(skill => skill.trim()).filter(Boolean),
        bio: profileData.about,
        github_url: profileData.github_url,
        linkedin_url: linkedinUrl,
        portfolio_url: portfolioUrl || null,
        profile_photo_path: `${user.id}/profile-photo`,
        resume_path: `${user.id}/resume`,
        updated_at: new Date().toISOString()
      }, { onConflict: "user_id" });

    if (extendedProfileError) throw extendedProfileError;

    updateProfileCompletion();
    toast("Profile saved successfully!");

  } catch (error) {
    console.error("Profile save error:", error);
    toast(error.message || "Could not save profile.");
  }
});




document.getElementById("postProjectForm").addEventListener("submit", async e => {
  e.preventDefault();

  const form = e.target;
  const button = form.querySelector('button[type="submit"], button:not([type])');

  if (button) {
    button.disabled = true;
    button.textContent = "Submitting for review...";
  }

  try {
    const client = window.deekshaClient;

    const { data: { user }, error: authError } =
      await client.auth.getUser();

    if (authError) throw authError;
    if (!user) throw new Error("Please log in again.");

    const title = document.getElementById("newProjectTitle").value.trim();
    const skill = document.getElementById("newProjectSkill").value.trim();
    const budget = Number(document.getElementById("newProjectBudget").value);
    const description = document.getElementById("newProjectDescription").value.trim();
    const timeline = document.getElementById("newProjectTimeline").value;

    if (!title || !skill || !description || !Number.isFinite(budget) || budget <= 0) {
      throw new Error("Please enter valid project details and budget.");
    }

    const { data: job, error } = await client
      .from("jobs")
      .insert({
        factory_id: user.id,
        title: title,
        job_type: "freelance",
        description: description,
        skills: skill.split(",").map(s => s.trim()).filter(Boolean),
        vacancies: 1,
        project_budget: budget,
        status: "draft"
      })
      .select("id")
      .single();

    if (error) throw error;

    // Save the timeline in the related job facilities record.
    const { error: facilityError } = await client
      .from("job_facilities")
      .insert({
        job_id: job.id,
        employment_period: timeline
      });

    if (facilityError) {
      console.error("Timeline save error:", facilityError);
      toast("Project submitted for Admin review, but timeline could not be saved.");
    } else {
      toast("Project submitted successfully! Waiting for Admin approval.");
    }

    form.reset();

    await renderCompanyProjects();

    const count = document.getElementById("activeProjectCount");
    if (count) {
      const { count: total, error: countError } = await client
        .from("jobs")
        .select("id", { count: "exact", head: true })
        .eq("factory_id", user.id);

      if (!countError) {
        count.textContent = String(total || 0).padStart(2, "0");
      }
    }

    // Load company details and photo as soon as the dashboard opens.
    loadCompanyProfile();

    // Open the existing default panel.
    activatePanel("company", "manage");

  } catch (error) {
    console.error("Project publishing error:", error);
    toast(error.message || "Unable to publish project.");
  } finally {
    if (button) {
      button.disabled = false;
      button.textContent = "Publish project ↗";
    }
  }
});

function talentCard(t){const isShort=shortlisted.includes(t.name);return `<article class="talent-card-small"><div class="talent-avatar">${t.initial}</div><h4>${escapeHTML(t.name)}</h4><p>${escapeHTML(t.title)}</p><div class="skill-tags">${t.skills.map(s=>`<span>${escapeHTML(s)}</span>`).join("")}</div><button class="mini-btn ${isShort?"applied":""}" data-shortlist="${escapeHTML(t.name)}" style="margin-top:14px">${isShort?"Shortlisted ✓":"Shortlist talent +"}</button></article>`}
function renderTalent(){
 $("#talentDirectory").innerHTML=talent.map(talentCard).join("");bindShortlist();
}
function renderFeaturedTalent() {
  const container = $("#featuredTalent");

  // This section may not exist on every dashboard.
  if (!container) return;

  container.innerHTML = talent
    .slice(0, 3)
    .map(talentCard)
    .join("");

  bindShortlist();
}
function bindShortlist(){$$("[data-shortlist]").forEach(b=>b.addEventListener("click",()=>{const name=b.dataset.shortlist;if(!shortlisted.includes(name))shortlisted.push(name);else shortlisted=shortlisted.filter(n=>n!==name);localStorage.setItem("dakshyaniTechnologiesShortlist",JSON.stringify(shortlisted));$("#shortlistCount").textContent=String(shortlisted.length+4).padStart(2,"0");renderTalent();renderFeaturedTalent();toast(shortlisted.includes(name)?"Talent added to shortlist.":"Removed from shortlist.");}))}
$("#talentSearch").addEventListener("input",e=>{$("#talentDirectory").innerHTML=talent.filter(t=>(t.name+" "+t.title+" "+t.skills.join(" ")).toLowerCase().includes(e.target.value.toLowerCase())).map(talentCard).join("")||'<div class="empty-state">No matching talent found.</div>';bindShortlist()});

async function renderCompanyProjects() {
  const container = document.getElementById("companyProjectList");
  if (!container) return;

  container.innerHTML = '<div class="empty-state">Loading projects...</div>';

  try {
    const client = window.deekshaClient;

    const { data: { user }, error: authError } =
      await client.auth.getUser();

    if (authError) throw authError;
    if (!user) throw new Error("Please log in again.");

    // Fetch this Company's projects, including the Admin's rejection reason.
    const { data: jobs, error } = await client
      .from("jobs")
      .select("id,title,description,skills,project_budget,status,rejection_reason,created_at")
      .eq("factory_id", user.id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    if (!jobs || jobs.length === 0) {
      container.innerHTML =
        '<div class="empty-state">No projects posted yet.</div>';
      return;
    }

    // Convert database statuses into clear labels for the Company.
    const statusLabels = {
      draft: "Pending Review",
      published: "Approved",
      rejected: "Rejected",
      paused: "Paused",
      closed: "Closed"
    };

    container.innerHTML = jobs.map(job => {
      const skills = Array.isArray(job.skills)
        ? job.skills.join(", ")
        : job.skills || "No skills specified";

      const statusLabel =
        statusLabels[job.status] || job.status || "Unknown";

      return `
        <article class="project-item">
          <div>
            <h4>${escapeHTML(job.title)}</h4>

            <p>${escapeHTML(skills)}</p>

            <div class="project-meta">
              <b>₹${Number(job.project_budget || 0).toLocaleString("en-IN")}</b>
            </div>

            ${job.status === "rejected" && job.rejection_reason ? `
              <p class="project-rejection-reason">
                <strong>Admin's rejection reason:</strong>
                ${escapeHTML(job.rejection_reason)}
              </p>
            ` : ""}
          </div>

          <span class="status">${escapeHTML(statusLabel)}</span>
        </article>
      `;
    }).join("");

  } catch (error) {
    console.error("Company projects error:", error);
    container.innerHTML =
      '<div class="empty-state">Unable to load projects. Please try again.</div>';
  }
}

async function loadCompanyJobTracking() {
  const container = document.getElementById("companyJobTracking");
  if (!container) return;

  container.innerHTML = '<div class="empty-state">Loading applications...</div>';

  const client = window.deekshaClient;

  try {
    const { data: { user }, error: authError } =
      await client.auth.getUser();

    if (authError) throw authError;
    if (!user) throw new Error("Please log in again.");

    // Get this company's projects.
    const { data: jobs, error: jobsError } = await client
      .from("jobs")
      .select("id,title")
      .eq("factory_id", user.id);

    if (jobsError) throw jobsError;

    if (!jobs || jobs.length === 0) {
      container.innerHTML =
        '<div class="empty-state">You have not posted any projects yet.</div>';
      return;
    }

    const jobIds = jobs.map(job => job.id);
    const jobMap = Object.fromEntries(
      jobs.map(job => [job.id, job.title])
    );

    // Get applications for these projects.
    const { data: applications, error: applicationsError } = await client
      .from("applications")
      .select("id,job_id,freelancer_id,cover_note,resume_path,status,created_at")
      .in("job_id", jobIds)
      .order("created_at", { ascending: false });

    if (applicationsError) throw applicationsError;

    if (!applications || applications.length === 0) {
      container.innerHTML =
        '<div class="empty-state">No freelancers have applied to your projects yet.</div>';
      return;
    }

    // Get saved tracking records.
    const { data: trackingRows, error: trackingError } = await client
      .from("job_tracking")
      .select("id,job_id,application_id,tracking_status,notes,updated_at")
      .in("job_id", jobIds)
      .order("updated_at", { ascending: false });

    if (trackingError) throw trackingError;

    const trackingMap = {};

    (trackingRows || []).forEach(row => {
      if (row.application_id && !trackingMap[row.application_id]) {
        trackingMap[row.application_id] = row;
      }
    });

    const statuses = [
      "received",
      "under_review",
      "shortlisted",
      "interview_scheduled",
      "selected",
      "rejected",
      "hired"
    ];

    container.innerHTML = applications.map(application => {
      const tracking = trackingMap[application.id];
      const currentStatus = tracking?.tracking_status || "received";

      return `
        <article class="content-card company-tracking-card"
          data-application-id="${escapeHTML(application.id)}"
          data-job-id="${escapeHTML(application.job_id)}"
          data-tracking-id="${escapeHTML(tracking?.id || "")}">

          <h4>${escapeHTML(jobMap[application.job_id] || "Project")}</h4>

          <p>
            <strong>Freelancer ID:</strong>
            ${escapeHTML(application.freelancer_id)}
          </p>

          <p>
            <strong>Application status:</strong>
            ${escapeHTML(application.status || "Submitted")}
          </p>

          <p>
            <strong>Cover note:</strong>
            ${escapeHTML(application.cover_note || "No cover note provided")}
          </p>

          ${application.resume_path ? `
            <p><strong>Resume:</strong> ${escapeHTML(application.resume_path)}</p>
          ` : ""}

          <label>
            Candidate tracking status
            <select class="company-tracking-status">
              ${statuses.map(status => `
                <option value="${status}" ${status === currentStatus ? "selected" : ""}>
                  ${status.replaceAll("_", " ")}
                </option>
              `).join("")}
            </select>
          </label>

          <label>
            Admin / internal notes
            <textarea class="company-tracking-notes" rows="3"
              placeholder="Add an update or note...">${escapeHTML(tracking?.notes || "")}</textarea>
          </label>

          <button type="button" class="btn btn-primary save-company-tracking">
            Save Tracking Update
          </button>

          <p class="company-tracking-message"></p>
        </article>
      `;
    }).join("");

  } catch (error) {
    console.error("Company tracking load error:", error);
    container.innerHTML =
      '<div class="empty-state">Unable to load candidate tracking. Check the browser console.</div>';
  }
}


// Save tracking updates.
const companyTrackingContainer =
  document.getElementById("companyJobTracking");

if (companyTrackingContainer &&
    !companyTrackingContainer.dataset.bound) {

  companyTrackingContainer.dataset.bound = "true";

  companyTrackingContainer.addEventListener("click", async event => {
    const button = event.target.closest(".save-company-tracking");
    if (!button) return;

    const card = button.closest(".company-tracking-card");
    if (!card) return;

    const message = card.querySelector(".company-tracking-message");
    const status = card.querySelector(".company-tracking-status").value;
    const notes = card.querySelector(".company-tracking-notes").value.trim();

    const applicationId = card.dataset.applicationId;
    const jobId = card.dataset.jobId;
    const trackingId = card.dataset.trackingId;

    const client = window.deekshaClient;

    button.disabled = true;
    button.textContent = "Saving...";
    message.textContent = "";

    try {
      const { data: { user }, error: authError } =
        await client.auth.getUser();

      if (authError) throw authError;
      if (!user) throw new Error("Please log in again.");

      let result;

      const trackingData = {
        job_id: jobId,
        application_id: applicationId,
        tracking_status: status,
        notes: notes,
        updated_by: user.id,
        updated_at: new Date().toISOString()
      };

      if (trackingId) {
        result = await client
          .from("job_tracking")
          .update(trackingData)
          .eq("id", trackingId);
      } else {
        result = await client
          .from("job_tracking")
          .insert(trackingData)
          .select("id")
          .single();
      }

      if (result.error) throw result.error;

      toast("Candidate tracking updated successfully.");

      await loadCompanyJobTracking();

    } catch (error) {
      console.error("Tracking save error:", error);
      message.textContent = error.message || "Unable to save tracking.";
    } finally {
      button.disabled = false;
      button.textContent = "Save Tracking Update";
    }
  });
}

$("#mobileMenu").addEventListener("click",()=>{$(".main-nav").classList.toggle("mobile-open");});
$$(".main-nav a").forEach(a=>a.addEventListener("click",()=>$(".main-nav").classList.remove("mobile-open")));
// Restore a dashboard only when Supabase confirms an active session.
async function restoreSupabaseSession() {
  try {
    const { data, error } = await authClient.auth.getSession();

    if (error) throw error;

    if (!data.session) {
      // No active session: keep the landing page visible.
      localStorage.removeItem("dakshyaniTechnologiesUser");
      return;
    }

    // Load the user's approved profile from Supabase.
    await loadAuthenticatedProfile(data.session.user, true);

  } catch (error) {
    console.error("Session restoration error:", error);
  }
}

// Check the Supabase session when the page loads.
restoreSupabaseSession();

// Interactive robot: the complete head turns towards the pointer, with eyes tracking too.
const robotStage = document.querySelector('.robot-stage');
const robotHead = document.querySelector('.robot-head');
if(robotStage && robotHead){
  const trackRobot = (event) => {
    const r = robotStage.getBoundingClientRect();
    const nx = Math.max(-1,Math.min(1,(event.clientX-(r.left+r.width/2))/(r.width/2)));
    const ny = Math.max(-1,Math.min(1,(event.clientY-(r.top+r.height/2))/(r.height/2)));
    robotHead.style.setProperty('--head-y', `${nx*22}deg`);
    robotHead.style.setProperty('--head-x', `${-ny*15}deg`);
    robotHead.style.setProperty('--eye-x', `${nx*10}px`);
    robotHead.style.setProperty('--eye-y', `${ny*6}px`);
  };
  window.addEventListener('pointermove',trackRobot,{passive:true});
  robotStage.addEventListener('pointerleave',()=>{
    robotHead.style.setProperty('--head-y','0deg');robotHead.style.setProperty('--head-x','0deg');
    robotHead.style.setProperty('--eye-x','0px');robotHead.style.setProperty('--eye-y','0px');
  });
}

// Founder portrait is shown from the bundled founder-photo.jpeg watermark asset.

// Manpower request capture for the company/factory workspace.
let manpowerRequests=JSON.parse(localStorage.getItem('deekshaManpowerRequests')||'[]');
function renderManpowerRequests(){
 const target=document.querySelector('#manpowerRequests');if(!target)return;
 target.innerHTML=manpowerRequests.length?manpowerRequests.map(r=>`<article class="project-item"><div><h4>${escapeHTML(r.company)} · ${escapeHTML(r.count)} people</h4><p>${escapeHTML(r.roles)} · ${escapeHTML(r.location)} · ${escapeHTML(r.industry)}</p><div class="project-meta"><span>Contact: ${escapeHTML(r.contact)}</span><span>${escapeHTML(r.email)}</span><span>${escapeHTML(r.phone)}</span></div></div><span class="status">Received</span></article>`).join(''):'<div class="empty-state">No manpower requests submitted yet.</div>';
}
const manpowerForm=document.querySelector('#manpowerForm');
if(manpowerForm){manpowerForm.addEventListener('submit',e=>{
 e.preventDefault();const v=id=>document.querySelector(id).value.trim();
 const request={company:v('#manpowerCompany'),contact:v('#manpowerContact'),email:v('#manpowerEmail'),phone:v('#manpowerPhone'),industry:v('#manpowerIndustry'),count:v('#manpowerCount'),roles:v('#manpowerRoles'),location:v('#manpowerLocation'),shift:v('#manpowerShift'),start:v('#manpowerStart'),notes:v('#manpowerNotes'),created:new Date().toISOString()};
 manpowerRequests.unshift(request);localStorage.setItem('deekshaManpowerRequests',JSON.stringify(manpowerRequests));manpowerForm.reset();renderManpowerRequests();toast('Manpower requirement saved in this demo.');
});}
renderManpowerRequests();

// Factory dashboard: demo-only local request storage.
let factoryRequests=JSON.parse(localStorage.getItem('dakshyaniFactoryRequests')||'[]');
function renderFactoryRequests(){
 const list=document.querySelector('#factoryRequestHistory');
 if(list)list.innerHTML=factoryRequests.length?factoryRequests.map(r=>`<article class="project-item"><div><h4>${escapeHTML(r.company)} · ${escapeHTML(r.count)} people</h4><p>${escapeHTML(r.roles)} · ${escapeHTML(r.location)}</p><div class="project-meta"><span>Contact: ${escapeHTML(r.contact)}</span><span>${escapeHTML(r.email)}</span><span>${escapeHTML(r.phone)}</span></div></div><span class="status">Saved</span></article>`).join(''):'<div class="empty-state">No factory manpower requests submitted yet.</div>';
 const count=document.querySelector('#factoryRequestCount');if(count)count.textContent=String(factoryRequests.length).padStart(2,'0');
}
const factoryManpowerForm=document.querySelector('#factoryManpowerForm');
if(factoryManpowerForm){factoryManpowerForm.addEventListener('submit',e=>{e.preventDefault();const data=Object.fromEntries(new FormData(factoryManpowerForm).entries());factoryRequests.unshift({...data,created:new Date().toISOString()});localStorage.setItem('dakshyaniFactoryRequests',JSON.stringify(factoryRequests));factoryManpowerForm.reset();renderFactoryRequests();toast('Factory manpower request saved in this browser demo.');});}
renderFactoryRequests();

// Contact enquiry prototype. Replace with a secure backend/email integration before going live.
const contactForm=document.querySelector('#contactForm');
if(contactForm){contactForm.addEventListener('submit',e=>{
 e.preventDefault();const data=Object.fromEntries(new FormData(contactForm).entries());
 const saved=JSON.parse(localStorage.getItem('deekshaContactEnquiries')||'[]');saved.unshift({...data,created:new Date().toISOString()});localStorage.setItem('deekshaContactEnquiries',JSON.stringify(saved));contactForm.reset();toast('Enquiry saved in this browser demo.');
});}
const founderSupportForm=document.querySelector('#founderSupportForm');
if(founderSupportForm){founderSupportForm.addEventListener('submit',e=>{e.preventDefault();const data=Object.fromEntries(new FormData(founderSupportForm).entries());const all=JSON.parse(localStorage.getItem('deekshaFounderSupport')||'[]');all.unshift({...data,created:new Date().toISOString()});localStorage.setItem('deekshaFounderSupport',JSON.stringify(all));founderSupportForm.reset();toast('Support message saved in this browser demo.');});}

// Cosmic cursor sparkle and subtle falling stars across the website
const cursorSpark=document.getElementById('cursorSpark');
if(cursorSpark && !matchMedia('(prefers-reduced-motion: reduce)').matches){
  window.addEventListener('pointermove',event=>{
    cursorSpark.style.left=event.clientX+'px';
    cursorSpark.style.top=event.clientY+'px';
    cursorSpark.classList.add('is-active');
  },{passive:true});
  window.addEventListener('pointerleave',()=>cursorSpark.classList.remove('is-active'));
}
const starField=document.getElementById('globalStarfall');
if(starField && !matchMedia('(prefers-reduced-motion: reduce)').matches){
  for(let i=0;i<34;i++){
    const star=document.createElement('i');
    star.className='falling-star';
    star.style.left=(Math.random()*100)+'%';
    star.style.animationDuration=(8+Math.random()*13)+'s';
    star.style.animationDelay=(-Math.random()*18)+'s';
    star.style.opacity=(.18+Math.random()*.3).toFixed(2);
    starField.appendChild(star);
  }
}

// Why Choose Us: continuous automatic card slider with pause on hover/focus
const whyTrack=document.getElementById("whyTrack");
const whyProgress=document.getElementById("whyProgress");
const updateWhyProgress=()=>{
  if(!whyTrack||!whyProgress)return;
  const max=whyTrack.scrollWidth-whyTrack.clientWidth;
  whyProgress.style.width=(max>0?Math.max(12,(whyTrack.scrollLeft/max)*88+12):100)+"%";
};
const moveWhySlider=(direction=1)=>{
  if(!whyTrack)return;
  const card=whyTrack.querySelector('.why-card');
  const step=card?card.getBoundingClientRect().width+18:310;
  const max=whyTrack.scrollWidth-whyTrack.clientWidth;
  if(max<=4)return;
  let next=whyTrack.scrollLeft+step*direction;
  if(direction>0 && next>=max-8)next=0;
  else if(direction<0 && next<=8)next=max;
  whyTrack.scrollTo({left:next,behavior:'smooth'});
};
document.getElementById("whyPrev")?.addEventListener("click",()=>moveWhySlider(-1));
document.getElementById("whyNext")?.addEventListener("click",()=>moveWhySlider(1));
whyTrack?.addEventListener("scroll",updateWhyProgress,{passive:true});
window.addEventListener("resize",updateWhyProgress);
updateWhyProgress();
let whyAutoTimer=null;
const startWhyAuto=()=>{
  if(!whyTrack||whyAutoTimer||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  whyAutoTimer=setInterval(()=>{
    if(!document.hidden && !whyTrack.matches(':hover') && !whyTrack.contains(document.activeElement))moveWhySlider(1);
  },3200);
};
const stopWhyAuto=()=>{if(whyAutoTimer){clearInterval(whyAutoTimer);whyAutoTimer=null;}};
startWhyAuto();
whyTrack?.addEventListener('mouseenter',stopWhyAuto);
whyTrack?.addEventListener('mouseleave',startWhyAuto);
whyTrack?.addEventListener('focusin',stopWhyAuto);
whyTrack?.addEventListener('focusout',startWhyAuto);
document.addEventListener('visibilitychange',()=>document.hidden?stopWhyAuto():startWhyAuto());
const peopleSlider=document.getElementById("peopleSlider");const peopleCount=document.getElementById("peopleCount");
peopleSlider?.addEventListener("input",()=>{if(peopleCount)peopleCount.textContent=Number(peopleSlider.value).toLocaleString("en-IN")});


function updateProfileCompletion() {
  const fields = [
    document.getElementById("profileName"),
    document.getElementById("profileTitle"),
    document.getElementById("profileSkills"),
    document.getElementById("profileAbout")
  ];

  const completed = fields.filter(field =>
    field && field.value.trim().length > 0
  ).length;

  const percentage = Math.round((completed / fields.length) * 100);

  const metricCard = document.querySelector(
    "#freelancer-overview .metric-card"
  );

  if (!metricCard) return;

  const percentageText = metricCard.querySelector("strong");
  const progressBar = metricCard.querySelector(".progress-track i");
  const message = metricCard.querySelector("small");

  if (percentageText) percentageText.textContent = percentage + "%";
  if (progressBar) progressBar.style.width = percentage + "%";

  if (message) {
    message.textContent = percentage === 100
      ? "Your profile is complete!"
      : "Complete your profile to improve your opportunities.";
  }
}


// ======================================
// FREELANCER PROFILE PHOTO & RESUME
// ======================================

const freelancerFilesBucket = "freelancer-private-files";

// Get the currently logged-in freelancer
async function getFreelancerUser() {
  const { data, error } = await authClient.auth.getUser();

  if (error) throw error;
  if (!data.user) throw new Error("Please log in again.");

  return data.user;
}

// ======================================
// LOAD FREELANCER PROFILE FROM SUPABASE
// ======================================

async function loadFreelancerProfile() {
  try {
    const user = await getFreelancerUser();

    const { data, error } = await authClient
      .from("profiles")
      .select("full_name, professional_title, skills, about, github_url")
      .eq("id", user.id)
      .single();

    if (error) throw error;

    document.getElementById("profileName").value = data.full_name || "";
    document.getElementById("profileTitle").value = data.professional_title || "";
    document.getElementById("profileSkills").value = data.skills || "";
    document.getElementById("profileAbout").value = data.about || "";
    document.getElementById("githubUrl").value = data.github_url || "";

    const githubLink = document.getElementById("githubProfileLink");
    if (data.github_url) {
      githubLink.href = data.github_url;
      githubLink.classList.remove("hidden");
    } else {
      githubLink.removeAttribute("href");
      githubLink.classList.add("hidden");
    }

    const { data: extendedProfile, error: extendedError } = await authClient
      .from("freelancer_profiles")
      .select("linkedin_url, portfolio_url")
      .eq("user_id", user.id)
      .maybeSingle();

    if (extendedError) throw extendedError;

    document.getElementById("linkedinUrl").value =
      extendedProfile?.linkedin_url || "";
    document.getElementById("portfolioUrl").value =
      extendedProfile?.portfolio_url || "";

    updateProfileCompletion();

  } catch (error) {
    console.error("Profile loading error:", error);
    toast(error.message || "Could not load your saved profile.");
  }
}

// Track file availability after both upload and reload.
let freelancerPhotoUploaded = false;
let freelancerResumeUploaded = false;

// Load previously uploaded photo and resume from private Supabase Storage.
async function loadFreelancerFiles() {
  const photoPreview = document.getElementById("profilePhotoPreview");
  const overviewPhoto = document.getElementById("overviewProfilePhoto");
  const photoPlaceholder = document.getElementById("profilePhotoPlaceholder");
  const overviewPlaceholder = document.getElementById("overviewPhotoPlaceholder");
  const resumeName = document.getElementById("resumeFileName");
  const resumeLink = document.getElementById("resumeDownloadLink");

  freelancerPhotoUploaded = false;
  freelancerResumeUploaded = false;

  try {
    const user = await getFreelancerUser();

    const { data: profile, error: profileError } = await authClient
      .from("freelancer_profiles")
      .select("profile_photo_path, resume_path")
      .eq("user_id", user.id)
      .maybeSingle();

    if (profileError) throw profileError;

    // The canonical object paths are also checked for older uploads whose
    // metadata was not written to freelancer_profiles.
    const photoPath = profile?.profile_photo_path || `${user.id}/profile-photo`;
    const resumePath = profile?.resume_path || `${user.id}/resume`;

    // Profile photo: request a fresh signed URL each time the dashboard opens.
    const { data: photoData, error: photoError } = await authClient.storage
      .from(freelancerFilesBucket)
      .createSignedUrl(photoPath, 3600);

    if (!photoError && photoData?.signedUrl) {
      freelancerPhotoUploaded = true;

      if (photoPreview) {
        photoPreview.src = photoData.signedUrl;
        photoPreview.classList.remove("hidden");
      }
      if (overviewPhoto) {
        overviewPhoto.src = photoData.signedUrl;
        overviewPhoto.classList.remove("hidden");
      }
      photoPlaceholder?.classList.add("hidden");
      overviewPlaceholder?.classList.add("hidden");
    } else {
      if (photoError) console.warn("Profile photo could not be signed:", photoError);
      if (photoPreview) {
        photoPreview.removeAttribute("src");
        photoPreview.classList.add("hidden");
      }
      if (overviewPhoto) {
        overviewPhoto.removeAttribute("src");
        overviewPhoto.classList.add("hidden");
      }
      photoPlaceholder?.classList.remove("hidden");
      overviewPlaceholder?.classList.remove("hidden");
    }

    // Resume: generate a new private download URL on every login.
    const { data: resumeData, error: resumeError } = await authClient.storage
      .from(freelancerFilesBucket)
      .createSignedUrl(resumePath, 3600, { download: true });

    if (!resumeError && resumeData?.signedUrl) {
      freelancerResumeUploaded = true;
      if (resumeName) resumeName.textContent = "Your resume is uploaded.";
      if (resumeLink) {
        resumeLink.href = resumeData.signedUrl;
        resumeLink.classList.remove("hidden");
      }
    } else {
      if (resumeError) console.warn("Resume could not be signed:", resumeError);
      if (resumeName) resumeName.textContent = "No resume uploaded yet.";
      if (resumeLink) {
        resumeLink.removeAttribute("href");
        resumeLink.classList.add("hidden");
      }
    }

    // Repair missing metadata without changing any other Freelancer profile fields.
    if ((!profile?.profile_photo_path && freelancerPhotoUploaded) ||
        (!profile?.resume_path && freelancerResumeUploaded)) {
      const repairData = { user_id: user.id, updated_at: new Date().toISOString() };
      if (freelancerPhotoUploaded) repairData.profile_photo_path = photoPath;
      if (freelancerResumeUploaded) repairData.resume_path = resumePath;

      const { error: repairError } = await authClient
        .from("freelancer_profiles")
        .upsert(repairData, { onConflict: "user_id" });

      if (repairError) {
        console.warn("Could not repair freelancer file metadata:", repairError);
      }
    }

  } catch (error) {
    console.error("Could not load freelancer files:", error);
    toast(error.message || "Could not load your profile photo or resume.");
  }
}

// Preview selected profile photo before uploading.
document.getElementById("profilePhotoInput")
  .addEventListener("change", function () {
    const file = this.files[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast("Please select a JPG, PNG, or WEBP image.");
      this.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast("Profile photo must be smaller than 5 MB.");
      this.value = "";
      return;
    }

    const preview = document.getElementById("profilePhotoPreview");
    preview.src = URL.createObjectURL(file);
    preview.classList.remove("hidden");
    document.getElementById("profilePhotoPlaceholder")?.classList.add("hidden");
  });

// Upload or replace profile photo and save its Storage path immediately.
document.getElementById("uploadProfilePhoto")
  .addEventListener("click", async function () {
    const fileInput = document.getElementById("profilePhotoInput");
    const file = fileInput.files[0];

    if (!file) {
      toast("Please choose a profile photo first.");
      return;
    }

    try {
      this.disabled = true;
      this.textContent = "Uploading...";

      const user = await getFreelancerUser();
      const photoPath = `${user.id}/profile-photo`;

      // Resize the engineer photo before uploading it to Supabase.
      const optimizedPhoto = await resizeProfilePhoto(file);

      const { error: uploadError } = await authClient.storage
        .from(freelancerFilesBucket)
        .upload(photoPath, optimizedPhoto, {
          upsert: true,
          contentType: optimizedPhoto.type,
          cacheControl: "3600"
        });

      if (uploadError) throw uploadError;

      const { error: metadataError } = await authClient
        .from("freelancer_profiles")
        .upsert({
          user_id: user.id,
          profile_photo_path: photoPath,
          updated_at: new Date().toISOString()
        }, { onConflict: "user_id" });

      if (metadataError) throw metadataError;

      await loadFreelancerFiles();
      if (!freelancerPhotoUploaded) {
        throw new Error("Photo uploaded, but its preview could not be loaded. Please refresh and check the browser console.");
      }

      toast("Profile photo uploaded successfully.");

    } catch (error) {
      console.error("Photo upload error:", error);
      toast(error.message || "Could not upload profile photo.");
    } finally {
      this.disabled = false;
      this.textContent = "Upload Photo";
    }
  });

// Upload or replace resume and save its Storage path immediately.
document.getElementById("uploadResume")
  .addEventListener("click", async function () {
    const fileInput = document.getElementById("resumeInput");
    const file = fileInput.files[0];

    if (!file) {
      toast("Please choose your resume first.");
      return;
    }

    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ];

    const validExtension = /\.(pdf|doc|docx)$/i.test(file.name);
    if (!allowedTypes.includes(file.type) && !validExtension) {
      toast("Please select a PDF, DOC, or DOCX resume.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast("Resume must be smaller than 10 MB.");
      return;
    }

    try {
      this.disabled = true;
      this.textContent = "Uploading...";

      const user = await getFreelancerUser();
      const resumePath = `${user.id}/resume`;

      const { error: uploadError } = await authClient.storage
        .from(freelancerFilesBucket)
        .upload(resumePath, file, {
          upsert: true,
          contentType: file.type || "application/octet-stream",
          cacheControl: "3600"
        });

      if (uploadError) throw uploadError;

      const { error: metadataError } = await authClient
        .from("freelancer_profiles")
        .upsert({
          user_id: user.id,
          resume_path: resumePath,
          updated_at: new Date().toISOString()
        }, { onConflict: "user_id" });

      if (metadataError) throw metadataError;

      await loadFreelancerFiles();
      if (!freelancerResumeUploaded) {
        throw new Error("Resume uploaded, but its download link could not be loaded. Please refresh and check the browser console.");
      }

      const resumeName = document.getElementById("resumeFileName");
      if (resumeName) resumeName.textContent = file.name;
      toast("Resume uploaded successfully.");

    } catch (error) {
      console.error("Resume upload error:", error);
      toast(error.message || "Could not upload resume.");
    } finally {
      this.disabled = false;
      this.textContent = "Upload Resume";
    }
  });


// ==========================================
// ADMIN: LOAD ALL FREELANCER PROFILES
// ==========================================


// ==========================================
// ADMIN: LOAD COMPANY JOBS FOR REVIEW
// ==========================================

async function loadAdminJobReviews() {
  const container = document.getElementById("adminJobReviewList");

  if (!container) return;

  // Bind the Approve and Reject buttons only once.
  if (container.dataset.reviewHandlerBound !== "true") {
    container.dataset.reviewHandlerBound = "true";

    container.addEventListener("click", async function(event) {

      // Identify which review action was clicked.
      const approveButton = event.target.closest(".admin-publish-job-btn");
      const rejectButton = event.target.closest(".admin-reject-job-btn");
      const button = approveButton || rejectButton;

      if (!button) return;

      const jobId = button.dataset.jobId;
      const card = button.closest(".admin-job-review-card");

      if (!jobId || !card) return;

      const isReject = Boolean(rejectButton);

      // Require a reason before rejecting a Company submission.
      let rejectionReason = "";

      if (isReject) {
        const enteredReason = window.prompt(
          "Please enter the reason for rejecting this project:"
        );

        if (enteredReason === null) return;

        rejectionReason = enteredReason.trim();

        if (!rejectionReason) {
          toast("A rejection reason is required.");
          return;
        }
      }

      const originalText = button.textContent;

      try {
        button.disabled = true;
        button.textContent = isReject ? "Rejecting..." : "Approving...";

        // Update the job status without assigning engineers here.
        const updateData = {
          status: isReject ? "rejected" : "published",
          rejection_reason: isReject ? rejectionReason : null,
          updated_at: new Date().toISOString()
        };

        const { data: updatedJob, error: updateError } = await authClient
          .from("jobs")
          .update(updateData)
          .eq("id", jobId)
          .eq("status", "draft")
          .select("id");

        if (updateError) throw updateError;

        if (!updatedJob || updatedJob.length === 0) {
          throw new Error(
            "This submission was not updated. Please refresh and check its current status."
          );
        }

        toast(
          isReject
            ? "Project rejected. The Company can view your reason."
            : "Project approved and published successfully!"
        );

        await loadAdminJobReviews();

      } catch (error) {
        console.error("Admin job review error:", error);
        toast(error.message || "Could not update this project.");

        button.disabled = false;
        button.textContent = originalText;
      }
    });
  }
  

  container.textContent = "Loading Company submissions...";

  try {
    const { data: jobs, error: jobsError } = await authClient
      .from("jobs")
      .select(`
        id,
        title,
        description,
        skills,
        location,
        vacancies,
        job_type,
        salary_min,
        salary_max,
        project_budget,
        factory_id,
        created_at,
        status
      `)
      .eq("status", "draft")
      .order("created_at", { ascending: false });

    if (jobsError) throw jobsError;
    console.log("Admin review - jobs returned:", jobs);
    console.log("Admin review - jobs count:", jobs?.length ?? 0);

    const { data: { user: adminUser }, error: adminAuthError } =
      await authClient.auth.getUser();

    console.log("Admin review - logged-in user:", adminUser?.id);
    console.log("Admin review - auth error:", adminAuthError);

    // Engineer assignment is handled later through Company Management.
    // No freelancer selection is needed during project approval.

    if (!jobs || jobs.length === 0) {
      container.innerHTML =
        '<div class="empty-state">No Company job submissions are waiting for review.</div>';
      return;
    }

        // Display each Company submission with Admin review actions.
    container.innerHTML = jobs.map(job => {
      const skills = Array.isArray(job.skills)
        ? job.skills.join(", ")
        : job.skills || "Not specified";

      return `
        <article class="content-card admin-job-review-card"
          data-job-id="${escapeHTML(job.id)}">

          <h3>${escapeHTML(job.title)}</h3>

          <p>${escapeHTML(job.description || "No description provided.")}</p>

          <div class="project-meta">
            <span>Type: ${escapeHTML(job.job_type || "Not specified")}</span>
            <span>Vacancies: ${escapeHTML(job.vacancies ?? "Not specified")}</span>
            <span>Location: ${escapeHTML(job.location || "Not specified")}</span>
          </div>

          <p><strong>Skills:</strong> ${escapeHTML(skills)}</p>

          <p><strong>Company Profile ID:</strong> ${escapeHTML(job.factory_id)}</p>

          <div class="job-review-actions">
            <button
              type="button"
              class="mini-btn admin-publish-job-btn"
              data-job-id="${escapeHTML(job.id)}"
            >
              Approve & Publish
            </button>

            <button
              type="button"
              class="mini-btn admin-reject-job-btn"
              data-job-id="${escapeHTML(job.id)}"
            >
              Reject
            </button>
          </div>

        </article>
      `;
    }).join("");

      

  } catch (error) {
    console.error("Admin job review loading error:", error);

    container.innerHTML =
      `<div class="empty-state">Could not load job submissions: ${escapeHTML(error.message)}</div>`;
  }
}



// ==========================================
// ADMIN: LOAD ALL FREELANCER PROFILES
// ==========================================
// Admin creates a feedback request for a specific Freelancer project.
async function openProjectFeedbackRequest(projectId, freelancerId, projectTitle) {
  try {
    const requestMessage = window.prompt(
      `Enter your feedback request for: ${projectTitle}`
    );

    if (requestMessage === null) return;

    if (!requestMessage.trim()) {
      toast("Please enter a feedback request.");
      return;
    }

    const { data: { user }, error: userError } =
      await authClient.auth.getUser();

    if (userError) throw userError;
    if (!user) throw new Error("Admin login session not found.");

    const { error } = await authClient
      .from("freelancer_project_feedback")
      .insert({
        project_id: projectId,
        freelancer_id: freelancerId,
        requested_by: user.id,
        request_message: requestMessage.trim(),
        feedback_status: "pending"
      });

    if (error) throw error;

    toast("Project feedback request sent successfully!");

  } catch (error) {
    console.error("Project feedback request error:", error);
    toast(error.message || "Could not send feedback request.");
  }
}
// Load project feedback requests for the logged-in Freelancer.
async function loadFreelancerProjectFeedback() {
  const container = document.getElementById("freelancerProjectFeedbackList");
  if (!container) return;

  container.textContent = "Loading your project feedback requests...";

  try {
    const { data: { user }, error: userError } =
      await authClient.auth.getUser();

    if (userError) throw userError;
    if (!user) throw new Error("Please log in again.");

    const { data: feedback, error: feedbackError } =
      await authClient
        .from("freelancer_project_feedback")
        .select("*")
        .eq("freelancer_id", user.id)
        .order("created_at", { ascending: false });

    if (feedbackError) throw feedbackError;

    container.replaceChildren();

    if (!feedback || feedback.length === 0) {
      const emptyMessage = document.createElement("p");
      emptyMessage.textContent = "You don't have any project feedback requests yet.";
      container.appendChild(emptyMessage);
      return;
    }

    const projectIds = [...new Set(feedback.map(item => item.project_id))];

    const { data: projects, error: projectsError } =
      await authClient
        .from("engineer_projects")
        .select("id, title")
        .in("id", projectIds);

    if (projectsError) throw projectsError;

    const projectMap = new Map(
      (projects || []).map(project => [project.id, project.title])
    );

    feedback.forEach(item => {
      const card = document.createElement("div");
      card.className = "content-card freelancer-project-feedback-card";

      const projectTitle = document.createElement("h3");
      projectTitle.textContent =
        projectMap.get(item.project_id) || "Project";

      const requestLabel = document.createElement("strong");
      requestLabel.textContent = "Admin's Request";

      const requestMessage = document.createElement("p");
      requestMessage.textContent = item.request_message;

      const status = document.createElement("p");
      status.textContent = "Status: " + item.feedback_status;

      card.append(
        projectTitle,
        requestLabel,
        requestMessage,
        status
      );

      if (item.feedback_status === "pending") {
        const replyForm = document.createElement("form");
        replyForm.className = "freelancer-project-feedback-reply-form";

        const replyLabel = document.createElement("label");
        replyLabel.textContent = "Your Reply";

        const replyInput = document.createElement("textarea");
        replyInput.required = true;
        replyInput.rows = 4;
        replyInput.placeholder = "Enter your project update or feedback...";
        replyInput.className = "form-control";

                // Freelancer star rating.
        let selectedRating = Number(item.freelancer_rating) || 0;

        const ratingLabels = {
          1: "Worst",
          2: "Needs Improvement",
          3: "Good",
          4: "Better",
          5: "Excellent"
        };

        const ratingHeading = document.createElement("strong");
        ratingHeading.textContent = "Rate Your Project Experience";

        const ratingStars = document.createElement("div");
        ratingStars.style.display = "flex";
        ratingStars.style.gap = "8px";
        ratingStars.style.margin = "10px 0";

        const starButtons = [];

        function updateStarDisplay() {
          starButtons.forEach((star, index) => {
            star.textContent = index < selectedRating ? "★" : "☆";
            star.style.color = index < selectedRating ? "#f5b301" : "#999";
          });
        }

        for (let stars = 1; stars <= 5; stars++) {
          const starButton = document.createElement("button");
          starButton.type = "button";
          starButton.textContent = "☆";
          starButton.style.fontSize = "30px";
          starButton.style.border = "none";
          starButton.style.background = "transparent";
          starButton.style.cursor = "pointer";
          starButton.style.padding = "2px";
          starButton.title = ratingLabels[stars];

          starButton.addEventListener("click", () => {
            selectedRating = stars;
            updateStarDisplay();
            ratingLabel.textContent = ratingLabels[stars];
          });

          starButtons.push(starButton);
          ratingStars.appendChild(starButton);
        }

        const ratingLabel = document.createElement("p");
        ratingLabel.textContent = selectedRating
          ? ratingLabels[selectedRating]
          : "Select 1 to 5 stars";

        updateStarDisplay();

        const submitButton = document.createElement("button");
        submitButton.type = "submit";
        submitButton.className = "btn btn-primary";
        submitButton.textContent = "Send Reply & Rating";

        replyLabel.appendChild(replyInput);
        replyForm.append(
          replyLabel,
          ratingHeading,
          ratingStars,
          ratingLabel,
          submitButton
        );

        replyForm.addEventListener("submit", async event => {
          event.preventDefault();

          const reply = replyInput.value.trim();

          if (!reply) {
            toast("Please enter your reply.");
            return;
          }

          if (!selectedRating || selectedRating < 1 || selectedRating > 5) {
            toast("Please select a star rating from 1 to 5.");
            return;
          }

          submitButton.disabled = true;
          submitButton.textContent = "Sending...";

          try {
            const { error } = await authClient
              .from("freelancer_project_feedback")
              .update({
                freelancer_reply: reply,
                freelancer_rating: selectedRating,
                freelancer_rating_label: ratingLabels[selectedRating],
                freelancer_rated_at: new Date().toISOString(),
                feedback_status: "responded",
                replied_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
              })
              .eq("id", item.id);

            if (error) throw error;

            toast("Your project feedback reply was sent!");
            await loadFreelancerProjectFeedback();

          } catch (error) {
            console.error("Freelancer feedback reply error:", error);
            toast(error.message || "Could not send your reply.");
            submitButton.disabled = false;
            submitButton.textContent = "Send Reply";
          }
        });

        card.appendChild(replyForm);

      } else {
        const replyLabel = document.createElement("strong");
        replyLabel.textContent = "Your Reply";

        const replyMessage = document.createElement("p");
        replyMessage.textContent =
          item.freelancer_reply || "No reply submitted.";

        card.append(replyLabel, replyMessage);
      }

      container.appendChild(card);
    });

  } catch (error) {
    console.error("Freelancer project feedback loading error:", error);
    container.textContent =
      error.message || "Could not load project feedback requests.";
  }
}

// Load Freelancer project feedback in Admin Feedback Management.
async function loadAdminFreelancerProjectFeedback() {
  const container = document.getElementById("adminFreelancerProjectFeedback");
  if (!container) return;

  // Preserve dropdown selections when the feedback list refreshes.
  const previousFreelancer = container.dataset.selectedFreelancer || "";
  const previousProject = container.dataset.selectedProject || "";

  container.textContent = "Loading Freelancer project feedback...";

  try {
    const { data: feedback, error } = await authClient
      .from("freelancer_project_feedback")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    const feedbackItems = feedback || [];

    // Load ALL Freelancer profiles, including those without feedback requests.
    const { data: freelancers, error: freelancersError } = await authClient
      .from("profiles")
      .select("id, full_name, email")
      .eq("role", "freelancer")
      .order("full_name", { ascending: true });

    if (freelancersError) throw freelancersError;

    // Load all projects assigned to registered Freelancers.
    const freelancerProfileIds = (freelancers || []).map(person => person.id);

    let projects = [];

    if (freelancerProfileIds.length > 0) {
      const { data: projectData, error: projectsError } = await authClient
        .from("engineer_projects")
        .select("id, title, assigned_engineer_id")
        .in("assigned_engineer_id", freelancerProfileIds)
        .order("created_at", { ascending: false });

      if (projectsError) throw projectsError;

      projects = projectData || [];
    }

    const projectMap = new Map(
      (projects || []).map(project => [project.id, project.title])
    );

    const freelancerMap = new Map(
      (freelancers || []).map(person => [
        person.id,
        person.full_name || person.email || "Freelancer"
      ])
    );

    // Create Freelancer dropdown.
    const freelancerLabel = document.createElement("label");
    freelancerLabel.textContent = "Select Freelancer";

    const freelancerSelect = document.createElement("select");
    freelancerSelect.className = "form-control";

    const allFreelancersOption = document.createElement("option");
    allFreelancersOption.value = "";
    allFreelancersOption.textContent = "All Freelancers";
    freelancerSelect.appendChild(allFreelancersOption);

    [...(freelancers || []).map(person => person.id)]
      .sort((a, b) =>
        (freelancerMap.get(a) || "").localeCompare(
          freelancerMap.get(b) || ""
        )
      )
      .forEach(id => {
        const option = document.createElement("option");
        option.value = id;
        option.textContent = freelancerMap.get(id) || "Freelancer";
        freelancerSelect.appendChild(option);
      });

    freelancerSelect.value = previousFreelancer;

    // Create Project dropdown.
    const projectLabel = document.createElement("label");
    projectLabel.textContent = "Select Project";

    const projectSelect = document.createElement("select");
    projectSelect.className = "form-control";

    const feedbackList = document.createElement("div");
    feedbackList.className = "admin-freelancer-feedback-list";

    // Admin feedback request comments.
    const commentsLabel = document.createElement("label");
    commentsLabel.textContent = "Comments / Feedback Request";

    const commentsInput = document.createElement("textarea");
    commentsInput.className = "form-control";
    commentsInput.placeholder =
      "Write your questions or instructions for the Freelancer...";
    commentsInput.rows = 4;

    const sendFeedbackButton = document.createElement("button");
    sendFeedbackButton.type = "button";
    sendFeedbackButton.className = "btn btn-primary";
    sendFeedbackButton.textContent = "Send Feedback Request";

    container.replaceChildren(
      freelancerLabel,
      freelancerSelect,
      projectLabel,
      projectSelect,
      commentsLabel,
      commentsInput,
      sendFeedbackButton,
      feedbackList
    );
    // Send project feedback request from Admin Feedback Management.
    sendFeedbackButton.addEventListener("click", async () => {
      const selectedFreelancer = freelancerSelect.value;
      const selectedProject = projectSelect.value;
      const requestMessage = commentsInput.value.trim();

      if (!selectedFreelancer) {
        toast("Please select a Freelancer.");
        return;
      }

      if (!selectedProject) {
        toast("Please select a project.");
        return;
      }

      if (!requestMessage) {
        toast("Please enter your comments or feedback request.");
        return;
      }

      sendFeedbackButton.disabled = true;
      sendFeedbackButton.textContent = "Sending...";

      try {
        const {
          data: { user },
          error: userError
        } = await authClient.auth.getUser();

        if (userError) throw userError;
        if (!user) throw new Error("Admin login session not found.");

        const { error: insertError } = await authClient
          .from("freelancer_project_feedback")
          .insert({
            project_id: selectedProject,
            freelancer_id: selectedFreelancer,
            requested_by: user.id,
            request_message: requestMessage,
            feedback_status: "pending"
          });

        if (insertError) throw insertError;

        toast("Feedback request sent successfully!");

        await loadAdminFreelancerProjectFeedback();

      } catch (error) {
        console.error("Send feedback request error:", error);
        toast(error.message || "Could not send feedback request.");

        sendFeedbackButton.disabled = false;
        sendFeedbackButton.textContent = "Send Feedback Request";
      }
    });

    function updateProjectOptions() {
      const selectedFreelancer = freelancerSelect.value;

      const availableProjects = projects.filter(project =>
        !selectedFreelancer ||
        project.assigned_engineer_id === selectedFreelancer
      );

      const availableProjectIds = [
        ...new Set(availableProjects.map(project => project.id))
      ];

      projectSelect.replaceChildren();

      const allProjectsOption = document.createElement("option");
      allProjectsOption.value = "";
      allProjectsOption.textContent = "All Projects";
      projectSelect.appendChild(allProjectsOption);

      availableProjectIds
        .sort((a, b) =>
          (projectMap.get(a) || "").localeCompare(
            projectMap.get(b) || ""
          )
        )
        .forEach(id => {
          const option = document.createElement("option");
          option.value = id;
          option.textContent = projectMap.get(id) || "Project";
          projectSelect.appendChild(option);
        });

      if (
        previousProject &&
        availableProjectIds.includes(previousProject) &&
        !projectSelect.dataset.userChanged
      ) {
        projectSelect.value = previousProject;
      } else {
        projectSelect.value = "";
      }

      renderFeedback();
    }

    function renderFeedback() {
      const selectedFreelancer = freelancerSelect.value;
      const selectedProject = projectSelect.value;

      container.dataset.selectedFreelancer = selectedFreelancer;
      container.dataset.selectedProject = selectedProject;

      const filteredFeedback = feedbackItems.filter(item =>
        (!selectedFreelancer ||
          item.freelancer_id === selectedFreelancer) &&
        (!selectedProject ||
          item.project_id === selectedProject)
      );

      feedbackList.replaceChildren();

      if (filteredFeedback.length === 0) {
        feedbackList.textContent = "No feedback found for this selection.";
        return;
      }

      filteredFeedback.forEach(item => {
        const card = document.createElement("div");
        card.className = "admin-freelancer-task";

        const projectTitle = document.createElement("h4");
        projectTitle.textContent =
          projectMap.get(item.project_id) || "Project";

        const freelancerName = document.createElement("p");
        freelancerName.textContent =
          "Freelancer: " +
          (freelancerMap.get(item.freelancer_id) || "Unknown Freelancer");

        const request = document.createElement("p");
        request.textContent = "Admin Request: " + item.request_message;

        const reply = document.createElement("p");
        reply.textContent =
          "Freelancer Reply: " +
          (item.freelancer_reply || "Waiting for reply.");

        const status = document.createElement("p");
        status.textContent = "Status: " + item.feedback_status;

        const date = document.createElement("p");
        date.textContent = "Requested: " +
          (item.created_at
            ? new Date(item.created_at).toLocaleString()
            : "—");

        card.append(
          projectTitle,
          freelancerName,
          request,
          reply,
          status,
          date
        );

        // Display the rating submitted by the Freelancer.
        if (item.freelancer_reply) {
          const ratingHeading = document.createElement("h4");
          ratingHeading.textContent = "Freelancer's Project Rating";

          const ratingDisplay = document.createElement("div");
          ratingDisplay.style.fontSize = "28px";
          ratingDisplay.style.color = "#f5b301";
          ratingDisplay.style.margin = "8px 0";

          const rating = Number(item.freelancer_rating) || 0;

          ratingDisplay.textContent = rating
            ? "★".repeat(rating) + "☆".repeat(5 - rating)
            : "Not rated";

          const ratingLabel = document.createElement("p");

          const ratingLabels = {
            1: "Worst",
            2: "Needs Improvement",
            3: "Good",
            4: "Better",
            5: "Excellent"
          };

          ratingLabel.textContent = rating
            ? item.freelancer_rating_label || ratingLabels[rating]
            : "Freelancer rating not submitted";

          card.append(
            ratingHeading,
            ratingDisplay,
            ratingLabel
          );
        }
        // Admin can mark a Freelancer reply as reviewed.
        if (item.feedback_status === "responded") {
          const reviewButton = document.createElement("button");
          reviewButton.type = "button";
          reviewButton.className = "btn btn-primary";
          reviewButton.textContent = "Mark as Reviewed";

          reviewButton.addEventListener("click", async () => {
            reviewButton.disabled = true;
            reviewButton.textContent = "Updating...";

            try {
              const { error: updateError } = await authClient
                .from("freelancer_project_feedback")
                .update({
                  feedback_status: "reviewed",
                  updated_at: new Date().toISOString()
                })
                .eq("id", item.id);

              if (updateError) throw updateError;

              item.feedback_status = "reviewed";
              status.textContent = "Status: reviewed";

              toast("Feedback marked as reviewed.");
              renderFeedback();

            } catch (updateError) {
              console.error("Feedback review error:", updateError);
              toast(updateError.message || "Could not update feedback.");
              reviewButton.disabled = false;
              reviewButton.textContent = "Mark as Reviewed";
            }
          });

          card.appendChild(reviewButton);
        }

        feedbackList.appendChild(card);
      });
    }

    freelancerSelect.addEventListener("change", () => {
      projectSelect.dataset.userChanged = "true";
      updateProjectOptions();
    });

    projectSelect.addEventListener("change", renderFeedback);

    updateProjectOptions();

  } catch (error) {
    console.error("Admin Freelancer project feedback error:", error);
    container.textContent =
      error.message || "Could not load Freelancer project feedback.";
  }
}

async function loadAdminFreelancers() {
  const container = document.getElementById("adminFreelancerList");

  if (!container) return;

  // Prevent multiple simultaneous freelancer loads.
  if (container.dataset.loading === "true") return;

  container.dataset.loading = "true";

  container.textContent = "Loading freelancer profiles...";

  try {
    const { data: freelancers, error } = await authClient
      .from("profiles")
      .select(`
        id,
        full_name,
        email,
        professional_title,
        skills,
        about,
        github_username,
        github_url,
        account_status
      `)
      .eq("role", "freelancer")
      .order("created_at", { ascending: false });


    if (!freelancers || freelancers.length === 0) {
      container.textContent = "No freelancers found.";

      const count = document.getElementById("adminFreelancerCount");
      if (count) count.textContent = "00";

      container.dataset.loading = "false";
      return;
    }

    // Group profiles by email without deleting database records.
    const freelancerGroups = new Map();

    for (const profile of freelancers) {
      const normalizedEmail = (profile.email || "").trim().toLowerCase();
      const groupKey = normalizedEmail || `profile:${profile.id}`;

      if (!freelancerGroups.has(groupKey)) {
        freelancerGroups.set(groupKey, {
          ...profile,
          profileIds: [profile.id]
        });
      } else {
        const group = freelancerGroups.get(groupKey);

        if (!group.profileIds.includes(profile.id)) {
          group.profileIds.push(profile.id);
        }

        [
          "full_name",
          "professional_title",
          "skills",
          "about",
          "github_url",
          "account_status"
        ].forEach(field => {
          if (!group[field] && profile[field]) {
            group[field] = profile[field];
          }
        });
      }
    }

    const uniqueFreelancers = Array.from(freelancerGroups.values());

    const count = document.getElementById("adminFreelancerCount");

    if (count) {
      count.textContent = String(uniqueFreelancers.length).padStart(2, "0");
    }

    for (const freelancer of uniqueFreelancers) {

      // EXPANDABLE FREELANCER BOX
      const card = document.createElement("details");
      card.className = "admin-freelancer-card";

      // COMPACT HEADER
      const summary = document.createElement("summary");
      summary.className = "admin-freelancer-summary";

      const summaryInfo = document.createElement("div");
      summaryInfo.className = "admin-freelancer-summary-info";

      const name = document.createElement("strong");
      name.textContent = freelancer.full_name || "Unnamed Freelancer";

      const title = document.createElement("span");
      title.textContent =
        freelancer.professional_title || "Professional title not added";

      summaryInfo.append(name, title);

      const status = document.createElement("span");
      status.className = "admin-freelancer-status";
      status.textContent = freelancer.account_status || "Unknown";

      const arrow = document.createElement("span");
      arrow.className = "admin-freelancer-arrow";
      arrow.textContent = "＋";

      summary.append(summaryInfo, status, arrow);
      card.appendChild(summary);

      // EXPANDED PROFILE CONTENT
      const profileContent = document.createElement("div");
      profileContent.className = "admin-freelancer-expanded";

      // PROFILE PHOTO
      const photo = document.createElement("img");
      photo.className = "admin-freelancer-photo";
      photo.alt = "Freelancer profile photo";

      const photoPath = `${freelancer.id}/profile-photo`;

      const { data: photoData } = await authClient.storage
        .from("freelancer-private-files")
        .createSignedUrl(photoPath, 3600);

      if (photoData?.signedUrl) {
        photo.src = photoData.signedUrl;
      } else {
        photo.alt = "No profile photo uploaded";
        photo.classList.add("no-profile-photo");
      }

      profileContent.appendChild(photo);

      // EMAIL
      const email = document.createElement("p");
      email.textContent =
        "Email: " + (freelancer.email || "Not available");
      profileContent.appendChild(email);

      // SKILLS
      const skills = document.createElement("p");
      skills.textContent =
        "Skills: " + (freelancer.skills || "Not added");
      profileContent.appendChild(skills);

      // ABOUT
      const about = document.createElement("p");
      about.textContent =
        "About: " + (freelancer.about || "Not added");
      profileContent.appendChild(about);

      // RESUME
      const resumePath = `${freelancer.id}/resume`;

      const { data: resumeData } = await authClient.storage
        .from("freelancer-private-files")
        .createSignedUrl(resumePath, 3600, { download: true });

      if (resumeData?.signedUrl) {
        const resumeLink = document.createElement("a");
        resumeLink.href = resumeData.signedUrl;
        resumeLink.textContent = "View / Download Resume";
        resumeLink.target = "_blank";
        resumeLink.rel = "noopener noreferrer";
        profileContent.appendChild(resumeLink);
      } else {
        const noResume = document.createElement("p");
        noResume.textContent = "No resume uploaded.";
        profileContent.appendChild(noResume);
      }

      // GITHUB PORTFOLIO
      if (freelancer.github_url) {
        try {
          const githubUrl = new URL(freelancer.github_url);

          if (
            githubUrl.protocol === "https:" &&
            githubUrl.hostname === "github.com"
          ) {
            const githubLink = document.createElement("a");
            githubLink.href = githubUrl.href;
            githubLink.textContent = "View GitHub Portfolio";
            githubLink.target = "_blank";
            githubLink.rel = "noopener noreferrer";
            profileContent.appendChild(githubLink);
          }
        } catch (error) {
          console.warn("Invalid GitHub URL:", freelancer.github_url);
        }
      }

      // THIS FREELANCER'S ASSIGNED PROJECTS AND TASKS
      const workSection = document.createElement("details");
      workSection.className = "admin-freelancer-work";

      const workHeading = document.createElement("summary");
      workHeading.className = "admin-freelancer-work-heading";
      workHeading.textContent = "Assigned Projects and Tasks";

      workSection.appendChild(workHeading);

      const { data: freelancerProjects, error: projectError } =
        await authClient
          .from("engineer_projects")
          .select("id, title, description, status, due_date")
          .in("assigned_engineer_id", freelancer.profileIds)
          .order("created_at", { ascending: false });

      if (projectError) throw projectError;

      if (!freelancerProjects || freelancerProjects.length === 0) {
        const empty = document.createElement("p");
        empty.textContent = "No projects assigned to this freelancer yet.";
        workSection.appendChild(empty);
      } else {
        const projectIds = freelancerProjects.map(project => project.id);

        const { data: freelancerTasks, error: tasksError } =
          await authClient
            .from("engineer_tasks")
            .select("id, project_id, title, description, status, priority, due_date")
            .in("project_id", projectIds)
            .in("assigned_to", freelancer.profileIds);

        if (tasksError) throw tasksError;

        // Load feedback requests and replies for this Freelancer.
        const { data: projectFeedback, error: feedbackError } =
          await authClient
            .from("freelancer_project_feedback")
            .select("*")
            .in("freelancer_id", freelancer.profileIds)
            .order("created_at", { ascending: false });

        if (feedbackError) throw feedbackError;

        const projectGrid = document.createElement("div");
        projectGrid.className = "admin-freelancer-project-grid";

        freelancerProjects.forEach(project => {
          const projectCard = document.createElement("div");
          projectCard.className = "admin-freelancer-project";

          const projectTitle = document.createElement("h5");
          projectTitle.textContent = project.title || "Untitled Project";

          const projectStatus = document.createElement("p");
          projectStatus.textContent =
            "Status: " + (project.status || "planned");

          const projectDeadline = document.createElement("p");
          projectDeadline.textContent =
            "Deadline: " + (project.due_date || "Not specified");

          projectCard.append(
            projectTitle,
            projectStatus,
            projectDeadline
          );


          

          projectGrid.appendChild(projectCard);
        });

        workSection.appendChild(projectGrid);
      }

      profileContent.appendChild(workSection);

      

      card.appendChild(profileContent);

      container.appendChild(card);
    }
    container.dataset.loading = "false";
  } catch (error) {
    container.dataset.loading = "false";
    console.error("Admin freelancer loading error:", error);
    container.textContent =
      "Could not load freelancer profiles: " + error.message;
  }
}


// ==========================================
// ADMIN: LOAD PROJECTS
// ==========================================


async function loadAdminProjects() {
  const container = document.getElementById("adminProjectList");

  if (!container) return;

  container.textContent = "Loading projects...";

  try {
    const { data: sessionData, error: sessionError } =
      await authClient.auth.getSession();

    if (sessionError) throw sessionError;

    const user = sessionData?.session?.user;

    if (!user) {
      throw new Error("Please sign in again.");
    }

    // LOAD PROJECTS
    const { data: projects, error } = await authClient
      .from("engineer_projects")
      .select(`
        id,
        title,
        description,
        status,
        due_date,
        assigned_engineer_id
      `)
      .order("created_at", { ascending: false });

    if (error) throw error;

    // POPULATE PROJECT DROPDOWN FOR ADMIN TASK FORM
    const taskProjectSelect = document.getElementById("adminTaskProject");

    if (taskProjectSelect) {
      const previousSelection = taskProjectSelect.value;

      taskProjectSelect.replaceChildren();

      const defaultOption = document.createElement("option");
      defaultOption.value = "";
      defaultOption.textContent = "Choose project";
      taskProjectSelect.appendChild(defaultOption);

      (projects || []).forEach(project => {
        const option = document.createElement("option");
        option.value = project.id;

        option.textContent = project.assigned_engineer_id
          ? `${project.title} — ${project.assigned_engineer_id}`
          : `${project.title} — Not assigned`;

        option.disabled = !project.assigned_engineer_id;

        taskProjectSelect.appendChild(option);
      });

      if (
        previousSelection &&
        projects.some(project =>
          project.id === previousSelection &&
          project.assigned_engineer_id
        )
      ) {
        taskProjectSelect.value = previousSelection;
      }
    }

    if (!projects?.length) {
      container.textContent = "No projects found.";
      return;
    }

    const projectIds = projects.map(project => project.id);

    // LOAD FREELANCER NAMES
    const freelancerIds = [
      ...new Set(
        projects
          .map(project => project.assigned_engineer_id)
          .filter(Boolean)
      )
    ];

    const freelancerMap = {};

    if (freelancerIds.length) {
      const { data: freelancers, error: freelancerError } =
        await authClient
          .from("profiles")
          .select("id, full_name")
          .in("id", freelancerIds);

      if (freelancerError) throw freelancerError;

      (freelancers || []).forEach(freelancer => {
        freelancerMap[freelancer.id] =
          freelancer.full_name || "Unnamed Freelancer";
      });
    }

    // LOAD ALL PROJECT TASKS
    const { data: tasks, error: taskError } = await authClient
      .from("engineer_tasks")
      .select(`
        id,
        project_id,
        assigned_to,
        title,
        description,
        status,
        priority,
        due_date
      `)
      .in("project_id", projectIds);

    if (taskError) throw taskError;

    const allTasks = tasks || [];

    container.replaceChildren();

    // CREATE PROJECT CARDS
    projects.forEach(project => {

      const card = document.createElement("div");
      card.className = "content-card admin-freelancer-card";

      const title = document.createElement("h3");
      title.textContent = project.title || "Untitled Project";

      const description = document.createElement("p");
      description.textContent =
        project.description || "No description";

      const status = document.createElement("p");
      status.textContent =
        "Status: " + (project.status || "planned");

      const deadline = document.createElement("p");
      deadline.textContent =
        "Deadline: " + (project.due_date || "Not specified");

      const assigned = document.createElement("p");
      assigned.textContent = project.assigned_engineer_id
        ? "Freelancer: " +
          (freelancerMap[project.assigned_engineer_id] ||
            "Unknown Freelancer")
        : "Freelancer: Not assigned";

      card.append(
        title,
        description,
        status,
        deadline,
        assigned
      );

      // PROJECT TASKS
      const taskSection = document.createElement("div");
      taskSection.className = "admin-project-tasks";

      const taskHeading = document.createElement("h4");
      taskHeading.textContent = "Project Tasks";

      taskSection.appendChild(taskHeading);

      const projectTasks = allTasks.filter(
        task => task.project_id === project.id
      );

      const taskList = document.createElement("div");
      taskList.className = "admin-task-list";

      if (!projectTasks.length) {
        const empty = document.createElement("p");
        empty.textContent = "No tasks added to this project yet.";
        taskList.appendChild(empty);
      }

      projectTasks.forEach(task => {
        const taskCard = document.createElement("div");
        taskCard.className = "admin-task-card";

        const taskTitle = document.createElement("strong");
        taskTitle.textContent = task.title || "Untitled Task";

        const taskDescription = document.createElement("p");
        taskDescription.textContent =
          task.description || "No description";

        const taskPriority = document.createElement("p");
        taskPriority.textContent =
          "Priority: " + (task.priority || "Medium");

        const taskDeadline = document.createElement("p");
        taskDeadline.textContent =
          "Deadline: " + (task.due_date || "Not specified");

        const taskStatus = document.createElement("p");
        taskStatus.textContent =
          "Status: " + (task.status || "todo");

        
        taskCard.append(
          taskTitle,
          taskDescription,
          taskPriority,
          taskDeadline,
          taskStatus
        );

        // TASK DELETE ICON
        const deleteTaskButton = document.createElement("button");
        deleteTaskButton.type = "button";
        deleteTaskButton.className = "admin-delete-icon";
        deleteTaskButton.textContent = "🗑";
        deleteTaskButton.title = "Delete task";
        deleteTaskButton.setAttribute("aria-label", "Delete task");

        deleteTaskButton.addEventListener("click", async () => {
          const confirmed = confirm(
            `Are you sure you want to delete "${task.title}"?`
          );

          if (!confirmed) return;

          try {
            deleteTaskButton.disabled = true;

            const { error } = await authClient
              .from("engineer_tasks")
              .delete()
              .eq("id", task.id);

            if (error) throw error;

            await loadAdminProjects();

          } catch (error) {
            console.error("Task deletion error:", error);
            alert("Could not delete task: " + error.message);
            deleteTaskButton.disabled = false;
          }
        });

        taskCard.appendChild(deleteTaskButton);
        taskList.appendChild(taskCard);

      });

      taskSection.appendChild(taskList);

      // PROJECT TASKS ARE CREATED USING THE SEPARATE ADMIN TASK FORM
      card.appendChild(taskSection);
      
      // PROJECT DELETE ICON
      const deleteProjectButton = document.createElement("button");
      deleteProjectButton.type = "button";
      deleteProjectButton.className = "admin-delete-icon admin-project-delete-icon";
      deleteProjectButton.textContent = "🗑";
      deleteProjectButton.title = "Delete project and its tasks";
      deleteProjectButton.setAttribute("aria-label", "Delete project");

      deleteProjectButton.addEventListener("click", async () => {
        const confirmed = confirm(
          `Delete project "${project.title}" and all its associated tasks? This cannot be undone.`
        );

        if (!confirmed) return;

        try {
          deleteProjectButton.disabled = true;

          // DELETE ASSOCIATED TASKS FIRST
          const { error: taskDeleteError } = await authClient
            .from("engineer_tasks")
            .delete()
            .eq("project_id", project.id);

          if (taskDeleteError) throw taskDeleteError;

          // DELETE PROJECT
          const { error: projectDeleteError } = await authClient
            .from("engineer_projects")
            .delete()
            .eq("id", project.id);

          if (projectDeleteError) throw projectDeleteError;

          await loadAdminProjects();

        } catch (error) {
          console.error("Project deletion error:", error);
          alert("Could not delete project: " + error.message);
          deleteProjectButton.disabled = false;
        }
      });

      card.appendChild(deleteProjectButton);

      container.appendChild(card);
    });

  } catch (error) {
    console.error("Admin project loading error:", error);

    container.textContent =
      "Could not load projects: " + error.message;
  }
}


// ==========================================
// ADMIN: LOAD FREELANCERS INTO PROJECT FORM
// ==========================================

async function loadAdminProjectFreelancers() {
  const select = document.getElementById("adminProjectFreelancer");
  const message = document.getElementById("adminProjectMessage");

  if (!select) return;

  select.innerHTML = '<option value="">Loading freelancers...</option>';

  try {
    const { data: freelancers, error } = await authClient
      .from("profiles")
      .select("id, full_name")
      .eq("role", "freelancer")
      .eq("account_status", "approved")
      .order("full_name");

    if (error) throw error;

    select.innerHTML = '<option value="">Select freelancer</option>';

    (freelancers || []).forEach(freelancer => {
      const option = document.createElement("option");
      option.value = freelancer.id;
      option.textContent = freelancer.full_name || "Unnamed Freelancer";
      select.appendChild(option);
    });

    if (!freelancers?.length && message) {
      message.textContent = "No approved freelancers found.";
    }

  } catch (error) {
    console.error("Freelancer selection error:", error);
    select.innerHTML = '<option value="">Could not load freelancers</option>';

    if (message) {
      message.textContent = "Unable to load freelancers: " + error.message;
    }
  }
}


// ==========================================
// ADMIN: CREATE AND ASSIGN PROJECT
// ==========================================

function initializeAdminProjectManagement() {
  const form = document.getElementById("adminCreateProjectForm");

  if (!form) return;

  // Prevent duplicate event listeners.
  if (form.dataset.bound === "true") return;

  form.dataset.bound = "true";

  form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const message = document.getElementById("adminProjectMessage");
    const submitButton = form.querySelector('button[type="submit"]');

    const title = document.getElementById("adminProjectTitle").value.trim();
    const description = document.getElementById("adminProjectDescription").value.trim();
    const freelancerId = document.getElementById("adminProjectFreelancer").value;
    const status = document.getElementById("adminProjectStatus").value;
    const startDate = document.getElementById("adminProjectStartDate").value;
    const dueDate = document.getElementById("adminProjectDueDate").value;
    const budgetValue = document.getElementById("adminProjectBudget").value;

    if (!title || !freelancerId) {
      message.textContent = "Please enter a project title and select a freelancer.";
      return;
    }

    try {
      submitButton.disabled = true;
      submitButton.textContent = "Creating Project...";
      message.textContent = "Saving project...";

      const { data: sessionData, error: sessionError } =
        await authClient.auth.getSession();

      if (sessionError) throw sessionError;

      const user = sessionData?.session?.user;

      if (!user) {
        throw new Error("Please sign in again.");
      }

      const projectData = {
        title: title,
        description: description || null,
        status: status,
        start_date: startDate || null,
        due_date: dueDate || null,
        budget_hours: budgetValue === "" ? null : Number(budgetValue),
        assigned_engineer_id: freelancerId,
        created_by: user.id
      };

      const { error } = await authClient
        .from("engineer_projects")
        .insert([projectData]);

      if (error) throw error;

      message.textContent = "Project created and assigned successfully!";

      form.reset();

      await loadAdminProjects();

      // Refresh freelancer project statistics when their dashboard is opened.
      console.log("New project assigned to freelancer:", freelancerId);

    } catch (error) {
      console.error("Admin project creation error:", error);
      message.textContent = "Could not create project: " + error.message;

    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Create and Assign Project";
    }
  });

  // INITIALIZE SEPARATE CREATE TASK FORM
  const taskForm = document.getElementById("adminCreateTaskForm");

  if (taskForm && taskForm.dataset.bound !== "true") {
    taskForm.dataset.bound = "true";

    taskForm.addEventListener("submit", async function(event) {
      event.preventDefault();

      const message = document.getElementById("adminTaskMessage");
      const submitButton = taskForm.querySelector('button[type="submit"]');

      const projectId = document.getElementById("adminTaskProject").value;
      const title = document.getElementById("adminTaskTitle").value.trim();
      const description = document.getElementById("adminTaskDescription").value.trim();
      const dueDate = document.getElementById("adminTaskDueDate").value;
      const priority = document.getElementById("adminTaskPriority").value;

      if (!projectId || !title) {
        message.textContent = "Please select a project and enter a task title.";
        return;
      }

      try {
        submitButton.disabled = true;
        submitButton.textContent = "Assigning Task...";
        message.textContent = "Saving task...";

        const { data: sessionData, error: sessionError } =
          await authClient.auth.getSession();

        if (sessionError) throw sessionError;

        const user = sessionData?.session?.user;

        if (!user) {
          throw new Error("Please sign in again.");
        }

        // GET THE SELECTED PROJECT'S FREELANCER
        const { data: project, error: projectError } = await authClient
          .from("engineer_projects")
          .select("id, assigned_engineer_id")
          .eq("id", projectId)
          .single();

        if (projectError) throw projectError;

        if (!project.assigned_engineer_id) {
          throw new Error("This project has no assigned freelancer.");
        }

        // SAVE TASK
        const { error: insertError } = await authClient
          .from("engineer_tasks")
          .insert([{
            project_id: project.id,
            assigned_to: project.assigned_engineer_id,
            title: title,
            description: description || null,
            status: "todo",
            priority: priority,
            due_date: dueDate || null,
            created_by: user.id
          }]);

        if (insertError) throw insertError;

        message.textContent = "Task assigned successfully!";

        taskForm.reset();

        await loadAdminProjects();

      } catch (error) {
        console.error("Admin task creation error:", error);
        message.textContent = "Could not assign task: " + error.message;

      } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Assign Task";
      }
    });
  }
}



// ======================================
// LOAD COMPANY PROFILE - SUPABASE
// ======================================
async function loadCompanyProfile() {
  const client = window.deekshaClient;

  // Check that the Supabase connection is available.
  if (!client) {
    console.error("Supabase client is not initialized.");
    toast("Connection error. Please refresh the page.");
    return;
  }

  // Get the currently logged-in company user.
  const { data: { user }, error: authError } =
    await client.auth.getUser();

  if (authError || !user) {
    console.error("Company authentication error:", authError);
    return;
  }

  // Retrieve the saved company profile.
  const { data, error } = await client
    .from("company_profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    console.error("Error loading company profile:", error);
    toast("Unable to load company profile.");
    return;
  }

  // No saved profile exists yet.
  if (!data) {
    window.savedCompanyDocuments = {
      companyPhotoPath: "",
      coiDocumentPath: "",
      gstDocumentPath: ""
    };
    return;
  }

  // Fill the Company Profile text fields.
  const fields = {
    companyProfileName: data.company_name,
    companyBuildingName: data.company_building_name,
    companyArea: data.company_area,
    companyCity: data.company_city,
    companyState: data.company_state,
    companyPinCode: data.company_pin_code,
    companyNearbyLandmark: data.company_nearby_landmark,
    companyCountry: data.company_country,
    companyProfileContact: data.company_contact,
    companyProfileEmail: data.company_email,
    companyAuthorizedName: data.authorized_person_name,
    companyAuthorizedEmail: data.authorized_person_email,
    companyAuthorizedContact: data.authorized_person_contact,
    companyOfficialWebsite: data.official_website
  };

  Object.entries(fields).forEach(([id, value]) => {
    const field = document.getElementById(id);
    if (field) field.value = value || "";
  });

  // Keep the saved Storage paths for future profile updates.
  window.savedCompanyDocuments = {
    companyPhotoPath: data.company_photo_path || "",
    coiDocumentPath: data.coi_document_path || "",
    gstDocumentPath: data.gst_document_path || ""
  };

  // Generate or reuse a temporary signed URL for a private Storage file.
  async function getCompanyDocumentUrl(path) {
    if (!path) return "";

    // Keep cached company document URLs separate for each logged-in account.
    const cacheKey = `company-documents:${user.id}:${path}`;
    const cached = window.dakshyaniPhotoCache.get(cacheKey);

    // Reuse the URL if it is still valid.
    if (cached && cached.expiresAt > Date.now()) {
      return cached.url;
    }

    const { data: signedData, error: signedError } = await client.storage
      .from("company-documents")
      .createSignedUrl(path, 3600);

    if (signedError) {
      console.error("Unable to create document URL:", signedError);
      return "";
    }

    const signedUrl = signedData?.signedUrl || "";

    // Cache the URL for 55 minutes to avoid using an expired link.
    if (signedUrl) {
      window.dakshyaniPhotoCache.set(cacheKey, {
        url: signedUrl,
        expiresAt: Date.now() + (55 * 60 * 1000)
      });
    }

    return signedUrl;
  }

  // Display the saved company photo.
  // Display the saved company photo in the Company Profile.
  const photoPreview = document.getElementById("companyPhotoPreview");

  // Display the same company photo on the Overview dashboard.
  const overviewPhoto = document.getElementById("companyOverviewPhoto");
  const overviewPhotoMessage = document.getElementById("companyOverviewPhotoMessage");

  // Hide old previews before loading the latest saved photo.
  if (photoPreview) photoPreview.style.display = "none";
  if (overviewPhoto) overviewPhoto.style.display = "none";

  if (window.savedCompanyDocuments.companyPhotoPath) {
    const photoUrl = await getCompanyDocumentUrl(
      window.savedCompanyDocuments.companyPhotoPath
    );

    if (photoUrl) {
      // Update the Company Profile photo preview.
      if (photoPreview) {
        photoPreview.src = photoUrl;
        photoPreview.style.display = "block";
      }

      // Update the Company Overview photo.
      if (overviewPhoto) {
        overviewPhoto.src = photoUrl;
        overviewPhoto.style.display = "block";
      }

      // Hide the message when a company photo is available.
      if (overviewPhotoMessage) {
        overviewPhotoMessage.style.display = "none";
      }
    }
  } else if (overviewPhotoMessage) {
    overviewPhotoMessage.textContent =
      "Please upload a company photo in your Company Profile.";
    overviewPhotoMessage.style.display = "block";
  }

  // Display the existing COI document link.
  const coiLink = document.getElementById("companyCoiCurrentLink");

  if (coiLink && window.savedCompanyDocuments.coiDocumentPath) {
    const coiUrl = await getCompanyDocumentUrl(
      window.savedCompanyDocuments.coiDocumentPath
    );

    if (coiUrl) {
      coiLink.href = coiUrl;
      coiLink.style.display = "inline-block";
    }
  }

  // Display the existing GST document link.
  const gstLink = document.getElementById("companyGstCurrentLink");

  if (gstLink && window.savedCompanyDocuments.gstDocumentPath) {
    const gstUrl = await getCompanyDocumentUrl(
      window.savedCompanyDocuments.gstDocumentPath
    );

    if (gstUrl) {
      gstLink.href = gstUrl;
      gstLink.style.display = "inline-block";
    }
  }
}

// ======================================
// SAVE COMPANY PROFILE - SUPABASE
// ======================================
document.getElementById("companyProfileForm")
  ?.addEventListener("submit", async function (e) {
    e.preventDefault();

    const client = window.deekshaClient;

    // Check the Supabase connection.
    if (!client) {
      toast("Supabase connection is unavailable.");
      return;
    }

    // Verify the logged-in company user.
    const { data: { user }, error: authError } =
      await client.auth.getUser();

    if (authError || !user) {
      toast("Please log in again.");
      return;
    }

    const message = document.getElementById("companyProfileMessage");
    const saveButton = this.querySelector('button[type="submit"]');

    // Collect the selected files.
    const photoFile = document.getElementById("companyPhoto").files[0];
    const coiFile = document.getElementById("companyCoiFile").files[0];
    const gstFile = document.getElementById("companyGstFile").files[0];

    // Preserve previously uploaded document paths.
    const savedDocuments = window.savedCompanyDocuments || {
      companyPhotoPath: "",
      coiDocumentPath: "",
      gstDocumentPath: ""
    };

    // Validate mandatory uploads, including previously saved files.
    if (!photoFile && !savedDocuments.companyPhotoPath) {
      toast("Please upload your Company Photo.");
      return;
    }

    if (!coiFile && !savedDocuments.coiDocumentPath) {
      toast("Please upload your COI Certificate.");
      return;
    }

    if (!gstFile && !savedDocuments.gstDocumentPath) {
      toast("Please upload your GST Certificate.");
      return;
    }

    // Collect the complete company location.
    const buildingName =
      document.getElementById("companyBuildingName").value.trim();

    const area =
      document.getElementById("companyArea").value.trim();

    const city =
      document.getElementById("companyCity").value.trim();

    const state =
      document.getElementById("companyState").value.trim();

    const pinCode =
      document.getElementById("companyPinCode").value.trim();

    const landmark =
      document.getElementById("companyNearbyLandmark").value.trim();

    const country =
      document.getElementById("companyCountry").value.trim();

    // Upload a selected file to the company's private Storage folder.
    async function uploadCompanyFile(file, filePrefix) {
      if (!file) return null;

      // Create a safe filename without spaces or special characters.
      const originalName = file.name.split(/[\\/]/).pop();
      const safeName = originalName.replace(/[^a-zA-Z0-9._-]/g, "_");
      const filePath =
        `${user.id}/${filePrefix}-${Date.now()}-${safeName}`;

      const { data, error } = await client.storage
        .from("company-documents")
        .upload(filePath, file, {
          contentType: file.type || "application/octet-stream",
          upsert: false
        });

      if (error) {
        throw new Error(`File upload failed: ${error.message}`);
      }

      return data.path;
    }

    if (saveButton) saveButton.disabled = true;
    if (message) message.textContent = "Uploading documents and saving profile...";

    try {
      
      // Resize only the company photo; keep COI and GST documents original.
      const optimizedCompanyPhoto = photoFile
        ? await resizeProfilePhoto(photoFile)
        : null;

      const companyPhotoPath =
        await uploadCompanyFile(optimizedCompanyPhoto, "company-photo") ||
        savedDocuments.companyPhotoPath;

      const coiDocumentPath =
        await uploadCompanyFile(coiFile, "company-coi") ||
        savedDocuments.coiDocumentPath;

      const gstDocumentPath =
        await uploadCompanyFile(gstFile, "company-gst") ||
        savedDocuments.gstDocumentPath;

      // Prepare the updated company profile.
      const profile = {
        id: user.id,
        company_name: document.getElementById("companyProfileName").value.trim(),

        // Keep a combined location value for compatibility with the existing database field.
        // Save the complete address in the existing location field.
        location: `${buildingName}, ${area}, ${city}, ${state}, PIN ${pinCode}, Near ${landmark}, ${country}`,

        // Save individual address fields in Supabase.
        company_building_name: buildingName,
        company_area: area,
        company_city: city,
        company_state: state,
        company_pin_code: pinCode,
        company_nearby_landmark: landmark,
        company_country: country,

        company_contact:
          document.getElementById("companyProfileContact").value.trim(),

        company_email:
          document.getElementById("companyProfileEmail").value.trim(),

        authorized_person_name:
          document.getElementById("companyAuthorizedName").value.trim(),

        authorized_person_email:
          document.getElementById("companyAuthorizedEmail").value.trim(),

        authorized_person_contact:
          document.getElementById("companyAuthorizedContact").value.trim(),

        official_website:
          document.getElementById("companyOfficialWebsite").value.trim(),

        company_photo_path: companyPhotoPath,
        coi_document_path: coiDocumentPath,
        gst_document_path: gstDocumentPath,

        updated_at: new Date().toISOString()
      };

      // Save the profile in Supabase.
      const { error } = await client
        .from("company_profiles")
        .upsert(profile, { onConflict: "id" });

      if (error) {
        throw new Error(error.message);
      }

      // Update the saved paths for future profile edits.
      window.savedCompanyDocuments = {
        companyPhotoPath,
        coiDocumentPath,
        gstDocumentPath
      };

      // Reload the profile to refresh the photo preview and document links.
      await loadCompanyProfile();

      if (message) {
        message.textContent = "Company profile saved successfully!";
      }

      toast("Company profile saved successfully!");

    } catch (error) {
      console.error("Company profile save error:", error);

      if (message) {
        message.textContent = "Error: " + error.message;
      }

      toast("Unable to save company profile.");

    } finally {
      if (saveButton) saveButton.disabled = false;
    }
  });


// ======================================
// COMPANY FEEDBACK REQUESTS
// Admin sends requests; company responds
// ======================================

async function loadCompanyFeedbackRequests() {
  const client = window.deekshaClient;
  const container = document.getElementById("companyFeedbackRequests");

  if (!client || !container) return;

  container.innerHTML =
    '<div class="empty-state">Loading feedback requests...</div>';

  try {
    const { data: { user }, error: authError } =
      await client.auth.getUser();

    if (authError) throw authError;
    if (!user) throw new Error("Please log in again.");

    const { data, error } = await client
      .from("company_feedback_requests")
      .select(`
        id,
        request_type,
        engineer_id,
        request_message,
        company_reply,
        company_rating,
        feedback_status,
        created_at,
        engineer:engineer_id (
          full_name,
          email
        )
      `)
      .eq("company_id", user.id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    if (!data || data.length === 0) {
      container.innerHTML =
        '<div class="empty-state">No feedback requests received yet.</div>';
      return;
    }

    container.innerHTML = data.map(item => {
      const isCompanyReview = item.request_type === "company_review";
      const isPending = item.feedback_status === "pending";

      return `
        <article class="content-card" style="margin-bottom:16px;">
          <h4>
            ${isCompanyReview
              ? "Company Review"
              : "Assigned Engineer Feedback"}
          </h4>

          ${!isCompanyReview ? `
            <p>
              <b>Engineer:</b>
              ${escapeHTML(item.engineer?.full_name || item.engineer?.email || "Assigned Engineer")}
            </p>
          ` : ""}

          <p>
            <b>Request:</b>
            ${escapeHTML(item.request_message || "Please share your feedback.")}
          </p>

          <p>
            <b>Status:</b>
            ${isPending ? "Awaiting your response" : "Response submitted"}
          </p>

          ${isPending ? `
            <label for="companyReply_${item.id}">Your Feedback</label>
            <textarea
              id="companyReply_${item.id}"
              rows="4"
              placeholder="Write your feedback here..."
            ></textarea>

            <label for="companyRating_${item.id}">Rating (1–5)</label>
            <select id="companyRating_${item.id}">
              <option value="">Select rating</option>
              <option value="5">5 - Excellent</option>
              <option value="4">4 - Very Good</option>
              <option value="3">3 - Good</option>
              <option value="2">2 - Fair</option>
              <option value="1">1 - Poor</option>
            </select>

            <button
              type="button"
              class="btn btn-primary"
              onclick="submitCompanyFeedbackRequest('${item.id}')"
            >
              Submit Feedback
            </button>

            <p id="companyReplyStatus_${item.id}"></p>
          ` : `
            <p>
              <b>Your Feedback:</b>
              ${escapeHTML(item.company_reply || "No written response")}
            </p>
            <p>
              <b>Your Rating:</b>
              ${item.company_rating ? item.company_rating + "/5" : "Not provided"}
            </p>
          `}
        </article>
      `;
    }).join("");

  } catch (error) {
    console.error("Company feedback requests loading error:", error);

    container.innerHTML =
      '<div class="empty-state">Unable to load feedback requests.</div>';
  }
}


// Company submits a response to an Admin-created request
async function submitCompanyFeedbackRequest(requestId) {
  const client = window.deekshaClient;

  const replyElement =
    document.getElementById(`companyReply_${requestId}`);

  const ratingElement =
    document.getElementById(`companyRating_${requestId}`);

  const statusElement =
    document.getElementById(`companyReplyStatus_${requestId}`);

  if (!replyElement || !ratingElement) return;

  const reply = replyElement.value.trim();
  const ratingValue = ratingElement.value;

  if (!reply) {
    if (statusElement) {
      statusElement.textContent = "Please enter your feedback.";
    }
    return;
  }

  if (statusElement) {
    statusElement.textContent = "Submitting feedback...";
  }

  try {
    const { data: { user }, error: authError } =
      await client.auth.getUser();

    if (authError) throw authError;
    if (!user) throw new Error("Please log in again.");

    const { error } = await client
      .from("company_feedback_requests")
      .update({
        company_reply: reply,
        company_rating: ratingValue ? Number(ratingValue) : null,
        feedback_status: "responded",
        responded_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .eq("id", requestId)
      .eq("company_id", user.id)
      .eq("feedback_status", "pending");

    if (error) throw error;

    if (statusElement) {
      statusElement.textContent = "Feedback submitted successfully!";
    }

    await loadCompanyFeedbackRequests();

  } catch (error) {
    console.error("Company feedback submission error:", error);

    if (statusElement) {
      statusElement.textContent =
        error.message || "Unable to submit feedback.";
    }
  }
}


// ==========================================
// ADMIN COMPANY MANAGEMENT
// Load registered companies and profiles
// ==========================================


async function loadAdminCompanies() {
  const container = document.getElementById("adminCompanyList");

  if (!container) return;

  const client = window.deekshaClient;

  container.innerHTML =
    '<div class="empty-state">Loading company records...</div>';

  try {
    const { data: { user }, error: authError } =
      await client.auth.getUser();

    if (authError) throw authError;
    if (!user) throw new Error("Please log in again.");

    // 1. Load registered company accounts
    const { data: companies, error: companyError } = await client
      .from("profiles")
      .select("id,full_name,email,role,account_status")
      .eq("role", "company")
      .order("created_at", { ascending: false });

    if (companyError) throw companyError;

    if (!companies || companies.length === 0) {
      container.innerHTML =
        '<div class="empty-state">No registered companies found.</div>';
      return;
    }

    const companyIds = companies.map(company => company.id);

    // 2. Load company profile details
    const { data: profiles, error: profileError } = await client
      .from("company_profiles")
      .select("*")
      .in("id", companyIds);

    if (profileError) throw profileError;

    const profileMap = new Map(
      (profiles || []).map(profile => [profile.id, profile])
    );
    // Populate the company assignment dropdown using the companies already loaded.
    const companySelect = document.getElementById("assignmentCompanySelect");

    if (companySelect) {
      companySelect.innerHTML = '<option value="">Select a company</option>';

      companies.forEach(company => {
        const profile = profileMap.get(company.id) || {};

        // Prefer the registered company name from Company Profile.
        const companyName =
          profile.company_name || company.full_name || company.email;

        const option = document.createElement("option");
        option.value = company.id;
        option.textContent = companyName;

        companySelect.appendChild(option);
      });

      // Refresh the assigned engineer list when Admin selects a company.
      companySelect.onchange = loadCompanyAssignedEngineers;
    }

    // Load approved freelancer accounts for company assignment.
    const engineerSelect = document.getElementById("assignmentEngineerSelect");

    if (engineerSelect) {
      engineerSelect.innerHTML = '<option value="">Loading engineers...</option>';

      const { data: engineers, error: engineerError } = await client
        .from("profiles")
        .select("id,full_name,email")
        .eq("role", "freelancer")
        .eq("account_status", "approved")
        .order("full_name", { ascending: true });

      if (engineerError) {
        console.error("Unable to load approved engineers:", engineerError);
        engineerSelect.innerHTML = '<option value="">Unable to load engineers</option>';
      } else {
        engineerSelect.innerHTML = '<option value="">Select an engineer</option>';

        (engineers || []).forEach(engineer => {
          // Display the engineer's name and email.
          const option = document.createElement("option");
          option.value = engineer.id;
          option.textContent =
            `${engineer.full_name || "Engineer"} (${engineer.email || "No email"})`;

          engineerSelect.appendChild(option);
        });
      }
    }

    // Connect the Admin assignment button to the Supabase save function.
    const assignButton = document.getElementById("assignEngineerToCompanyBtn");

    if (assignButton) {
      assignButton.onclick = assignEngineerToCompany;
    }

    // 3. Load projects posted by these companies
    const { data: jobs, error: jobsError } = await client
      .from("jobs")
      .select("id,factory_id,title,description,skills,project_budget,status,created_at")
      .in("factory_id", companyIds)
      .order("created_at", { ascending: false });

    if (jobsError) throw jobsError;

    const jobIds = (jobs || []).map(job => job.id);

    // 4. Load applications for those projects
    let applications = [];

    if (jobIds.length > 0) {
      const { data, error } = await client
        .from("applications")
        .select("id,job_id,freelancer_id,cover_note,status,created_at")
        .in("job_id", jobIds)
        .order("created_at", { ascending: false });

      if (error) throw error;
      applications = data || [];
    }

    // 5. Load freelancer account details
    const freelancerIds = [
      ...new Set(applications.map(app => app.freelancer_id))
    ];

    let freelancers = [];

    if (freelancerIds.length > 0) {
      const { data, error } = await client
        .from("profiles")
        .select("id,full_name,email")
        .in("id", freelancerIds);

      if (error) throw error;
      freelancers = data || [];
    }

    const freelancerMap = new Map(
      freelancers.map(person => [person.id, person])
    );

    // 6. Load job tracking records
    let trackingRecords = [];

    if (applications.length > 0) {
      const applicationIds = applications.map(app => app.id);

      const { data, error } = await client
        .from("job_tracking")
        .select("id,job_id,application_id,tracking_status,notes,updated_at")
        .in("application_id", applicationIds)
        .order("updated_at", { ascending: false });

      if (error) throw error;
      trackingRecords = data || [];
    }

    // Keep the latest tracking record for each application
    const trackingMap = new Map();

    trackingRecords.forEach(record => {
      if (!trackingMap.has(record.application_id)) {
        trackingMap.set(record.application_id, record);
      }
    });
    // 7. Load interview schedules
    let interviewRecords = [];

    if (applications.length > 0) {
      const applicationIds = applications.map(app => app.id);

      const { data, error } = await client
        .from("application_interviews")
        .select("*")
        .in("application_id", applicationIds);

      if (error) throw error;

      interviewRecords = data || [];
    }

    const interviewMap = new Map(
      interviewRecords.map(interview => [
        interview.application_id,
        interview
      ])
    );

    // Group applications by project
    const applicationsByJob = new Map();

    applications.forEach(app => {
      if (!applicationsByJob.has(app.job_id)) {
        applicationsByJob.set(app.job_id, []);
      }

      applicationsByJob.get(app.job_id).push(app);
    });

    // 7. Display expandable company records
    container.innerHTML = companies.map(company => {
      const profile = profileMap.get(company.id) || {};

      const fields = [
        ["Company Name", profile.company_name],
        ["Location", profile.location],
        ["Authorized Person", profile.authorized_person_name],
        ["Authorized Person Contact", profile.authorized_person_contact],
        ["Company Contact", profile.company_contact],
        ["Company Email", profile.company_email],
        ["Authorized Person Email", profile.authorized_person_email],
        ["Company PAN", profile.company_pan],
        ["Factory License Number", profile.factory_license_number],
        ["Plant Manager", profile.plant_manager_name],
        ["Designation", profile.designation],
        ["Official Email", profile.official_email],
        ["Official Contact", profile.official_contact],
        ["Official Website", profile.official_website]
      ];

      const companyJobs = (jobs || []).filter(
        job => job.factory_id === company.id
      );

      return `
        <details class="admin-accordion">
          <summary>
            <span>
              ${escapeHTML(profile.company_name || company.full_name || company.email)}
              <small>${escapeHTML(company.email || "")}</small>
            </span>
            <span class="accordion-arrow">＋</span>
          </summary>

          <div class="admin-accordion-content">

            <div class="project-meta">
              <b>Account Status:</b>
              ${escapeHTML(company.account_status || "Not specified")}
            </div>

            <!-- COMPANY PROFILE -->
            <h4>Company Profile Details</h4>

            <div class="company-admin-profile-grid">
              ${fields.map(([label, value]) => `
                <div class="company-admin-profile-field">
                  <small>${escapeHTML(label)}</small>
                  <strong>${escapeHTML(value || "Not provided")}</strong>
                </div>
              `).join("")}
            </div>

            <!-- COMPANY PROJECTS -->
            <h4>Posted Projects (${companyJobs.length})</h4>

            ${
              companyJobs.length
                ? companyJobs.map(job => {
                    const jobApplications =
                      applicationsByJob.get(job.id) || [];

                    return `
                      <div class="content-card" style="margin-bottom:16px;">

                        <h4>${escapeHTML(job.title)}</h4>

                        <p>${escapeHTML(job.description || "")}</p>

                        <div class="project-meta">
                          <b>Skills:</b>
                          ${escapeHTML(
                            Array.isArray(job.skills)
                              ? job.skills.join(", ")
                              : ""
                          )}
                        </div>

                        <div class="project-meta">
                          <b>Budget:</b>
                          ${job.project_budget != null
                            ? escapeHTML(String(job.project_budget))
                            : "Not specified"}
                        </div>

                        <div class="project-meta">
                          <b>Status:</b>
                          ${escapeHTML(job.status || "Not specified")}
                        </div>

                        <h5>Candidate Applications (${jobApplications.length})</h5>

                        ${
                          jobApplications.length
                            ? jobApplications.map(app => {
                                const freelancer =
                                  freelancerMap.get(app.freelancer_id) || {};

                                const tracking =
                                  trackingMap.get(app.id);

                                return `
                                  <div class="company-admin-profile-field"
                                      style="margin-bottom:10px;">

                                    <strong>
                                      ${escapeHTML(freelancer.full_name || "Freelancer")}
                                    </strong>

                                    <small>
                                      ${escapeHTML(freelancer.email || "Email unavailable")}
                                    </small>

                                    <div class="project-meta">
                                      <b>Application Status:</b>
                                      ${escapeHTML(app.status || "submitted")}
                                    </div>

                                    <label>Update Candidate Status</label>

                                    <select id="adminApplicationStatus_${app.id}">
                                      <option value="submitted" ${app.status === "submitted" ? "selected" : ""}>Submitted</option>
                                      <option value="reviewing" ${app.status === "reviewing" ? "selected" : ""}>Under Review</option>
                                      <option value="shortlisted" ${app.status === "shortlisted" ? "selected" : ""}>Shortlisted</option>
                                      <option value="interview" ${app.status === "interview" ? "selected" : ""}>Interview</option>
                                      <option value="selected" ${app.status === "selected" ? "selected" : ""}>Selected</option>
                                      <option value="rejected" ${app.status === "rejected" ? "selected" : ""}>Rejected</option>
                                      <option value="in_progress" ${app.status === "in_progress" ? "selected" : ""}>In Progress</option>
                                      <option value="completed" ${app.status === "completed" ? "selected" : ""}>Completed</option>
                                      <option value="withdrawn" ${app.status === "withdrawn" ? "selected" : ""}>Withdrawn</option>
                                    </select>

                                    <button
                                      type="button"
                                      onclick="updateAdminApplicationStatus('${app.id}')">
                                      Update Status
                                    </button>
                                    
                                    <p id="adminApplicationMessage_${app.id}"></p>

                                    <p>
                                      <b>Tracking Status:</b>
                                      ${escapeHTML(tracking?.tracking_status || "Not updated")}
                                    </p>

                                    <p>
                                      <b>Cover Note:</b>
                                      ${escapeHTML(app.cover_note || "Not provided")}
                                    </p>

                                    ${
                                      tracking?.notes
                                        ? `<p><b>Tracking Notes:</b>
                                            ${escapeHTML(tracking.notes)}</p>`
                                        : ""
                                    }

                                  </div>
                                `;
                              }).join("")
                            : '<p>No candidates have applied yet.</p>'
                        }

                      </div>
                    `;
                  }).join("")
                : '<p>No projects posted by this company yet.</p>'
            }

          </div>
        </details>
      `;
    }).join("");

  } catch (error) {
    console.error("Admin company loading error:", error);

    container.innerHTML =
      '<div class="empty-state">Unable to load companies. Please check the console.</div>';
  }
}

// ==========================================
// COMPANY PORTAL - ADMIN ASSIGNED ENGINEER PROFILES
// ==========================================

// Load the assigned engineers' names and profile photos for the company.
async function loadCompanyAssignedEngineerProfiles() {
  const client = window.deekshaClient;
  const container = document.getElementById("companyAssignedEngineerProfiles");

  if (!client || !container) return;

  container.innerHTML = "<p>Loading assigned engineers...</p>";

  try {
    // Identify the currently logged-in company.
    const { data: { user }, error: authError } =
      await client.auth.getUser();

    if (authError) throw authError;
    if (!user) throw new Error("Please log in again.");

    // Retrieve engineers assigned to this company by Admin.
    const { data: assignments, error: assignmentError } = await client
      .from("company_engineer_assignments")
      .select("engineer_id")
      .eq("company_id", user.id)
      .order("assigned_at", { ascending: false });

    if (assignmentError) throw assignmentError;

    if (!assignments || assignments.length === 0) {
      container.innerHTML = "<p>No engineers have been assigned yet.</p>";
      return;
    }

    // Get unique engineer IDs from the assignment records.
    const engineerIds = [
      ...new Set(assignments.map(item => item.engineer_id))
    ];

    // Retrieve only the engineers' names.
    const { data: engineers, error: engineerError } = await client
      .from("profiles")
      .select("id,full_name")
      .in("id", engineerIds);

    if (engineerError) throw engineerError;

    // Retrieve the existing profile photo paths.
    const { data: photos, error: photoError } = await client
      .from("freelancer_profiles")
      .select("user_id,profile_photo_path")
      .in("user_id", engineerIds);

    if (photoError) throw photoError;

    const photoMap = new Map(
      (photos || []).map(photo => [
        photo.user_id,
        photo.profile_photo_path
      ])
    );

    // Generate temporary viewing links for private profile photos.
    const photoBucket = client.storage.from("freelancer-private-files");

    const cards = await Promise.all((engineers || []).map(async engineer => {
      const name = engineer.full_name || "Freelancer";
      const photoPath = photoMap.get(engineer.id);
      let photoUrl = "";

      if (photoPath) {
        // Keep engineer photo URLs separate for each logged-in company.
        const cacheKey = `freelancer-private-files:${user.id}:${photoPath}`;
        const cached = window.dakshyaniPhotoCache.get(cacheKey);

        if (cached && cached.expiresAt > Date.now()) {
          photoUrl = cached.url;

        } else {
          // Generate a new signed URL only when the cache is empty or expired.
          const { data: signedData, error: signedError } =
            await photoBucket.createSignedUrl(photoPath, 3600);

          if (!signedError) {
            photoUrl = signedData?.signedUrl || "";

            // Cache the URL for 55 minutes.
            if (photoUrl) {
              window.dakshyaniPhotoCache.set(cacheKey, {
                url: photoUrl,
                expiresAt: Date.now() + (55 * 60 * 1000)
              });
            }
          } else {
            console.warn("Could not load engineer profile photo:", signedError);
          }
        }
      }

      // Show the profile photo when available, otherwise show initials.
      const avatar = photoUrl
        ? `<img src="${escapeHTML(photoUrl)}" alt="${escapeHTML(name)}"
             loading="lazy" decoding="async"
             width="58" height="58"
             style="width:58px;height:58px;border-radius:50%;object-fit:cover;">`
        : `<div style="width:58px;height:58px;border-radius:50%;
             display:flex;align-items:center;justify-content:center;
             background:var(--surface-2,#eeeeee);font-weight:700;">
             ${escapeHTML(name.charAt(0).toUpperCase())}
           </div>`;

      return `
        <article class="company-assigned-engineer-card"
          style="display:flex;align-items:center;gap:14px;padding:12px;
          margin-bottom:10px;border-radius:12px;">
          ${avatar}
          <strong>${escapeHTML(name)}</strong>
        </article>
      `;
    }));

    // Display the assigned engineer profile cards.
    container.innerHTML = cards.length
      ? cards.join("")
      : "<p>No engineer profiles are available.</p>";

  } catch (error) {
    console.error("Unable to load company assigned engineer profiles:", error);
    container.innerHTML =
      "<p>Unable to load assigned engineer profiles. Please check the console.</p>";
  }
}
// ==========================================
// ADMIN COMPANY ENGINEER ASSIGNMENTS
// ==========================================

// Load engineers already assigned to the company selected by Admin.
async function loadCompanyAssignedEngineers() {
  const client = window.deekshaClient;
  const companySelect = document.getElementById("assignmentCompanySelect");
  const list = document.getElementById("companyAssignedEngineerList");

  if (!client || !companySelect || !list) return;

  const companyId = companySelect.value;

  if (!companyId) {
    list.innerHTML = "<p>Select a company to view assigned engineers.</p>";
    return;
  }

  list.innerHTML = '<p>Loading assigned engineers...</p>';

  try {
    // Retrieve assignment records for the selected company.
    const { data: assignments, error: assignmentError } = await client
      .from("company_engineer_assignments")
      .select("id,engineer_id,assigned_at")
      .eq("company_id", companyId)
      .order("assigned_at", { ascending: false });

    if (assignmentError) throw assignmentError;

    if (!assignments || assignments.length === 0) {
      list.innerHTML = "<p>No engineers are assigned to this company yet.</p>";
      return;
    }

    // Retrieve profile details for the assigned engineers.
    const engineerIds = [...new Set(assignments.map(item => item.engineer_id))];

    const { data: engineers, error: engineerError } = await client
      .from("profiles")
      .select("id,full_name,email")
      .in("id", engineerIds);

    if (engineerError) throw engineerError;

    const engineerMap = new Map(
      (engineers || []).map(engineer => [engineer.id, engineer])
    );

    // Render each assignment with a remove button.
    list.innerHTML = assignments.map(assignment => {
      const engineer = engineerMap.get(assignment.engineer_id) || {};

      return `
        <div class="company-admin-profile-field" style="margin-bottom:10px;">
          <strong>${escapeHTML(engineer.full_name || "Engineer")}</strong>
          <small>${escapeHTML(engineer.email || "Email unavailable")}</small>
          <button
            type="button"
            class="btn btn-secondary"
            data-remove-company-assignment="${escapeHTML(assignment.id)}">
            Remove Assignment
          </button>
        </div>
      `;
    }).join("");

    // Attach remove actions without putting JavaScript inside generated HTML.
    list.querySelectorAll("[data-remove-company-assignment]").forEach(button => {
      button.addEventListener("click", async () => {
        await removeCompanyEngineerAssignment(button.dataset.removeCompanyAssignment);
      });
    });

  } catch (error) {
    console.error("Unable to load assigned engineers:", error);
    list.innerHTML = "<p>Unable to load assigned engineers. Check the console.</p>";
  }
}

// Assign the selected approved engineer to the selected company.
async function assignEngineerToCompany() {
  const client = window.deekshaClient;
  const companySelect = document.getElementById("assignmentCompanySelect");
  const engineerSelect = document.getElementById("assignmentEngineerSelect");
  const message = document.getElementById("companyEngineerAssignmentMessage");
  const button = document.getElementById("assignEngineerToCompanyBtn");

  if (!client || !companySelect || !engineerSelect) return;

  const companyId = companySelect.value;
  const engineerId = engineerSelect.value;

  if (!companyId) {
    if (message) message.textContent = "Please select a company.";
    return;
  }

  if (!engineerId) {
    if (message) message.textContent = "Please select an engineer.";
    return;
  }

  try {
    if (button) button.disabled = true;
    if (message) message.textContent = "Saving engineer assignment...";

    // Record which Admin created the assignment.
    const { data: { user }, error: authError } = await client.auth.getUser();

    if (authError) throw authError;
    if (!user) throw new Error("Please log in again.");

    const { error } = await client
      .from("company_engineer_assignments")
      .insert({
        company_id: companyId,
        engineer_id: engineerId,
        assigned_by: user.id
      });

    if (error) throw error;

    if (message) message.textContent = "Engineer assigned successfully.";
    engineerSelect.value = "";

    await loadCompanyAssignedEngineers();

  } catch (error) {
    console.error("Company engineer assignment error:", error);

    if (message) {
      message.textContent = error.code === "23505"
        ? "This engineer is already assigned to the selected company."
        : "Unable to assign engineer: " + error.message;
    }

  } finally {
    if (button) button.disabled = false;
  }
}

// Remove an engineer's assignment from the currently selected company.
async function removeCompanyEngineerAssignment(assignmentId) {
  const client = window.deekshaClient;
  const companySelect = document.getElementById("assignmentCompanySelect");

  if (!client || !companySelect || !companySelect.value || !assignmentId) return;

  if (!confirm("Remove this engineer from the selected company?")) return;

  try {
    const { error } = await client
      .from("company_engineer_assignments")
      .delete()
      .eq("id", assignmentId)
      .eq("company_id", companySelect.value);

    if (error) throw error;

    const message = document.getElementById("companyEngineerAssignmentMessage");
    if (message) message.textContent = "Engineer assignment removed.";

    await loadCompanyAssignedEngineers();

  } catch (error) {
    console.error("Unable to remove engineer assignment:", error);

    const message = document.getElementById("companyEngineerAssignmentMessage");
    if (message) message.textContent = "Unable to remove assignment: " + error.message;
  }
}


// ================================================
// ADMIN COMPANY FEEDBACK REQUESTS
// Admin sends requests; companies submit their replies
// ================================================

// Load companies into the Admin feedback request dropdown
async function loadAdminFeedbackCompanies() {
  const client = window.deekshaClient;
  const companySelect = document.getElementById("adminFeedbackCompanySelect");

  if (!client || !companySelect) return;

  companySelect.innerHTML = '<option value="">Loading companies...</option>';

  const { data: companies, error } = await client
    .from("profiles")
    .select("id, full_name, email")
    .eq("role", "company")
    .order("full_name");

  if (error) {
    console.error("Error loading feedback companies:", error);
    companySelect.innerHTML = '<option value="">Unable to load companies</option>';
    return;
  }

  if (!companies || companies.length === 0) {
    companySelect.innerHTML = '<option value="">No companies registered</option>';
    return;
  }

  const companyIds = companies.map(company => company.id);

  const { data: companyProfiles, error: profileError } = await client
    .from("company_profiles")
    .select("id, company_name")
    .in("id", companyIds);

  if (profileError) {
    console.error("Error loading company names:", profileError);
  }

  const companyNames = {};

  (companyProfiles || []).forEach(company => {
    companyNames[company.id] = company.company_name;
  });

  companySelect.innerHTML = '<option value="">Choose company</option>';

  companies.forEach(company => {
    const name = companyNames[company.id] || company.full_name || company.email;

    const option = document.createElement("option");
    option.value = company.id;
    option.textContent = name;

    companySelect.appendChild(option);
  });
}


// Load only engineers assigned to the selected company
async function loadAdminFeedbackAssignedEngineers() {
  const client = window.deekshaClient;
  const companySelect = document.getElementById("adminFeedbackCompanySelect");
  const engineerSelect = document.getElementById("adminFeedbackEngineerSelect");

  if (!client || !companySelect || !engineerSelect) return;

  const companyId = companySelect.value;

  engineerSelect.innerHTML = '<option value="">Loading assigned engineers...</option>';

  if (!companyId) {
    engineerSelect.innerHTML = '<option value="">Choose assigned engineer</option>';
    return;
  }

  const { data: assignments, error } = await client
    .from("company_engineer_assignments")
    .select("engineer_id")
    .eq("company_id", companyId);

  if (error) {
    console.error("Error loading company assignments:", error);
    engineerSelect.innerHTML = '<option value="">Unable to load engineers</option>';
    return;
  }

  const engineerIds = [...new Set(
    (assignments || []).map(item => item.engineer_id).filter(Boolean)
  )];

  if (engineerIds.length === 0) {
    engineerSelect.innerHTML = '<option value="">No assigned engineers</option>';
    return;
  }

  const { data: engineers, error: engineerError } = await client
    .from("profiles")
    .select("id, full_name, email")
    .in("id", engineerIds);

  if (engineerError) {
    console.error("Error loading assigned engineer profiles:", engineerError);
    engineerSelect.innerHTML = '<option value="">Unable to load engineers</option>';
    return;
  }

  engineerSelect.innerHTML = '<option value="">Choose assigned engineer</option>';

  (engineers || []).forEach(engineer => {
    const option = document.createElement("option");
    option.value = engineer.id;
    option.textContent = engineer.full_name || engineer.email || "Assigned Engineer";

    engineerSelect.appendChild(option);
  });
}


// Show or hide the assigned engineer selector
function updateAdminFeedbackRequestType() {
  const requestType = document.getElementById("adminFeedbackRequestType");
  const engineerField = document.getElementById("adminFeedbackEngineerField");
  const engineerSelect = document.getElementById("adminFeedbackEngineerSelect");

  if (!requestType || !engineerField || !engineerSelect) return;

  const isEngineerRequest = requestType.value === "assigned_engineer";

  engineerField.classList.toggle("hidden", !isEngineerRequest);
  engineerSelect.required = isEngineerRequest;

  if (isEngineerRequest) {
    loadAdminFeedbackAssignedEngineers();
  } else {
    engineerSelect.value = "";
  }
}


// Send a new feedback request to the selected company
async function submitAdminCompanyFeedbackRequest(event) {
  event.preventDefault();

  const client = window.deekshaClient;
  const status = document.getElementById("adminFeedbackRequestStatus");
  const companyId = document.getElementById("adminFeedbackCompanySelect").value;
  const requestType = document.getElementById("adminFeedbackRequestType").value;
  const engineerId = document.getElementById("adminFeedbackEngineerSelect").value;
  const requestMessage = document.getElementById("adminFeedbackRequestMessage").value.trim();
  const form = document.getElementById("adminCompanyFeedbackRequestForm");

  if (!client || !status || !form) return;

  status.textContent = "Sending feedback request...";

  if (!companyId || !requestType) {
    status.textContent = "Please select a company and request type.";
    return;
  }

  if (requestType === "assigned_engineer" && !engineerId) {
    status.textContent = "Please select an assigned engineer.";
    return;
  }

  const { data: authData, error: authError } = await client.auth.getUser();

  if (authError || !authData.user) {
    status.textContent = "Unable to verify the Admin account. Please sign in again.";
    return;
  }

  const requestData = {
    company_id: companyId,
    request_type: requestType,
    engineer_id: requestType === "assigned_engineer" ? engineerId : null,
    requested_by: authData.user.id,
    request_message: requestMessage || null
  };

  const { error } = await client
    .from("company_feedback_requests")
    .insert(requestData);

  if (error) {
    console.error("Error sending company feedback request:", error);
    status.textContent = "Could not send the request: " + error.message;
    return;
  }

  status.textContent = "Feedback request sent successfully.";

  form.reset();
  updateAdminFeedbackRequestType();

  await loadAdminCompanyFeedbackRequests();
}



// ======================================
// ADMIN-INITIATED COMPANY FEEDBACK REQUESTS
// ======================================

// Load companies into the Admin feedback request dropdown.
async function loadAdminFeedbackCompanies() {
  const client = window.deekshaClient;
  const companySelect = document.getElementById("adminFeedbackCompanySelect");

  if (!client || !companySelect) return;

  companySelect.innerHTML = '<option value="">Loading companies...</option>';

  try {
    const { data: companies, error } = await client
      .from("profiles")
      .select("id, full_name, email")
      .eq("role", "company")
      .order("full_name");

    if (error) throw error;

    if (!companies || companies.length === 0) {
      companySelect.innerHTML = '<option value="">No companies found</option>';
      return;
    }

    const companyIds = companies.map(company => company.id);

    const { data: companyDetails, error: detailsError } = await client
      .from("company_profiles")
      .select("id, company_name")
      .in("id", companyIds);

    if (detailsError) throw detailsError;

    const companyNames = new Map(
      (companyDetails || []).map(item => [item.id, item.company_name])
    );

    companySelect.innerHTML =
      '<option value="">Choose company</option>' +
      companies.map(company => {
        const name =
          companyNames.get(company.id) ||
          company.full_name ||
          company.email ||
          "Company";

        return `
          <option value="${company.id}">
            ${escapeHTML(name)}${company.email ? ` (${escapeHTML(company.email)})` : ""}
          </option>
        `;
      }).join("");

  } catch (error) {
    console.error("Admin feedback company loading error:", error);
    companySelect.innerHTML = '<option value="">Unable to load companies</option>';
  }
}


// Load only engineers currently assigned to the selected company.
async function loadAdminFeedbackEngineers() {
  const client = window.deekshaClient;
  const companyId = document.getElementById("adminFeedbackCompanySelect")?.value;
  const engineerSelect = document.getElementById("adminFeedbackEngineerSelect");

  if (!client || !engineerSelect) return;

  engineerSelect.innerHTML = '<option value="">Loading assigned engineers...</option>';

  if (!companyId) {
    engineerSelect.innerHTML = '<option value="">Choose company first</option>';
    return;
  }

  try {
    const { data: assignments, error } = await client
      .from("company_engineer_assignments")
      .select("engineer_id")
      .eq("company_id", companyId);

    if (error) throw error;

    const engineerIds = [
      ...new Set((assignments || []).map(item => item.engineer_id).filter(Boolean))
    ];

    if (engineerIds.length === 0) {
      engineerSelect.innerHTML =
        '<option value="">No assigned engineers found</option>';
      return;
    }

    const { data: engineers, error: engineerError } = await client
      .from("profiles")
      .select("id, full_name, email")
      .in("id", engineerIds);

    if (engineerError) throw engineerError;

    engineerSelect.innerHTML =
      '<option value="">Choose assigned engineer</option>' +
      (engineers || []).map(engineer => `
        <option value="${engineer.id}">
          ${escapeHTML(engineer.full_name || engineer.email || "Engineer")}
          ${engineer.email ? ` (${escapeHTML(engineer.email)})` : ""}
        </option>
      `).join("");

  } catch (error) {
    console.error("Assigned engineer loading error:", error);
    engineerSelect.innerHTML =
      '<option value="">Unable to load assigned engineers</option>';
  }
}


// Show or hide the engineer selector depending on request type.
function updateAdminFeedbackRequestType() {
  const requestType = document.getElementById("adminFeedbackRequestType")?.value;
  const engineerField = document.getElementById("adminFeedbackEngineerField");
  const engineerSelect = document.getElementById("adminFeedbackEngineerSelect");

  if (!engineerField || !engineerSelect) return;

  const needsEngineer = requestType === "assigned_engineer";

  engineerField.classList.toggle("hidden", !needsEngineer);
  engineerSelect.required = needsEngineer;

  if (needsEngineer) {
    loadAdminFeedbackEngineers();
  } else {
    engineerSelect.value = "";
  }
}


// Send a new feedback request from Admin to a company.
async function submitAdminCompanyFeedbackRequest(event) {
  event.preventDefault();

  const client = window.deekshaClient;
  const statusElement = document.getElementById("adminFeedbackRequestStatus");
  const companyId = document.getElementById("adminFeedbackCompanySelect")?.value;
  const requestType = document.getElementById("adminFeedbackRequestType")?.value;
  const engineerId = document.getElementById("adminFeedbackEngineerSelect")?.value;
  const requestMessage =
    document.getElementById("adminFeedbackRequestMessage")?.value.trim() || "";

  if (!client || !statusElement) return;

  if (!companyId || !requestType) {
    statusElement.textContent = "Please select a company and request type.";
    return;
  }

  if (requestType === "assigned_engineer" && !engineerId) {
    statusElement.textContent = "Please select an assigned engineer.";
    return;
  }

  statusElement.textContent = "Sending feedback request...";

  try {
    const { data: authData, error: authError } = await client.auth.getUser();

    if (authError) throw authError;

    const adminId = authData?.user?.id;

    if (!adminId) {
      throw new Error("Unable to identify the logged-in Admin account.");
    }

    const { error } = await client
      .from("company_feedback_requests")
      .insert({
        company_id: companyId,
        request_type: requestType,
        engineer_id: requestType === "assigned_engineer" ? engineerId : null,
        requested_by: adminId,
        request_message: requestMessage || null
      });

    if (error) throw error;

    statusElement.textContent = "Feedback request sent successfully.";

    document.getElementById("adminCompanyFeedbackRequestForm")?.reset();
    updateAdminFeedbackRequestType();

    await loadAdminCompanyFeedbackRequests();

  } catch (error) {
    console.error("Admin feedback request submission error:", error);
    statusElement.textContent =
      error.message || "Unable to send feedback request. Please try again.";
  }
}


// Load sent feedback requests and company replies for Admin.
async function loadAdminCompanyFeedbackRequests() {
  const client = window.deekshaClient;
  const container = document.getElementById("adminCompanyFeedbackRequests");

  if (!client || !container) return;

  container.innerHTML =
    '<div class="empty-state">Loading feedback requests...</div>';

  try {
    const { data: requests, error } = await client
      .from("company_feedback_requests")
      .select(`
        id,
        company_id,
        request_type,
        engineer_id,
        request_message,
        company_reply,
        company_rating,
        feedback_status,
        created_at,
        responded_at
      `)
      .order("created_at", { ascending: false });

    if (error) throw error;

    if (!requests || requests.length === 0) {
      container.innerHTML =
        '<div class="empty-state">No feedback requests sent yet.</div>';
      return;
    }

    const profileIds = [
      ...new Set(
        requests.flatMap(item => [item.company_id, item.engineer_id]).filter(Boolean)
      )
    ];

    const { data: profiles, error: profilesError } = await client
      .from("profiles")
      .select("id, full_name, email")
      .in("id", profileIds);

    if (profilesError) throw profilesError;

    const profileMap = new Map(
      (profiles || []).map(profile => [profile.id, profile])
    );

    const companyIds = [
      ...new Set(requests.map(item => item.company_id).filter(Boolean))
    ];

    const { data: companyDetails, error: companyDetailsError } = await client
      .from("company_profiles")
      .select("id, company_name")
      .in("id", companyIds);

    if (companyDetailsError) throw companyDetailsError;

    const companyNameMap = new Map(
      (companyDetails || []).map(item => [item.id, item.company_name])
    );

    container.innerHTML = requests.map(item => {
      const company = profileMap.get(item.company_id);
      const engineer = item.engineer_id
        ? profileMap.get(item.engineer_id)
        : null;

      const companyName =
        companyNameMap.get(item.company_id) ||
        company?.full_name ||
        company?.email ||
        "Company";

      const requestTitle =
        item.request_type === "company_review"
          ? "Company Review"
          : "Assigned Engineer Feedback";

      const status = item.feedback_status || "pending";
      const rating = Number(item.company_rating);

      return `
        <article class="content-card" style="margin-bottom:16px;">
          <h4>${requestTitle}</h4>

          <p><b>Company:</b> ${escapeHTML(companyName)}</p>
          <p><b>Company Email:</b> ${escapeHTML(company?.email || "Not available")}</p>

          ${
            item.request_type === "assigned_engineer"
              ? `<p><b>Assigned Engineer:</b> ${escapeHTML(engineer?.full_name || engineer?.email || "Engineer")}</p>`
              : ""
          }

          <p><b>Request Message:</b><br>
            ${escapeHTML(item.request_message || "No additional instructions.")}
          </p>

          <p><b>Status:</b> ${escapeHTML(status)}</p>
          <p><b>Requested:</b> ${new Date(item.created_at).toLocaleString()}</p>

          <div style="margin-top:12px;">
            <b>Company Reply:</b>
            <p>${item.company_reply
              ? escapeHTML(item.company_reply)
              : "Waiting for company response."}
            </p>
          </div>

          <p><b>Company Rating:</b>
            ${
              Number.isInteger(rating) && rating >= 1 && rating <= 5
                ? `${"⭐".repeat(rating)} (${rating}/5)`
                : "Not provided"
            }
          </p>

          ${
            item.responded_at
              ? `<p><b>Responded:</b> ${new Date(item.responded_at).toLocaleString()}</p>`
              : ""
          }
        </article>
      `;
    }).join("");

  } catch (error) {
    console.error("Admin feedback requests loading error:", error);

    container.innerHTML =
      '<div class="empty-state">Unable to load feedback requests. Please check the console.</div>';
  }
}


// Initialize the Admin feedback request form and its controls.
async function initAdminCompanyFeedbackRequests() {
  const form = document.getElementById("adminCompanyFeedbackRequestForm");
  const companySelect = document.getElementById("adminFeedbackCompanySelect");
  const typeSelect = document.getElementById("adminFeedbackRequestType");

  if (form) {
    form.onsubmit = submitAdminCompanyFeedbackRequest;
  }

  if (companySelect) {
    companySelect.onchange = () => {
      const requestType = typeSelect?.value;

      if (requestType === "assigned_engineer") {
        loadAdminFeedbackEngineers();
      }
    };
  }

  if (typeSelect) {
    typeSelect.onchange = updateAdminFeedbackRequestType;
  }

  await loadAdminFeedbackCompanies();
  updateAdminFeedbackRequestType();
  await loadAdminCompanyFeedbackRequests();
}

// END ADMIN-INITIATED COMPANY FEEDBACK REQUESTS




// Initialize the Admin feedback request form
async function initAdminCompanyFeedbackRequests() {
  const form = document.getElementById("adminCompanyFeedbackRequestForm");
  const companySelect = document.getElementById("adminFeedbackCompanySelect");
  const requestType = document.getElementById("adminFeedbackRequestType");

  if (!form || !companySelect || !requestType) return;

  // Prevent duplicate event listeners if the Admin panel is opened again
  if (!form.dataset.feedbackRequestInitialized) {
    form.addEventListener("submit", submitAdminCompanyFeedbackRequest);
    companySelect.addEventListener("change", updateAdminFeedbackRequestType);
    requestType.addEventListener("change", updateAdminFeedbackRequestType);

    form.dataset.feedbackRequestInitialized = "true";
  }

  await loadAdminFeedbackCompanies();
  updateAdminFeedbackRequestType();
  await loadAdminCompanyFeedbackRequests();
}


async function updateAdminApplicationStatus(applicationId) {
  const client = window.deekshaClient;

  const select = document.getElementById(
    `adminApplicationStatus_${applicationId}`
  );

  const message = document.getElementById(
    `adminApplicationMessage_${applicationId}`
  );

  if (!select) return;

  const newStatus = select.value;

  if (message) message.textContent = "Updating status...";

  try {
    const { data: { user }, error: authError } =
      await client.auth.getUser();

    if (authError) throw authError;
    if (!user) throw new Error("Please log in again.");

    const { error } = await client
      .from("applications")
      .update({
        status: newStatus,
        updated_at: new Date().toISOString()
      })
      .eq("id", applicationId);

    if (error) throw error;

    if (message) {
      message.textContent = "Candidate status updated successfully!";
    }

  } catch (error) {
    console.error("Admin application update error:", error);

    if (message) {
      message.textContent =
        error.message || "Unable to update candidate status.";
    }
  }
}
async function scheduleAdminInterview(applicationId) {
  const client = window.deekshaClient;

  const date = document.getElementById(
    `interviewDate_${applicationId}`
  );

  const time = document.getElementById(
    `interviewTime_${applicationId}`
  );

  const mode = document.getElementById(
    `interviewMode_${applicationId}`
  );

  const link = document.getElementById(
    `interviewLink_${applicationId}`
  );

  const location = document.getElementById(
    `interviewLocation_${applicationId}`
  );

  const notes = document.getElementById(
    `interviewNotes_${applicationId}`
  );

  const message = document.getElementById(
    `interviewMessage_${applicationId}`
  );

  if (!date || !time || !mode || !message) return;

  if (!date.value || !time.value) {
    message.textContent = "Please enter the interview date and time.";
    return;
  }

  message.textContent = "Saving interview details...";

  try {
    const {
      data: { user },
      error: authError
    } = await client.auth.getUser();

    if (authError) throw authError;
    if (!user) throw new Error("Please log in again.");

    const { error } = await client
      .from("application_interviews")
      .upsert({
        application_id: applicationId,
        interview_date: date.value,
        interview_time: time.value,
        interview_mode: mode.value,
        meeting_link: link?.value.trim() || null,
        interview_location: location?.value.trim() || null,
        interview_notes: notes?.value.trim() || null,
        scheduled_by: user.id,
        updated_at: new Date().toISOString()
      }, {
        onConflict: "application_id"
      });

    if (error) throw error;

    message.textContent = "Interview scheduled successfully!";

    toast("Interview scheduled successfully!");

  } catch (error) {
    console.error("Interview scheduling error:", error);

    message.textContent =
      error.message || "Unable to save interview details.";
  }
}
