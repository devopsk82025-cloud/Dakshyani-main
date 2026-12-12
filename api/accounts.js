
/* ==========================================
   DAKSHYANI TECHNOLOGIES
   ADMIN ACCOUNTS API
   Vercel JavaScript Serverless Function
========================================== */

const crypto = require("crypto");

module.exports = async function handler(req, res) {

  // Allow requests from local development and production websites.
  const allowedOrigins = [
    "http://127.0.0.1:5501",
    "http://localhost:5501",
    "https://dakshyani.vercel.app"
  ];

  const origin = req.headers.origin;

  if (allowedOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }

  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      message: "Method not allowed."
    });
  }

  let supabaseUrl;
  let secretKey;
  let createdUserId = null;
  let accountType = null;

  // Make authenticated Supabase REST requests.
  async function supabaseRequest(path, options = {}) {

    const response = await fetch(`${supabaseUrl}${path}`, {
      ...options,
      headers: {
        apikey: secretKey,
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
        ...options.headers
      }
    });

    const responseText = await response.text();

    let data = null;

    try {
      data = responseText ? JSON.parse(responseText) : null;
    } catch {
      data = responseText;
    }

    return {
      ok: response.ok,
      status: response.status,
      data,
      text: responseText
    };
  }

  // Remove a partially created account if a later step fails.
  async function rollbackCreatedAccount() {

    if (!createdUserId) return;

    try {

      // Remove any Factory profile created for this user.
      await supabaseRequest(
        `/rest/v1/factory_profiles?user_id=eq.${encodeURIComponent(createdUserId)}`,
        { method: "DELETE" }
      );

      // Remove any Company profile created for this user.
      await supabaseRequest(
        `/rest/v1/company_profiles?id=eq.${encodeURIComponent(createdUserId)}`,
        { method: "DELETE" }
      );

      // Delete the Auth user.
      const response = await fetch(
        `${supabaseUrl}/auth/v1/admin/users/${encodeURIComponent(createdUserId)}`,
        {
          method: "DELETE",
          headers: {
            apikey: secretKey,
            Authorization: `Bearer ${secretKey}`
          }
        }
      );

      if (!response.ok) {
        console.error(
          "Account rollback failed:",
          response.status,
          await response.text()
        );
      }

    } catch (error) {
      console.error("Account rollback error:", error);
    }
  }

  try {

    // Read secure environment variables from Vercel.
    supabaseUrl = process.env.SUPABASE_URL;
    const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;
    secretKey = process.env.SUPABASE_SECRET_KEY;

    if (!supabaseUrl || !publishableKey || !secretKey) {
      throw new Error("Server configuration is incomplete.");
    }

    // Read the Admin's login token.
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication required."
      });
    }

    const accessToken = authorization.substring(7);

    // Verify the login token with Supabase Auth.
    const authResponse = await fetch(
      `${supabaseUrl}/auth/v1/user`,
      {
        headers: {
          apikey: publishableKey,
          Authorization: `Bearer ${accessToken}`
        }
      }
    );

    if (!authResponse.ok) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired login session."
      });
    }

    const authUser = await authResponse.json();

    // Verify the actual database role.
    const profileResponse = await supabaseRequest(
      `/rest/v1/profiles?select=id,role&id=eq.${encodeURIComponent(authUser.id)}`
    );

    if (!profileResponse.ok) {

      console.error(
        "Admin profile verification failed:",
        profileResponse.status,
        profileResponse.text
      );

      throw new Error("Unable to verify account permissions.");
    }

    const profiles = profileResponse.data;

    if (!Array.isArray(profiles) ||
        !profiles.length ||
        profiles[0].role !== "admin") {

      return res.status(403).json({
        success: false,
        message: "Admin permission required."
      });
    }

    // Preserve the existing authentication test.
    const action = req.body?.action || "test";

    if (action === "test") {
      return res.status(200).json({
        success: true,
        message: "Admin authentication verified."
      });
    }

    if (action !== "create") {
      return res.status(400).json({
        success: false,
        message: "Invalid account operation."
      });
    }

    // Read and validate account details.
    const {
      accountType: requestedType,
      username,
      email,
      fullName,
      organizationName
    } = req.body || {};

    const accountTypes = {
      freelancer: "freelancer",
      company: "company",
      factory: "partner"
    };

    accountType = String(requestedType || "").trim().toLowerCase();

    if (!accountTypes[accountType]) {
      return res.status(400).json({
        success: false,
        message: "Select a valid account type."
      });
    }

    const databaseRole = accountTypes[accountType];

    const cleanUsername = String(username || "").trim();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanFullName = String(fullName || "").trim();
    const cleanOrganization = String(organizationName || "").trim();

    if (!/^[a-zA-Z0-9_-]{3,30}$/.test(cleanUsername)) {
      return res.status(400).json({
        success: false,
        message: "Username must be 3–30 characters and contain only letters, numbers, underscores or hyphens."
      });
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) ||
      cleanEmail.length > 254
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid email address."
      });
    }

    if (!cleanFullName || cleanFullName.length > 150) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid full name."
      });
    }

    if (
      accountType !== "freelancer" &&
      (!cleanOrganization || cleanOrganization.length > 200)
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid Company or Factory name."
      });
    }

    // Check for an existing exact username.
    // The database unique index also prevents case-insensitive duplicates.
    const usernameCheck = await supabaseRequest(
      `/rest/v1/profiles?select=id&username=eq.${encodeURIComponent(cleanUsername)}&limit=1`
    );

    if (!usernameCheck.ok) {
      throw new Error("Unable to check username availability.");
    }

    if (Array.isArray(usernameCheck.data) && usernameCheck.data.length) {
      return res.status(409).json({
        success: false,
        message: "This username is already taken."
      });
    }

    // Generate a secure temporary password on the server.
    const temporaryPassword = crypto.randomBytes(24).toString("base64url");

    // Create the Auth account.
    // The existing database trigger creates the profiles row.
    const createAuthResponse = await fetch(
      `${supabaseUrl}/auth/v1/admin/users`,
      {
        method: "POST",
        headers: {
          apikey: secretKey,
          Authorization: `Bearer ${secretKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: cleanEmail,
          password: temporaryPassword,
          email_confirm: true,
          user_metadata: {
            full_name: cleanFullName,
            role: databaseRole,
            username: cleanUsername,
            require_password_change: true
          }
        })
      }
    );

    const authResultText = await createAuthResponse.text();

    let authResult = {};

    try {
      authResult = authResultText ? JSON.parse(authResultText) : {};
    } catch {
      authResult = {};
    }

    if (!createAuthResponse.ok) {

      const authError = JSON.stringify(authResult).toLowerCase();

      if (
        createAuthResponse.status === 422 ||
        authError.includes("already registered") ||
        authError.includes("already been registered")
      ) {
        return res.status(409).json({
          success: false,
          message: "An account with this email address already exists."
        });
      }

      console.error(
        "Supabase Auth account creation failed:",
        createAuthResponse.status,
        authResult
      );

      throw new Error("Unable to create the authentication account.");
    }

    createdUserId = authResult.id;

    if (!createdUserId) {
      throw new Error("Supabase did not return the new account ID.");
    }

    // Update the profile created by the database trigger.
    const updateProfileResponse = await supabaseRequest(
      `/rest/v1/profiles?id=eq.${encodeURIComponent(createdUserId)}`,
      {
        method: "PATCH",
        headers: {
          Prefer: "return=representation"
        },
        body: JSON.stringify({
          username: cleanUsername,
          account_status: "approved"
        })
      }
    );

    if (!updateProfileResponse.ok) {

      if (
        updateProfileResponse.status === 409 ||
        updateProfileResponse.status === 400
      ) {
        const errorText = updateProfileResponse.text.toLowerCase();

        if (
          errorText.includes("profiles_username_unique_idx") ||
          errorText.includes("duplicate key") ||
          errorText.includes("unique constraint")
        ) {
          const error = new Error("This username is already taken.");
          error.code = "USERNAME_EXISTS";
          throw error;
        }
      }

      console.error(
        "Profile update failed:",
        updateProfileResponse.status,
        updateProfileResponse.text
      );

      throw new Error("Unable to save the new account profile.");
    }

    if (
      !Array.isArray(updateProfileResponse.data) ||
      !updateProfileResponse.data.length
    ) {
      throw new Error("The new account profile could not be verified.");
    }

    // Create the matching Company profile.
    if (accountType === "company") {

      const companyResponse = await supabaseRequest(
        "/rest/v1/company_profiles",
        {
          method: "POST",
          body: JSON.stringify({
            id: createdUserId,
            company_name: cleanOrganization,
            contact_person_name: cleanFullName
          })
        }
      );

      if (!companyResponse.ok) {

        console.error(
          "Company profile creation failed:",
          companyResponse.status,
          companyResponse.text
        );

        throw new Error("Unable to create the Company profile.");
      }
    }

    // Create the matching Factory profile.
    if (accountType === "factory") {

      const factoryResponse = await supabaseRequest(
        "/rest/v1/factory_profiles",
        {
          method: "POST",
          body: JSON.stringify({
            user_id: createdUserId,
            organization_name: cleanOrganization,
            authorized_name: cleanFullName,
            official_email: cleanEmail
          })
        }
      );

      if (!factoryResponse.ok) {

        console.error(
          "Factory profile creation failed:",
          factoryResponse.status,
          factoryResponse.text
        );

        throw new Error("Unable to create the Factory profile.");
      }
    }

    // Account creation completed successfully.
    // Return the temporary password to the Admin only once.
    return res.status(201).json({
      success: true,
      message: "Account created successfully.",
      account: {
        id: createdUserId,
        accountType,
        username: cleanUsername,
        email: cleanEmail,
        fullName: cleanFullName,
        organizationName: cleanOrganization || null,
        accountStatus: "approved"
      },
      temporaryPassword
    });

  } catch (error) {

    // Remove incomplete accounts if Auth creation already succeeded.
    if (createdUserId) {
      await rollbackCreatedAccount();
    }

    console.error("Dakshyani Accounts API error:", error);

    if (error.code === "USERNAME_EXISTS") {
      return res.status(409).json({
        success: false,
        message: "This username is already taken."
      });
    }

    return res.status(500).json({
      success: false,
      message: "An internal server error occurred."
    });

  }

};
