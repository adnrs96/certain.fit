import crypto from "node:crypto";

function base64UrlToBuffer(input) {
  let b64 = input.replace(/-/g, "+").replace(/_/g, "/");
  const pad = b64.length % 4;
  if (pad > 0) b64 += "=".repeat(4 - pad);
  return Buffer.from(b64, "base64");
}

async function verifyWorkOSAccessToken(token, clientId) {
  const parts = token.split(".");
  if (parts.length !== 3) {
    throw new Error("Invalid access token format.");
  }

  let header;
  let payload;
  try {
    header = JSON.parse(base64UrlToBuffer(parts[0]).toString("utf8"));
    payload = JSON.parse(base64UrlToBuffer(parts[1]).toString("utf8"));
  } catch {
    throw new Error("Invalid access token payload.");
  }
  const signature = base64UrlToBuffer(parts[2]);

  if (!header || header.alg !== "RS256") {
    throw new Error("Unsupported token signing algorithm.");
  }

  const jwksResponse = await fetch(
    `https://api.workos.com/sso/jwks/${encodeURIComponent(clientId)}`,
    { headers: { Accept: "application/json" } }
  );
  if (!jwksResponse.ok) {
    throw new Error("Unable to fetch authentication public keys.");
  }

  const { keys } = await jwksResponse.json();
  if (!Array.isArray(keys) || keys.length === 0) {
    throw new Error("No signing keys available.");
  }

  const jwk = header.kid
    ? keys.find((k) => k.kid === header.kid && k.kty === "RSA")
    : keys.find((k) => k.kty === "RSA");
  if (!jwk) {
    throw new Error("Matching signing key not found.");
  }

  const publicKey = crypto.createPublicKey({ key: jwk, format: "jwk" });
  const signingInput = Buffer.from(`${parts[0]}.${parts[1]}`, "utf8");
  if (!crypto.verify("RSA-SHA256", signingInput, publicKey, signature)) {
    throw new Error("Invalid token signature.");
  }

  const nowSeconds = Math.floor(Date.now() / 1000);
  if (typeof payload.exp !== "number" || payload.exp < nowSeconds - 30) {
    throw new Error("Session token has expired.");
  }
  if (typeof payload.nbf === "number" && payload.nbf > nowSeconds + 30) {
    throw new Error("Session token is not yet valid.");
  }

  if (payload.aud) {
    const audList = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
    const clientAuds = audList.filter((a) => typeof a === "string" && a.startsWith("client_"));
    if (clientAuds.length > 0 && !clientAuds.includes(clientId)) {
      throw new Error("Token audience mismatch.");
    }
  }
  if (
    typeof payload.client_id === "string" &&
    payload.client_id.startsWith("client_") &&
    payload.client_id !== clientId
  ) {
    throw new Error("Token client mismatch.");
  }

  if (typeof payload.sub !== "string" || !/^user_[A-Za-z0-9]+$/.test(payload.sub)) {
    throw new Error("Invalid user identifier.");
  }

  return payload;
}

const ALLOWED_METADATA_KEYS = new Set([
  "tier",
  "plan",
  "membership",
  "paid",
  "is_paid",
  "premium",
  "coached",
  "is_coached",
  "coach_name",
  "coach",
  "coach_directive",
  "directive",
  "weekly_focus",
  "calories",
  "calorie_target",
  "protein",
  "protein_target",
  "steps",
  "step_target",
  "whatsapp",
  "coach_whatsapp",
  "plan_ready",
  "blood_report_confirmed",
]);

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const authHeader = req.headers.authorization || "";
  const match = authHeader.match(/^Bearer\s+([A-Za-z0-9\-._~+/]+=*)$/i);
  if (!match) {
    return res.status(401).json({ error: "Missing Authorization bearer token." });
  }

  const configuredClientId = String(process.env.WORKOS_CLIENT_ID || "").trim();
  const callerClientId = String(req.headers["x-workos-client-id"] || "").trim();
  if (configuredClientId && callerClientId && callerClientId !== configuredClientId) {
    return res.status(401).json({ error: "WorkOS client_id mismatch." });
  }
  const clientId = configuredClientId || callerClientId;
  if (!/^client_[A-Za-z0-9]{10,48}$/.test(clientId)) {
    return res.status(400).json({ error: "Invalid WorkOS client_id." });
  }

  let claims;
  try {
    claims = await verifyWorkOSAccessToken(match[1], clientId);
  } catch (err) {
    return res.status(401).json({ error: err.message || "Unauthorized." });
  }

  const apiKey = (process.env.WORKOS_API_KEY || "").trim();
  if (!apiKey) {
    return res.status(200).json({ configured: false, metadata: null });
  }

  const userResp = await fetch(
    `https://api.workos.com/user_management/users/${encodeURIComponent(claims.sub)}`,
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        Accept: "application/json",
        "User-Agent": "CertainHealthProfileSync/1.0",
      },
    }
  );
  if (!userResp.ok) {
    return res.status(502).json({ error: "Could not fetch user profile." });
  }

  const user = await userResp.json();
  const rawMeta = user.metadata && typeof user.metadata === "object" ? user.metadata : {};
  const filtered = {};
  for (const [k, v] of Object.entries(rawMeta)) {
    if (ALLOWED_METADATA_KEYS.has(k.toLowerCase()) && v != null) {
      filtered[k] = String(v);
    }
  }

  return res.status(200).json({
    configured: true,
    external_id: user.external_id || null,
    metadata: filtered,
  });
}
