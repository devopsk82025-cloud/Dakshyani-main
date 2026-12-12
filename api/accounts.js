
/* ==========================================
   DAKSHYANI TECHNOLOGIES
   ADMIN ACCOUNTS API
   Vercel JavaScript Serverless Function
========================================== */

export default async function handler(req, res) {

  // Allow POST requests only.
  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      message: "Method not allowed."
    });
  }

  try {

    // Read secure environment variables from Vercel.
    const supabaseUrl = process.env.SUPABASE_URL;
    const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;
    const secretKey = process.env.SUPABASE_SECRET_KEY;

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
    const profileResponse = await fetch(
      `${supabaseUrl}/rest/v1/profiles?select=id,role&id=eq.${encodeURIComponent(authUser.id)}`,
      {
        headers: {
          apikey: secretKey
        }
      }
    );

    if (!profileResponse.ok) {
      throw new Error("Unable to verify account permissions.");
    }

    const profiles = await profileResponse.json();

    if (!profiles.length || profiles[0].role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin permission required."
      });
    }

    // Admin authentication verified.
    // Account operations will be added separately.

    return res.status(200).json({
      success: true,
      message: "Admin authentication verified."
    });

  } catch (error) {

    console.error("Dakshyani Accounts API error:", error);

    return res.status(500).json({
      success: false,
      message: "An internal server error occurred."
    });

  }
}



// Dakshyani Technologies - Admin Accounts API
// Runs on Vercel, not in the user's browser.

// Allow only POST requests.
module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      message: "Method not allowed."
    });
  }

  try {
    const supabaseUrl = process.env.SUPABASE_URL;
    const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;
    const secretKey = process.env.SUPABASE_SECRET_KEY;

    if (!supabaseUrl || !publishableKey || !secretKey) {
      throw new Error("Server configuration is incomplete.");
    }

    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication required."
      });
    }

    const accessToken = authorization.substring(7);

    // Verify the supplied access token with Supabase Auth.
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

    // Read the authenticated user's role from the database.
    const profileResponse = await fetch(
      `${supabaseUrl}/rest/v1/profiles?select=id,role&id=eq.${encodeURIComponent(authUser.id)}`,
      {
        headers: {
          apikey: secretKey,
          Authorization: `Bearer ${secretKey}`
        }
      }
    );

    if (!profileResponse.ok) {
      throw new Error("Unable to verify account permissions.");
    }

    const profiles = await profileResponse.json();

    if (!profiles.length || profiles[0].role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin permission required."
      });
    }

    // Admin authentication is verified.
    // Account operations will be added in the next steps.
    return res.status(200).json({
      success: true,
      message: "Admin authentication verified."
    });

  } catch (error) {
    console.error("Dakshyani Accounts API error:", error);

    return res.status(500).json({
      success: false,
      message: "An internal server error occurred."
    });
  }
}
