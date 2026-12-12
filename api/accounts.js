
/* ==========================================
   DAKSHYANI TECHNOLOGIES
   ADMIN ACCOUNTS API
   Vercel JavaScript Serverless Function
========================================== */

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

  // Handle browser preflight requests.
  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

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

      const profileError = await profileResponse.text();

      console.error(
        "Admin profile verification failed:",
        profileResponse.status,
        profileError
      );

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

};
