
/* ==========================================
   DAKSHYANI TECHNOLOGIES
   ADMIN ACCOUNTS API
   Vercel JavaScript Serverless Function
========================================== */

const crypto = require("crypto");

module.exports = async function handler(req, res) {

  // Allow requests from local development and production websites.
  const allowedOrigins = [
    "http://127.0.0.1:5500",
    "http://localhost:5500",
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

  // Read an Auth Admin API response without exposing credentials.
  async function authAdminRequest(path, options = {}) {

    const response = await fetch(`${supabaseUrl}${path}`, {
      ...options,
      headers: {
        apikey: secretKey,
        Authorization: `Bearer ${secretKey}`,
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

  // Check whether all records belonging to a deleted Freelancer are gone.
  async function verifyDeletedAccount(targetUserId) {

    const [
      authResponse,
      profileResponse,
      freelancerResponse,
      storageResponse
    ] = await Promise.all([

      authAdminRequest(
        `/auth/v1/admin/users/${encodeURIComponent(targetUserId)}`
      ),

      supabaseRequest(
        `/rest/v1/profiles?select=id&id=eq.${encodeURIComponent(targetUserId)}`
      ),

      supabaseRequest(
        `/rest/v1/freelancer_profiles?select=user_id&user_id=eq.${encodeURIComponent(targetUserId)}`
      ),

      supabaseRequest(
        "/rest/v1/rpc/get_freelancer_storage_files",
        {
          method: "POST",
          body: JSON.stringify({
            target_user_id: targetUserId
          })
        }
      )
    ]);

    const authGone = authResponse.status === 404;

    const profilesGone =
      profileResponse.ok &&
      Array.isArray(profileResponse.data) &&
      profileResponse.data.length === 0;

    const freelancerProfileGone =
      freelancerResponse.ok &&
      Array.isArray(freelancerResponse.data) &&
      freelancerResponse.data.length === 0;

    const storageGone =
      storageResponse.ok &&
      Array.isArray(storageResponse.data) &&
      storageResponse.data.length === 0;

    return {
      complete:
        authGone &&
        profilesGone &&
        freelancerProfileGone &&
        storageGone,

      checks: {
        authUserDeleted: {
          passed: authGone,
          status: authResponse.status
        },

        profileDeleted: {
          passed: profilesGone,
          status: profileResponse.status,
          remaining: Array.isArray(profileResponse.data)
            ? profileResponse.data.length
            : null
        },

        freelancerProfileDeleted: {
          passed: freelancerProfileGone,
          status: freelancerResponse.status,
          remaining: Array.isArray(freelancerResponse.data)
            ? freelancerResponse.data.length
            : null
        },

        storageFilesDeleted: {
          passed: storageGone,
          status: storageResponse.status,
          remaining: Array.isArray(storageResponse.data)
            ? storageResponse.data.length
            : null
        }
      },

      diagnostics: {
        auth: authGone || authResponse.ok
          ? null
          : authResponse.text,

        profiles: profileResponse.ok
          ? null
          : profileResponse.text,

        freelancerProfiles: freelancerResponse.ok
          ? null
          : freelancerResponse.text,

        storage: storageResponse.ok
          ? null
          : storageResponse.text
      }
    };
  }

  // Remove a partially created account if a later creation step fails.
  async function rollbackCreatedAccount() {

    if (!createdUserId) return;

    try {

      await supabaseRequest(
        `/rest/v1/factory_profiles?user_id=eq.${encodeURIComponent(createdUserId)}`,
        { method: "DELETE" }
      );

      await supabaseRequest(
        `/rest/v1/company_profiles?id=eq.${encodeURIComponent(createdUserId)}`,
        { method: "DELETE" }
      );

      const response = await authAdminRequest(
        `/auth/v1/admin/users/${encodeURIComponent(createdUserId)}`,
        { method: "DELETE" }
      );

      if (!response.ok && response.status !== 404) {
        console.error(
          "Account rollback failed:",
          response.status,
          response.text
        );
      }

    } catch (error) {
      console.error("Account rollback error:", error);
    }
  }

  try {

    // Read secure environment variables from Vercel.
    supabaseUrl = process.env.SUPABASE_URL;
    const publishableKey =
      process.env.SUPABASE_PUBLISHABLE_KEY ||
      process.env.SUPABASE_ANON_KEY;
    secretKey =
      process.env.SUPABASE_SECRET_KEY ||
      process.env.SUPABASE_SERVICE_ROLE_KEY;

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

    if (
      !Array.isArray(profiles) ||
      !profiles.length ||
      profiles[0].role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Admin permission required."
      });
    }

    const action = req.body?.action || "test";

    // Permanently remove the five explicitly approved non-Admin accounts and their dependent data.
    // This action is intentionally restricted to the exact IDs and expected roles confirmed by Admin.
    if (action === "delete-bulk-reset") {

      const resetTargets = [
        { id: "4df3439e-60f0-4a8a-b083-2ec0b318650e", email: "company01@gmail.com", expectedRole: "company", label: "Company" },
        { id: "a4141d3a-9d89-44be-b26f-339f526b69a2", email: "kothapallideekshitha25@gmail.com", expectedRole: "company", label: "Company" },
        { id: "11e77ef2-e3b5-4111-8444-bf572fee8e66", email: "kothapallideekshitha6@gmail.com", expectedRole: "freelancer", label: "Freelancer" },
        { id: "e3067b3e-2c2c-4760-b8e6-24931adaee66", email: "factory01@gmail.com", expectedRole: "partner", label: "Factory" },
        { id: "4744a4c3-c811-450e-ab8e-10d0f7565100", email: "kothapallideekshitha24@gmail.com", expectedRole: "partner", label: "Factory" }
      ];
      const targetIds = resetTargets.map(item => item.id);
      const storageFiles = new Map();

      // A missing profile is accepted only when its Auth user is already gone (safe retry).
      for (const target of resetTargets) {
        const [profile, auth] = await Promise.all([
          supabaseRequest(`/rest/v1/profiles?select=id,email,role,account_status&id=eq.${encodeURIComponent(target.id)}`),
          authAdminRequest(`/auth/v1/admin/users/${encodeURIComponent(target.id)}`)
        ]);

        if (!profile.ok) {
          return res.status(500).json({ success: false, message: `Could not verify ${target.label} profile ${target.email}. No deletion was started.` });
        }

        if (Array.isArray(profile.data) && profile.data.length === 0) {
          if (auth.status === 404) continue;
          return res.status(409).json({ success: false, message: `Profile ${target.email} is missing while its Auth user still exists. Stop and investigate; no further deletion was started.` });
        }

        if (!Array.isArray(profile.data) || profile.data.length !== 1) {
          return res.status(409).json({ success: false, message: `Unexpected profile result for ${target.email}. No deletion was started.` });
        }

        const actual = profile.data[0];
        const roleMatches = actual.role === target.expectedRole || (target.expectedRole === "partner" && actual.role === "factory");
        if (!roleMatches || String(actual.email || "").toLowerCase() !== target.email.toLowerCase()) {
          return res.status(403).json({ success: false, message: `Identity or role mismatch for ${target.email}. Admin accounts and unexpected roles are protected; no deletion was started.` });
        }
        if (!auth.ok) {
          return res.status(409).json({ success: false, message: `Auth account ${target.email} could not be verified (HTTP ${auth.status}). No deletion was started.` });
        }
      }

      // Recursively list a Storage folder using the Storage API (never delete storage.objects with SQL).
      async function listStorageFolder(bucketId, prefix, depth = 0) {
        if (depth > 12) throw new Error(`Storage folder nesting is unexpectedly deep in ${bucketId}.`);
        const found = [];
        let offset = 0;
        while (true) {
          const page = await supabaseRequest(`/storage/v1/object/list/${encodeURIComponent(bucketId)}`, {
            method: "POST",
            body: JSON.stringify({ prefix, limit: 1000, offset, sortBy: { column: "name", order: "asc" } })
          });
          if (!page.ok || !Array.isArray(page.data)) {
            throw new Error(`Could not safely list Storage bucket ${bucketId} at ${prefix || "root"}.`);
          }
          for (const item of page.data) {
            if (!item || typeof item.name !== "string" || !item.name.trim()) continue;
            const objectPath = `${prefix}${item.name}`;
            if (item.id || item.metadata) {
              found.push(objectPath);
            } else {
              const nested = await listStorageFolder(bucketId, `${objectPath}/`, depth + 1);
              found.push(...nested);
            }
          }
          if (page.data.length < 1000) break;
          offset += 1000;
        }
        return found;
      }

      function addStorageFiles(bucketId, paths) {
        if (!storageFiles.has(bucketId)) storageFiles.set(bucketId, new Set());
        for (const path of paths) storageFiles.get(bucketId).add(path);
      }

      try {
        // Company documents and Factory logos are stored below each account's UUID folder.
        for (const target of resetTargets) {
          const roleBucket = target.expectedRole === "company"
            ? "company-documents"
            : target.expectedRole === "partner"
              ? "factory-company-logos"
              : null;
          if (roleBucket) {
            addStorageFiles(roleBucket, await listStorageFolder(roleBucket, `${target.id}/`));
          }
        }

        // The existing RPC identifies Freelancer-owned objects across the private file buckets.
        const freelancerId = "11e77ef2-e3b5-4111-8444-bf572fee8e66";
        const freelancerStorage = await supabaseRequest("/rest/v1/rpc/get_freelancer_storage_files", {
          method: "POST",
          body: JSON.stringify({ target_user_id: freelancerId })
        });
        if (!freelancerStorage.ok || !Array.isArray(freelancerStorage.data)) {
          throw new Error("Could not safely identify all Freelancer-owned Storage files.");
        }
        for (const file of freelancerStorage.data) {
          if (!file || typeof file.bucket_id !== "string" || typeof file.object_name !== "string") {
            throw new Error("The Freelancer Storage manifest contains an invalid entry.");
          }
          addStorageFiles(file.bucket_id, [file.object_name]);
        }

        // This bucket is dedicated to Factory manpower candidate photos. Remove all of it,
        // including orphaned photos whose candidate/request rows no longer exist.
        addStorageFiles("manpower-candidate-photos", await listStorageFolder("manpower-candidate-photos", ""));

        // Also find any target-UUID folders in the other known account document buckets.
        for (const bucketId of ["private-documents", "recruitment-resumes", "freelancer-private-files"]) {
          for (const target of resetTargets) {
            addStorageFiles(bucketId, await listStorageFolder(bucketId, `${target.id}/`));
          }
        }
      } catch (storageError) {
        console.error("Bulk reset Storage preflight failed:", storageError);
        return res.status(500).json({ success: false, message: `${storageError.message} No Storage files, database records, or Auth accounts were deleted.` });
      }

      // Remove every identified object in batches. Stop before database/Auth deletion on any error.
      const storageSummary = {};
      for (const [bucketId, pathSet] of storageFiles.entries()) {
        const paths = [...pathSet];
        for (let index = 0; index < paths.length; index += 100) {
          const remove = await supabaseRequest(`/storage/v1/object/${encodeURIComponent(bucketId)}`, {
            method: "DELETE",
            body: JSON.stringify({ prefixes: paths.slice(index, index + 100) })
          });
          if (!remove.ok) {
            console.error("Bulk reset Storage removal failed:", bucketId, remove.status, remove.text);
            return res.status(500).json({
              success: false,
              partial: true,
              message: `Storage deletion failed in ${bucketId}. Database and Auth deletion have not started. Review Storage before retrying.`,
              storageRemovedBeforeFailure: storageSummary
            });
          }
        }
        storageSummary[bucketId] = paths.length;
      }

      // Verify every Storage path is gone before touching database or Auth records.
      for (const [bucketId, pathSet] of storageFiles.entries()) {
        const remaining = [];
        const verifiedFolders = new Map();
        for (const path of pathSet) {
          const slash = path.lastIndexOf("/");
          const parent = slash >= 0 ? path.slice(0, slash + 1) : "";
          const folderKey = `${bucketId}:${parent}`;
          if (!verifiedFolders.has(folderKey)) {
            try {
              verifiedFolders.set(folderKey, await listStorageFolder(bucketId, parent));
            } catch (verifyError) {
              return res.status(500).json({ success: false, partial: true, message: `Could not verify Storage cleanup in ${bucketId}. Database and Auth deletion have not started.` });
            }
          }
          if (verifiedFolders.get(folderKey).includes(path)) remaining.push(path);
        }
        if (remaining.length) {
          return res.status(500).json({ success: false, partial: true, message: `Storage verification found ${remaining.length} remaining file(s) in ${bucketId}. Database and Auth deletion have not started.` });
        }
      }

      // The SQL function discovers all dependent public-table rows from the current FK graph,
      // deletes children before parents, and deliberately leaves profiles/Auth for the next step.
      const purgeResponse = await supabaseRequest("/rest/v1/rpc/purge_non_admin_account_data", {
        method: "POST",
        body: JSON.stringify({ target_user_ids: targetIds })
      });
      if (!purgeResponse.ok) {
        console.error("Bulk reset database purge failed:", purgeResponse.status, purgeResponse.text);
        return res.status(500).json({
          success: false,
          partial: true,
          message: "Storage files were removed, but database cleanup did not complete. Auth accounts were not deleted. Apply/check the supplied SQL migration and inspect the database before retrying.",
          storageRemoved: storageSummary
        });
      }

      // Delete Auth users only after the dependency-safe database purge succeeds.
      const authResults = [];
      for (const target of resetTargets) {
        const deletion = await authAdminRequest(`/auth/v1/admin/users/${encodeURIComponent(target.id)}`, { method: "DELETE" });
        if (!deletion.ok && deletion.status !== 404) {
          authResults.push({ email: target.email, deleted: false, status: deletion.status });
          console.error("Bulk reset Auth deletion failed:", target.email, deletion.status, deletion.text);
          return res.status(500).json({
            success: false,
            partial: true,
            message: `Database cleanup completed, but Auth deletion stopped at ${target.email}. Do not retry individual deletes; rerun the same bulk reset after resolving the Auth error.`,
            databasePurge: purgeResponse.data,
            authResults,
            storageRemoved: storageSummary
          });
        }
        authResults.push({ email: target.email, deleted: true, alreadyAbsent: deletion.status === 404 });
      }

      // Final independent checks: no target profiles or Auth users remain.
      const finalChecks = [];
      for (const target of resetTargets) {
        const [profile, auth] = await Promise.all([
          supabaseRequest(`/rest/v1/profiles?select=id&id=eq.${encodeURIComponent(target.id)}`),
          authAdminRequest(`/auth/v1/admin/users/${encodeURIComponent(target.id)}`)
        ]);
        const profileGone = profile.ok && Array.isArray(profile.data) && profile.data.length === 0;
        const authGone = auth.status === 404;
        finalChecks.push({ email: target.email, profileGone, authGone });
      }
      const complete = finalChecks.every(item => item.profileGone && item.authGone);
      return res.status(complete ? 200 : 500).json({
        success: complete,
        partial: !complete,
        message: complete
          ? "All five approved non-Admin accounts, their dependent public database records, and identified Storage files were permanently deleted. Admin accounts were not included."
          : "The deletion steps ran, but final profile/Auth verification was incomplete. Review the checks before any further action.",
        databasePurge: purgeResponse.data,
        storageRemoved: storageSummary,
        authResults,
        finalChecks,
        adminAccountsIncluded: false,
        roleChangesPerformed: false
      });
    }

    // Verify a previously deleted Freelancer without changing anything.
    if (action === "verify-freelancer-deletion") {

      const targetUserId = String(
        req.body?.targetUserId || ""
      ).trim();

      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(targetUserId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid Freelancer account ID."
        });
      }

      if (targetUserId === authUser.id) {
        return res.status(403).json({
          success: false,
          message: "You cannot verify deletion of your own Admin account."
        });
      }

      const verification = await verifyDeletedAccount(targetUserId);

      if (!verification.complete) {
        console.error(
          "Freelancer deletion verification details:",
          JSON.stringify(verification.checks),
          JSON.stringify(verification.diagnostics)
        );
      }

      return res.status(200).json({
        success: verification.complete,
        message: verification.complete
          ? "All Freelancer account records and owned Storage files are confirmed deleted."
          : "Deletion verification is incomplete. Review the individual checks before taking further action.",
        checks: verification.checks
      });
    }

    // Permanently delete Company or Factory accounts only when no business history exists.
    // This fail-closed check protects recruitment, assignments, candidates and feedback history.
    if (action === "delete-company" || action === "delete-factory") {

      const targetUserId = String(req.body?.targetUserId || "").trim();
      const targetRole = action === "delete-company" ? "company" : "partner";
      const accountLabel = action === "delete-company" ? "Company" : "Factory";

      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(targetUserId)) {
        return res.status(400).json({
          success: false,
          message: `Invalid ${accountLabel} account ID.`
        });
      }

      if (targetUserId === authUser.id) {
        return res.status(403).json({
          success: false,
          message: "You cannot delete your own Admin account."
        });
      }

      const targetResponse = await supabaseRequest(
        `/rest/v1/profiles?select=id,role,account_status&id=eq.${encodeURIComponent(targetUserId)}`
      );

      if (!targetResponse.ok) {
        throw new Error(`Unable to verify the selected ${accountLabel} account.`);
      }

      if (!Array.isArray(targetResponse.data) || targetResponse.data.length !== 1) {
        return res.status(404).json({
          success: false,
          message: `The selected ${accountLabel} account was not found.`
        });
      }

      if (targetResponse.data[0].role !== targetRole) {
        return res.status(403).json({
          success: false,
          message: `The selected account is not a ${accountLabel} account.`
        });
      }

      // Check all known history tables before removing the login account.
      const historyChecks = action === "delete-company"
        ? [
            {
              label: "engineer assignments",
              path: `/rest/v1/company_engineer_assignments?select=id&company_id=eq.${encodeURIComponent(targetUserId)}&limit=1`
            },
            {
              label: "company feedback requests",
              path: `/rest/v1/company_feedback_requests?select=id&company_id=eq.${encodeURIComponent(targetUserId)}&limit=1`
            }
          ]
        : [
            {
              label: "manpower requests",
              path: `/rest/v1/manpower_requests?select=id&factory_id=eq.${encodeURIComponent(targetUserId)}&limit=1`
            },
            {
              label: "Factory jobs",
              path: `/rest/v1/jobs?select=id&factory_id=eq.${encodeURIComponent(targetUserId)}&limit=1`
            },
            {
              label: "Factory feedback requests",
              path: `/rest/v1/factory_feedback_requests?select=id&factory_id=eq.${encodeURIComponent(targetUserId)}&limit=1`
            }
          ];

      for (const check of historyChecks) {
        const historyResponse = await supabaseRequest(check.path);

        if (!historyResponse.ok) {
          console.error(`${accountLabel} history preflight failed:`, check.label, historyResponse.status, historyResponse.text);
          return res.status(500).json({
            success: false,
            message: `Could not safely check ${check.label}. No account or Storage data was deleted.`
          });
        }

        if (Array.isArray(historyResponse.data) && historyResponse.data.length > 0) {
          return res.status(409).json({
            success: false,
            message: `${accountLabel} cannot be permanently deleted because it has existing ${check.label}. This history is protected. Remove or reassign the related records through the appropriate Admin workflow first.`
          });
        }
      }

      // List files in the known account-owned buckets using the Storage API.
      // Company documents and Factory logos are stored under a user-ID folder.
      const ownedBuckets = action === "delete-company"
        ? ["company-documents"]
        : ["factory-company-logos"];
      const objectsByBucket = {};

      for (const bucketId of ownedBuckets) {
        const fileNames = [];
        let offset = 0;

        while (true) {
          const storageListResponse = await supabaseRequest(
            `/storage/v1/object/list/${encodeURIComponent(bucketId)}`,
            {
              method: "POST",
              body: JSON.stringify({
                prefix: `${targetUserId}/`,
                limit: 1000,
                offset,
                sortBy: { column: "name", order: "asc" }
              })
            }
          );

          if (!storageListResponse.ok || !Array.isArray(storageListResponse.data)) {
            console.error(`${accountLabel} Storage listing failed:`, bucketId, storageListResponse.status, storageListResponse.text);
            return res.status(500).json({
              success: false,
              message: `Could not safely identify all ${accountLabel} files in Storage bucket ${bucketId}. No deletion was performed.`
            });
          }

          // Storage list returns names relative to the requested user folder.
          const pageFiles = storageListResponse.data
            .filter(item => item && item.id && typeof item.name === "string" && item.name.trim())
            .map(item => `${targetUserId}/${item.name}`);

          fileNames.push(...pageFiles);
          if (storageListResponse.data.length < 1000) break;
          offset += 1000;
        }

        if (fileNames.length) {
          objectsByBucket[bucketId] = fileNames;
        }
      }

      // Remove owned files in batches before deleting the Auth user.
      for (const [bucketId, names] of Object.entries(objectsByBucket)) {
        for (let index = 0; index < names.length; index += 100) {
          const removeResponse = await supabaseRequest(
            `/storage/v1/object/${encodeURIComponent(bucketId)}`,
            {
              method: "DELETE",
              body: JSON.stringify({ prefixes: names.slice(index, index + 100) })
            }
          );

          if (!removeResponse.ok) {
            console.error(`${accountLabel} Storage cleanup failed:`, bucketId, removeResponse.status, removeResponse.text);
            return res.status(500).json({
              success: false,
              message: `Storage cleanup failed. The ${accountLabel} Auth account was not deleted. Investigate before retrying.`
            });
          }
        }
      }

      // Delete the Auth user; database FK rules remain authoritative for profile cleanup.
      const authDeleteResponse = await authAdminRequest(
        `/auth/v1/admin/users/${encodeURIComponent(targetUserId)}`,
        { method: "DELETE" }
      );

      if (!authDeleteResponse.ok && authDeleteResponse.status !== 404) {
        console.error(`${accountLabel} Auth deletion failed:`, authDeleteResponse.status, authDeleteResponse.text);
        return res.status(500).json({
          success: false,
          message: `Owned Storage files were removed, but the ${accountLabel} Auth account could not be deleted. Investigate before retrying.`
        });
      }

      const finalProfileCheck = await supabaseRequest(
        `/rest/v1/profiles?select=id&id=eq.${encodeURIComponent(targetUserId)}`
      );

      if (
        !finalProfileCheck.ok ||
        !Array.isArray(finalProfileCheck.data) ||
        finalProfileCheck.data.length !== 0
      ) {
        console.error(`${accountLabel} final profile verification failed:`, finalProfileCheck.status, finalProfileCheck.text);
        return res.status(500).json({
          success: false,
          message: `The Auth deletion ran, but the ${accountLabel} profile removal could not be verified. Review the account before retrying.`
        });
      }

      return res.status(200).json({
        success: true,
        message: `${accountLabel} account and owned Storage files were permanently deleted.`
      });
    }

    // Permanently delete a Freelancer account and its owned Storage files.
    if (action === "delete-freelancer") {

      const targetUserId = String(
        req.body?.targetUserId || ""
      ).trim();

      // Validate the target UUID before making any changes.
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(targetUserId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid Freelancer account ID."
        });
      }

      if (targetUserId === authUser.id) {
        return res.status(403).json({
          success: false,
          message: "You cannot delete your own Admin account."
        });
      }

      // Confirm that the target account exists and is exactly a Freelancer.
      const targetResponse = await supabaseRequest(
        `/rest/v1/profiles?select=id,role,account_status&id=eq.${encodeURIComponent(targetUserId)}`
      );

      if (!targetResponse.ok) {
        throw new Error("Unable to verify the selected account.");
      }

      if (
        !Array.isArray(targetResponse.data) ||
        !targetResponse.data.length
      ) {
        return res.status(404).json({
          success: false,
          message: "The selected account was not found. Use the verification action to inspect a possibly completed deletion."
        });
      }

      if (targetResponse.data[0].role !== "freelancer") {
        return res.status(403).json({
          success: false,
          message: "Only Freelancer accounts can be deleted here."
        });
      }

      const currentAccountStatus =
        targetResponse.data[0].account_status;

      if (
        currentAccountStatus !== "approved" &&
        currentAccountStatus !== "deleting"
      ) {
        return res.status(409).json({
          success: false,
          message: "This Freelancer account cannot be deleted in its current status."
        });
      }

      // Claim an approved account for deletion.
      if (currentAccountStatus === "approved") {

        const markDeletingResponse = await supabaseRequest(
          `/rest/v1/profiles?id=eq.${encodeURIComponent(targetUserId)}&role=eq.freelancer&account_status=eq.approved`,
          {
            method: "PATCH",
            headers: {
              Prefer: "return=representation"
            },
            body: JSON.stringify({
              account_status: "deleting"
            })
          }
        );

        if (!markDeletingResponse.ok) {
          console.error(
            "Unable to mark Freelancer as deleting:",
            markDeletingResponse.status,
            markDeletingResponse.text
          );

          return res.status(500).json({
            success: false,
            message: "Could not update the Freelancer deletion status. No Storage files were removed."
          });
        }

        if (
          !Array.isArray(markDeletingResponse.data) ||
          markDeletingResponse.data.length !== 1 ||
          markDeletingResponse.data[0].id !== targetUserId ||
          markDeletingResponse.data[0].role !== "freelancer" ||
          markDeletingResponse.data[0].account_status !== "deleting"
        ) {
          return res.status(409).json({
            success: false,
            message: "The account could not be claimed for deletion. It may already be undergoing deletion. No Storage files were removed."
          });
        }
      }

      // Verify the account is marked as deleting before file cleanup.
      const deletingVerifyResponse = await supabaseRequest(
        `/rest/v1/profiles?select=id,role,account_status&id=eq.${encodeURIComponent(targetUserId)}`
      );

      if (
        !deletingVerifyResponse.ok ||
        !Array.isArray(deletingVerifyResponse.data) ||
        deletingVerifyResponse.data.length !== 1 ||
        deletingVerifyResponse.data[0].role !== "freelancer" ||
        deletingVerifyResponse.data[0].account_status !== "deleting"
      ) {
        console.error(
          "Freelancer deletion status verification failed:",
          deletingVerifyResponse.text
        );

        return res.status(500).json({
          success: false,
          message: "The Freelancer deletion status could not be verified. No Storage files were removed."
        });
      }

      // Find every Storage object owned by this Freelancer.
      const storageResponse = await supabaseRequest(
        "/rest/v1/rpc/get_freelancer_storage_files",
        {
          method: "POST",
          body: JSON.stringify({
            target_user_id: targetUserId
          })
        }
      );

      if (!storageResponse.ok || !Array.isArray(storageResponse.data)) {
        console.error(
          "Freelancer Storage lookup failed:",
          storageResponse.status,
          storageResponse.text
        );

        return res.status(500).json({
          success: false,
          message: "Could not safely identify all files. The Auth account was not deleted."
        });
      }

      // Validate every Storage record before deleting any files.
      const filesByBucket = {};

      for (const file of storageResponse.data) {

        if (
          !file ||
          typeof file.bucket_id !== "string" ||
          !file.bucket_id.trim() ||
          typeof file.object_name !== "string" ||
          !file.object_name.trim()
        ) {
          console.error(
            "Invalid Freelancer Storage record:",
            file
          );

          return res.status(500).json({
            success: false,
            message: "Storage records could not be safely validated. No deletion was performed."
          });
        }

        if (!filesByBucket[file.bucket_id]) {
          filesByBucket[file.bucket_id] = [];
        }

        filesByBucket[file.bucket_id].push(file.object_name);
      }

      // Delete Storage objects in batches before deleting the Auth account.
      for (const [bucketId, objectNames] of Object.entries(filesByBucket)) {

        for (let i = 0; i < objectNames.length; i += 100) {

          const batch = objectNames.slice(i, i + 100);

          const removeResponse = await supabaseRequest(
            `/storage/v1/object/${encodeURIComponent(bucketId)}`,
            {
              method: "DELETE",
              body: JSON.stringify({
                prefixes: batch
              })
            }
          );

          if (!removeResponse.ok) {
            console.error(
              "Freelancer Storage deletion failed:",
              bucketId,
              removeResponse.status,
              removeResponse.text
            );

            return res.status(500).json({
              success: false,
              message: "Storage cleanup failed. The Freelancer Auth account was not deleted. Please investigate before retrying."
            });
          }
        }
      }

      // Verify that all owned Storage objects were removed.
      const storageCleanupVerifyResponse = await supabaseRequest(
        "/rest/v1/rpc/get_freelancer_storage_files",
        {
          method: "POST",
          body: JSON.stringify({
            target_user_id: targetUserId
          })
        }
      );

      if (
        !storageCleanupVerifyResponse.ok ||
        !Array.isArray(storageCleanupVerifyResponse.data) ||
        storageCleanupVerifyResponse.data.length !== 0
      ) {
        console.error(
          "Freelancer Storage cleanup verification failed:",
          storageCleanupVerifyResponse.status,
          storageCleanupVerifyResponse.text
        );

        return res.status(500).json({
          success: false,
          message: "Storage cleanup could not be verified. The Freelancer Auth account was not deleted."
        });
      }

      // Delete the Auth user. Related profiles should be removed by database cascades.
      const authDeleteResponse = await authAdminRequest(
        `/auth/v1/admin/users/${encodeURIComponent(targetUserId)}`,
        { method: "DELETE" }
      );

      if (
        !authDeleteResponse.ok &&
        authDeleteResponse.status !== 404
      ) {
        console.error(
          "Freelancer Auth deletion failed:",
          authDeleteResponse.status,
          authDeleteResponse.text
        );

        return res.status(500).json({
          success: false,
          message: "Storage files were removed, but the Auth account could not be deleted. Investigate the account before retrying."
        });
      }

      // Verify all records independently after Auth deletion.
      const verification = await verifyDeletedAccount(targetUserId);

      if (!verification.complete) {

        console.error(
          "Freelancer final deletion verification failed:",
          JSON.stringify(verification.checks),
          JSON.stringify(verification.diagnostics)
        );

        return res.status(500).json({
          success: false,
          message: "The deletion process ran, but one or more final checks could not confirm complete removal. Review the verification details before retrying.",
          checks: verification.checks
        });
      }

      return res.status(200).json({
        success: true,
        message: "Freelancer account and all owned Storage files were permanently deleted.",
        checks: verification.checks
      });
    }

    // Preserve the existing authentication test.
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

    const accountType = String(
      requestedType || ""
    ).trim().toLowerCase();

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
    const usernameCheck = await supabaseRequest(
      `/rest/v1/profiles?select=id&username=eq.${encodeURIComponent(cleanUsername)}&limit=1`
    );

    if (!usernameCheck.ok) {
      throw new Error("Unable to check username availability.");
    }

    if (
      Array.isArray(usernameCheck.data) &&
      usernameCheck.data.length
    ) {
      return res.status(409).json({
        success: false,
        message: "This username is already taken."
      });
    }

    // Generate a secure temporary password on the server.
    const temporaryPassword = crypto.randomBytes(24).toString("base64url");

    // Create the Auth account.
    const createAuthResponse = await authAdminRequest(
      "/auth/v1/admin/users",
      {
        method: "POST",
        headers: {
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

    const authResult = createAuthResponse.data || {};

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
        createAuthResponse.text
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
          account_status: "approved",
          must_change_password: true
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
    const responseAccountId = createdUserId;

    createdUserId = null;

    return res.status(201).json({
      success: true,
      message: "Account created successfully.",
      account: {
        id: responseAccountId,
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
