const allowedOrigin = "https://ai-sistem.ru";
const usernamePattern = /^[a-z0-9][a-z0-9._-]{2,29}$/;

const corsHeaders = {
  "Access-Control-Allow-Origin": allowedOrigin,
  "Access-Control-Allow-Headers": "apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Cache-Control": "no-store",
  "Vary": "Origin",
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function getDefaultKey(primaryName: string, legacyName: string) {
  const raw = Deno.env.get(primaryName);
  if (raw) {
    try {
      const keys = JSON.parse(raw);
      if (typeof keys.default === "string" && keys.default) return keys.default;
    } catch {
      // Fall back to the legacy environment variable below.
    }
  }
  return Deno.env.get(legacyName) ?? "";
}

function apiHeaders(key: string) {
  const headers = new Headers({ apikey: key, Accept: "application/json" });
  // Legacy JWT-based keys require the Authorization header. New sb_* keys do not.
  if (!key.startsWith("sb_secret_") && !key.startsWith("sb_publishable_")) {
    headers.set("Authorization", "Bearer " + key);
  }
  return headers;
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    const origin = request.headers.get("origin");
    if (origin && origin !== allowedOrigin) return new Response("Forbidden", { status: 403 });
    return new Response("ok", { headers: corsHeaders });
  }

  if (request.method !== "POST") {
    return jsonResponse({ error: "method_not_allowed" }, 405);
  }

  const origin = request.headers.get("origin");
  if (origin && origin !== allowedOrigin) {
    return jsonResponse({ error: "forbidden" }, 403);
  }

  try {
    const rawBody = await request.text();
    if (rawBody.length > 4096) {
      return jsonResponse({ error: "invalid_request" }, 400);
    }

    const body = JSON.parse(rawBody);
    const username = typeof body.username === "string" ? body.username.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!usernamePattern.test(username) || password.length === 0 || password.length > 1024) {
      return jsonResponse({ error: "invalid_credentials" }, 401);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const secretKey = getDefaultKey("SUPABASE_SECRET_KEYS", "SUPABASE_SERVICE_ROLE_KEY");
    const publishableKey = getDefaultKey("SUPABASE_PUBLISHABLE_KEYS", "SUPABASE_ANON_KEY");

    if (!supabaseUrl || !secretKey || !publishableKey) {
      console.error("username-sign-in is missing required Supabase environment configuration");
      return jsonResponse({ error: "service_unavailable" }, 503);
    }

    const lookupUrl = new URL(supabaseUrl + "/rest/v1/account_usernames");
    lookupUrl.search = new URLSearchParams({
      select: "user_id",
      username: "eq." + username,
      limit: "1",
    }).toString();

    const lookupResponse = await fetch(lookupUrl, {
      headers: apiHeaders(secretKey),
    });

    if (!lookupResponse.ok) {
      console.error("Username lookup failed with status", lookupResponse.status);
      return jsonResponse({ error: "service_unavailable" }, 503);
    }

    const matches = await lookupResponse.json();
    if (!Array.isArray(matches) || !matches[0]?.user_id) {
      return jsonResponse({ error: "invalid_credentials" }, 401);
    }

    const userResponse = await fetch(
      supabaseUrl + "/auth/v1/admin/users/" + encodeURIComponent(matches[0].user_id),
      { headers: apiHeaders(secretKey) },
    );

    if (!userResponse.ok) {
      console.error("Auth user lookup failed with status", userResponse.status);
      return jsonResponse({ error: "service_unavailable" }, 503);
    }

    const user = await userResponse.json();
    if (typeof user.email !== "string" || !user.email) {
      return jsonResponse({ error: "invalid_credentials" }, 401);
    }

    const signInHeaders = new Headers({
      apikey: publishableKey,
      "Content-Type": "application/json",
    });
    if (!publishableKey.startsWith("sb_publishable_")) {
      signInHeaders.set("Authorization", "Bearer " + publishableKey);
    }

    const signInResponse = await fetch(
      supabaseUrl + "/auth/v1/token?grant_type=password",
      {
        method: "POST",
        headers: signInHeaders,
        body: JSON.stringify({ email: user.email, password }),
      },
    );

    if (!signInResponse.ok) {
      return jsonResponse({ error: "invalid_credentials" }, 401);
    }

    const session = await signInResponse.json();
    if (!session.access_token || !session.refresh_token) {
      return jsonResponse({ error: "invalid_credentials" }, 401);
    }

    return jsonResponse({ session });
  } catch (error) {
    console.error("username-sign-in request failed", error);
    return jsonResponse({ error: "service_unavailable" }, 503);
  }
});
