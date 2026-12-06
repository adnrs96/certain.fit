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

  const header = JSON.parse(base64UrlToBuffer(parts[0]).toString("utf8"));
  const payload = JSON.parse(base64UrlToBuffer(parts[1]).toString("utf8"));
  const signature = base64UrlToBuffer(parts[2]);

  if (header.alg !== "RS256") {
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

  const jwk =
    (header.kid && keys.find((k) => k.kid === header.kid && k.kty === "RSA")) ||
    keys.find((k) => k.kty === "RSA");
  if (!jwk) {
    throw new Error("Matching signing key not found.");
  }

  const publicKey = crypto.createPublicKey({ key: jwk, format: "jwk" });
  const signingInput = Buffer.from(`${parts[0]}.${parts[1]}`, "utf8");
  const valid = crypto.verify("RSA-SHA256", signingInput, publicKey, signature);
  if (!valid) {
    throw new Error("Invalid token signature.");
  }

  const nowSeconds = Math.floor(Date.now() / 1000);
  if (typeof payload.exp === "number" && payload.exp < nowSeconds - 30) {
    throw new Error("Session token has expired. Please sign in again.");
  }

  if (typeof payload.sub !== "string" || !/^user_[A-Za-z0-9]+$/.test(payload.sub)) {
    throw new Error("Invalid user identifier in token.");
  }

  return payload;
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const authHeader = req.headers.authorization || "";
  const match = authHeader.match(/^Bearer\s+([A-Za-z0-9\-._~+/]+=*)$/i);
  if (!match) {
    return res.status(401).json({ error: "Missing Authorization bearer token." });
  }

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const clientId = String(body.client_id || process.env.WORKOS_CLIENT_ID || "").trim();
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
  if (apiKey) {
    const deleteResp = await fetch(
      `https://api.workos.com/user_management/users/${encodeURIComponent(claims.sub)}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "User-Agent": "CertainHealthAccountDeletion/1.0",
        },
      }
    );
    if (!deleteResp.ok && deleteResp.status !== 404) {
      return res.status(502).json({ error: "Could not complete cloud account deletion. Please try again." });
    }
    return res.status(200).json({ deleted: true, cloudDeleted: true });
  }

  return res.status(200).json({ deleted: true, cloudDeleted: false });
}
