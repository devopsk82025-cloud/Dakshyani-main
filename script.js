/* Sliding light under the menu */
(function () {
  const shell = document.querySelector('.site-header .nav-glass-shell');
  if (!shell) return;
  const nav = shell.querySelector('.main-nav');
  const shade = document.createElement('span');
  shade.className = 'nav-shade';
  shade.setAttribute('aria-hidden', 'true');
  shell.appendChild(shade);
  function show(e) {
    const link = e.target.closest('a');
    if (!link) return;
    const a = link.getBoundingClientRect(), s = shell.getBoundingClientRect();
    shade.style.width = a.width + 'px';
    shade.style.transform = 'translateX(' + (a.left - s.left - shell.clientLeft) + 'px)';
    shade.classList.add('on');
  }
  const hide = () => shade.classList.remove('on');
  nav.addEventListener('mouseover', show);
  nav.addEventListener('focusin', show);
  nav.addEventListener('mouseleave', hide);
  nav.addEventListener('focusout', hide);
})();

const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];

// Resize uploaded profile photos to reduce download time.
// Original documents such as COI and GST are never passed through this function.
// Shared Accounts API URL for local testing and production.
const apiUrl =
  window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1"
    ? "https://dakshyani.vercel.app/api/accounts"
    : "/api/accounts";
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
// Store real freelancer profiles loaded from Supabase.
let companyTalentProfiles = [];
let companyTalentSearchTerm = "";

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

let passwordChangeRequired = false;

function openAuth(mode="signup",role=""){
 if(passwordChangeRequired) return;

 $("#authModal").classList.remove("hidden");
 $("#authForm").classList.add("hidden");
 $("#forcedPasswordForm").classList.add("hidden");
 $("#changeRole").classList.add("hidden");
 $(".role-options").classList.remove("hidden");

 $("#authTitle").textContent=mode==="login"?"Welcome back.":"Choose your space.";
 $("#authSubtitle").textContent="Tell us how you want to use the platform.";

 if(role) chooseRole(role);
}

function closeAuth(){
 if(passwordChangeRequired) return;
 $("#authModal").classList.add("hidden");
}

$$("[data-open-auth]").forEach(b=>b.addEventListener("click",()=>openAuth(b.dataset.openAuth,b.dataset.role||"")));

$("#closeModal").addEventListener("click",closeAuth);

$("#authModal").addEventListener("click",e=>{
 if(e.target.id==="authModal") closeAuth();
});


function chooseRole(role) {
  console.log("SELECTED LOGIN TYPE:", role);
  selectedRole = role;

  $(".role-options").classList.add("hidden");
  $("#authForm").classList.remove("hidden");
  $("#changeRole").classList.remove("hidden");

  // Always use Sign In mode.
  authMode = "signin";

  // Hide account creation fields.
  $("#authNameLabel").classList.add("hidden");
  $("#authName").required = false;

  $("#authSubmit").textContent = "Sign In ↗";

  // Admin accounts cannot register through the website.
  $("#authTitle").textContent =
    role === "admin"
      ? "Admin Login"
      : role === "freelancer"
      ? "Your talent journey starts here."
      : role === "factory"
      ? "Let’s build your factory workforce."
      : "Let’s build your team.";

  $("#authSubtitle").textContent =
    role === "admin"
      ? "Sign in to manage Dakshyani Technologies."
      : role === "freelancer"
      ? "Sign in to your freelancer workspace."
      : role === "factory"
      ? "Sign in to your factory workspace."
      : "Sign in to your company workspace.";

  $("#authMessage").textContent =
    role === "admin"
      ? "Use your existing approved Admin account."
      : "Sign in using your existing account credentials.";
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


// Load the saved Factory Profile from Supabase.
async function loadFactoryProfile() {
  const form = document.querySelector("#factoryProfileForm");
  const message = document.querySelector("#factoryProfileMessage");

  // Stop if the Factory Profile form is not available.
  if (!form) return;

  try {
    // Get the currently signed-in Factory user.
    const { data: { user }, error: authError } =
      await authClient.auth.getUser();

    if (authError) throw authError;

    if (!user) {
      throw new Error("Please sign in again to load your Factory Profile.");
    }

    // Fetch this user's saved Factory Profile.
    const { data: profile, error } = await authClient
      .from("factory_profiles")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) throw error;

    // Keep the form unchanged if no profile has been saved yet.
    if (!profile) {
      if (message) {
        message.textContent = "No saved profile found. Complete your profile and save it.";
      }
      return;
    }

    // Populate the form using the saved Supabase values.
    
      // Map saved Supabase values to the Factory Profile form fields.
    const fields = {
      factoryProfileCompanyName: profile.organization_name,
      factoryUnitName: profile.factory_unit_name,
      factoryCompanyType: profile.company_type,
      factoryCinNumber: profile.cin_number,
      factoryGstin: profile.gstin,
      factoryPanNumber: profile.pan_number,

      // Load the six separate Factory Location fields.
      factoryAddress: profile.factory_address,
      factoryBuildingNumber: profile.building_number,
      factoryArea: profile.factory_area,
      factoryCity: profile.factory_city,
      factoryState: profile.factory_state,
      factoryCountry: profile.factory_country,

      factoryIndustryType: profile.industry,
      factoryLicenceNumber: profile.factory_licence_number,
      factoryAuthorizedName: profile.authorized_name,
      factoryDesignation: profile.designation,
      factoryOfficialEmail: profile.official_email,
      factoryOfficialContact: profile.official_contact,
      factoryOfficialWebsite: profile.website
    };


    Object.entries(fields).forEach(([id, value]) => {
      const field = document.getElementById(id);
      if (field) field.value = value || "";
    });

    // Update the Factory Overview with saved company information.
    const overviewCompanyName = document.getElementById(
      "factoryOverviewCompanyName"
    );

    const overviewUnitName = document.getElementById(
      "factoryOverviewUnitName"
    );

    if (overviewCompanyName) {
      overviewCompanyName.textContent =
        profile.organization_name || "Company Name";
    }

    if (overviewUnitName) {
      overviewUnitName.textContent =
        profile.factory_unit_name || "Factory / Unit Name";
    }

    // Display the saved Factory company photo in the Overview.
    const overviewPhoto = document.getElementById("factoryOverviewPhoto");

    if (overviewPhoto) {
      overviewPhoto.textContent = "";

      if (profile.company_logo_url) {
        const companyImage = document.createElement("img");

        companyImage.src = profile.company_logo_url;
        companyImage.alt = "Factory company photo";
        companyImage.className = "factory-overview-photo-image";

        overviewPhoto.appendChild(companyImage);
      } else {
        // Show the default factory icon if no photo has been saved.
        overviewPhoto.textContent = "🏭";
      }
    }


    // Confirm that the saved Factory Profile has loaded.
    if (message) {
      message.textContent = "Factory Profile loaded successfully.";
    }

    // Prefill the five editable fields in the manpower request form.
    const manpowerForm = document.querySelector("#factoryManpowerForm");

    if (manpowerForm) {
      const manpowerFields = {
        company: profile.organization_name,
        contact: profile.authorized_name,
        email: profile.official_email,
        phone: profile.official_contact,

        // Combine the saved address components into one readable location.
        location: [
          profile.factory_address,
          profile.building_number,
          profile.factory_area,
          profile.factory_city,
          profile.factory_state,
          profile.factory_country
        ].filter(Boolean).join(", ")
      };

      Object.entries(manpowerFields).forEach(([name, value]) => {
        const field = manpowerForm.querySelector(`[name="${name}"]`);

        // Only prefill empty fields so existing user edits are preserved.
        if (field && !field.value.trim()) {
          field.value = value || "";
        }
      });
    }

  } catch (error) {
    console.error("Factory Profile loading error:", error);

    if (message) {
      message.textContent = error.message || "Unable to load Factory Profile.";
    }
  }
}


// Preview the selected Factory company photo before uploading.
const factoryCompanyLogo = document.getElementById("factoryCompanyLogo");
const factoryLogoPreview = document.getElementById("factoryLogoPreview");
const factoryLogoPreviewImage = document.getElementById("factoryLogoPreviewImage");

if (
  factoryCompanyLogo &&
  !factoryCompanyLogo.dataset.previewHandlerBound
) {
  factoryCompanyLogo.dataset.previewHandlerBound = "true";

  factoryCompanyLogo.addEventListener("change", () => {
    const file = factoryCompanyLogo.files[0];

    // Hide the preview when no image is selected.
    if (!file) {
      factoryLogoPreview.hidden = true;
      factoryLogoPreviewImage.src = "";
      return;
    }

    // Accept only supported image formats.
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      toast("Please select a JPG, PNG or WebP image.");
      factoryCompanyLogo.value = "";
      factoryLogoPreview.hidden = true;
      return;
    }

    // Restrict the image size to 2 MB.
    if (file.size > 2 * 1024 * 1024) {
      toast("Company photo must be smaller than 2 MB.");
      factoryCompanyLogo.value = "";
      factoryLogoPreview.hidden = true;
      return;
    }

    // Display the selected image.
    const imageURL = URL.createObjectURL(file);
    factoryLogoPreviewImage.src = imageURL;
    factoryLogoPreview.hidden = false;
  });
}

// Save the Factory Profile to Supabase.
const factoryProfileForm = document.querySelector("#factoryProfileForm");

if (factoryProfileForm && !factoryProfileForm.dataset.saveHandlerBound) {
  factoryProfileForm.dataset.saveHandlerBound = "true";

  factoryProfileForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const message = document.querySelector("#factoryProfileMessage");
    const submitButton = factoryProfileForm.querySelector('[type="submit"]');

    try {
      // Get the currently signed-in Factory user.
      const { data: { user }, error: authError } =
        await authClient.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        throw new Error("Please sign in again before saving your profile.");
      }

      // Retrieve the existing company photo URL so it is preserved
      // when the Factory saves other profile details without selecting a new photo.
      const { data: existingFactoryProfile, error: existingProfileError } =
        await authClient
          .from("factory_profiles")
          .select("company_logo_url")
          .eq("user_id", user.id)
          .maybeSingle();

      if (existingProfileError) throw existingProfileError;

      // Keep the existing photo unless a new one is selected.
      let companyLogoUrl =
        existingFactoryProfile?.company_logo_url || null;

      const photoFile = factoryCompanyLogo?.files?.[0];

      // Upload a newly selected company photo.
      if (photoFile) {
        const extension = {
          "image/jpeg": "jpg",
          "image/png": "png",
          "image/webp": "webp"
        }[photoFile.type];

        if (!extension) {
          throw new Error("Please select a JPG, PNG or WebP image.");
        }

        if (photoFile.size > 2 * 1024 * 1024) {
          throw new Error("Company photo must be smaller than 2 MB.");
        }

        // Use a unique filename inside this Factory user's folder.
        const photoPath =
          `${user.id}/${Date.now()}-company-logo.${extension}`;

        const { error: uploadError } = await authClient.storage
          .from("factory-company-logos")
          .upload(photoPath, photoFile, {
            contentType: photoFile.type,
            upsert: false
          });

        if (uploadError) throw uploadError;

        // Retrieve the public URL of the uploaded company photo.
        const { data: publicPhoto } = authClient.storage
          .from("factory-company-logos")
          .getPublicUrl(photoPath);

        companyLogoUrl = publicPhoto.publicUrl;
      }


      // Collect all 14 mandatory Factory Profile fields.
      
      // Collect all Factory Profile details for Supabase.
      const profile = {
        user_id: user.id,
        organization_name: document.getElementById("factoryProfileCompanyName").value.trim(),
        factory_unit_name: document.getElementById("factoryUnitName").value.trim(),
        company_type: document.getElementById("factoryCompanyType").value.trim(),
        cin_number: document.getElementById("factoryCinNumber").value.trim(),
        gstin: document.getElementById("factoryGstin").value.trim(),
        pan_number: document.getElementById("factoryPanNumber").value.trim(),

        // Save the six separate Factory Location fields.
        factory_address: document.getElementById("factoryAddress").value.trim(),
        building_number: document.getElementById("factoryBuildingNumber").value.trim(),
        factory_area: document.getElementById("factoryArea").value.trim(),
        factory_city: document.getElementById("factoryCity").value.trim(),
        factory_state: document.getElementById("factoryState").value.trim(),
        factory_country: document.getElementById("factoryCountry").value.trim(),

        industry: document.getElementById("factoryIndustryType").value.trim(),
        factory_licence_number: document.getElementById("factoryLicenceNumber").value.trim(),
        authorized_name: document.getElementById("factoryAuthorizedName").value.trim(),
        designation: document.getElementById("factoryDesignation").value.trim(),
        official_email: document.getElementById("factoryOfficialEmail").value.trim(),
        official_contact: document.getElementById("factoryOfficialContact").value.trim(),
        website: document.getElementById("factoryOfficialWebsite").value.trim(),
        // Save the public URL of the Factory company photo.
        company_logo_url: companyLogoUrl,
        updated_at: new Date().toISOString()
      };


      if (submitButton) submitButton.disabled = true;
      if (message) message.textContent = "Saving Factory Profile...";

      // Insert a new profile or update the existing user's profile.
      const { error } = await authClient
        .from("factory_profiles")
        .upsert(profile, { onConflict: "user_id" });

      if (error) throw error;
      // Refresh the Factory Overview with the newly saved company photo.
      await loadFactoryProfile();
      if (message) {
        message.textContent = "Factory Profile saved successfully.";
      }

      if (typeof toast === "function") {
        toast("Factory Profile saved successfully.");
      }

    } catch (error) {
      console.error("Factory Profile saving error:", error);

      if (message) {
        message.textContent = error.message || "Unable to save Factory Profile.";
      }
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
}

// Authentication mode is Sign In only for now.
authMode = "signin";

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

async function loadAuthenticatedProfile(user, isRestoring = false) {

  const { data: profile, error } = await authClient
    .from("profiles")
    .select("id, full_name, email, role, account_status, must_change_password")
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

  // Admin-created accounts must change their temporary password first.
  if (profile.must_change_password === true) {

    // Activate protection before displaying the password-change screen.
    passwordChangeRequired = true;

    // Ensure the password-change screen is visible, including after refresh.
    $("#authModal").classList.remove("hidden");

    // Show only the password-change form.
    document.querySelector(".role-options")?.classList.add("hidden");
    $("#authForm").classList.add("hidden");
    $("#changeRole").classList.add("hidden");

    $("#forcedPasswordForm").classList.remove("hidden");
    $("#forcedPasswordMessage").textContent = "";

    // Clear any previous password values.
    $("#forcedNewPassword").value = "";
    $("#forcedConfirmPassword").value = "";

    return;
  }

  // Normal dashboard access for accounts that do not require password changes.
  passwordChangeRequired = false;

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




$("#forcedPasswordForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const newPassword = $("#forcedNewPassword").value;
  const confirmPassword = $("#forcedConfirmPassword").value;
  const message = $("#forcedPasswordMessage");
  const submitButton = $("#forcedPasswordForm").querySelector(
    'button[type="submit"]'
  );

  try {
    if (newPassword.length < 8) {
      throw new Error("Password must contain at least 8 characters.");
    }

    if (newPassword !== confirmPassword) {
      throw new Error("The passwords do not match.");
    }

    submitButton.disabled = true;
    submitButton.textContent = "Updating Password...";
    message.textContent = "";

    // Confirm that the user still has an active session.
    const { data: sessionData, error: sessionError } =
      await authClient.auth.getSession();

    if (sessionError) throw sessionError;

    const session = sessionData.session;

    if (!session) {
      throw new Error("Your session has expired. Please sign in again.");
    }

    // Update the user's Supabase password.
    const { error: passwordError } =
      await authClient.auth.updateUser({
        password: newPassword
      });

    if (passwordError) throw passwordError;

    // Securely clear the password-change requirement for this user.
    const { error: profileUpdateError } = await authClient.rpc(
      "complete_first_login_password_change"
    );

    if (profileUpdateError) {
      throw new Error(
        "Password updated, but account setup could not be completed. Please contact the administrator."
      );
    }

    // Confirm the authenticated user.
    const { data: userData, error: userError } =
      await authClient.auth.getUser();

    if (userError) throw userError;

    if (!userData.user) {
      throw new Error("Unable to verify your account. Please sign in again.");
    }

    // Reload the profile and verify the password-change flag is cleared.
    const { data: updatedProfile, error: updatedProfileError } =
      await authClient
        .from("profiles")
        .select("must_change_password")
        .eq("id", userData.user.id)
        .single();

    if (updatedProfileError) throw updatedProfileError;

    if (updatedProfile.must_change_password !== false) {
      throw new Error(
        "Your password was updated, but account verification is incomplete. Please contact the administrator."
      );
    }

    // Release the modal lock only after verification succeeds.
    passwordChangeRequired = false;

    message.textContent =
      "Password updated successfully. Opening your dashboard...";

    await loadAuthenticatedProfile(userData.user);

  } catch (error) {
    console.error("First-login password change error:", error);
    message.textContent = error.message || "Unable to update password.";
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Update Password";
  }
});



async function showDashboard(role, name) {
  currentRole = role;

  // Hide the public website header and landing page while inside a dashboard.
  $("#siteHeader").classList.add("hidden");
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

  // Load real approved freelancers for the Company Talent Directory.
  await loadCompanyTalentDirectory();

  // Continue loading the existing company projects.
  renderCompanyProjects();

  // Update the existing Active Projects count.
  const client = window.deekshaClient;
  const { data: { user }, error: authError } =
    await client.auth.getUser();

  if (!authError && user) {
    const { count: total, error: countError } = await client
      .from("jobs")
      .select("id", { count: "exact", head: true })
      .eq("factory_id", user.id)
      .eq("status", "published");

    if (!countError) {
      const count = document.getElementById("activeProjectCount");
      if (count) {
        count.textContent = String(total || 0).padStart(2, "0");
      }
    }
  }
  
// Open the Factory dashboard.
  } else if (role === "factory") {
    // Update the Factory avatar with the first letter of the account name.
    const factoryAvatar = $("#factoryAvatar");
    if (factoryAvatar) {
      factoryAvatar.textContent = name.charAt(0).toUpperCase();
    }
    

    // Update the greeting only when the HTML element exists.
    const factoryGreeting = $("#factoryGreeting");
    if (factoryGreeting) {
      factoryGreeting.textContent = `Welcome back, ${name} 👋`;
    }

    // Update the Factory name only when the HTML element exists.
    const factoryName = $("#factoryName");
    if (factoryName) {
      factoryName.textContent = name;
    }

    // Load the saved Factory Profile from Supabase.
    await loadFactoryProfile();

    // Load Factory manpower request history from Supabase.
    await loadFactoryRequests();

  } else if (role === "admin") {

    $("#adminGreeting").textContent = `Welcome back, ${name} 👋`;
    $("#adminName").textContent = name;

    // Load existing Admin freelancer information.
    loadAdminFreelancers();

    // Load manpower requests and refresh Recruitment Analytics.
    await loadAdminManpowerRequests();
  }

  window.scrollTo(0, 0);
}


// Return to the public homepage and hide all dashboards.
function goHome() {
  $("#landing").classList.remove("hidden");
  // Restore the public website header.
  $("#siteHeader").classList.remove("hidden");

  $("#freelancerDashboard").classList.add("hidden");
  $("#companyDashboard").classList.add("hidden");
  $("#factoryDashboard").classList.add("hidden");
  $("#adminDashboard").classList.add("hidden");

  window.scrollTo(0, 0);
}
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
  // Admin Job Review already includes the admin prefix in its panel ID.
  const targetId =
    role === "admin" && panel === "admin-job-review"
      ? "admin-job-review"
      : `${prefix}-${panel}`;

  const target = $(`#${targetId}`);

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
    // Factory panels.
  if (role === "factory" && panel === "history") {
    renderFactoryRequests();
  }

  // Factory Feedback Requests panel.
  if (role === "factory" && panel === "feedback") {
    loadFactoryFeedbackRequests();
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

    // Refresh registration and placement statistics when Admin opens Overview.
  if (role === "admin" && panel === "overview") {
    loadAdminOverviewStats();
    loadAdminCompanyRecruitmentReport();
  }

  
  // Admin panels.
  // Admin Freelancer Management.
  if (role === "admin" && panel === "freelancers") {
    loadAdminFreelancers();
    loadAdminProjectCompanies();
    loadAdminProjectFreelancers();
    initializeAdminProjectManagement();
    loadAdminProjects();

    // Load projects waiting for Admin approval.
    loadAdminPendingProjectReviews();
  }

  if (role === "admin" && panel === "admin-job-review") {
    loadAdminJobReviews();
  }

  // Admin Feedback Management.
  

    // Admin Company Management.
    // Admin Company Management.
    // Admin Company Management.
    // Admin Company Management.
  if (role === "admin" && panel === "companies") {
    loadAdminCompanyManagementRecruitmentAnalytics();
    loadAdminCompanies();
  }

  // Admin Feedback Management.
  if (role === "admin" && panel === "feedback-management") {
    loadAdminFreelancerProjectFeedback();
    initAdminCompanyFeedbackRequests();
    initAdminFactoryFeedbackRequests();
  }

  // Admin Manpower Request Management.
  if (role === "admin" && panel === "manpower-management") {
    loadAdminManpowerRequests();
  }
  // Load accounts when Admin opens Accounts Management.
  if (role === "admin" && panel === "accounts-management") {
    loadAdminAccountLists();
  }

}
  

  

$$("[data-panel]").forEach(b=>b.addEventListener("click",()=>activatePanel(currentRole,b.dataset.panel)));

// Load Freelancer, Company and Factory accounts for Admin Account Management.
/* ==========================================
   ADMIN ACCOUNT DELETION CONFIRMATION MODAL
========================================== */

// Use one clean, consistent confirmation dialog for Freelancer, Company and Factory accounts.
function showAdminAccountDeleteModal({ accountLabel, accountName, accountEmail }) {
  return new Promise(resolve => {
    const backdrop = document.createElement("div");
    backdrop.className = "admin-delete-modal-backdrop";

    const modal = document.createElement("section");
    modal.className = "admin-delete-modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "adminDeleteModalTitle");
    modal.innerHTML = `
      <div class="admin-delete-modal-heading">
        <span class="admin-delete-modal-icon" aria-hidden="true">!</span>
        <div><h3 id="adminDeleteModalTitle">Delete ${accountLabel} Account</h3>
        <p>You are about to permanently delete this account.</p></div>
      </div>
      <div class="admin-delete-account-details">
        <strong class="admin-delete-account-name"></strong>
        <span class="admin-delete-account-email"></span>
      </div>
      <div class="admin-delete-modal-section"><strong>This action will:</strong>
        <ul><li>Permanently remove the login account.</li>
        <li>Delete its owned Storage files.</li><li>Cannot be undone.</li></ul>
      </div>
      <p class="admin-delete-modal-note">Accounts with recruitment, project, assignment, or feedback history are protected and cannot be deleted from this screen.</p>
      <label class="admin-delete-confirm-label" for="adminDeleteConfirmInput">Type <strong>DELETE</strong> to confirm</label>
      <input id="adminDeleteConfirmInput" class="admin-delete-confirm-input" type="text" autocomplete="off" spellcheck="false" placeholder="Enter DELETE">
      <div class="admin-delete-modal-actions">
        <button type="button" class="btn btn-secondary admin-delete-cancel">Cancel</button>
        <button type="button" class="btn btn-danger admin-delete-confirm" disabled>Delete Account</button>
      </div>`;

    modal.querySelector(".admin-delete-account-name").textContent = accountName;
    modal.querySelector(".admin-delete-account-email").textContent = accountEmail;
    backdrop.appendChild(modal);
    document.body.appendChild(backdrop);

    const input = modal.querySelector("#adminDeleteConfirmInput");
    const confirmButton = modal.querySelector(".admin-delete-confirm");
    let settled = false;
    const finish = confirmed => {
      if (settled) return;
      settled = true;
      document.removeEventListener("keydown", handleKeydown);
      backdrop.remove();
      resolve(confirmed);
    };
    const handleKeydown = event => {
      if (event.key === "Escape") finish(false);
      if (event.key === "Enter" && !confirmButton.disabled) finish(true);
    };

    input.addEventListener("input", () => {
      confirmButton.disabled = input.value !== "DELETE";
    });
    confirmButton.addEventListener("click", () => finish(true));
    modal.querySelector(".admin-delete-cancel").addEventListener("click", () => finish(false));
    backdrop.addEventListener("click", event => {
      if (event.target === backdrop) finish(false);
    });
    document.addEventListener("keydown", handleKeydown);
    input.focus();
  });
}


async function loadAdminAccountLists() {
  const client = window.deekshaClient;

  const { data: { user }, error: userError } = await client.auth.getUser();

  

  if (userError || !user) {
    console.error("Unable to verify logged-in user.", userError);
    return;
  }

  const containers = {
    freelancer: document.getElementById("adminFreelancerAccounts"),
    company: document.getElementById("adminCompanyAccounts"),
    factory: document.getElementById("adminFactoryAccounts")
  };

  const message = document.getElementById("adminAccountsMessage");

  Object.values(containers).forEach(container => {
    if (container) container.textContent = "Loading accounts...";
  });

  try {
    const { data: accounts, error } = await client
      .from("profiles")
      .select("id, full_name, email, role, account_status, created_at")
      .in("role", ["freelancer", "company", "partner"])
      .order("created_at", { ascending: false });

    if (error) throw error;

    const groups = {
      freelancer: [],
      company: [],
      factory: []
    };

    (accounts || []).forEach(account => {
      if (account.role === "freelancer") groups.freelancer.push(account);
      if (account.role === "company") groups.company.push(account);
      if (account.role === "partner") groups.factory.push(account);
    });

    Object.entries(groups).forEach(([role, list]) => {
      const container = containers[role];
      if (!container) return;

      container.replaceChildren();

      if (!list.length) {
        container.textContent = "No accounts found.";
        return;
      }

      list.forEach(account => {
        const card = document.createElement("div");
        card.className = "project-item";

        const name = document.createElement("h4");
        name.textContent = account.full_name || "Name not provided";

        const email = document.createElement("p");
        email.textContent = account.email || "Email not available";

        const status = document.createElement("p");
        status.textContent = account.account_status || "Unknown";

        card.append(name, email, status);

        // Allow Admin to permanently delete each account type through the secure API.
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "btn btn-danger admin-account-delete";
        deleteButton.textContent = "Delete Account";

        deleteButton.addEventListener("click", async () => {
          const accountName = account.full_name || "Name not provided";
          const accountEmail = account.email || "Email not available";
          const accountLabels = {
            freelancer: "Freelancer",
            company: "Company",
            factory: "Factory"
          };
          const accountLabel = accountLabels[role] || "Account";
          const confirmed = await showAdminAccountDeleteModal({
            accountLabel,
            accountName,
            accountEmail
          });

          if (!confirmed) return;

          deleteButton.disabled = true;
          deleteButton.textContent = "Deleting...";

          try {
            const { data: { session }, error: sessionError } =
              await client.auth.getSession();

            if (sessionError) throw sessionError;
            if (!session?.access_token) {
              throw new Error("Your Admin session has expired. Please sign in again.");
            }

            const apiResponse = await fetch(apiUrl, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${session.access_token}`
              },
              body: JSON.stringify({
                action: role === "freelancer"
                  ? "delete-freelancer"
                  : role === "company"
                    ? "delete-company"
                    : "delete-factory",
                targetUserId: account.id
              })
            });

            const result = await apiResponse.json();

            if (!apiResponse.ok || !result.success) {
              throw new Error(result.message || `${accountLabel} deletion failed.`);
            }

            alert(`${accountLabel} account was permanently deleted.`);
            await loadAdminAccountLists();

          } catch (error) {
            console.error(`${accountLabel} account deletion error:`, error);
            alert(error.message || `Unable to delete the ${accountLabel} account.`);
            deleteButton.disabled = false;
            deleteButton.textContent = "Delete Account";
          }
        });

        card.appendChild(deleteButton);

        container.appendChild(card);
        
      });
    });

    if (message) message.classList.add("hidden");

  } catch (error) {
    console.error("Admin account loading error:", error);

    if (message) {
      message.textContent = error.message || "Could not load accounts.";
      message.classList.remove("hidden");
    }
  }
}


/* ==========================================
   ADMIN ACCOUNTS API - AUTHENTICATION TEST
========================================== */

async function testAdminAccountsAPI() {
  const client = window.deekshaClient;

  try {
    const { data: { session }, error } = await client.auth.getSession();

    if (error || !session) {
      throw new Error("Please log in as Admin first.");
    }

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`
      },
      body: JSON.stringify({
        action: "test"
      })
    });

    const result = await response.json();

    console.log("Admin API Test:", result);

    if (!response.ok) {
      throw new Error(result.message || "Admin API verification failed.");
    }

    alert("Admin authentication verified successfully.");

  } catch (error) {
    console.error("Admin API test failed:", error);
    alert(error.message || "Unable to connect to Admin API.");
  }
}

// Connect the temporary Admin API test button.
document.addEventListener("click", function(event) {
  if (event.target.closest("#testAdminAccountsAPIButton")) {
    testAdminAccountsAPI();
  }
});

// Permanently delete the five explicitly approved non-Admin accounts after typed confirmation.
function showAdminBulkResetConfirmModal() {
  return new Promise(resolve => {
    const backdrop = document.createElement("div");
    backdrop.className = "admin-delete-modal-backdrop";
    const modal = document.createElement("section");
    modal.className = "admin-delete-modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.innerHTML = `
      <div class="admin-delete-modal-heading">
        <span class="admin-delete-modal-icon" aria-hidden="true">!</span>
        <div><h3>Delete All Five Non-Admin Accounts</h3>
        <p>This permanently deletes two Company accounts, two Factory accounts and one Freelancer account.</p></div>
      </div>
      <div class="admin-delete-modal-section"><strong>Permanent deletion includes:</strong>
        <ul><li>All five Supabase Auth users and profiles.</li>
        <li>Dependent projects, tasks, applications, payments, assignments, recruitment and feedback records.</li>
        <li>Company documents, Factory logos, Freelancer files and manpower candidate photos, including orphaned photos.</li>
        <li>All related history. No archive will be retained.</li></ul>
      </div>
      <p class="admin-delete-modal-note">Admin accounts are excluded. No account roles will be changed. This operation cannot be undone.</p>
      <label class="admin-delete-confirm-label" for="adminBulkResetConfirmInput">Type <strong>DELETE</strong> to confirm</label>
      <input id="adminBulkResetConfirmInput" class="admin-delete-confirm-input" type="text" autocomplete="off" spellcheck="false" placeholder="Enter DELETE">
      <div class="admin-delete-modal-actions">
        <button type="button" class="btn btn-secondary admin-delete-cancel">Cancel</button>
        <button type="button" class="btn btn-danger admin-delete-confirm" disabled>Delete All Five Accounts</button>
      </div>`;
    backdrop.appendChild(modal);
    document.body.appendChild(backdrop);
    const input = modal.querySelector("#adminBulkResetConfirmInput");
    const confirmButton = modal.querySelector(".admin-delete-confirm");
    let settled = false;
    const finish = confirmed => {
      if (settled) return;
      settled = true;
      document.removeEventListener("keydown", handleKeydown);
      backdrop.remove();
      resolve(confirmed);
    };
    const handleKeydown = event => {
      if (event.key === "Escape") finish(false);
      if (event.key === "Enter" && !confirmButton.disabled) finish(true);
    };
    input.addEventListener("input", () => { confirmButton.disabled = input.value !== "DELETE"; });
    confirmButton.addEventListener("click", () => finish(true));
    modal.querySelector(".admin-delete-cancel").addEventListener("click", () => finish(false));
    backdrop.addEventListener("click", event => { if (event.target === backdrop) finish(false); });
    document.addEventListener("keydown", handleKeydown);
    input.focus();
  });
}

document.addEventListener("click", async function(event) {
  const button = event.target.closest("#adminBulkResetDeleteButton");
  if (!button) return;

  const confirmed = await showAdminBulkResetConfirmModal();
  if (!confirmed) return;

  const output = document.getElementById("adminBulkResetDeleteOutput");
  const client = window.deekshaClient;
  button.disabled = true;
  button.textContent = "Deleting accounts and related data...";
  output.classList.remove("hidden");
  output.textContent = "The permanent deletion request is running. Do not close this page or retry while it is processing.";

  try {
    const { data: { session }, error: sessionError } = await client.auth.getSession();
    if (sessionError || !session?.access_token) throw new Error("Please sign in again with an Admin account.");

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`
      },
      body: JSON.stringify({ action: "delete-bulk-reset" })
    });
    const result = await response.json();
    output.textContent = JSON.stringify(result, null, 2);
    output.style.borderLeft = result.success ? "4px solid #16834a" : "4px solid #b42318";
    output.style.padding = "12px";
    if (!response.ok || !result.success) throw new Error(result.message || "Bulk deletion did not complete. Review the result before retrying.");

    alert("All five approved non-Admin accounts and their related data were permanently deleted.");
    await loadAdminAccountLists();
  } catch (error) {
    console.error("Permanent bulk account deletion error:", error);
    if (!output.textContent || output.textContent.includes("is running")) output.textContent = error.message || "Bulk deletion failed.";
    alert(error.message || "Bulk deletion failed. Review the deletion result before retrying.");
  } finally {
    button.disabled = false;
    button.textContent = "Permanently Delete All Five Accounts";
  }
});

// Open the reusable Admin Create Account form.
document.addEventListener("click", function(event) {

  const createButton = event.target.closest("[data-account-create]");
  const closeButton = event.target.closest("[data-account-close]");

  const modal = document.getElementById("adminAccountCreateModal");

  if (!modal) return;

  // Open the form for the selected account type.
  if (createButton) {

    const accountType = createButton.dataset.accountCreate;

    const typeInput = document.getElementById("newAccountType");
    const formTitle = document.getElementById("adminAccountFormTitle");
    const organizationGroup = document.getElementById("newAccountOrganizationGroup");
    const message = document.getElementById("adminCreateAccountMessage");

    const accountNames = {
      freelancer: "Freelancer",
      company: "Company",
      factory: "Factory"
    };

    if (!accountNames[accountType]) return;

    document.getElementById("adminCreateAccountForm").reset();

    typeInput.value = accountNames[accountType];
    formTitle.textContent = "Create " + accountNames[accountType] + " Account";

    organizationGroup.classList.toggle("hidden", accountType === "freelancer");

    message.textContent = "";
    message.classList.add("hidden");

    modal.classList.remove("hidden");
  }

  // Close the form.
  if (closeButton) {
    modal.classList.add("hidden");
  }

});


// Handle Admin-created account submissions.
document.getElementById("adminCreateAccountForm")?.addEventListener("submit", async function(event) {

  event.preventDefault();

  const form = this;
  const message = document.getElementById("adminCreateAccountMessage");
  const submitButton = document.getElementById("adminCreateAccountSubmit");

  const client = window.deekshaClient;

  try {

    message.textContent = "";
    message.classList.remove("hidden");

    // Get the current Admin session.
    const { data: { session }, error } = await client.auth.getSession();

    if (error || !session) {
      throw new Error("Please log in as Admin again.");
    }

    // Convert the displayed account type into the API value.
    const accountTypeNames = {
      "Freelancer": "freelancer",
      "Company": "company",
      "Factory": "factory"
    };

    const displayedType = document.getElementById("newAccountType").value;
    const accountType = accountTypeNames[displayedType];

    if (!accountType) {
      throw new Error("Invalid account type selected.");
    }

    // Collect the account information.
    const accountData = {
      action: "create",
      accountType,
      username: document.getElementById("newAccountUsername").value.trim(),
      email: document.getElementById("newAccountEmail").value.trim(),
      fullName: document.getElementById("newAccountFullName").value.trim(),
      organizationName: document.getElementById("newAccountOrganization").value.trim()
    };

    submitButton.disabled = true;
    submitButton.textContent = "Creating Account...";

    
    

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`
      },
      body: JSON.stringify(accountData)
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Account creation failed.");
    }

    // Display the generated temporary password to Admin.
    message.textContent =
      "Account created successfully!\n\n" +
      "Username: " + result.account.username + "\n" +
      "Email: " + result.account.email + "\n" +
      "Temporary Password: " + result.temporaryPassword +
      "\n\nPlease securely save this temporary password.";

    console.log("Admin account created:", result.account);

  } catch (error) {

    console.error("Admin account creation failed:", error);

    message.textContent = error.message || "Unable to create account.";

  } finally {

    submitButton.disabled = false;
    submitButton.textContent = "Create Account";

  }

});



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
    // Get the currently signed-in freelancer.
    const { data: sessionData, error: sessionError } =
      await authClient.auth.getSession();

    if (sessionError) throw sessionError;

    const user = sessionData?.session?.user;

    if (!user) {
      container.innerHTML = "<p>Please sign in again.</p>";
      return;
    }

    // Load projects assigned to this freelancer.
    const { data: projects, error } = await authClient
      .from("engineer_projects")
      .select("*")
      .eq("assigned_engineer_id", user.id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    const allProjects = projects || [];

    // Update the existing project counters.
    const activeElement = document.getElementById("activeProjectCount");
    const completedElement = document.getElementById("completedProjectCount");

    const activeCount = allProjects.filter(project =>
      ["assigned", "active", "in_progress", "planned", "on_hold"]
        .includes(String(project.status || "").toLowerCase())
    ).length;

    const completedCount = allProjects.filter(project =>
      String(project.status || "").toLowerCase() === "completed"
    ).length;

    if (activeElement) activeElement.textContent = activeCount;
    if (completedElement) completedElement.textContent = completedCount;

    if (!allProjects.length) {
      container.innerHTML = "<p>No projects assigned yet.</p>";
      window.freelancerProjectData = { projects: [], tasks: [] };
      return;
    }

    // Load tasks belonging to these projects and assigned to this freelancer.
    const projectIds = allProjects.map(project => project.id);

    
    const { data: tasks, error: taskError } = await authClient
      .from("engineer_tasks")
      // Include assigned_to so the task detail panel can identify the freelancer.
      .select("id, project_id, assigned_to, title, description, status, priority, due_date")
      .eq("assigned_to", user.id)
      .in("project_id", projectIds);

    if (taskError) throw taskError;


    const allTasks = tasks || [];

    // Keep the loaded records available for the project and task detail panels.
    window.freelancerProjectData = {
      projects: allProjects,
      tasks: allTasks
    };

    // Normalize existing database status values for dashboard display.
    function normalizeStatus(value) {
      const status = String(value || "").toLowerCase();

      if (["assigned", "pending", "to_do"].includes(status)) return "todo";
      if (["completed", "complete"].includes(status)) return "done";
      if (status === "checking") return "in_progress";

      return status;
    }

    // Group projects into the three agreed dashboard categories.
    function getProjectCategory(project) {
      const status = String(project.status || "").toLowerCase();

      if (status === "completed") return "done";

      if (["assigned", "planned", "draft", "pending"].includes(status)) {
        return "assigned";
      }

      return "active";
    }

    const projectGroups = [
      { id: "active", label: "Active" },
      { id: "assigned", label: "Assigned" },
      { id: "done", label: "Done" }
    ];

    // Build compact project cards without embedding task boards.
    container.innerHTML = projectGroups.map(group => {
      const groupProjects = allProjects.filter(
        project => getProjectCategory(project) === group.id
      );

      return `
        <section class="freelancer-project-group freelancer-project-group-${group.id}">
          <div class="freelancer-project-group-heading">
            <h3>${group.label}</h3>
            <span>${groupProjects.length}</span>
          </div>

          <div class="freelancer-project-group-cards">
            ${groupProjects.length
              ? groupProjects.map(project => {
                  const projectTasks = allTasks.filter(
                    task => task.project_id === project.id
                  );

                  const completedTasks = projectTasks.filter(
                    task => normalizeStatus(task.status) === "done"
                  ).length;

                  const progress =
                    String(project.status || "").toLowerCase() === "completed"
                      ? 100
                      : projectTasks.length
                        ? Math.round(
                            completedTasks / projectTasks.length * 100
                          )
                        : 0;

                  return `
                    <article
                      class="assigned-project-card freelancer-compact-project-card"
                      data-project-id="${escapeHTML(project.id)}"
                      role="button"
                      tabindex="0"
                      aria-label="Open project ${escapeHTML(project.title || "Untitled project")}"
                    >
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
                          <span>Progress</span>
                          <strong>${progress}%</strong>
                        </div>

                        <div class="assigned-project-track">
                          <div
                            class="assigned-project-fill"
                            style="width: ${progress}%"
                          ></div>
                        </div>
                      </div>

                      <div class="assigned-project-footer">
                        <span>
                          Deadline: ${escapeHTML(project.due_date || "Not specified")}
                        </span>
                        <span>${projectTasks.length} tasks</span>
                      </div>

                      <span class="freelancer-project-open-hint">
                        Open project →
                      </span>
                    </article>
                  `;
                }).join("")
              : '<p class="freelancer-project-empty">No projects in this category.</p>'
            }
          </div>
        </section>
      `;
    }).join("");

    // Open the project drawer when a project card is clicked.
    container.querySelectorAll(".freelancer-compact-project-card").forEach(card => {
      card.addEventListener("click", () => {
        openFreelancerProject(card.dataset.projectId);
      });

      // Also allow keyboard users to open a project card.
      card.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openFreelancerProject(card.dataset.projectId);
        }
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

  // Only execute when the Freelancer task board exists.
  const hasTaskBoard = [
    "todoTaskList",
    "inProgressTaskList",
    "checkingTaskList",
    "doneTaskList"
  ].some(id => document.getElementById(id));

  if (!hasTaskBoard) return;

  // Check for an active authentication session first.
  const { data: sessionData, error: sessionError } =
    await authClient.auth.getSession();

  if (sessionError) {
    console.error("Session error:", sessionError);
    return;
  }

  if (!sessionData.session) return;

  const user = sessionData.session.user;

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
  const taskId = select.dataset.taskId || window.currentFreelancerTaskId;
  const newStatus = select.value;

  // Remember which project and task are currently open.
  const projectId = window.currentFreelancerProjectId;
  const wasTaskOpen = Boolean(window.currentFreelancerTaskId);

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

    // Refresh the dashboard and its project/task data.
    await loadAssignedProjects();

    // Restore the same project drawer after refreshing.
    if (projectId) {
      openFreelancerProject(projectId);

      // Restore the same task detail panel.
      if (wasTaskOpen) {
        await openFreelancerTask(taskId);
      }
    }

  } catch (error) {
    console.error("Task update error:", error);

    if (typeof toast === "function") {
      toast("Unable to update task: " + error.message);
    }

    await loadAssignedProjects();

    // Restore the project workspace even if the update failed.
    if (projectId) {
      openFreelancerProject(projectId);

      if (wasTaskOpen) {
        await openFreelancerTask(taskId);
      }
    }

  } finally {
    select.disabled = false;
  }
}



/* =========================================
   FREELANCER PROJECT AND TASK DRAWER
   ========================================= */

// Keep track of the currently opened project and task.
window.currentFreelancerProjectId = null;
window.currentFreelancerTaskId = null;

// Convert database task statuses into the three dashboard columns.
function getFreelancerTaskStatus(status) {
  const value = String(status || "").toLowerCase();

  if (["assigned", "pending", "to_do", "blocked", "on_hold"].includes(value)) {
    return "todo";
  }

  if (["completed", "complete", "done"].includes(value)) {
    return "done";
  }

  return "in_progress";
}

// Open the selected project's slide-out drawer.
function openFreelancerProject(projectId) {
  const data = window.freelancerProjectData || {};
  const projects = data.projects || [];
  const tasks = data.tasks || [];

  const project = projects.find(item => item.id === projectId);

  if (!project) {
    console.error("Project not found:", projectId);
    return;
  }

  const backdrop = document.getElementById("freelancerProjectDrawer");
  const projectView = document.getElementById("drawerProjectView");
  const taskView = document.getElementById("drawerTaskView");

  if (!backdrop || !projectView || !taskView) {
    console.error("Project drawer HTML elements are missing.");
    return;
  }

  window.currentFreelancerProjectId = projectId;
  window.currentFreelancerTaskId = null;

  // Show the project drawer and keep the task panel closed initially.
  backdrop.classList.remove("hidden");
  projectView.classList.remove("hidden");
  taskView.classList.add("hidden");

  // Fill in the project information.
  document.getElementById("drawerProjectTitle").textContent =
    project.title || "Untitled project";

  document.getElementById("drawerProjectStatus").textContent =
    project.status || "Not specified";

  document.getElementById("drawerProjectDescription").textContent =
    project.description || "No description available.";

  document.getElementById("drawerProjectStartDate").textContent =
    project.start_date || "Not specified";

  document.getElementById("drawerProjectDueDate").textContent =
    project.due_date || "Not specified";

  const projectTasks = tasks.filter(task => task.project_id === projectId);

  const completedTasks = projectTasks.filter(
    task => getFreelancerTaskStatus(task.status) === "done"
  ).length;

  const progress =
    String(project.status || "").toLowerCase() === "completed"
      ? 100
      : projectTasks.length
        ? Math.round(completedTasks / projectTasks.length * 100)
        : 0;

  document.getElementById("drawerProjectProgress").textContent =
    progress + "%";

  document.getElementById("drawerProjectProgressFill").style.width =
    progress + "%";

  document.getElementById("drawerProjectTaskCount").textContent =
    projectTasks.length;

  // Build the three task columns.
  const taskColumns = [
    { id: "todo", container: "drawerTodoTasks", count: "drawerTodoCount" },
    {
      id: "in_progress",
      container: "drawerInProgressTasks",
      count: "drawerInProgressCount"
    },
    { id: "done", container: "drawerDoneTasks", count: "drawerDoneCount" }
  ];

  taskColumns.forEach(column => {
    const columnTasks = projectTasks.filter(
      task => getFreelancerTaskStatus(task.status) === column.id
    );

    const list = document.getElementById(column.container);
    const count = document.getElementById(column.count);

    if (count) count.textContent = columnTasks.length;

    if (!list) return;

    list.innerHTML = columnTasks.length
      ? columnTasks.map(task => `
          <article
            class="project-task-card drawer-clickable-task"
            data-task-id="${escapeHTML(task.id)}"
            role="button"
            tabindex="0"
            aria-label="Open task ${escapeHTML(task.title || "Untitled task")}"
          >
            <h4>${escapeHTML(task.title || "Untitled task")}</h4>

            <div class="project-task-meta">
              <span>${escapeHTML(task.priority || "Medium")} priority</span>
              <span>${escapeHTML(task.due_date || "No deadline")}</span>
            </div>

            <span class="drawer-task-open-hint">View task details →</span>
          </article>
        `).join("")
      : '<p class="project-task-empty">No tasks</p>';
  });

  // Connect each task card to its nested detail panel.
  document.querySelectorAll("#drawerProjectView .drawer-clickable-task")
    .forEach(card => {
      card.addEventListener("click", () => {
        openFreelancerTask(card.dataset.taskId);
      });

      card.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openFreelancerTask(card.dataset.taskId);
        }
      });
    });

  // Connect drawer buttons and forms once.
  bindFreelancerDrawerControls();

  // Load the Admin review history for this project.
  loadFreelancerProjectReviewHistory(projectId);
}


/* =========================================
   FREELANCER PROJECT REVIEW HISTORY
   ========================================= */

// Load the submission and Admin decision history for a project.
async function loadFreelancerProjectReviewHistory(projectId) {
  const container = document.getElementById("drawerProjectReviewHistory");

  if (!container) return;

  container.textContent = "Loading review history...";

  try {
    // Fetch the complete review history for this project.
    const { data: reviews, error } = await authClient
      .from("engineer_project_reviews")
      .select("action, message, actor_role, created_at")
      .eq("project_id", projectId)
      .order("created_at", { ascending: false });

    if (error) throw error;

    container.replaceChildren();

    if (!reviews || !reviews.length) {
      container.textContent = "No review history yet.";
      return;
    }

    // Display each review safely without inserting raw HTML.
    reviews.forEach(review => {
      const entry = document.createElement("div");
      entry.className = "freelancer-review-entry";

      const heading = document.createElement("strong");

      const actionLabels = {
        submitted: "Submitted for Admin Review",
        approved: "Project Approved",
        changes_requested: "Changes Requested by Admin"
      };

      heading.textContent =
        actionLabels[review.action] || review.action;

      const date = document.createElement("small");
      date.textContent = review.created_at
        ? new Date(review.created_at).toLocaleString()
        : "Date unavailable";

      const message = document.createElement("p");
      message.textContent = review.message || "No additional message.";

      entry.append(heading, date, message);
      container.appendChild(entry);
    });

  } catch (error) {
    console.error("Freelancer review history error:", error);
    container.textContent =
      "Could not load review history: " + error.message;
  }
}

// Open the nested detail panel for one task.
async function openFreelancerTask(taskId) {
  const data = window.freelancerProjectData || {};
  const tasks = data.tasks || [];

  const task = tasks.find(item => item.id === taskId);

  if (!task) {
    console.error("Task not found:", taskId);
    return;
  }

  const taskView = document.getElementById("drawerTaskView");

  if (!taskView) return;

  window.currentFreelancerTaskId = taskId;

  // Display the nested panel without hiding the project workspace.
  taskView.classList.remove("hidden");

  document.getElementById("drawerTaskTitle").textContent =
    task.title || "Untitled task";

  document.getElementById("drawerTaskDescription").textContent =
    task.description || "No description available.";

  document.getElementById("drawerTaskPriority").textContent =
    task.priority || "Medium";

  document.getElementById("drawerTaskDeadline").textContent =
    task.due_date || "Not specified";

  document.getElementById("drawerTaskStatus").textContent =
    String(task.status || "todo").replace(/_/g, " ");

  // Retrieve the assigned freelancer's display name.
  const assigneeElement = document.getElementById("drawerTaskAssignee");

  if (assigneeElement) {
    assigneeElement.textContent = "Loading...";

    try {
      const { data: profile, error } = await authClient
        .from("profiles")
        .select("full_name")
        .eq("id", task.assigned_to)
        .maybeSingle();

      if (error) throw error;

      assigneeElement.textContent =
        profile?.full_name || "Assigned freelancer";

    } catch (error) {
      console.error("Freelancer name lookup error:", error);
      assigneeElement.textContent = "Assigned freelancer";
    }
  }

  // Prepare the task status dropdown using the actual database status.
  const statusSelect = document.getElementById("drawerTaskStatusSelect");

  if (statusSelect) {
    const normalizedStatus = getFreelancerTaskStatus(task.status);

    const options = [
      { value: "todo", label: "To Do" },
      { value: "in_progress", label: "In Progress" },
      { value: "done", label: "Done" }
    ];

    statusSelect.innerHTML = options.map(option => `
      <option value="${option.value}"
        ${option.value === normalizedStatus ? "selected" : ""}>
        ${option.label}
      </option>
    `).join("");

    // Preserve an existing special status until the freelancer changes it.
    if (!["todo", "in_progress", "done"].includes(String(task.status).toLowerCase())) {
      const originalOption = document.createElement("option");
      originalOption.value = task.status;
      originalOption.textContent = String(task.status).replace(/_/g, " ");
      originalOption.selected = true;
      statusSelect.appendChild(originalOption);
    }
  }

  bindFreelancerDrawerControls();

  // Load the persistent discussion history.
  await loadFreelancerTaskComments(taskId);
}

// Load all comments belonging to the selected task.
async function loadFreelancerTaskComments(taskId) {
  const commentsContainer = document.getElementById("drawerTaskComments");

  if (!commentsContainer) return;

  commentsContainer.innerHTML = "<p>Loading comments...</p>";

  try {
    const { data: comments, error } = await authClient
      .from("engineer_task_comments")
      .select("id, author_name, author_role, comment_text, created_at")
      .eq("task_id", taskId)
      .order("created_at", { ascending: true });

    if (error) throw error;

    if (!comments?.length) {
      commentsContainer.innerHTML = "<p>No comments yet.</p>";
      return;
    }

    commentsContainer.innerHTML = comments.map(comment => {
      const commentDate = comment.created_at
        ? new Date(comment.created_at).toLocaleString()
        : "";

      return `
        <article class="drawer-task-comment">
          <div class="drawer-task-comment-heading">
            <strong>${escapeHTML(comment.author_name)}</strong>
            <span>${escapeHTML(comment.author_role)}</span>
          </div>

          <small>${escapeHTML(commentDate)}</small>

          <p>${escapeHTML(comment.comment_text)}</p>
        </article>
      `;
    }).join("");

  } catch (error) {
    console.error("Task comments loading error:", error);
    commentsContainer.innerHTML =
      "<p>Unable to load task comments.</p>";
  }
}

// Save a new comment to Supabase.
async function submitFreelancerTaskComment(event) {
  event.preventDefault();

  const taskId = window.currentFreelancerTaskId;
  const input = document.getElementById("drawerTaskCommentInput");
  const submitButton = event.currentTarget.querySelector(
    'button[type="submit"]'
  );

  const commentText = input?.value.trim();

  if (!taskId || !commentText) return;

  if (submitButton) submitButton.disabled = true;

  try {
    const { data: sessionData, error: sessionError } =
      await authClient.auth.getSession();

    if (sessionError) throw sessionError;

    const user = sessionData?.session?.user;

    if (!user) throw new Error("Please sign in again.");

    // Retrieve the current user's own profile name and role.
    const { data: profile, error: profileError } = await authClient
      .from("profiles")
      .select("full_name, role")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) throw profileError;

    const role = String(profile?.role || "").toLowerCase();

    if (!["admin", "freelancer"].includes(role)) {
      throw new Error("Your account cannot comment on this task.");
    }

    const { error } = await authClient
      .from("engineer_task_comments")
      .insert({
        task_id: taskId,
        author_id: user.id,
        author_name: profile?.full_name || user.email || "User",
        author_role: role,
        comment_text: commentText
      });

    if (error) throw error;

    input.value = "";

    await loadFreelancerTaskComments(taskId);

    if (typeof toast === "function") {
      toast("Comment added successfully.");
    }

  } catch (error) {
    console.error("Task comment submission error:", error);

    if (typeof toast === "function") {
      toast("Unable to send comment: " + error.message);
    }

  } finally {
    if (submitButton) submitButton.disabled = false;
  }
}

// Connect the drawer's close, back, status, and comment controls.
function bindFreelancerDrawerControls() {
  const backdrop = document.getElementById("freelancerProjectDrawer");
  const closeProject = document.getElementById("closeProjectDrawer");
  const closeTask = document.getElementById("closeTaskDetail");
  const backButton = document.getElementById("drawerBackToProject");
  const statusSelect = document.getElementById("drawerTaskStatusSelect");
  const commentForm = document.getElementById("drawerTaskCommentForm");

  // Connect the project review submission button.
  const submitProjectButton = document.getElementById("submitProjectForReview");

  if (submitProjectButton && !submitProjectButton.dataset.bound) {
    submitProjectButton.dataset.bound = "true";

    submitProjectButton.addEventListener("click", () => {
      submitFreelancerProjectForReview();
    });
  }


  // Close the entire project workspace.
  if (closeProject && !closeProject.dataset.bound) {
    closeProject.dataset.bound = "true";

    closeProject.addEventListener("click", () => {
      closeFreelancerProjectDrawer();
    });
  }

  // Clicking the backdrop outside the drawer closes the workspace.
  if (backdrop && !backdrop.dataset.bound) {
    backdrop.dataset.bound = "true";

    backdrop.addEventListener("click", event => {
      if (event.target === backdrop) {
        closeFreelancerProjectDrawer();
      }
    });
  }

  // Close only the nested task panel.
  if (closeTask && !closeTask.dataset.bound) {
    closeTask.dataset.bound = "true";

    closeTask.addEventListener("click", () => {
      closeFreelancerTaskPanel();
    });
  }

  // Return from task details to the project board.
  if (backButton && !backButton.dataset.bound) {
    backButton.dataset.bound = "true";

    backButton.addEventListener("click", () => {
      closeFreelancerTaskPanel();
    });
  }

  // Keep the existing Supabase task update function.
  if (statusSelect && !statusSelect.dataset.bound) {
    statusSelect.dataset.bound = "true";

    statusSelect.addEventListener("change", () => {
      updateFreelancerTaskStatus(statusSelect);
    });
  }

  // Submit task comments.
  if (commentForm && !commentForm.dataset.bound) {
    commentForm.dataset.bound = "true";

    commentForm.addEventListener("submit", submitFreelancerTaskComment);
  }

  // Support Escape to close the topmost panel.
  if (!window.freelancerDrawerEscapeBound) {
    window.freelancerDrawerEscapeBound = true;

    document.addEventListener("keydown", event => {
      if (event.key !== "Escape") return;

      const taskPanel = document.getElementById("drawerTaskView");
      const projectPanel = document.getElementById("freelancerProjectDrawer");

      if (taskPanel && !taskPanel.classList.contains("hidden")) {
        closeFreelancerTaskPanel();
      } else if (projectPanel && !projectPanel.classList.contains("hidden")) {
        closeFreelancerProjectDrawer();
      }
    });
  }
}

// Close the nested task detail panel and return to the project board.
function closeFreelancerTaskPanel() {
  const taskView = document.getElementById("drawerTaskView");

  if (taskView) taskView.classList.add("hidden");

  window.currentFreelancerTaskId = null;
}

// Close the complete project drawer.
function closeFreelancerProjectDrawer() {
  const backdrop = document.getElementById("freelancerProjectDrawer");
  const taskView = document.getElementById("drawerTaskView");

  if (backdrop) backdrop.classList.add("hidden");
  if (taskView) taskView.classList.add("hidden");

  window.currentFreelancerProjectId = null;
  window.currentFreelancerTaskId = null;
}


/* =========================================
   FREELANCER PROJECT REVIEW SUBMISSION
   ========================================= */

// Submit the currently open project for Admin review.
async function submitFreelancerProjectForReview() {
  const projectId = window.currentFreelancerProjectId;
  const submitButton = document.getElementById("submitProjectForReview");
  const messageElement = document.getElementById("drawerSubmissionMessage");

  if (!projectId || !submitButton) return;

  // Prevent repeated submissions while Supabase processes the request.
  submitButton.disabled = true;
  submitButton.textContent = "Submitting...";
  
  if (messageElement) {
    messageElement.textContent = "Submitting your project for review...";
  }

  try {
    const { data, error } = await authClient.rpc(
      "submit_engineer_project",
      { p_project_id: projectId }
    );

    if (error) throw error;

    if (!data?.success) {
      throw new Error(data?.message || "Project submission failed.");
    }

    if (typeof toast === "function") {
      toast("Project submitted for Admin review.");
    }

    if (messageElement) {
      messageElement.textContent = "Your project has been submitted for Admin review.";
    }

    // Refresh the project information from Supabase.
    await loadAssignedProjects();

    if (window.freelancerProjectData?.projects?.some(
      project => project.id === projectId
    )) {
      openFreelancerProject(projectId);
    }

  } catch (error) {
    console.error("Project submission error:", error);

    if (messageElement) {
      messageElement.textContent = error.message;
    }

    if (typeof toast === "function") {
      toast("Unable to submit project: " + error.message);
    }

  } finally {
    // Restore the button; we'll control its availability based on project status.
    submitButton.disabled = false;
    submitButton.textContent = "Submit for Admin Review";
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


// ==========================================
// COMPANY PORTAL - LIVE FREELANCER TALENT DIRECTORY
// ==========================================

// Convert profile skills into a consistent array for display and searching.
// Get skills from the extended profile, falling back to account skills.
function getCompanyTalentSkills(profile, extendedProfile) {
  const extendedSkills = extendedProfile?.skills;
  const profileSkills = profile?.skills;

  // Use extended skills only when they contain actual values.
  const skills =
    Array.isArray(extendedSkills) && extendedSkills.length > 0
      ? extendedSkills
      : profileSkills || [];

  // Support both Supabase arrays and comma-separated profile strings.
  if (Array.isArray(skills)) {
    return skills
      .map(skill => String(skill).trim())
      .filter(Boolean);
  }

  return String(skills)
    .split(",")
    .map(skill => skill.trim())
    .filter(Boolean);
}

// Build a talent card using the real freelancer account ID.
// Build a talent card using the real freelancer account ID.
// Shortlist buttons have been removed; profile details remain visible.
function talentCard(profile) {
  const name = profile.full_name || "Freelancer";
  const initial = name.charAt(0).toUpperCase();
  const skills = profile.displaySkills || [];

  return `
    <article class="talent-card-small">
      <div class="talent-avatar">${escapeHTML(initial)}</div>

      <h4>${escapeHTML(name)}</h4>

      <p>${escapeHTML(profile.displayTitle || "Freelancer")}</p>

      <div class="skill-tags">
        ${skills.map(skill => `
          <span>${escapeHTML(skill)}</span>
        `).join("")}
      </div>
    </article>
  `;
}

// Render the complete Talent Directory and apply the current search.
function renderTalent() {
  const container = document.getElementById("talentDirectory");

  if (!container) return;

  const filteredProfiles = companyTalentProfiles.filter(profile => {
    const searchText = [
      profile.full_name,
      profile.displayTitle,
      ...(profile.displaySkills || [])
    ].join(" ").toLowerCase();

    return searchText.includes(companyTalentSearchTerm);
  });

  container.innerHTML = filteredProfiles.length
    ? filteredProfiles.map(talentCard).join("")
    : '<div class="empty-state">No matching approved freelancers found.</div>';
}

// Render the first three real profiles in the Featured Talent section.
function renderFeaturedTalent() {
  const container = document.getElementById("featuredTalent");

  if (!container) return;

  container.innerHTML = companyTalentProfiles
    .slice(0, 3)
    .map(talentCard)
    .join("");
}
// Load approved freelancer accounts and their extended profile information.
// Load approved freelancer accounts and their extended profile information.
async function loadCompanyTalentDirectory() {
  const directory = document.getElementById("talentDirectory");
  const featured = document.getElementById("featuredTalent");

  if (!directory) {
    console.error("[Talent Directory] #talentDirectory element not found.");
    return;
  }

  directory.innerHTML =
    '<div class="empty-state">Loading approved freelancers...</div>';

  const client = window.deekshaClient;

  try {
    // Get the currently logged-in company account.
    const { data: { user }, error: authError } =
      await client.auth.getUser();

    if (authError) throw authError;
    if (!user) throw new Error("Please log in again.");

    // Retrieve only approved freelancer accounts.
    const { data: freelancers, error: freelancerError } = await client
      .from("profiles")
      .select("id,full_name,email,professional_title,skills,about")
      .eq("role", "freelancer")
      .eq("account_status", "approved")
      .order("full_name", { ascending: true });

    if (freelancerError) throw freelancerError;

    const freelancerIds = (freelancers || []).map(person => person.id);

    // Load the extended profile information for those freelancers.
    let extendedProfiles = [];

    if (freelancerIds.length > 0) {
      const { data, error } = await client
        .from("freelancer_profiles")
        .select("user_id,professional_title,skills,bio,github_url,linkedin_url,portfolio_url")
        .in("user_id", freelancerIds);

      if (error) throw error;

      extendedProfiles = data || [];
    }

    const extendedProfileMap = new Map(
      extendedProfiles.map(profile => [profile.user_id, profile])
    );

    // Combine account and extended profile information.
    companyTalentProfiles = (freelancers || []).map(profile => {
      const extendedProfile = extendedProfileMap.get(profile.id) || {};

      return {
        ...profile,
        displayTitle:
          extendedProfile.professional_title ||
          profile.professional_title ||
          "Freelancer",
        displaySkills: getCompanyTalentSkills(profile, extendedProfile),
        about:
          extendedProfile.bio ||
          profile.about ||
          "",
        github_url: extendedProfile.github_url || "",
        linkedin_url: extendedProfile.linkedin_url || "",
        portfolio_url: extendedProfile.portfolio_url || ""
      };
    });

    // Make the loaded profiles available to other Company Portal features.
    window.companyTalentData = companyTalentProfiles;

    renderTalent();
    renderFeaturedTalent();

    if (companyTalentProfiles.length === 0 && featured) {
      featured.innerHTML =
        '<div class="empty-state">No approved freelancer profiles are available yet.</div>';
    }

  } catch (error) {
    console.error("Company Talent Directory error:", error);

    directory.innerHTML =
      '<div class="empty-state">Unable to load freelancers. Please check the console.</div>';

    if (featured) {
      featured.innerHTML =
        '<div class="empty-state">Unable to load featured freelancers.</div>';
    }
  }
}

// Search the real freelancer directory by name, title, or skill.
const talentSearchInput = document.getElementById("talentSearch");

if (talentSearchInput) {
  talentSearchInput.addEventListener("input", event => {
    companyTalentSearchTerm = event.target.value.trim().toLowerCase();
    renderTalent();
  });
}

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

    // Do not leave an old dashboard visible after a restoration failure.
    localStorage.removeItem("dakshyaniTechnologiesUser");

    // Keep the landing page visible without changing password protection.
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
// Display Factory manpower request history with live database statuses.
function renderFactoryRequests() {
  const list = document.querySelector("#factoryRequestHistory");

  if (list) {
    list.innerHTML = factoryRequests.length
      ? factoryRequests.map(request => {
          // Use the saved Supabase status, with a fallback for older browser records.
          const status = String(request.status || "submitted")
            .replace(/_/g, " ");

          return `
            <article class="project-item">
              <div>
                <h4>
                  ${escapeHTML(request.company)} ·
                  ${escapeHTML(request.count)} people
                </h4>

                <p>
                  ${escapeHTML(request.roles)} ·
                  ${escapeHTML(request.location)}
                </p>

                <div class="project-meta">
                  <span>Contact: ${escapeHTML(request.contact)}</span>
                  <span>${escapeHTML(request.email)}</span>
                  <span>${escapeHTML(request.phone)}</span>
                </div>

                <!-- Show recruitment progress updated by Admin. -->
                <div class="project-meta factory-recruitment-progress">
                  <span>
                    Required: ${escapeHTML(request.count ?? 0)}
                  </span>

                  <span>
                    Shortlisted: ${escapeHTML(request.shortlisted_count ?? 0)}
                  </span>

                  <span>
                    Placed: ${escapeHTML(request.placed_count ?? 0)}
                  </span>
                </div>

                ${request.recruitment_notes ? `
                  <p class="factory-recruitment-notes">
                    <strong>Recruitment Update:</strong>
                    ${escapeHTML(request.recruitment_notes)}
                  </p>
                ` : ""}
              </div>

              <span class="status">${escapeHTML(status)}</span>
            </article>
          `;
        }).join("")
      : '<div class="empty-state">No factory manpower requests submitted yet.</div>';
  }

  // Update the total number of Factory requests.
  const count = document.querySelector("#factoryRequestCount");

  if (count) {
    count.textContent = String(factoryRequests.length).padStart(2, "0");
  }
}

// Load Factory manpower requests from Supabase and preserve older browser history.
async function loadFactoryRequests() {
  try {
    // Get the currently signed-in Factory account.
    const { data: { user }, error: authError } =
      await authClient.auth.getUser();

    if (authError) throw authError;

    if (!user) {
      throw new Error("Please sign in again to load your request history.");
    }

    // Fetch this Factory account's requests from Supabase.
    const { data: requests, error } = await authClient
      .from("manpower_requests")
      .select("*")
      .eq("factory_id", user.id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    // Convert Supabase records into the format used by the existing history display.
    const savedRequests = (requests || []).map(request => ({
      id: request.id,
      company: request.facility_name,
      contact: request.contact_person,
      email: request.contact_email,
      phone: request.contact_phone || "",
      count: request.headcount,
      roles: request.roles_required,
      location: request.location,
      shift: request.shift_details || "",
      notes: request.notes || "",
      created: request.created_at,
      status: request.status,

      // Include recruitment progress received from Supabase.
      shortlisted_count: request.shortlisted_count ?? 0,
      placed_count: request.placed_count ?? 0,
      recruitment_notes: request.recruitment_notes || ""
    }));

    // Use only the requests currently saved in Supabase.
    // This prevents deleted requests from reappearing from old browser storage.
    factoryRequests = savedRequests.sort(
      (a, b) => new Date(b.created || 0) - new Date(a.created || 0)
    );

    // Replace old browser history with the current Supabase records.
    localStorage.setItem(
      "dakshyaniFactoryRequests",
      JSON.stringify(factoryRequests)
    );

    // Keep the combined history available in this browser.
    localStorage.setItem(
      "dakshyaniFactoryRequests",
      JSON.stringify(factoryRequests)
    );

    renderFactoryRequests();
    // Refresh the Currently Working Candidates section.
    await loadFactoryWorkingCandidates();

  } catch (error) {
    console.error("Factory request history loading error:", error);
    toast(error.message || "Unable to load Factory request history.");

    // Continue displaying older browser history if Supabase loading fails.
    renderFactoryRequests();
  }
}


// Load candidates placed against this Factory's manpower requests.
async function loadFactoryWorkingCandidates() {
  const container = document.getElementById(
    "factoryWorkingCandidatesList"
  );

  if (!container) return;

  container.innerHTML =
    '<div class="empty-state">Loading candidates...</div>';

  try {
    // Identify the currently signed-in Factory account.
    const { data: { user }, error: authError } =
      await authClient.auth.getUser();

    if (authError) throw authError;

    if (!user) {
      throw new Error("Please sign in again to view candidates.");
    }

    // Retrieve only this Factory's manpower request IDs.
    const { data: requests, error: requestError } = await authClient
      .from("manpower_requests")
      .select("id")
      .eq("factory_id", user.id);

    if (requestError) throw requestError;

    const requestIds = (requests || []).map(request => request.id);

    
    if (requestIds.length === 0) {
      // Reset the candidate count when no requests exist.
      const candidateCount = document.getElementById(
        "factoryWorkingCandidatesCount"
      );

      if (candidateCount) {
        candidateCount.textContent = "00";
      }

      container.innerHTML =
        '<div class="empty-state">No currently working candidates yet.</div>';
      return;
    }


    // Fetch candidates linked to this Factory's requests.
    const { data: candidates, error: candidateError } = await authClient
      .from("manpower_candidates")
      .select("id, candidate_name, photo_url, manpower_request_id")
      .in("manpower_request_id", requestIds)
      .order("created_at", { ascending: false });

    if (candidateError) throw candidateError;
    // Update the total number of individual working candidates.
    const candidateCount = document.getElementById(
      "factoryWorkingCandidatesCount"
    );

    if (candidateCount) {
      candidateCount.textContent = String(
        (candidates || []).length
      ).padStart(2, "0");
    }

    if (!candidates || candidates.length === 0) {
      container.innerHTML =
        '<div class="empty-state">No currently working candidates yet.</div>';
      return;
    }

    // Generate temporary private photo URLs for the candidate cards.
    const candidateCards = await Promise.all(
      candidates.map(async candidate => {
        let photoUrl = "";

        if (candidate.photo_url) {
          const { data: signedPhoto, error: photoError } =
            await authClient.storage
              .from("manpower-candidate-photos")
              .createSignedUrl(candidate.photo_url, 3600);

          if (photoError) {
            console.error("Candidate photo loading error:", photoError);
          } else {
            photoUrl = signedPhoto.signedUrl;
          }
        }

        return `
          <article class="project-item factory-candidate-card">
            <div class="factory-candidate-photo">
              ${
                photoUrl
                  ? `<img src="${escapeHTML(photoUrl)}" alt="${escapeHTML(candidate.candidate_name)}">`
                  : "👤"
              }
            </div>

            <h4>${escapeHTML(candidate.candidate_name)}</h4>
          </article>
        `;
      })
    );

    // Display the candidate cards.
    container.innerHTML = candidateCards.join("");

  } catch (error) {
    console.error("Factory candidate loading error:", error);

    container.innerHTML =
      `<div class="empty-state">Unable to load candidates: ${escapeHTML(error.message)}</div>`;
  }
}

// Connect the Factory manpower form to Supabase.
const factoryManpowerForm = document.querySelector("#factoryManpowerForm");

if (factoryManpowerForm) {
  factoryManpowerForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const submitButton = factoryManpowerForm.querySelector(
      'button[type="submit"]'
    );

    if (submitButton) submitButton.disabled = true;

    try {
      // Get the currently signed-in Factory account.
      const { data: { user }, error: authError } =
        await authClient.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        throw new Error("Please sign in again before submitting your request.");
      }

      // Read all values entered in the manpower form.
      const data = Object.fromEntries(
        new FormData(factoryManpowerForm).entries()
      );

      // Combine additional requirement details into the existing notes column.
      const additionalDetails = [
        data.skills ? `Skills required: ${data.skills}` : "",
        data.experience ? `Experience: ${data.experience}` : "",
        data.qualification ? `Qualification: ${data.qualification}` : "",
        data.salary ? `Salary offered: ${data.salary}` : "",
        data.notes ? `Additional requirements: ${data.notes}` : ""
      ].filter(Boolean).join("\n");

      // Match the form fields to the existing manpower_requests columns.
      const requestRecord = {
        factory_id: user.id,
        facility_name: data.company.trim(),
        contact_person: data.contact.trim(),
        contact_email: data.email.trim(),
        contact_phone: data.phone.trim(),
        roles_required: data.roles.trim(),
        headcount: Number(data.count),
        location: data.location.trim(),
        shift_details: data.shift || null,
        expected_start_date: data.joining_date || null,
        notes: additionalDetails || null
      };

      // Save the manpower request in Supabase.
      const { data: savedRequest, error: saveError } = await authClient
        .from("manpower_requests")
        .insert(requestRecord)
        .select()
        .single();

      if (saveError) throw saveError;

      // Keep the current browser history display working.
      const historyRecord = {
        id: savedRequest.id,
        company: savedRequest.facility_name,
        contact: savedRequest.contact_person,
        email: savedRequest.contact_email,
        phone: savedRequest.contact_phone,
        count: savedRequest.headcount,
        roles: savedRequest.roles_required,
        location: savedRequest.location,
        shift: savedRequest.shift_details || "",
        notes: savedRequest.notes || "",
        created: savedRequest.created_at
      };

      factoryRequests.unshift(historyRecord);

      localStorage.setItem(
        "dakshyaniFactoryRequests",
        JSON.stringify(factoryRequests)
      );

      // Clear the form only after Supabase confirms successful submission.
      factoryManpowerForm.reset();

      renderFactoryRequests();

      toast("Factory manpower request submitted successfully.");

    } catch (error) {
      console.error("Factory manpower submission error:", error);

      toast(error.message || "Unable to submit manpower request.");

    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
}

// Display the existing browser request history.
renderFactoryRequests();


// =====================================================
// GOOGLE FORMS - HOMEPAGE CONTACT ENQUIRY
// =====================================================

// Dakshyani Technologies - Google Forms Contact Enquiry Integration
const contactForm = document.querySelector("#contactForm");

if (contactForm && !contactForm.dataset.googleFormConnected) {
  contactForm.dataset.googleFormConnected = "true";

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const submitButton = contactForm.querySelector("button");
    const formNote = contactForm.querySelector(".form-note");

    if (!submitButton) return;

    const data = new FormData(contactForm);

    const googleFields = {
      "entry.2005620554": data.get("name")?.trim() || "",
      "entry.1045781291": data.get("email")?.trim() || "",
      "entry.1747930030": data.get("company")?.trim() || "",
      "entry.1281332037": data.get("type") || "",
      "entry.1065046570": data.get("message")?.trim() || ""
    };

    const originalButtonText = submitButton.textContent;
    const iframeName = "googleContactResponse";
    const responseFrame = document.createElement("iframe");

    responseFrame.name = iframeName;
    responseFrame.title = "Google Forms submission";
    responseFrame.hidden = true;

    const googleSubmission = document.createElement("form");
    googleSubmission.method = "POST";
    googleSubmission.action =
      "https://docs.google.com/forms/d/e/1FAIpQLSczxS00vLMRdzBjzKhUq0Hq8i8AIRVYhNZKgKj2KTm0Bg7oKg/formResponse";
    googleSubmission.target = iframeName;
    googleSubmission.hidden = true;

    Object.entries(googleFields).forEach(([name, value]) => {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = name;
      input.value = value;
      googleSubmission.appendChild(input);
    });

    submitButton.disabled = true;
    submitButton.textContent = "Sending enquiry...";

    if (formNote) {
      formNote.textContent = "Submitting your enquiry...";
    }

    let initialLoadComplete = false;
    let responseReceived = false;

    responseFrame.addEventListener("load", () => {
      if (!initialLoadComplete) {
        initialLoadComplete = true;
        googleSubmission.submit();
        return;
      }

      if (responseReceived) return;
      responseReceived = true;

      contactForm.reset();
      submitButton.disabled = false;
      submitButton.textContent = originalButtonText;

      if (formNote) {
        formNote.textContent =
          "Your submission was sent to Google Forms. Thank you for contacting Dakshyani Technologies.";
      }

      responseFrame.remove();
      googleSubmission.remove();
    });

    document.body.appendChild(googleSubmission);
    document.body.appendChild(responseFrame);
  });
}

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

// Why Choose Us: responsive card slider
const whyTrack = document.getElementById("whyTrack");
const whyProgress = document.getElementById("whyProgress");

const getWhyCards = () => {
  return whyTrack
    ? Array.from(whyTrack.querySelectorAll(".why-card"))
    : [];
};

const getWhyCardPositions = () => {
  if (!whyTrack) return [];

  const trackRect = whyTrack.getBoundingClientRect();

  return getWhyCards().map(card =>
    card.getBoundingClientRect().left -
    trackRect.left +
    whyTrack.scrollLeft
  );
};

const updateWhyProgress = () => {
  if (!whyTrack || !whyProgress) return;

  const max = whyTrack.scrollWidth - whyTrack.clientWidth;

  const progress = max > 0
    ? 12 + (whyTrack.scrollLeft / max) * 88
    : 100;

  whyProgress.style.width = progress + "%";
};

const moveWhySlider = (direction = 1) => {
  if (!whyTrack) return;

  const positions = getWhyCardPositions();

  if (positions.length < 2) return;

  const current = whyTrack.scrollLeft;
  const tolerance = 8;

  let target;

  if (direction > 0) {
    target = positions.find(position =>
      position > current + tolerance
    );

    if (target === undefined) target = positions[0];
  } else {
    const previous = positions.filter(position =>
      position < current - tolerance
    );

    target = previous.length
      ? previous[previous.length - 1]
      : positions[positions.length - 1];
  }

  whyTrack.scrollTo({
    left: target,
    behavior: "smooth"
  });
};

document.getElementById("whyPrev")
  ?.addEventListener("click", () => moveWhySlider(-1));

document.getElementById("whyNext")
  ?.addEventListener("click", () => moveWhySlider(1));

whyTrack?.addEventListener(
  "scroll",
  updateWhyProgress,
  { passive: true }
);

window.addEventListener("resize", updateWhyProgress);

updateWhyProgress();

let whyAutoTimer = null;

const startWhyAuto = () => {
  if (
    !whyTrack ||
    whyAutoTimer ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  ) return;

  whyAutoTimer = setInterval(() => {
    if (
      !document.hidden &&
      !whyTrack.matches(":hover") &&
      !whyTrack.contains(document.activeElement)
    ) {
      moveWhySlider(1);
    }
  }, 3200);
};

const stopWhyAuto = () => {
  if (whyAutoTimer) {
    clearInterval(whyAutoTimer);
    whyAutoTimer = null;
  }
};

startWhyAuto();

whyTrack?.addEventListener("mouseenter", stopWhyAuto);
whyTrack?.addEventListener("mouseleave", startWhyAuto);
whyTrack?.addEventListener("focusin", stopWhyAuto);
whyTrack?.addEventListener("focusout", startWhyAuto);

document.addEventListener("visibilitychange", () => {
  document.hidden ? stopWhyAuto() : startWhyAuto();
});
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

    // Use saved file paths only. Do not assume that an object exists.
    const photoPath = profile?.profile_photo_path || null;
    const resumePath = profile?.resume_path || null;

    // Profile photo: request a signed URL only when a saved path exists.
    if (photoPath) {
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
    } else {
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

    // Resume: request a signed download URL only when a saved path exists.
    if (resumePath) {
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
    } else {
      if (resumeName) resumeName.textContent = "No resume uploaded yet.";
      if (resumeLink) {
        resumeLink.removeAttribute("href");
        resumeLink.classList.add("hidden");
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
    console.log("Admin review - rendered HTML:", container.innerHTML);
    console.log("Admin review - container visible:", container.getBoundingClientRect());

      

  } catch (error) {
    console.error("Admin job review loading error:", error);

    container.innerHTML =
      `<div class="empty-state">Could not load job submissions: ${escapeHTML(error.message)}</div>`;
  }
}

// Load all Factory manpower requests for Admin review.
async function loadAdminManpowerRequests() {
  const container = document.getElementById("adminManpowerRequestList");

    // Stop if the Admin Manpower Requests panel is unavailable.
  if (!container) return;
  // Get the Factory details drawer elements.
  const factoryDrawerOverlay = document.getElementById(
    "adminFactoryDrawerOverlay"
  );
  const factoryDrawerClose = document.getElementById(
    "adminFactoryDrawerClose"
  );

  // Bind drawer closing controls only once.
  if (
    factoryDrawerOverlay &&
    factoryDrawerClose &&
    factoryDrawerOverlay.dataset.closeHandlerBound !== "true"
  ) {
    factoryDrawerOverlay.dataset.closeHandlerBound = "true";

    // Close the drawer using the close button.
    factoryDrawerClose.addEventListener("click", () => {
      factoryDrawerOverlay.classList.add("hidden");
      factoryDrawerOverlay.setAttribute("aria-hidden", "true");
    });

    // Close only when the dark background itself is clicked.
    factoryDrawerOverlay.addEventListener("click", event => {
      if (event.target === factoryDrawerOverlay) {
        factoryDrawerOverlay.classList.add("hidden");
        factoryDrawerOverlay.setAttribute("aria-hidden", "true");
      }
    });

    // Allow the Escape key to close the drawer.
    document.addEventListener("keydown", event => {
      if (
        event.key === "Escape" &&
        !factoryDrawerOverlay.classList.contains("hidden")
      ) {
        factoryDrawerOverlay.classList.add("hidden");
        factoryDrawerOverlay.setAttribute("aria-hidden", "true");
      }
    });
  }

  // Bind the status update handler only once.
  if (container.dataset.statusHandlerBound !== "true") {
    container.dataset.statusHandlerBound = "true";

    // Listen at document level so controls work inside the Factory drawer too.
    document.addEventListener("change", async function(event) {
      const select = event.target.closest(
        ".admin-manpower-status-select"
      );

      if (!select) return;

      const requestId = select.dataset.requestId;
      const newStatus = select.value;
      const previousStatus = select.dataset.previousStatus;

      if (!requestId || !newStatus) return;

      try {
        select.disabled = true;

        // Save the selected status in Supabase.
        const { data: updatedRequest, error } = await authClient
          .from("manpower_requests")
          .update({
            status: newStatus,
            updated_at: new Date().toISOString()
          })
          .eq("id", requestId)
          .select("id");

        if (error) throw error;

        if (!updatedRequest || updatedRequest.length === 0) {
          throw new Error("The request status was not updated.");
        }

        toast("Manpower request status updated successfully.");

        // Refresh the request cards and Admin statistics.
        await loadAdminManpowerRequests();

      } catch (error) {
        console.error("Manpower request status update error:", error);

        // Restore the previous selection if the update fails.
        select.value = previousStatus || "submitted";

        toast(error.message || "Unable to update request status.");

      } finally {
        select.disabled = false;
      }
    });
  }
        // Bind the Add Candidate handler only once.
        if (container.dataset.candidateHandlerBound !== "true") {
          container.dataset.candidateHandlerBound = "true";
  
          // Listen at document level so candidate forms work inside the drawer.
          document.addEventListener("click", async function(event) {
            const button = event.target.closest(".admin-add-candidate-btn");
  
            if (!button) return;
  
            const requestId = button.dataset.requestId;
            const card = button.closest(".admin-manpower-request-card");
  
            if (!requestId || !card) return;
  
            const nameInput = card.querySelector(".admin-candidate-name");
            const photoInput = card.querySelector(".admin-candidate-photo");
  
            const candidateName = nameInput.value.trim();
            const photoFile = photoInput.files[0];
  
            // Validate candidate details before uploading.
            if (!candidateName || !photoFile) {
              toast("Enter the candidate name and select a photo.");
              return;
            }
  
            const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
  
            if (!allowedTypes.includes(photoFile.type)) {
              toast("Please select a JPG, PNG or WebP photo.");
              return;
            }
  
            if (photoFile.size > 2 * 1024 * 1024) {
              toast("Candidate photo must be smaller than 2 MB.");
              return;
            }
  
            const extension = {
              "image/jpeg": "jpg",
              "image/png": "png",
              "image/webp": "webp"
            }[photoFile.type];
  
            // Track uploaded photo and candidate record separately for safe cleanup.
            let photoPath = null;
            let candidateSaved = false;
            button.disabled = true;
            button.textContent = "Adding Candidate...";
  
            try {
              // Check the current placed count and manpower limit.
              const { data: request, error: requestError } = await authClient
                .from("manpower_requests")
                .select("headcount, placed_count")
                .eq("id", requestId)
                .single();
  
              if (requestError) throw requestError;
  
              const currentPlaced = Number(request.placed_count || 0);
              const requiredCount = Number(request.headcount || 0);
  
              if (currentPlaced >= requiredCount) {
                throw new Error("All required manpower positions are already filled.");
              }
  
              // Upload the candidate photo into this request's private folder.
              photoPath =
                `${requestId}/${Date.now()}-candidate.${extension}`;
  
              const { error: uploadError } = await authClient.storage
                .from("manpower-candidate-photos")
                .upload(photoPath, photoFile, {
                  contentType: photoFile.type,
                  upsert: false
                });
  
              if (uploadError) throw uploadError;
  
              // Save the candidate name and private photo path.
              const { error: candidateError } = await authClient
                .from("manpower_candidates")
                .insert({
                  manpower_request_id: requestId,
                  candidate_name: candidateName,
                  photo_url: photoPath
                });
  
              if (candidateError) throw candidateError;
              // Confirm the candidate record was successfully saved.
              candidateSaved = true;
  
              // Increase the placed count for this Factory request.
              const { error: countError } = await authClient
                .from("manpower_requests")
                .update({
                  placed_count: currentPlaced + 1,
                  updated_at: new Date().toISOString()
                })
                .eq("id", requestId);
  
              if (countError) throw countError;
  
              toast("Candidate added successfully.");
  
              // Reload the Admin requests and recruitment analytics.
              await loadAdminManpowerRequests();
  
            } catch (error) {
              console.error("Add candidate error:", error);
  
              // Remove the uploaded photo only if the candidate record was not saved.
              if (photoPath && !candidateSaved) {
                await authClient.storage
                  .from("manpower-candidate-photos")
                  .remove([photoPath]);
              }
  
              toast(error.message || "Unable to add candidate.");
  
            } finally {
              button.disabled = false;
              button.textContent = "Add Candidate";
            }
          });
        }

    // Bind recruitment and candidate click handlers only once.
    if (container.dataset.recruitmentClickHandlerBound !== "true") {
      container.dataset.recruitmentClickHandlerBound = "true";

      // Listen at document level so drawer buttons work after the content is moved.
      document.addEventListener("click", async function(event) {

      const button = event.target.closest(
        ".admin-save-recruitment-btn"
      );

      if (!button) return;

      const requestId = button.dataset.requestId;
      const card = button.closest(".admin-manpower-request-card");

      if (!requestId || !card) return;

      // Read recruitment values from this request card only.
      const shortlistedInput = card.querySelector(".admin-shortlisted-count");
      const placedInput = card.querySelector(".admin-placed-count");
      const notesInput = card.querySelector(".admin-recruitment-notes");

      const headcount = Number(shortlistedInput.max);
      const shortlistedCount = Number(shortlistedInput.value);
      const placedCount = Number(placedInput.value);
      const recruitmentNotes = notesInput.value.trim();

      // Validate all recruitment counts before saving.
      if (
        shortlistedInput.value === "" ||
        placedInput.value === "" ||
        !Number.isInteger(shortlistedCount) ||
        !Number.isInteger(placedCount) ||
        shortlistedCount < 0 ||
        placedCount < 0 ||
        shortlistedCount > headcount ||
        placedCount > shortlistedCount
      ) {
        toast("Check the recruitment counts. Placed cannot exceed shortlisted or required manpower.");
        return;
      }

      try {
        button.disabled = true;
        button.textContent = "Saving...";

        // Save recruitment progress to Supabase.
        const { data: updatedRequest, error } = await authClient
          .from("manpower_requests")
          .update({
            shortlisted_count: shortlistedCount,
            placed_count: placedCount,
            recruitment_notes: recruitmentNotes,
            updated_at: new Date().toISOString()
          })
          .eq("id", requestId)
          .select("id");

        if (error) throw error;

        if (!updatedRequest || updatedRequest.length === 0) {
          throw new Error("Recruitment progress was not updated.");
        }

        toast("Recruitment progress saved successfully.");

        // Reload the Admin cards with the latest saved values.
        await loadAdminManpowerRequests();

      } catch (error) {
        console.error("Recruitment progress save error:", error);
        toast(error.message || "Unable to save recruitment progress.");

      } finally {
        button.disabled = false;
        button.textContent = "Save Recruitment Progress";
      }
      });
    }

  // Show a loading message while Supabase is queried.
  container.innerHTML =
    '<div class="empty-state">Loading Factory manpower requests...</div>';

  try {
    // Fetch all Factory manpower requests from Supabase.
    const { data: requests, error } = await authClient
      .from("manpower_requests")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

        // Keep all submitted manpower requests available for grouping.
    const allRequests = requests || [];

    // Fetch every registered Factory profile, including companies
    // that have not submitted a manpower request yet.
    let factoryProfilesByUserId = new Map();

    const {
      data: factoryProfiles,
      error: factoryProfilesError
    } = await authClient
      .from("factory_profiles")
      .select("*");

    if (factoryProfilesError) {
      console.error(
        "Error loading Factory profiles:",
        factoryProfilesError
      );

      throw factoryProfilesError;
    }

    // Index registered Factory profiles by their account user ID.
    factoryProfilesByUserId = new Map(
      (factoryProfiles || []).map(profile => [
        profile.user_id,
        profile
      ])
    );

    // Read account approval status separately from the Factory business profile.
    const factoryAccountStatusByUserId = new Map();
    const registeredFactoryIds = (factoryProfiles || [])
      .map(profile => profile.user_id)
      .filter(Boolean);

    if (registeredFactoryIds.length) {
      const { data: factoryAccounts, error: factoryAccountsError } = await authClient
        .from("profiles")
        .select("id, account_status, role")
        .in("id", registeredFactoryIds);

      if (factoryAccountsError) {
        // The directory can still load if profile-status visibility is restricted.
        console.warn("Factory account status could not be loaded:", factoryAccountsError);
      } else {
        (factoryAccounts || []).forEach(account => {
          factoryAccountStatusByUserId.set(account.id, account);
        });
      }
    }

    // Load candidate records centrally and keep each candidate linked to its request.
    const manpowerRequestIds = allRequests
      .map(request => request.id)
      .filter(Boolean);
    const candidatesByRequestId = new Map();

    if (manpowerRequestIds.length) {
      const { data: candidateRows, error: candidateRowsError } = await authClient
        .from("manpower_candidates")
        .select("id, candidate_name, photo_url, manpower_request_id")
        .in("manpower_request_id", manpowerRequestIds)
        .order("created_at", { ascending: false });

      if (candidateRowsError) {
        // Keep Factory Directory and recruitment tracking usable if candidate access is restricted.
        console.error("Admin candidate records could not be loaded:", candidateRowsError);
      }

      // Create temporary signed URLs because candidate photos are stored privately.
      await Promise.all((candidateRows || []).map(async candidate => {
        let photoUrl = "";

        if (candidate.photo_url) {
          const { data: signedPhoto, error: signedPhotoError } = await authClient.storage
            .from("manpower-candidate-photos")
            .createSignedUrl(candidate.photo_url, 3600);

          if (signedPhotoError) {
            console.error("Admin candidate photo loading error:", signedPhotoError);
          } else {
            photoUrl = signedPhoto?.signedUrl || "";
          }
        }

        const requestCandidates = candidatesByRequestId.get(candidate.manpower_request_id) || [];
        requestCandidates.push({ ...candidate, photoUrl });
        candidatesByRequestId.set(candidate.manpower_request_id, requestCandidates);
      }));
    }
        // Calculate overall Factory recruitment statistics.
    // Cancelled requests are excluded from recruitment totals.
    const activeRequests = allRequests.filter(
      request => request.status !== "cancelled"
    );

    const totalRequired = activeRequests.reduce(
      (total, request) => total + Number(request.headcount || 0),
      0
    );

    const totalShortlisted = activeRequests.reduce(
      (total, request) => total + Number(request.shortlisted_count || 0),
      0
    );

    const totalPlaced = activeRequests.reduce(
      (total, request) => total + Number(request.placed_count || 0),
      0
    );

    const remainingVacancies = Math.max(
      0,
      totalRequired - totalPlaced
    );

    const placementPercentage = totalRequired > 0
      ? Math.round((totalPlaced / totalRequired) * 100)
      : 0;

        // Prepare analytics filters while retaining each current selection on refresh.
    const companyFilter = document.getElementById("adminFactoryAnalyticsCompanyFilter");
    const unitFilter = document.getElementById("adminFactoryAnalyticsUnitFilter");
    const requestFilter = document.getElementById("adminFactoryAnalyticsRequestFilter");
    const fromDateFilter = document.getElementById("adminFactoryAnalyticsFromDate");
    const toDateFilter = document.getElementById("adminFactoryAnalyticsToDate");
    const resetFiltersButton = document.getElementById("adminFactoryAnalyticsReset");

    const selectedCompany = companyFilter?.value || "";
    const selectedUnit = unitFilter?.value || "";
    const selectedRequest = requestFilter?.value || "";

    if (companyFilter) {
      const companies = (factoryProfiles || []).map(profile => ({
        id: profile.user_id,
        name: profile.organization_name || profile.factory_unit_name || "Unnamed Factory"
      })).sort((a, b) => a.name.localeCompare(b.name));

      companyFilter.innerHTML = '<option value="">All companies</option>' +
        companies.map(company => `
          <option value="${escapeHTML(company.id)}">${escapeHTML(company.name)}</option>
        `).join("");
      companyFilter.value = selectedCompany;
    }

    if (unitFilter) {
      const units = [...new Set((factoryProfiles || [])
        .map(profile => profile.factory_unit_name)
        .filter(Boolean))].sort((a, b) => a.localeCompare(b));

      unitFilter.innerHTML = '<option value="">All units</option>' +
        units.map(unit => `
          <option value="${escapeHTML(unit)}">${escapeHTML(unit)}</option>
        `).join("");
      unitFilter.value = selectedUnit;
    }

    if (requestFilter) {
      requestFilter.innerHTML = '<option value="">All requests</option>' +
        activeRequests.map(request => {
          const profile = factoryProfilesByUserId.get(request.factory_id);
          const companyName = profile?.organization_name || "Factory";
          const requestName = request.facility_name || request.roles_required || "Manpower request";
          return `
            <option value="${escapeHTML(request.id)}">
              ${escapeHTML(companyName)} — ${escapeHTML(requestName)}
            </option>
          `;
        }).join("");
      requestFilter.value = selectedRequest;
    }

    // Render the report from the currently selected filters.
    const factoryReportContainer = document.getElementById(
      "adminFactoryRecruitmentReport"
    );

    container._renderAdminFactoryRecruitmentReport = function() {
      if (!factoryReportContainer) return;

      const companyId = companyFilter?.value || "";
      const unitName = unitFilter?.value || "";
      const requestId = requestFilter?.value || "";
      const fromDate = fromDateFilter?.value || "";
      const toDate = toDateFilter?.value || "";

      const filteredRequests = activeRequests.filter(request => {
        const profile = factoryProfilesByUserId.get(request.factory_id);
        const requestDate = request.created_at
          ? String(request.created_at).slice(0, 10)
          : "";

        if (companyId && request.factory_id !== companyId) return false;
        if (unitName && profile?.factory_unit_name !== unitName) return false;
        if (requestId && request.id !== requestId) return false;
        if (fromDate && (!requestDate || requestDate < fromDate)) return false;
        if (toDate && (!requestDate || requestDate > toDate)) return false;
        return true;
      });

      const reportGroups = new Map();
      filteredRequests.forEach(request => {
        const factoryId = request.factory_id || request.id;
        if (!reportGroups.has(factoryId)) {
          const profile = factoryProfilesByUserId.get(factoryId);
          reportGroups.set(factoryId, {
            factoryName: profile?.organization_name || request.facility_name || "Unnamed Factory",
            required: 0,
            shortlisted: 0,
            placed: 0
          });
        }

        const group = reportGroups.get(factoryId);
        group.required += Number(request.headcount || 0);
        group.shortlisted += Number(request.shortlisted_count || 0);
        group.placed += Number(request.placed_count || 0);
      });

      const reports = Array.from(reportGroups.values());
      factoryReportContainer.innerHTML = reports.length
        ? reports.map(factory => {
            const remaining = Math.max(0, factory.required - factory.placed);
            const percentage = factory.required > 0
              ? Math.round((factory.placed / factory.required) * 100)
              : 0;

            return `
              <article class="project-item admin-factory-report-card">
                <div>
                  <h4>${escapeHTML(factory.factoryName)}</h4>
                  <div class="project-meta">
                    <span>Required: ${factory.required}</span>
                    <span>Shortlisted: ${factory.shortlisted}</span>
                    <span>Placed: ${factory.placed}</span>
                    <span>Remaining: ${remaining}</span>
                  </div>
                  <div class="project-meta">
                    <strong>Placement Progress: ${percentage}%</strong>
                  </div>
                  <div class="admin-factory-card-progress">
                    <span style="width:${percentage}%"></span>
                  </div>
                </div>
              </article>
            `;
          }).join("")
        : '<div class="empty-state">No recruitment records match the selected filters.</div>';
    };

    // Filter controls always call the latest report renderer after data refreshes.
    [companyFilter, unitFilter, requestFilter, fromDateFilter, toDateFilter].forEach(control => {
      if (control && control.dataset.filterHandlerBound !== "true") {
        control.dataset.filterHandlerBound = "true";
        control.addEventListener("change", () => {
          container._renderAdminFactoryRecruitmentReport?.();
        });
      }
    });

    if (resetFiltersButton && resetFiltersButton.dataset.filterHandlerBound !== "true") {
      resetFiltersButton.dataset.filterHandlerBound = "true";
      resetFiltersButton.addEventListener("click", () => {
        if (companyFilter) companyFilter.value = "";
        if (unitFilter) unitFilter.value = "";
        if (requestFilter) requestFilter.value = "";
        if (fromDateFilter) fromDateFilter.value = "";
        if (toDateFilter) toDateFilter.value = "";
        container._renderAdminFactoryRecruitmentReport?.();
      });
    }

    container._renderAdminFactoryRecruitmentReport();

    // Update Recruitment Analytics in Admin Overview.
    const analyticsElements = {
      required: document.getElementById("adminTotalManpowerRequired"),
      shortlisted: document.getElementById("adminTotalShortlisted"),
      placed: document.getElementById("adminTotalPlaced"),
      remaining: document.getElementById("adminRemainingVacancies"),
      percentage: document.getElementById("adminPlacementPercentage"),
      progressBar: document.getElementById("adminPlacementProgressBar")
    };

    if (analyticsElements.required) {
      analyticsElements.required.textContent = totalRequired;
    }

    if (analyticsElements.shortlisted) {
      analyticsElements.shortlisted.textContent = totalShortlisted;
    }

    if (analyticsElements.placed) {
      analyticsElements.placed.textContent = totalPlaced;
    }

    if (analyticsElements.remaining) {
      analyticsElements.remaining.textContent = remainingVacancies;
    }

    if (analyticsElements.percentage) {
      analyticsElements.percentage.textContent =
        `${placementPercentage}% placed`;
    }

    if (analyticsElements.progressBar) {
      analyticsElements.progressBar.style.width =
        `${placementPercentage}%`;
    }

    // Update the Admin manpower request statistics.
    const totalElement = document.getElementById("adminManpowerTotal");
    const pendingElement = document.getElementById("adminManpowerPending");
    const progressElement = document.getElementById("adminManpowerInProgress");
    const completedElement = document.getElementById("adminManpowerCompleted");

    if (totalElement) {
      totalElement.textContent = String(allRequests.length).padStart(2, "0");
    }

    if (pendingElement) {
      pendingElement.textContent = String(
        allRequests.filter(request =>
          ["submitted", "pending"].includes(
            String(request.status || "").toLowerCase()
          )
        ).length
      ).padStart(2, "0");
    }

        // Count requests currently being processed.
    if (progressElement) {
      progressElement.textContent = String(
        allRequests.filter(request =>
          ["reviewing", "sourcing", "shortlisted"].includes(
            String(request.status || "").toLowerCase()
          )
        ).length
      ).padStart(2, "0");
    }

    // Count fulfilled requests.
    if (completedElement) {
      completedElement.textContent = String(
        allRequests.filter(request =>
          request.status === "fulfilled"
        ).length
      ).padStart(2, "0");
    }

    // Seed the directory with every registered Factory profile first.
    // Companies remain visible even before submitting their first manpower request.
    const allFactoryGroups = new Map();

    (factoryProfiles || []).forEach(profile => {
      if (!profile.user_id) return;

      allFactoryGroups.set(profile.user_id, {
        factoryId: profile.user_id,
        requests: [],
        required: 0,
        shortlisted: 0,
        placed: 0
      });
    });

    // Add existing requests to their Factory. Keep legacy requests visible
    // even if their Factory profile is no longer available.
    allRequests.forEach(request => {
      const factoryId = request.factory_id || request.id;

      if (!allFactoryGroups.has(factoryId)) {
        allFactoryGroups.set(factoryId, {
          factoryId,
          requests: [],
          required: 0,
          shortlisted: 0,
          placed: 0
        });
      }

      const factory = allFactoryGroups.get(factoryId);
      factory.requests.push(request);
      factory.required += Number(request.headcount || 0);
      factory.shortlisted += Number(request.shortlisted_count || 0);
      factory.placed += Number(request.placed_count || 0);
    });

    // Keep the latest data available to the directory and details drawer.
    container._adminFactoryGroups = allFactoryGroups;
    container._adminFactoryProfiles = factoryProfilesByUserId;

    // Render one searchable card for every registered Factory company.
    container._renderAdminFactoryDirectory = function() {
      const searchInput = document.getElementById("adminFactorySearchInput");
      const searchTerm = String(searchInput?.value || "").trim().toLowerCase();

      const entries = Array.from(allFactoryGroups.values()).map(factory => {
        const profile = factoryProfilesByUserId.get(factory.factoryId);
        const factoryName =
          profile?.organization_name ||
          factory.requests[0]?.facility_name ||
          profile?.factory_unit_name ||
          "Unnamed Factory";

        // Avoid displaying the organization name again as the Factory unit.
        const factoryUnitName =
          profile?.factory_unit_name &&
          String(profile.factory_unit_name).trim().toLowerCase() !==
            String(factoryName).trim().toLowerCase()
            ? profile.factory_unit_name
            : "";

        // Build a clean location without repeating identical profile values.
        const factoryLocationParts = [
          profile?.building_number,
          profile?.factory_area,
          profile?.factory_city,
          profile?.factory_state,
          profile?.factory_country
        ]
          .filter(Boolean)
          .map(value => String(value).trim())
          .filter((value, index, values) =>
            value &&
            value.toLowerCase() !== String(factoryName || "").trim().toLowerCase() &&
            value.toLowerCase() !== String(profile?.factory_unit_name || "").trim().toLowerCase() &&
            values.findIndex(
              item => item.toLowerCase() === value.toLowerCase()
            ) === index
          );

        // Avoid displaying the organization or unit name as an address.
        const factoryAddress = String(profile?.factory_address || "").trim();

        const factoryLocation =
          factoryLocationParts.join(", ") ||
          (
            factoryAddress &&
            factoryAddress.toLowerCase() !== factoryName.trim().toLowerCase() &&
            factoryAddress.toLowerCase() !==
              String(profile?.factory_unit_name || "").trim().toLowerCase()
              ? factoryAddress
              : ""
          );

        const searchableText = [
          factoryName,
          profile?.factory_unit_name,
          factoryLocation,
          profile?.industry,
          profile?.official_email,
          profile?.official_contact,
          factoryAccountStatusByUserId.get(factory.factoryId)?.account_status,
          profile?.gstin,
          profile?.cin_number
        ].filter(Boolean).join(" ").toLowerCase();

        return {
          factory,
          profile,
          factoryName,
          factoryUnitName,
          factoryLocation,
          searchableText
        };
      }).filter(entry =>
        !searchTerm || entry.searchableText.includes(searchTerm)
      );

      if (!entries.length) {
        container.innerHTML = allFactoryGroups.size
          ? '<div class="empty-state">No Factories match your search.</div>'
          : '<div class="empty-state">No registered Factory profiles or manpower requests were found.</div>';
        return;
      }

      container.innerHTML = entries.map(entry => {
        const {
          factory,
          profile,
          factoryName,
          factoryUnitName,
          factoryLocation
        } = entry;
        const remaining = Math.max(0, factory.required - factory.placed);
        const percentage = factory.required > 0
          ? Math.round((factory.placed / factory.required) * 100)
          : 0;

        return `
          <article
            class="content-card admin-factory-summary-card"
            data-factory-id="${escapeHTML(factory.factoryId)}"
            role="button"
            tabindex="0"
            aria-label="View ${escapeHTML(factoryName)} details"
          >
            <div class="admin-factory-card-top">
              <div>
                <h3>${escapeHTML(factoryName)}</h3>
                <p>${escapeHTML(factoryUnitName || "Factory unit not specified")}</p>
                <p>${escapeHTML(factoryLocation || "Factory location not available")}</p>
              </div>
              <div class="admin-factory-card-badges">
                <span class="status admin-factory-account-status">
                  ${escapeHTML(factoryAccountStatusByUserId.get(factory.factoryId)?.account_status || "Status unavailable")}
                </span>
                <span class="status">
                  ${factory.requests.length}
                  ${factory.requests.length === 1 ? "Request" : "Requests"}
                </span>
              </div>
            </div>

            <div class="admin-factory-card-metrics">
              <span><strong>${factory.required}</strong><small>Required</small></span>
              <span><strong>${factory.shortlisted}</strong><small>Shortlisted</small></span>
              <span><strong>${factory.placed}</strong><small>Placed</small></span>
              <span><strong>${remaining}</strong><small>Remaining</small></span>
            </div>

            <div class="admin-factory-card-progress-heading">
              <strong>Recruitment Progress</strong>
              <span>${percentage}%</span>
            </div>
            <div class="admin-factory-card-progress">
              <span style="width:${percentage}%"></span>
            </div>

            <p class="admin-factory-card-hint">
              ${factory.requests.length
                ? "Open company profile and manpower requests"
                : "Registered company · No manpower requests yet"}
            </p>
          </article>
        `;
      }).join("");
    };

    // Bind search once. The handler always uses the newest directory data.
    const factorySearchInput = document.getElementById("adminFactorySearchInput");
    if (
      factorySearchInput &&
      factorySearchInput.dataset.searchHandlerBound !== "true"
    ) {
      factorySearchInput.dataset.searchHandlerBound = "true";
      factorySearchInput.addEventListener("input", () => {
        container._renderAdminFactoryDirectory?.();
      });
    }

    container._renderAdminFactoryDirectory();

    // Render the selected Factory profile and all of its existing request cards.
    container._renderAdminFactoryDrawer = function(factoryId) {
      const factory = container._adminFactoryGroups?.get(factoryId);
      const profiles = container._adminFactoryProfiles;
      const profile = profiles?.get(factoryId);
      const drawerContent = document.getElementById(
        "adminFactoryDrawerContent"
      );

      if (!factory || !drawerContent) return;

      // Use the registered company name as the main Factory card title.
      const factoryName =
        profile?.organization_name ||
        factory.requests[0]?.facility_name ||
        profile?.factory_unit_name ||
        "Unnamed Factory";

      // Avoid displaying the organization name again as the Factory unit.
      const factoryUnitName =
        profile?.factory_unit_name &&
        String(profile.factory_unit_name).trim().toLowerCase() !==
          String(factoryName).trim().toLowerCase()
          ? profile.factory_unit_name
          : "";

      const profileFields = [
        ["Organization Name", profile?.organization_name],
        ["Account Approval Status", factoryAccountStatusByUserId.get(factoryId)?.account_status || "Not available"],
        ["Factory / Unit Name", profile?.factory_unit_name],
        ["Company Type", profile?.company_type],
        ["CIN Number", profile?.cin_number],
        ["GSTIN", profile?.gstin],
        ["Company PAN", profile?.pan_number],
        ["Factory Location", [
          profile?.building_number,
          profile?.factory_area,
          profile?.factory_city,
          profile?.factory_state,
          profile?.factory_country
        ].filter(Boolean).join(", ") || profile?.factory_address],
        ["Industry Type", profile?.industry],
        ["Factory Licence Number", profile?.factory_licence_number],
        ["Authorized Name", profile?.authorized_name],
        ["Designation", profile?.designation],
        ["Official Email", profile?.official_email],
        ["Official Contact", profile?.official_contact],
        ["Website", profile?.website]
      ];

      document.getElementById(
        "adminFactoryDrawerTitle"
      ).textContent = factoryName;

      document.getElementById(
        "adminFactoryDrawerSubtitle"
      ).textContent =
        `${profile?.factory_unit_name || "Factory unit"} · ${factory.requests.length} manpower request(s)`;

      drawerContent.innerHTML = `
        <section class="content-card admin-factory-profile-card">
          <h3>Factory Profile</h3>
          <div class="project-meta">
            ${profileFields.map(([label, value]) => `
              <span>
                <strong>${escapeHTML(label)}:</strong>
                ${escapeHTML(value || "Not provided")}
              </span>
            `).join("")}
          </div>
        </section>

        <section class="admin-factory-requests-section">
          <h3>Manpower Requests (${factory.requests.length})</h3>
          ${factory.requests.length ? factory.requests.map(request => `
            <article class="content-card admin-manpower-request-card">
              <div class="panel-title">
                <div>
                  <h3>${escapeHTML(request.facility_name || factoryName)}</h3>
                  <p>${escapeHTML(request.roles_required || "Roles not specified")}</p>
                </div>

                <div class="admin-manpower-status-control">
                  <span class="status">
                    ${escapeHTML(request.status || "submitted")}
                  </span>

                  <label>
                    Update Status
                    <select
                      class="admin-manpower-status-select"
                      data-request-id="${escapeHTML(request.id)}"
                      data-previous-status="${escapeHTML(request.status || "submitted")}"
                    >
                      <option value="submitted" ${request.status === "submitted" ? "selected" : ""}>Submitted</option>
                      <option value="reviewing" ${request.status === "reviewing" ? "selected" : ""}>Reviewing</option>
                      <option value="sourcing" ${request.status === "sourcing" ? "selected" : ""}>Sourcing</option>
                      <option value="shortlisted" ${request.status === "shortlisted" ? "selected" : ""}>Shortlisted</option>
                      <option value="fulfilled" ${request.status === "fulfilled" ? "selected" : ""}>Fulfilled</option>
                      <option value="cancelled" ${request.status === "cancelled" ? "selected" : ""}>Cancelled</option>
                    </select>
                  </label>
                </div>
              </div>

              <div class="project-meta">
                <span>Headcount: ${escapeHTML(request.headcount ?? "Not specified")}</span>
                <span>Location: ${escapeHTML(request.location || "Not specified")}</span>
                <span>Industry: ${escapeHTML(request.industry || "Not specified")}</span>
                <span>Employment: ${escapeHTML(request.employment_type || "Not specified")}</span>
              </div>

              <p><strong>Contact Person:</strong> ${escapeHTML(request.contact_person || "Not specified")}</p>
              <p><strong>Email:</strong> ${escapeHTML(request.contact_email || "Not specified")}</p>
              <p><strong>Phone:</strong> ${escapeHTML(request.contact_phone || "Not provided")}</p>
              <p><strong>Shift:</strong> ${escapeHTML(request.shift_details || "Not specified")}</p>
              <p><strong>Expected Start:</strong> ${escapeHTML(request.expected_start_date || "Not specified")}</p>
              <p><strong>Additional Details:</strong> ${escapeHTML(request.notes || "None")}</p>

              <!-- Existing candidate records remain grouped under their manpower request. -->
              <section class="content-card admin-request-candidates">
                <h4>Candidate Management (${(candidatesByRequestId.get(request.id) || []).length})</h4>
                <div class="admin-request-candidate-list">
                  ${(candidatesByRequestId.get(request.id) || []).map(candidate => `
                    <article class="admin-request-candidate-card">
                      <div class="admin-request-candidate-photo">
                        ${candidate.photoUrl
                          ? `<img src="${escapeHTML(candidate.photoUrl)}" alt="${escapeHTML(candidate.candidate_name)}">`
                          : "👤"}
                      </div>
                      <strong>${escapeHTML(candidate.candidate_name || "Unnamed candidate")}</strong>
                    </article>
                  `).join("") || '<p class="empty-state">No candidate records have been added to this request yet.</p>'}
                </div>
              </section>

              <!-- Recruitment progress remains separate from candidate entry. -->
              <section class="content-card admin-recruitment-tracking">
                <h4>Recruitment Progress</h4>

                <p>
                  Required Manpower:
                  <strong>${escapeHTML(request.headcount ?? 0)}</strong>
                </p>

                <label>
                  Shortlisted Candidates
                  <input
                    type="number"
                    class="admin-shortlisted-count"
                    data-request-id="${escapeHTML(request.id)}"
                    min="0"
                    max="${escapeHTML(request.headcount ?? 0)}"
                    value="${escapeHTML(request.shortlisted_count ?? 0)}"
                  >
                </label>

                <label>
                  Successfully Placed
                  <input
                    type="number"
                    class="admin-placed-count"
                    data-request-id="${escapeHTML(request.id)}"
                    min="0"
                    max="${escapeHTML(request.headcount ?? 0)}"
                    value="${escapeHTML(request.placed_count ?? 0)}"
                  >
                </label>

                <label>
                  Recruitment Notes
                  <textarea
                    class="admin-recruitment-notes"
                    data-request-id="${escapeHTML(request.id)}"
                    rows="3"
                    placeholder="Enter recruitment progress notes..."
                  >${escapeHTML(request.recruitment_notes || "")}</textarea>
                </label>

                <button
                  type="button"
                  class="mini-btn admin-save-recruitment-btn"
                  data-request-id="${escapeHTML(request.id)}"
                >
                  Save Recruitment Progress
                </button>
              </section>

              <!-- Candidate entry is in its own separate card. -->
              <section class="content-card admin-add-candidate">
                <h4>Add Currently Working Candidate</h4>

                <label>
                  Candidate Name
                  <input
                    type="text"
                    class="admin-candidate-name"
                    placeholder="Enter candidate name"
                    maxlength="150"
                    required
                  >
                </label>

                <label>
                  Candidate Photo
                  <input
                    type="file"
                    class="admin-candidate-photo"
                    accept="image/jpeg,image/png,image/webp"
                    required
                  >
                  <small>JPG, PNG or WebP. Maximum size: 2 MB.</small>
                </label>

                <button
                  type="button"
                  class="mini-btn admin-add-candidate-btn"
                  data-request-id="${escapeHTML(request.id)}"
                >
                  Add Candidate
                </button>
              </section>

              <p>
                <strong>Submitted:</strong>
                ${escapeHTML(
                  request.created_at
                    ? new Date(request.created_at).toLocaleString()
                    : "Not available"
                )}
              </p>
            </article>
          `).join("") : `
            <div class="empty-state">
              This registered Factory has not submitted any manpower requests yet.
            </div>
          `}
        </section>
      `;
    };

    // Bind Factory summary-card interactions once; handlers read the latest data.
    if (container.dataset.factoryCardHandlerBound !== "true") {
      container.dataset.factoryCardHandlerBound = "true";

      const openFactoryCard = event => {
        const card = event.target.closest(
          ".admin-factory-summary-card"
        );

        if (!card || !container.contains(card)) return;

        const factoryId = card.dataset.factoryId;

        if (!container._adminFactoryGroups?.has(factoryId)) return;

        // Remember the selected Factory so its drawer can reopen after saves.
        container.dataset.activeFactoryId = factoryId;

        container._renderAdminFactoryDrawer(factoryId);

        if (factoryDrawerOverlay) {
          factoryDrawerOverlay.classList.remove("hidden");
          factoryDrawerOverlay.setAttribute("aria-hidden", "false");
        }
      };

      container.addEventListener("click", openFactoryCard);

      container.addEventListener("keydown", event => {
        if (event.key !== "Enter" && event.key !== " ") return;

        if (event.target.closest(".admin-factory-summary-card")) {
          event.preventDefault();
          openFactoryCard(event);
        }
      });
    }

    // Reopen the previously selected Factory after status/count/candidate refreshes.
    const activeFactoryId = container.dataset.activeFactoryId;

    if (
      activeFactoryId &&
      allFactoryGroups.has(activeFactoryId) &&
      factoryDrawerOverlay
    ) {
      container._renderAdminFactoryDrawer(activeFactoryId);
      factoryDrawerOverlay.classList.remove("hidden");
      factoryDrawerOverlay.setAttribute("aria-hidden", "false");
    }

  } catch (error) {
    console.error("Admin manpower request loading error:", error);

    container.innerHTML =
      `<div class="empty-state">Could not load Factory manpower requests: ${escapeHTML(error.message)}</div>`;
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

    // Use the separate HTML container for sent feedback requests and replies.
    const feedbackList = document.getElementById(
      "adminFreelancerProjectFeedbackRequests"
    );

    if (!feedbackList) {
      throw new Error("Freelancer feedback history container not found.");
    }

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

    // Match the project-form layout used by Company and Factory feedback.
    const feedbackForm = document.createElement("form");
    feedbackForm.className = "project-form";

    // Keep the feedback request form separate from the feedback history.
    feedbackForm.addEventListener("submit", event => {
      event.preventDefault();
    });

    feedbackForm.replaceChildren(
      freelancerLabel,
      freelancerSelect,
      projectLabel,
      projectSelect,
      commentsLabel,
      commentsInput,
      sendFeedbackButton
    );

    container.replaceChildren(feedbackForm);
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
// Load company and factory registration and placement totals for Admin Overview.
// Load the Company-wise Recruitment Report shown separately on Admin Overview.
// Recruitment figures come from Company projects (jobs) and their applications.
async function loadAdminCompanyRecruitmentReport() {
  const container = document.getElementById("adminCompanyRecruitmentReport");
  if (!container) return;

  const companyFilter = document.getElementById("adminCompanyAnalyticsCompanyFilter");
  const projectFilter = document.getElementById("adminCompanyAnalyticsProjectFilter");
  const fromDateFilter = document.getElementById("adminCompanyAnalyticsFromDate");
  const toDateFilter = document.getElementById("adminCompanyAnalyticsToDate");
  const resetButton = document.getElementById("adminCompanyAnalyticsReset");

  const selectedCompany = companyFilter?.value || "";
  const selectedProject = projectFilter?.value || "";

  container.innerHTML = '<div class="empty-state">Loading company recruitment report...</div>';

  try {
    // Load registered Company accounts and their profile names.
    const { data: companies, error: companiesError } = await authClient
      .from("profiles")
      .select("id, full_name, email, account_status")
      .eq("role", "company")
      .order("created_at", { ascending: false });

    if (companiesError) throw companiesError;

    const companyIds = (companies || []).map(company => company.id);
    let companyProfiles = [];

    if (companyIds.length) {
      const { data, error } = await authClient
        .from("company_profiles")
        .select("id, company_name")
        .in("id", companyIds);

      if (error) throw error;
      companyProfiles = data || [];
    }

    const companyProfileMap = new Map(
      companyProfiles.map(profile => [profile.id, profile])
    );
    const companyMap = new Map(
      (companies || []).map(company => [
        company.id,
        {
          ...company,
          displayName:
            companyProfileMap.get(company.id)?.company_name ||
            company.full_name ||
            company.email ||
            "Unnamed Company"
        }
      ])
    );

    // Load projects posted by registered Companies.
    let jobs = [];

    if (companyIds.length) {
      const { data, error } = await authClient
        .from("jobs")
        .select("id, factory_id, title, status, created_at")
        .in("factory_id", companyIds)
        .order("created_at", { ascending: false });

      if (error) throw error;
      jobs = data || [];
    }

    const jobIds = jobs.map(job => job.id);
    let applications = [];

    if (jobIds.length) {
      const { data, error } = await authClient
        .from("applications")
        .select("id, job_id, status, created_at")
        .in("job_id", jobIds)
        .order("created_at", { ascending: false });

      if (error) throw error;
      applications = data || [];
    }

    // Keep report data and filter selections available to the renderer.
    const jobMap = new Map(jobs.map(job => [job.id, job]));
    const companySelectValue = companyFilter?.value || selectedCompany;
    const projectSelectValue = projectFilter?.value || selectedProject;

    if (companyFilter) {
      companyFilter.innerHTML = '<option value="">All companies</option>' +
        Array.from(companyMap.values())
          .sort((a, b) => a.displayName.localeCompare(b.displayName))
          .map(company => `
            <option value="${escapeHTML(company.id)}">${escapeHTML(company.displayName)}</option>
          `).join("");
      companyFilter.value = companySelectValue;
    }

    if (projectFilter) {
      projectFilter.innerHTML = '<option value="">All projects</option>' +
        jobs.map(job => {
          const company = companyMap.get(job.factory_id);
          const projectName = `${company?.displayName || "Company"} — ${job.title || "Untitled project"}`;
          return `<option value="${escapeHTML(job.id)}">${escapeHTML(projectName)}</option>`;
        }).join("");
      projectFilter.value = projectSelectValue;
    }

    container._renderAdminCompanyRecruitmentReport = function() {
      if (!container.isConnected) return;

      const companyId = companyFilter?.value || "";
      const projectId = projectFilter?.value || "";
      const fromDate = fromDateFilter?.value || "";
      const toDate = toDateFilter?.value || "";

      // Build a row for every registered Company, including those with no applications.
      const reportGroups = new Map();
      companyMap.forEach(company => {
        reportGroups.set(company.id, {
          companyName: company.displayName,
          projectCount: 0,
          total: 0,
          submitted: 0,
          shortlisted: 0,
          selected: 0,
          inProgress: 0,
          completed: 0,
          applications: []
        });
      });

      const filteredJobs = jobs.filter(job =>
        (!companyId || job.factory_id === companyId) &&
        (!projectId || job.id === projectId)
      );

      filteredJobs.forEach(job => {
        const group = reportGroups.get(job.factory_id);
        if (group) group.projectCount += 1;
      });

      const filteredApplications = applications.filter(application => {
        const job = jobMap.get(application.job_id);
        if (!job) return false;
        if (companyId && job.factory_id !== companyId) return false;
        if (projectId && job.id !== projectId) return false;

        // Date filters apply to the date the application was submitted.
        const applicationDate = application.created_at
          ? String(application.created_at).slice(0, 10)
          : "";

        if (fromDate && (!applicationDate || applicationDate < fromDate)) return false;
        if (toDate && (!applicationDate || applicationDate > toDate)) return false;
        return true;
      });

      filteredApplications.forEach(application => {
        const job = jobMap.get(application.job_id);
        const group = reportGroups.get(job?.factory_id);
        if (!group) return;

        const status = String(application.status || "submitted").toLowerCase();
        group.total += 1;
        group.applications.push(application);

        if (["shortlisted", "interview"].includes(status)) group.shortlisted += 1;
        if (status === "selected") group.selected += 1;
        if (status === "in_progress") group.inProgress += 1;
        if (status === "completed") group.completed += 1;
        if (["submitted", "reviewing", "pending"].includes(status)) group.submitted += 1;
      });

      const visibleGroups = Array.from(reportGroups.entries())
        .filter(([id, group]) => {
          if (companyId && id !== companyId) return false;
          if (projectId && group.projectCount === 0) return false;
          // When filtering by dates, show only companies with applications in that range.
          if ((fromDate || toDate) && group.total === 0) return false;
          return true;
        })
        .map(([, group]) => group)
        .sort((a, b) => a.companyName.localeCompare(b.companyName));

      container.innerHTML = visibleGroups.length
        ? visibleGroups.map(company => {
            const progressCount =
              company.selected + company.inProgress + company.completed;
            const progress = company.total > 0
              ? Math.round((progressCount / company.total) * 100)
              : 0;

            return `
              <article class="project-item admin-company-report-card">
                <div>
                  <h4>${escapeHTML(company.companyName)}</h4>
                  <div class="project-meta">
                    <span>Projects: ${company.projectCount}</span>
                    <span>Total applications: ${company.total}</span>
                    <span>Submitted / Reviewing: ${company.submitted}</span>
                    <span>Shortlisted / Interview: ${company.shortlisted}</span>
                  </div>
                  <div class="project-meta">
                    <span>Selected: ${company.selected}</span>
                    <span>In progress: ${company.inProgress}</span>
                    <span>Completed: ${company.completed}</span>
                  </div>
                  <div class="project-meta">
                    <strong>Selection / delivery progress: ${progress}%</strong>
                  </div>
                  <div class="admin-company-report-progress">
                    <span style="width:${progress}%"></span>
                  </div>
                </div>
              </article>
            `;
          }).join("")
        : '<div class="empty-state">No Company recruitment records match the selected filters.</div>';
    };

    // Attach filter handlers only once; they always call the latest renderer.
    [companyFilter, projectFilter, fromDateFilter, toDateFilter].forEach(control => {
      if (control && control.dataset.filterHandlerBound !== "true") {
        control.dataset.filterHandlerBound = "true";
        control.addEventListener("change", () => {
          container._renderAdminCompanyRecruitmentReport?.();
        });
      }
    });

    if (resetButton && resetButton.dataset.filterHandlerBound !== "true") {
      resetButton.dataset.filterHandlerBound = "true";
      resetButton.addEventListener("click", () => {
        if (companyFilter) companyFilter.value = "";
        if (projectFilter) projectFilter.value = "";
        if (fromDateFilter) fromDateFilter.value = "";
        if (toDateFilter) toDateFilter.value = "";
        container._renderAdminCompanyRecruitmentReport?.();
      });
    }

    container._renderAdminCompanyRecruitmentReport();

  } catch (error) {
    console.error("Admin Company recruitment report error:", error);
    container.innerHTML =
      `<div class="empty-state">Unable to load the Company recruitment report: ${escapeHTML(error.message || "Unknown error")}</div>`;
  }
}

async function loadAdminOverviewStats() {
  console.log("Admin Overview statistics function started");
  try {
    const [
      companyResult,
      companyPlacedResult,
      factoryResult,
      factoryPlacedResult
    ] = await Promise.all([
      // Count registered companies.
      authClient
        .from("company_profiles")
        .select("id", { count: "exact", head: true }),

      // Count engineers assigned to companies by Admin.
      authClient
        .from("company_engineer_assignments")
        .select("id", { count: "exact", head: true }),

      // Count registered factories.
      authClient
        .from("factory_profiles")
        .select("user_id", { count: "exact", head: true }),

      // Count candidate records added for factory placements.
      authClient
        .from("manpower_candidates")
        .select("id", { count: "exact", head: true })
    ]);

    // Check each query for database or permission errors.
    if (companyResult.error) throw companyResult.error;
    if (companyPlacedResult.error) throw companyPlacedResult.error;
    if (factoryResult.error) throw factoryResult.error;
    if (factoryPlacedResult.error) throw factoryPlacedResult.error;
    console.log("Admin Overview query counts:", {
      companies: companyResult.count,
      companyPlaced: companyPlacedResult.count,
      factories: factoryResult.count,
      factoryCandidates: factoryPlacedResult.count
    });
    // Update the four Admin Overview counters.
    document.getElementById("adminCompanyCount").textContent =
      String(companyResult.count ?? 0).padStart(2, "0");

    document.getElementById("adminCompanyPlacedCount").textContent =
      String(companyPlacedResult.count ?? 0).padStart(2, "0");

    document.getElementById("adminFactoryCount").textContent =
      String(factoryResult.count ?? 0).padStart(2, "0");

    document.getElementById("adminFactoryPlacedCount").textContent =
      String(factoryPlacedResult.count ?? 0).padStart(2, "0");

  } catch (error) {
    console.error("Admin Overview statistics error:", error);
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

    // Read actual uploaded-file paths instead of assuming every freelancer
    // has objects at the canonical profile-photo and resume paths.
    const freelancerIds = uniqueFreelancers.flatMap(freelancer => freelancer.profileIds);
    const freelancerFileMetadata = new Map();

    if (freelancerIds.length) {
      const { data: fileRows, error: fileMetadataError } = await authClient
        .from("freelancer_profiles")
        .select("user_id, profile_photo_path, resume_path")
        .in("user_id", freelancerIds);

      if (fileMetadataError) {
        console.warn("Could not load freelancer file metadata:", fileMetadataError);
      } else {
        (fileRows || []).forEach(row => {
          freelancerFileMetadata.set(row.user_id, row);
        });
      }
    }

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

      const freelancerFileInfo = freelancer.profileIds
        .map(id => freelancerFileMetadata.get(id))
        .find(info => info?.profile_photo_path);

      const photoPath = freelancerFileInfo?.profile_photo_path || null;

      if (photoPath) {
        const { data: photoData, error: photoError } = await authClient.storage
          .from("freelancer-private-files")
          .createSignedUrl(photoPath, 3600);

        if (!photoError && photoData?.signedUrl) {
          photo.src = photoData.signedUrl;
        } else {
          if (photoError) {
            console.warn("Admin freelancer photo loading error:", photoError);
          }
          photo.alt = "No profile photo uploaded";
          photo.classList.add("no-profile-photo");
        }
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
      const resumeInfo = freelancer.profileIds
        .map(id => freelancerFileMetadata.get(id))
        .find(info => info?.resume_path);

      const resumePath = resumeInfo?.resume_path || null;

      if (resumePath) {
        const { data: resumeData, error: resumeError } = await authClient.storage
          .from("freelancer-private-files")
          .createSignedUrl(resumePath, 3600, { download: true });

        if (!resumeError && resumeData?.signedUrl) {
          const resumeLink = document.createElement("a");
          resumeLink.href = resumeData.signedUrl;
          resumeLink.textContent = "View / Download Resume";
          resumeLink.target = "_blank";
          resumeLink.rel = "noopener noreferrer";
          profileContent.appendChild(resumeLink);
        } else {
          if (resumeError) {
            console.warn("Admin freelancer resume loading error:", resumeError);
          }
          const noResume = document.createElement("p");
          noResume.textContent = "No resume uploaded.";
          profileContent.appendChild(noResume);
        }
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
            // Include assigned_to so the task detail panel can identify its freelancer.
            .select("id, project_id, assigned_to, title, description, status, priority, due_date")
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


/* =========================================
   ADMIN PENDING PROJECT REVIEWS
   ========================================= */

// Load projects submitted by freelancers for Admin approval.
async function loadAdminPendingProjectReviews() {
  const container = document.getElementById("adminPendingProjectReviews");

  if (!container) return;

  container.textContent = "Loading pending project reviews...";

  try {
    // Fetch projects waiting for Admin review.
    const { data: projects, error } = await authClient
      .from("engineer_projects")
      .select("id, title, description, status, due_date, assigned_engineer_id")
      .eq("status", "pending")
      .order("updated_at", { ascending: false });

    if (error) throw error;

    container.replaceChildren();

    if (!projects?.length) {
      container.textContent = "No projects are currently waiting for review.";
      return;
    }

    // Load tasks belonging to the pending projects.
    const projectIds = projects.map(project => project.id);

    const { data: tasks, error: taskError } = await authClient
      .from("engineer_tasks")
      .select("id, project_id, title, description, status, priority, due_date")
      .in("project_id", projectIds);

    if (taskError) throw taskError;

    // Load freelancer names for the review cards.
    const freelancerIds = [
      ...new Set(projects.map(project => project.assigned_engineer_id).filter(Boolean))
    ];

    const freelancerMap = {};

    if (freelancerIds.length) {
      const { data: freelancers, error: freelancerError } = await authClient
        .from("profiles")
        .select("id, full_name")
        .in("id", freelancerIds);

      if (freelancerError) throw freelancerError;

      (freelancers || []).forEach(freelancer => {
        freelancerMap[freelancer.id] = freelancer.full_name || "Unnamed Freelancer";
      });
    }

    // Render each pending project and its tasks.
    projects.forEach(project => {
      const card = document.createElement("div");
      card.className = "content-card admin-freelancer-card";

      const heading = document.createElement("h3");
      heading.textContent = project.title || "Untitled Project";

      const freelancer = document.createElement("p");
      freelancer.textContent = "Freelancer: " +
        (freelancerMap[project.assigned_engineer_id] || "Unknown Freelancer");

      const deadline = document.createElement("p");
      deadline.textContent = "Deadline: " + (project.due_date || "Not specified");

      const description = document.createElement("p");
      description.textContent = project.description || "No project description.";

      const taskHeading = document.createElement("h4");
      taskHeading.textContent = "Submitted Project Tasks";

      const projectTasks = (tasks || []).filter(
        task => task.project_id === project.id
      );

      const taskList = document.createElement("div");
      taskList.className = "admin-task-list";

      projectTasks.forEach(task => {
        const taskCard = document.createElement("div");
        taskCard.className = "admin-task-card";

        const taskTitle = document.createElement("strong");
        taskTitle.textContent = task.title || "Untitled Task";

        const taskStatus = document.createElement("p");
        taskStatus.textContent = "Status: " + (task.status || "todo");

        const taskPriority = document.createElement("p");
        taskPriority.textContent = "Priority: " + (task.priority || "medium");

        taskCard.append(taskTitle, taskStatus, taskPriority);
        taskList.appendChild(taskCard);
      });

      if (!projectTasks.length) {
        taskList.textContent = "No tasks found for this project.";
      }

      // Keep project details and task information together.
      card.append(heading, freelancer, deadline, description, taskHeading, taskList);

      
      // Show the current review status.
      const reviewMessage = document.createElement("p");
      reviewMessage.textContent = "Awaiting Admin decision.";
      card.appendChild(reviewMessage);

      // Create the Admin approval button.
      const approveButton = document.createElement("button");
      approveButton.type = "button";
      approveButton.className = "btn btn-primary";
      approveButton.textContent = "Approve Project";

      approveButton.addEventListener("click", async () => {
        const confirmed = confirm(
          `Approve project "${project.title}"?`
        );

        if (!confirmed) return;

        await processAdminProjectReview(
          project.id,
          "approved",
          null,
          approveButton,
          reviewMessage
        );
      });

      // Create the Request Changes button.
      const changesButton = document.createElement("button");
      changesButton.type = "button";
      changesButton.className = "btn btn-secondary";
      changesButton.textContent = "Request Changes";

      changesButton.addEventListener("click", async () => {
        const feedback = prompt(
          `Enter the changes required for "${project.title}":`
        );

        if (feedback === null) return;

        if (!feedback.trim()) {
          alert("Please enter feedback before requesting changes.");
          return;
        }

        await processAdminProjectReview(
          project.id,
          "changes_requested",
          feedback.trim(),
          changesButton,
          reviewMessage
        );
      });

      // Keep both review actions together.
      const reviewActions = document.createElement("div");
      reviewActions.className = "admin-project-review-actions";
      reviewActions.append(approveButton, changesButton);

      card.appendChild(reviewActions);


      container.appendChild(card);
    });

  } catch (error) {
    console.error("Pending project review loading error:", error);
    container.textContent = "Could not load pending reviews: " + error.message;
  }
}


/* =========================================
   ADMIN PROJECT REVIEW PROCESSING
   ========================================= */

// Save an Admin decision and refresh the review queue.
async function processAdminProjectReview(
  projectId,
  action,
  message,
  actionButton,
  messageElement
) {
  const originalText = actionButton.textContent;

  actionButton.disabled = true;
  actionButton.textContent = "Processing...";

  try {
    const { data, error } = await authClient.rpc(
      "review_engineer_project",
      {
        p_project_id: projectId,
        p_action: action,
        p_message: message
      }
    );

    if (error) throw error;

    if (!data?.success) {
      throw new Error("The project review could not be completed.");
    }

    messageElement.textContent = action === "approved"
      ? "Project approved successfully."
      : "Changes requested successfully.";

    if (typeof toast === "function") {
      toast(action === "approved"
        ? "Project approved."
        : "Changes requested from freelancer."
      );
    }

    // Refresh both the review queue and the regular project list.
    await loadAdminPendingProjectReviews();
    await loadAdminProjects();

  } catch (error) {
    console.error("Admin project review error:", error);

    messageElement.textContent = error.message;

    if (typeof toast === "function") {
      toast("Review failed: " + error.message);
    }

    actionButton.disabled = false;
    actionButton.textContent = originalText;
  }
}


// ==========================================
// ADMIN: LOAD COMPANIES INTO PROJECT FORM
// ==========================================

async function loadAdminProjectCompanies() {
  const select = document.getElementById("adminProjectCompany");
  const message = document.getElementById("adminProjectMessage");

  if (!select) return;

  select.innerHTML = '<option value="">Loading companies...</option>';

  try {
    // Load registered Company accounts.
    const { data: companies, error: companyError } = await authClient
      .from("profiles")
      .select("id, full_name, email")
      .eq("role", "company")
      .order("created_at", { ascending: false });

    if (companyError) throw companyError;

    if (!companies || companies.length === 0) {
      select.innerHTML = '<option value="">No companies found</option>';
      return;
    }

    // Load the registered Company Profile details.
    const companyIds = companies.map(company => company.id);

    const { data: companyProfiles, error: profileError } = await authClient
      .from("company_profiles")
      .select("id, company_name")
      .in("id", companyIds);

    if (profileError) throw profileError;

    const profileMap = new Map(
      (companyProfiles || []).map(profile => [profile.id, profile])
    );

    select.innerHTML = '<option value="">Select a company</option>';

    companies.forEach(company => {
      const profile = profileMap.get(company.id) || {};

      const companyName =
        profile.company_name || company.full_name || company.email;

      const option = document.createElement("option");
      option.value = company.id;
      option.textContent = companyName;

      select.appendChild(option);
    });

  } catch (error) {
    console.error("Project Company loading error:", error);

    select.innerHTML =
      '<option value="">Could not load companies</option>';

    if (message) {
      message.textContent =
        "Unable to load companies: " + error.message;
    }
  }
}


// ==========================================
// ADMIN: LOAD FREELANCERS INTO PROJECT FORM
// ==========================================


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
    const companyId = document.getElementById("adminProjectCompany").value;
    const freelancerId = document.getElementById("adminProjectFreelancer").value;
    const status = document.getElementById("adminProjectStatus").value;
    const startDate = document.getElementById("adminProjectStartDate").value;
    const dueDate = document.getElementById("adminProjectDueDate").value;
    const budgetValue = document.getElementById("adminProjectBudget").value;

    if (!title || !companyId || !freelancerId) {
      message.textContent =
        "Please enter a project title, select a company, and select a freelancer.";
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
        company_id: companyId,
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
    companyContactPersonName: data.contact_person_name,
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

    // The company photo remains mandatory.
    if (!photoFile && !savedDocuments.companyPhotoPath) {
      toast("Please upload your Company Photo.");
      return;
    }

    // At least one registration document (COI or GST) must be available.
    // A newly selected file or an already saved document both count.
    const hasCoiDocument =
      Boolean(coiFile || savedDocuments.coiDocumentPath);

    const hasGstDocument =
      Boolean(gstFile || savedDocuments.gstDocumentPath);

    if (!hasCoiDocument && !hasGstDocument) {
      toast("Please upload either the COI Certificate or GST Certificate.");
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
        // Save the Contact Person Name to Supabase.
        contact_person_name:
          document.getElementById("companyContactPersonName").value.trim(),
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


// Load feedback requests sent by the Admin to the logged-in Factory.
async function loadFactoryFeedbackRequests() {
  const client = window.deekshaClient;
  const container = document.getElementById("factoryFeedbackRequests");

  if (!client || !container) return;

  container.innerHTML =
    '<div class="empty-state">Loading feedback requests...</div>';

  try {
    // Identify the currently logged-in Factory.
    const { data: { user }, error: authError } =
      await client.auth.getUser();

    if (authError) throw authError;
    if (!user) throw new Error("Please log in again.");

    // Fetch feedback requests belonging to this Factory.
    const { data, error } = await client
      .from("factory_feedback_requests")
      .select(`
        id,
        request_type,
        candidate_name,
        request_message,
        factory_reply,
        factory_rating,
        feedback_status,
        created_at
      `)
      .eq("factory_id", user.id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    // Display an empty message when there are no requests.
    if (!data || data.length === 0) {
      container.innerHTML =
        '<div class="empty-state">No feedback requests received yet.</div>';
      return;
    }

    // Render each feedback request.
    container.innerHTML = data.map(item => {
      const isConsultancyReview =
        item.request_type === "consultancy_review";

      const isPending = item.feedback_status === "pending";

      return `
        <article class="content-card" style="margin-bottom:16px;">

          <h4>
            ${isConsultancyReview
              ? "Deeksha Consultancy Review"
              : "Placed Candidate Feedback"}
          </h4>

          ${!isConsultancyReview ? `
            <p>
              <b>Candidate:</b>
              ${escapeHTML(item.candidate_name || "Placed Candidate")}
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
            <label for="factoryReply_${item.id}">Your Feedback</label>
            <textarea
              id="factoryReply_${item.id}"
              rows="4"
              placeholder="Write your feedback here..."
            ></textarea>

            <label for="factoryRating_${item.id}">Rating (1–5)</label>
            <select id="factoryRating_${item.id}">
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
              onclick="submitFactoryFeedbackRequest('${item.id}')"
            >
              Submit Feedback
            </button>

            <p id="factoryReplyStatus_${item.id}"></p>
          ` : `
            <p>
              <b>Your Feedback:</b>
              ${escapeHTML(item.factory_reply || "No written response")}
            </p>

            <p>
              <b>Your Rating:</b>
              ${item.factory_rating
                ? item.factory_rating + "/5"
                : "Not provided"}
            </p>
          `}

        </article>
      `;
    }).join("");

  } catch (error) {
    console.error("Factory feedback requests loading error:", error);

    container.innerHTML =
      '<div class="empty-state">Unable to load feedback requests.</div>';
  }
}


// Submit a Factory's response to an Admin feedback request.
async function submitFactoryFeedbackRequest(requestId) {
  const client = window.deekshaClient;

  const replyElement =
    document.getElementById(`factoryReply_${requestId}`);

  const ratingElement =
    document.getElementById(`factoryRating_${requestId}`);

  const statusElement =
    document.getElementById(`factoryReplyStatus_${requestId}`);

  if (!client || !replyElement || !ratingElement || !statusElement) {
    return;
  }

  // Validate the feedback before submitting.
  const reply = replyElement.value.trim();
  const ratingValue = ratingElement.value;

  if (!reply) {
    statusElement.textContent = "Please enter your feedback.";
    return;
  }

  if (!ratingValue) {
    statusElement.textContent = "Please select a rating.";
    return;
  }

  statusElement.textContent = "Submitting feedback...";

  try {
    // Confirm the logged-in Factory account.
    const { data: { user }, error: authError } =
      await client.auth.getUser();

    if (authError) throw authError;
    if (!user) throw new Error("Please log in again.");

    // Save the response and mark the request as responded.
    const { error } = await client
      .from("factory_feedback_requests")
      .update({
        factory_reply: reply,
        factory_rating: Number(ratingValue),
        feedback_status: "responded",
        responded_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .eq("id", requestId)
      .eq("factory_id", user.id)
      .eq("feedback_status", "pending");

    if (error) throw error;

    // Reload the panel to display the submitted response.
    await loadFactoryFeedbackRequests();

    if (typeof toast === "function") {
      toast("Feedback submitted successfully.");
    }

  } catch (error) {
    console.error("Factory feedback submission error:", error);

    statusElement.textContent =
      error.message || "Unable to submit feedback. Please try again.";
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
// ADMIN COMPANY MANAGEMENT RECRUITMENT ANALYTICS
// ==========================================
// Load the same Company projects and applications used by Company Management,
// then calculate live totals and company-wise status breakdowns.
async function loadAdminCompanyManagementRecruitmentAnalytics() {
  const resultsContainer = document.getElementById(
    "adminCompanyManagementAnalyticsResults"
  );

  if (!resultsContainer) return;

  const companyFilter = document.getElementById(
    "adminCompanyManagementCompanyFilter"
  );
  const projectFilter = document.getElementById(
    "adminCompanyManagementProjectFilter"
  );
  const fromDateFilter = document.getElementById(
    "adminCompanyManagementFromDate"
  );
  const toDateFilter = document.getElementById(
    "adminCompanyManagementToDate"
  );
  const resetButton = document.getElementById(
    "adminCompanyManagementReset"
  );

  const client = window.deekshaClient || authClient;

  resultsContainer.innerHTML =
    '<div class="empty-state">Loading Company recruitment analytics...</div>';

  try {
    // Get every registered Company account.
    const { data: companies, error: companiesError } = await client
      .from("profiles")
      .select("id,full_name,email")
      .eq("role", "company")
      .order("created_at", { ascending: false });

    if (companiesError) throw companiesError;

    const companyIds = (companies || []).map(company => company.id);
    let companyProfiles = [];

    // Retrieve the display names saved in Company Profile.
    if (companyIds.length) {
      const { data, error } = await client
        .from("company_profiles")
        .select("id,company_name")
        .in("id", companyIds);

      if (error) throw error;
      companyProfiles = data || [];
    }

    const profileMap = new Map(
      companyProfiles.map(profile => [profile.id, profile])
    );

    const companyMap = new Map(
      (companies || []).map(company => [
        company.id,
        {
          ...company,
          displayName:
            profileMap.get(company.id)?.company_name ||
            company.full_name ||
            company.email ||
            "Unnamed Company"
        }
      ])
    );

    // Load projects posted by the registered Company accounts.
    let jobs = [];

    if (companyIds.length) {
      const { data, error } = await client
        .from("jobs")
        .select("id,factory_id,title,status,created_at")
        .in("factory_id", companyIds)
        .order("created_at", { ascending: false });

      if (error) throw error;
      jobs = data || [];
    }

    // Load applications for those projects.
    const jobIds = jobs.map(job => job.id);
    let applications = [];

    if (jobIds.length) {
      const { data, error } = await client
        .from("applications")
        .select("id,job_id,status,created_at")
        .in("job_id", jobIds)
        .order("created_at", { ascending: false });

      if (error) throw error;
      applications = data || [];
    }

    const jobMap = new Map(jobs.map(job => [job.id, job]));

    // Preserve filter selections if analytics are refreshed.
    const selectedCompany = companyFilter?.value || "";
    const selectedProject = projectFilter?.value || "";

    if (companyFilter) {
      companyFilter.innerHTML =
        '<option value="">All companies</option>' +
        Array.from(companyMap.values())
          .sort((a, b) => a.displayName.localeCompare(b.displayName))
          .map(company => `
            <option value="${escapeHTML(company.id)}">
              ${escapeHTML(company.displayName)}
            </option>
          `).join("");

      companyFilter.value = selectedCompany;
    }

    if (projectFilter) {
      projectFilter.innerHTML =
        '<option value="">All projects</option>' +
        jobs.map(job => {
          const company = companyMap.get(job.factory_id);
          const label =
            `${company?.displayName || "Company"} — ${job.title || "Untitled project"}`;

          return `
            <option value="${escapeHTML(job.id)}">
              ${escapeHTML(label)}
            </option>
          `;
        }).join("");

      projectFilter.value = selectedProject;
    }

    // Recalculate the dashboard from the currently selected filters.
    resultsContainer._renderCompanyManagementAnalytics = function() {
      if (!resultsContainer.isConnected) return;

      const companyId = companyFilter?.value || "";
      const projectId = projectFilter?.value || "";
      const fromDate = fromDateFilter?.value || "";
      const toDate = toDateFilter?.value || "";

      const filteredJobs = jobs.filter(job =>
        (!companyId || job.factory_id === companyId) &&
        (!projectId || job.id === projectId)
      );

      const filteredJobIds = new Set(filteredJobs.map(job => job.id));

      const filteredApplications = applications.filter(application => {
        if (!filteredJobIds.has(application.job_id)) return false;

        // Date range is based on the application's submission date.
        const submittedDate = application.created_at
          ? String(application.created_at).slice(0, 10)
          : "";

        if (fromDate && (!submittedDate || submittedDate < fromDate)) {
          return false;
        }

        if (toDate && (!submittedDate || submittedDate > toDate)) {
          return false;
        }

        return true;
      });

      const totals = {
        projects: filteredJobs.length,
        applications: filteredApplications.length,
        submitted: 0,
        reviewing: 0,
        shortlisted: 0,
        interview: 0,
        selected: 0,
        rejected: 0,
        inProgress: 0,
        completed: 0,
        withdrawn: 0
      };

      const groups = new Map();

      // Include registered companies with no matching applications.
      const companiesToShow = companyId
        ? [companyMap.get(companyId)].filter(Boolean)
        : Array.from(companyMap.values());

      companiesToShow.forEach(company => {
        groups.set(company.id, {
          name: company.displayName,
          projects: filteredJobs.filter(job =>
            job.factory_id === company.id
          ).length,
          total: 0,
          submitted: 0,
          reviewing: 0,
          shortlisted: 0,
          interview: 0,
          selected: 0,
          rejected: 0,
          inProgress: 0,
          completed: 0,
          withdrawn: 0
        });
      });

      filteredApplications.forEach(application => {
        const job = jobMap.get(application.job_id);
        const group = groups.get(job?.factory_id);
        if (!group) return;

        const status = String(application.status || "submitted")
          .toLowerCase()
          .replace(/[\s-]+/g, "_");

        group.total += 1;
        totals.applications += 0; // The total was set from the filtered array.

        if (status === "submitted" || status === "pending") {
          group.submitted += 1;
          totals.submitted += 1;
        } else if (status === "reviewing" || status === "under_review") {
          group.reviewing += 1;
          totals.reviewing += 1;
        } else if (status === "shortlisted") {
          group.shortlisted += 1;
          totals.shortlisted += 1;
        } else if (status === "interview") {
          group.interview += 1;
          totals.interview += 1;
        } else if (status === "selected") {
          group.selected += 1;
          totals.selected += 1;
        } else if (status === "rejected") {
          group.rejected += 1;
          totals.rejected += 1;
        } else if (status === "in_progress") {
          group.inProgress += 1;
          totals.inProgress += 1;
        } else if (status === "completed") {
          group.completed += 1;
          totals.completed += 1;
        } else if (status === "withdrawn") {
          group.withdrawn += 1;
          totals.withdrawn += 1;
        } else {
          // Treat any unrecognised application status as submitted.
          group.submitted += 1;
          totals.submitted += 1;
        }
      });

      // Update the summary metric cards.
      const metricValues = {
        adminCompanyAnalyticsProjects: totals.projects,
        adminCompanyAnalyticsApplications: totals.applications,
        adminCompanyAnalyticsShortlisted:
          totals.shortlisted + totals.interview,
        adminCompanyAnalyticsSelected: totals.selected,
        adminCompanyAnalyticsInProgress: totals.inProgress,
        adminCompanyAnalyticsCompleted: totals.completed
      };

      Object.entries(metricValues).forEach(([id, value]) => {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
      });

      const visibleGroups = Array.from(groups.values())
        .filter(group => {
          // With a date filter, hide companies that have no applications in range.
          if ((fromDate || toDate) && group.total === 0) return false;
          if (projectId && group.projects === 0) return false;
          return true;
        })
        .sort((a, b) => a.name.localeCompare(b.name));

      resultsContainer.innerHTML = visibleGroups.length
        ? visibleGroups.map(group => {
            const progressCount =
              group.selected + group.inProgress + group.completed;
            const progress = group.total
              ? Math.round((progressCount / group.total) * 100)
              : 0;

            return `
              <article class="project-item admin-company-management-report-card">
                <div class="admin-company-management-report-content">
                  <h4>${escapeHTML(group.name)}</h4>
                  <div class="project-meta">
                    <span>Projects: ${group.projects}</span>
                    <span>Total applications: ${group.total}</span>
                    <span>Submitted: ${group.submitted}</span>
                    <span>Under review: ${group.reviewing}</span>
                  </div>
                  <div class="project-meta">
                    <span>Shortlisted: ${group.shortlisted}</span>
                    <span>Interview: ${group.interview}</span>
                    <span>Selected: ${group.selected}</span>
                    <span>In progress: ${group.inProgress}</span>
                    <span>Completed: ${group.completed}</span>
                    <span>Rejected: ${group.rejected}</span>
                    <span>Withdrawn: ${group.withdrawn}</span>
                  </div>
                  <div class="project-meta">
                    <strong>Selection / delivery progress: ${progress}%</strong>
                  </div>
                  <div class="admin-company-management-progress">
                    <span style="width:${progress}%"></span>
                  </div>
                </div>
              </article>
            `;
          }).join("")
        : '<div class="empty-state">No Company recruitment records match the selected filters.</div>';
    };

    // Attach filter listeners once; each listener uses the latest loaded data.
    [
      companyFilter,
      projectFilter,
      fromDateFilter,
      toDateFilter
    ].forEach(control => {
      if (control && control.dataset.analyticsHandlerBound !== "true") {
        control.dataset.analyticsHandlerBound = "true";
        control.addEventListener("change", () => {
          resultsContainer._renderCompanyManagementAnalytics?.();
        });
      }
    });

    if (resetButton && resetButton.dataset.analyticsHandlerBound !== "true") {
      resetButton.dataset.analyticsHandlerBound = "true";
      resetButton.addEventListener("click", () => {
        if (companyFilter) companyFilter.value = "";
        if (projectFilter) projectFilter.value = "";
        if (fromDateFilter) fromDateFilter.value = "";
        if (toDateFilter) toDateFilter.value = "";
        resultsContainer._renderCompanyManagementAnalytics?.();
      });
    }

    resultsContainer._renderCompanyManagementAnalytics();

  } catch (error) {
    console.error("Company Management recruitment analytics error:", error);
    resultsContainer.innerHTML = `
      <div class="empty-state">
        Unable to load Company recruitment analytics:
        ${escapeHTML(error.message || "Unknown error")}
      </div>
    `;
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

      // Profile photo: generate a signed URL only when a saved path exists.
      if (photoPath) {
        const { data: photoData, error: photoError } =
          await authClient.storage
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
          if (photoError) {
            console.warn("Profile photo could not be signed:", photoError);
          }

          photoPlaceholder?.classList.remove("hidden");
          overviewPlaceholder?.classList.remove("hidden");
        }

      } else {
        freelancerPhotoUploaded = false;

        photoPreview?.classList.add("hidden");
        overviewPhoto?.classList.add("hidden");
        photoPlaceholder?.classList.remove("hidden");
        overviewPlaceholder?.classList.remove("hidden");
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


// Show or hide the Factory candidate selector based on feedback type.
function updateAdminFactoryFeedbackRequestType() {
  const typeSelect =
    document.getElementById("adminFactoryFeedbackType");

  const candidateField =
    document.getElementById("adminFactoryFeedbackCandidateField");

  const candidateSelect =
    document.getElementById("adminFactoryFeedbackCandidate");

  if (!typeSelect || !candidateField || !candidateSelect) return;

  // Candidate selection is required only for placed-candidate feedback.
  const isCandidateRequest =
    typeSelect.value === "placed_candidate";

  candidateField.classList.toggle("hidden", !isCandidateRequest);
  candidateSelect.required = isCandidateRequest;

  if (isCandidateRequest) {
    loadAdminFactoryFeedbackCandidates();
  } else {
    candidateSelect.value = "";
    candidateSelect.innerHTML =
      '<option value="">Choose placed candidate</option>';
  }
}

// Load placed candidates belonging to the selected Factory.
async function loadAdminFactoryFeedbackCandidates() {
  const client = window.deekshaClient;

  const factorySelect =
    document.getElementById("adminFactoryFeedbackSelect");

  const candidateSelect =
    document.getElementById("adminFactoryFeedbackCandidate");

  if (!client || !factorySelect || !candidateSelect) return;

  const factoryId = factorySelect.value;

  candidateSelect.innerHTML =
    '<option value="">Loading candidates...</option>';

  if (!factoryId) {
    candidateSelect.innerHTML =
      '<option value="">Choose a Factory first</option>';
    return;
  }

  try {
    // Find manpower requests belonging to the selected Factory.
    const { data: requests, error: requestError } = await client
      .from("manpower_requests")
      .select("id")
      .eq("factory_id", factoryId);

    if (requestError) throw requestError;

    if (!requests || requests.length === 0) {
      candidateSelect.innerHTML =
        '<option value="">No manpower requests found</option>';
      return;
    }

    const requestIds = requests.map(request => request.id);

    // Retrieve candidates linked to those Factory requests.
    const { data: candidates, error: candidateError } = await client
      .from("manpower_candidates")
      .select("id, candidate_name")
      .in("manpower_request_id", requestIds)
      .order("candidate_name");

    if (candidateError) throw candidateError;

    if (!candidates || candidates.length === 0) {
      candidateSelect.innerHTML =
        '<option value="">No placed candidates found</option>';
      return;
    }

    // Populate the candidate dropdown.
    candidateSelect.innerHTML =
      '<option value="">Choose placed candidate</option>';

    candidates.forEach(candidate => {
      const option = document.createElement("option");

      option.value = candidate.id;
      option.textContent =
        candidate.candidate_name || "Unnamed Candidate";

      candidateSelect.appendChild(option);
    });

  } catch (error) {
    console.error("Factory feedback candidate loading error:", error);

    candidateSelect.innerHTML =
      '<option value="">Unable to load candidates</option>';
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


// Load registered Factory accounts into the Admin Factory Feedback dropdown.
async function loadAdminFeedbackFactories() {
  const client = window.deekshaClient;
  const factorySelect =
    document.getElementById("adminFactoryFeedbackSelect");

  if (!client || !factorySelect) return;

  factorySelect.innerHTML =
    '<option value="">Loading factories...</option>';

  try {
    // Factory accounts use the partner role in Supabase.
    const { data: factories, error } = await client
      .from("profiles")
      .select("id, full_name, email")
      .eq("role", "partner")
      .order("full_name");

    if (error) throw error;

    if (!factories || factories.length === 0) {
      factorySelect.innerHTML =
        '<option value="">No factories found</option>';
      return;
    }

    // Retrieve the registered Factory names from Factory Profiles.
    const factoryIds = factories.map(factory => factory.id);

        // Retrieve the actual company and Factory Unit names.
    const { data: factoryDetails, error: detailsError } = await client
      .from("factory_profiles")
      .select("user_id, organization_name, factory_unit_name")
      .in("user_id", factoryIds);

    if (detailsError) throw detailsError;

    // Match each Factory profile to its account.
        // Match each Factory account with its saved profile name.
    const factoryNames = new Map(
      (factoryDetails || []).map(item => [
        item.user_id,
        item.factory_unit_name || item.organization_name
      ])
    );

    factorySelect.innerHTML =
      '<option value="">Choose Factory</option>' +
      factories.map(factory => {
        const name =
          factoryNames.get(factory.id) ||
          factory.full_name ||
          factory.email ||
          "Factory";

        return `
          <option value="${factory.id}">
            ${escapeHTML(name)}${factory.email ? ` (${escapeHTML(factory.email)})` : ""}
          </option>
        `;
      }).join("");

  } catch (error) {
    console.error("Admin feedback Factory loading error:", error);

    factorySelect.innerHTML =
      '<option value="">Unable to load factories</option>';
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

    
    // Group feedback requests by Company.
    const groupedCompanies = new Map();

    requests.forEach(item => {
      if (!groupedCompanies.has(item.company_id)) {
        groupedCompanies.set(item.company_id, []);
      }

      groupedCompanies.get(item.company_id).push(item);
    });

    const ratingLabels = {
      1: "Poor",
      2: "Fair",
      3: "Good",
      4: "Very Good",
      5: "Excellent"
    };

    // Render compact feedback cards.
    function renderCompanyFeedbackCard(item, isCompanyReview) {
      const engineer = item.engineer_id
        ? profileMap.get(item.engineer_id)
        : null;

      const rating = Number(item.company_rating);
      const status = item.feedback_status || "pending";

      return `
        <article class="admin-feedback-mini-card">
          <div class="admin-feedback-mini-header">
            <strong>
              ${isCompanyReview ? "Company Review" : "Candidate Review"}
            </strong>
            <span class="admin-feedback-status">
              ${escapeHTML(status)}
            </span>
          </div>

          ${
            !isCompanyReview
              ? `<div class="admin-feedback-small-meta">
                  Engineer: ${escapeHTML(
                    engineer?.full_name || engineer?.email || "Engineer"
                  )}
                </div>`
              : ""
          }

          <div class="admin-feedback-message">
            <strong>Admin Request</strong>
            <p>${escapeHTML(item.request_message || "No additional instructions.")}</p>
          </div>

          <div class="admin-feedback-message">
            <strong>Company Reply</strong>
            <p>${escapeHTML(item.company_reply || "Waiting for company response.")}</p>
          </div>

          <div class="admin-feedback-rating">
            <strong>Rating:</strong>
            ${
              Number.isInteger(rating) && rating >= 1 && rating <= 5
                ? `<span class="admin-feedback-stars">${"★".repeat(rating)}${"☆".repeat(5 - rating)}</span>
                  ${rating}/5 · ${ratingLabels[rating]}`
                : "Not provided"
            }
          </div>

          <div class="admin-feedback-dates">
            <span>Requested: ${
              item.created_at
                ? new Date(item.created_at).toLocaleDateString()
                : "—"
            }</span>
            ${
              item.responded_at
                ? `<span>Responded: ${new Date(item.responded_at).toLocaleDateString()}</span>`
                : ""
            }
          </div>
        </article>
      `;
    }

    container.innerHTML = [...groupedCompanies.entries()].map(
      ([companyId, companyRequests]) => {
        const company = profileMap.get(companyId);

        const companyName =
          companyNameMap.get(companyId) ||
          company?.full_name ||
          company?.email ||
          "Company";

        const companyReview = companyRequests.filter(
          item => item.request_type === "company_review"
        );

        const candidateReviews = companyRequests.filter(
          item => item.request_type === "assigned_engineer"
        );

        return `
          <section class="admin-feedback-company-group">
            <div class="admin-feedback-group-heading">
              <div>
                <strong>${escapeHTML(companyName)}</strong>
                <small>${escapeHTML(company?.email || "Email not available")}</small>
              </div>
              <span>${companyRequests.length} Feedback Request(s)</span>
            </div>

            <div class="admin-feedback-two-column">

              <div class="admin-feedback-column">
                <h5>Company Review</h5>
                ${
                  companyReview.length
                    ? companyReview.map(item =>
                        renderCompanyFeedbackCard(item, true)
                      ).join("")
                    : '<p class="admin-feedback-empty">No company review requests.</p>'
                }
              </div>

              <div class="admin-feedback-column">
                <h5>Candidate Reviews</h5>
                ${
                  candidateReviews.length
                    ? candidateReviews.map(item =>
                        renderCompanyFeedbackCard(item, false)
                      ).join("")
                    : '<p class="admin-feedback-empty">No candidate review requests.</p>'
                }
              </div>

            </div>
          </section>
        `;
      }
    ).join("");


  } catch (error) {
    console.error("Admin feedback requests loading error:", error);

    container.innerHTML =
      '<div class="empty-state">Unable to load feedback requests. Please check the console.</div>';
  }
}


// Load Factory feedback requests and display Admin-side responses.
async function loadAdminFactoryFeedbackRequests() {
  const client = window.deekshaClient;

  const container =
    document.getElementById("adminFactoryFeedbackRequests");

  if (!client || !container) return;

  container.innerHTML =
    '<div class="empty-state">Loading Factory feedback requests...</div>';

  try {
    // Retrieve all feedback requests sent to Factories.
    const { data: requests, error } = await client
      .from("factory_feedback_requests")
      .select(`
        id,
        factory_id,
        request_type,
        candidate_id,
        candidate_name,
        request_message,
        factory_reply,
        factory_rating,
        feedback_status,
        created_at,
        responded_at
      `)
      .order("created_at", { ascending: false });

    if (error) throw error;

    if (!requests || requests.length === 0) {
      container.innerHTML =
        '<div class="empty-state">No Factory feedback requests sent yet.</div>';
      return;
    }

    // Retrieve the Factory account names and email addresses.
    const factoryIds = [
      ...new Set(requests.map(item => item.factory_id).filter(Boolean))
    ];

    const { data: profiles, error: profilesError } = await client
      .from("profiles")
      .select("id, full_name, email")
      .in("id", factoryIds);

    if (profilesError) throw profilesError;

    const profileMap = new Map(
      (profiles || []).map(profile => [profile.id, profile])
    );

    // Retrieve the saved Factory organization and unit names.
    const { data: factoryDetails, error: detailsError } = await client
      .from("factory_profiles")
      .select("user_id, organization_name, factory_unit_name")
      .in("user_id", factoryIds);

    if (detailsError) throw detailsError;

    const factoryNameMap = new Map(
      (factoryDetails || []).map(item => [
        item.user_id,
        item.factory_unit_name || item.organization_name
      ])
    );

    // Render the requests and their responses.
    
    // Group feedback requests by Factory.
    const groupedFactories = new Map();

    requests.forEach(item => {
      if (!groupedFactories.has(item.factory_id)) {
        groupedFactories.set(item.factory_id, []);
      }

      groupedFactories.get(item.factory_id).push(item);
    });

    // Render compact Factory feedback cards.
    function renderFactoryFeedbackCard(item, isFactoryReview) {
      const rating = Number(item.factory_rating);
      const status = item.feedback_status || "pending";

      return `
        <article class="admin-feedback-mini-card">
          <div class="admin-feedback-mini-header">
            <strong>
              ${isFactoryReview ? "Factory Review" : "Placed Candidate Review"}
            </strong>
            <span class="admin-feedback-status">
              ${escapeHTML(status)}
            </span>
          </div>

          ${
            !isFactoryReview
              ? `<div class="admin-feedback-small-meta">
                  Candidate: ${escapeHTML(item.candidate_name || "Candidate")}
                </div>`
              : ""
          }

          <div class="admin-feedback-message">
            <strong>Admin Request</strong>
            <p>${escapeHTML(item.request_message || "No additional instructions.")}</p>
          </div>

          <div class="admin-feedback-message">
            <strong>Factory Reply</strong>
            <p>${escapeHTML(item.factory_reply || "Waiting for Factory response.")}</p>
          </div>

          <div class="admin-feedback-rating">
            <strong>Rating:</strong>
            ${
              Number.isInteger(rating) && rating >= 1 && rating <= 5
                ? `<span class="admin-feedback-stars">${"★".repeat(rating)}${"☆".repeat(5 - rating)}</span>
                  ${rating}/5`
                : "Not provided"
            }
          </div>

          <div class="admin-feedback-dates">
            <span>Requested: ${
              item.created_at
                ? new Date(item.created_at).toLocaleDateString()
                : "—"
            }</span>
            ${
              item.responded_at
                ? `<span>Responded: ${new Date(item.responded_at).toLocaleDateString()}</span>`
                : ""
            }
          </div>
        </article>
      `;
    }

    container.innerHTML = [...groupedFactories.entries()].map(
      ([factoryId, factoryRequests]) => {
        const factory = profileMap.get(factoryId);

        const factoryName =
          factoryNameMap.get(factoryId) ||
          factory?.full_name ||
          factory?.email ||
          "Factory";

        const factoryReview = factoryRequests.filter(
          item => item.request_type === "consultancy_review"
        );

        const candidateReviews = factoryRequests.filter(
          item => item.request_type === "placed_candidate"
        );

        return `
          <section class="admin-feedback-company-group">
            <div class="admin-feedback-group-heading">
              <div>
                <strong>${escapeHTML(factoryName)}</strong>
                <small>${escapeHTML(factory?.email || "Email not available")}</small>
              </div>
              <span>${factoryRequests.length} Feedback Request(s)</span>
            </div>

            <div class="admin-feedback-two-column">

              <div class="admin-feedback-column">
                <h5>Factory Review</h5>
                ${
                  factoryReview.length
                    ? factoryReview.map(item =>
                        renderFactoryFeedbackCard(item, true)
                      ).join("")
                    : '<p class="admin-feedback-empty">No Factory review requests.</p>'
                }
              </div>

              <div class="admin-feedback-column">
                <h5>Placed Candidate Reviews</h5>
                ${
                  candidateReviews.length
                    ? candidateReviews.map(item =>
                        renderFactoryFeedbackCard(item, false)
                      ).join("")
                    : '<p class="admin-feedback-empty">No candidate review requests.</p>'
                }
              </div>

            </div>
          </section>
        `;
      }
    ).join("");


  } catch (error) {
    console.error("Admin Factory feedback loading error:", error);

    container.innerHTML =
      '<div class="empty-state">Unable to load Factory feedback requests. Please check the console.</div>';
  }
}


// Send a new feedback request from Admin to a selected Factory.
async function submitAdminFactoryFeedbackRequest(event) {
  event.preventDefault();

  const client = window.deekshaClient;

  const factorySelect =
    document.getElementById("adminFactoryFeedbackSelect");

  const typeSelect =
    document.getElementById("adminFactoryFeedbackType");

  const candidateSelect =
    document.getElementById("adminFactoryFeedbackCandidate");

  const messageElement =
    document.getElementById("adminFactoryFeedbackMessage");

  const statusElement =
    document.getElementById("adminFactoryFeedbackStatus");

  if (!client || !factorySelect || !typeSelect || !statusElement) {
    return;
  }

  // Read the selected Factory and feedback request details.
  const factoryId = factorySelect.value;
  const requestType = typeSelect.value;
  const candidateId =
    requestType === "placed_candidate" && candidateSelect
      ? candidateSelect.value
      : null;

  const requestMessage = messageElement
    ? messageElement.value.trim()
    : "";

  // Validate the required selections.
  if (!factoryId) {
    statusElement.textContent = "Please select a Factory.";
    return;
  }

  if (!["consultancy_review", "placed_candidate"].includes(requestType)) {
    statusElement.textContent = "Please select a feedback request type.";
    return;
  }

  if (requestType === "placed_candidate" && !candidateId) {
    statusElement.textContent = "Please select a placed candidate.";
    return;
  }

  statusElement.textContent = "Sending feedback request...";

  try {
    // Confirm the logged-in Admin account.
    const { data: { user }, error: authError } =
      await client.auth.getUser();

    if (authError) throw authError;
    if (!user) throw new Error("Please log in again.");

    let candidateName = null;

    if (candidateId) {
      // Retrieve the selected candidate's name.
      const { data: candidate, error: candidateError } = await client
        .from("manpower_candidates")
        .select("id, candidate_name, manpower_request_id")
        .eq("id", candidateId)
        .maybeSingle();

      if (candidateError) throw candidateError;
      if (!candidate) throw new Error("Selected candidate was not found.");

      // Verify that the candidate belongs to the selected Factory.
      const { data: manpowerRequest, error: requestError } = await client
        .from("manpower_requests")
        .select("id, factory_id")
        .eq("id", candidate.manpower_request_id)
        .maybeSingle();

      if (requestError) throw requestError;

      if (!manpowerRequest || manpowerRequest.factory_id !== factoryId) {
        throw new Error("The selected candidate does not belong to this Factory.");
      }

      candidateName = candidate.candidate_name;
    }

    // Save the new feedback request in Supabase.
    const { error: insertError } = await client
      .from("factory_feedback_requests")
      .insert({
        factory_id: factoryId,
        request_type: requestType,
        candidate_id: candidateId,
        candidate_name: candidateName,
        request_message: requestMessage || null,
        requested_by: user.id
      });

    if (insertError) throw insertError;

    // Reset the form after a successful submission.
    const form =
      document.getElementById("adminFactoryFeedbackRequestForm");

    if (form) form.reset();

    updateAdminFactoryFeedbackRequestType();

    statusElement.textContent =
      "Feedback request sent successfully.";

    // Refresh the Admin request list.
    await loadAdminFactoryFeedbackRequests();

    if (typeof toast === "function") {
      toast("Factory feedback request sent successfully.");
    }

  } catch (error) {
    console.error("Admin Factory feedback submission error:", error);

    statusElement.textContent =
      error.message || "Unable to send feedback request. Please try again.";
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

// Initialize the Admin Factory Feedback form and its controls.
async function initAdminFactoryFeedbackRequests() {
  const form =
    document.getElementById("adminFactoryFeedbackRequestForm");

  const factorySelect =
    document.getElementById("adminFactoryFeedbackSelect");

  const typeSelect =
    document.getElementById("adminFactoryFeedbackType");

  if (!form || !factorySelect || !typeSelect) return;

  // Prevent duplicate event listeners when the Admin panel is reopened.
  if (!form.dataset.factoryFeedbackInitialized) {
    // Register the submit handler; its function will be added separately.
    form.addEventListener("submit", event => {
      submitAdminFactoryFeedbackRequest(event);
    });

    factorySelect.addEventListener("change", () => {
      if (typeSelect.value === "placed_candidate") {
        loadAdminFactoryFeedbackCandidates();
      }
    });

    typeSelect.addEventListener("change", updateAdminFactoryFeedbackRequestType);

    form.dataset.factoryFeedbackInitialized = "true";
  }

  // Load the available Factories and existing feedback requests.
  await loadAdminFeedbackFactories();
  updateAdminFactoryFeedbackRequestType();
  await loadAdminFactoryFeedbackRequests();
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


// =====================================================
// DAKSHYANI TECHNOLOGIES - GOOGLE CONTACT FORM INTEGRATION
// =====================================================

const googleContactForm = document.getElementById("contactForm");

if (googleContactForm && !googleContactForm.dataset.googleFormConnected) {

  googleContactForm.dataset.googleFormConnected = "true";

  const companyField = googleContactForm.querySelector('[name="company"]');
  const enquiryTypeField = googleContactForm.querySelector('[name="type"]');

  if (companyField) companyField.required = true;
  if (enquiryTypeField) enquiryTypeField.required = true;

  googleContactForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const submitButton = googleContactForm.querySelector('[type="submit"]');
    const formNote = googleContactForm.querySelector(".form-note");

    const originalButtonText = submitButton.textContent;

    const fields = {
      "entry.2005620554": googleContactForm.elements.namedItem("name").value.trim(),
      "entry.1045781291": googleContactForm.elements.namedItem("email").value.trim(),
      "entry.1747930030": googleContactForm.elements.namedItem("company").value.trim(),
      "entry.1281332037": googleContactForm.elements.namedItem("type").value,
      "entry.1065046570": googleContactForm.elements.namedItem("message").value.trim()
    };

    submitButton.disabled = true;
    submitButton.textContent = "Sending enquiry...";

    if (formNote) formNote.textContent = "Submitting your enquiry...";

    const iframeName = "googleContactResponse_" + Date.now();

    const responseFrame = document.createElement("iframe");
    responseFrame.name = iframeName;
    responseFrame.hidden = true;

    const googleSubmission = document.createElement("form");

    googleSubmission.method = "POST";
    googleSubmission.action =
      "https://docs.google.com/forms/d/e/1FAIpQLSczxS00vLMRdzBjzKhUq0Hq8i8AIRVYhNZKgKj2KTm0Bg7oKg/formResponse";

    googleSubmission.target = iframeName;
    googleSubmission.hidden = true;

    Object.entries(fields).forEach(([name, value]) => {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = name;
      input.value = value;
      googleSubmission.appendChild(input);
    });

    try {

      // Wait for the hidden response frame to initialize.
      const frameReady = new Promise(resolve => {
        responseFrame.addEventListener("load", resolve, { once: true });
      });

      document.body.appendChild(responseFrame);
      document.body.appendChild(googleSubmission);

      await frameReady;

      // Listen for Google's response without leaving the website.
      responseFrame.addEventListener("load", () => {

        if (formNote) {
          formNote.textContent =
            "Thank you! Your enquiry has been submitted.";
        }

        googleContactForm.reset();

        submitButton.disabled = false;
        submitButton.textContent = originalButtonText;

        googleSubmission.remove();
        responseFrame.remove();

      }, { once: true });

      googleSubmission.submit();

    } catch (error) {

      console.error("Google Contact Form Error:", error);

      if (formNote) {
        formNote.textContent =
          "Unable to submit your enquiry. Please try again.";
      }

      submitButton.disabled = false;
      submitButton.textContent = originalButtonText;

      googleSubmission.remove();
      responseFrame.remove();
    }

  });

}

// END GOOGLE CONTACT FORM INTEGRATION
