/* ==========================================
   DEEKSHA CONSULTANCY - SUPABASE CONFIG
   Browser-safe configuration
   Never put a service_role key here.
========================================== */

// 1. Store your existing Supabase project settings.
window.DEEKSHA_SUPABASE = {
  url: "https://nwhfohsxemacxarzgloa.supabase.co",
  anonKey: "sb_publishable_W4U_koiry0I0m8KqXe89JQ_2YHdoyyx"
};

// 2. Check that the Supabase library has loaded.
if (!window.supabase || !window.supabase.createClient) {
  console.error("Supabase library has not loaded.");
} else {

  // 3. Create the Supabase client using a separate name.
  window.deekshaClient = window.supabase.createClient(
    window.DEEKSHA_SUPABASE.url,
    window.DEEKSHA_SUPABASE.anonKey
  );

  console.log("Deeksha Supabase client initialized.");
}
