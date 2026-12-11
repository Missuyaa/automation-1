import "dotenv/config";
import { exec } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { google } from "googleapis";

// Minimum required YouTube scopes for upload + caption upload + playlist management + deletion
const SCOPES = [
  "https://www.googleapis.com/auth/youtube.upload",
  "https://www.googleapis.com/auth/youtube",
  "https://www.googleapis.com/auth/youtube.force-ssl",
];

interface ClientSecrets {
  installed?: {
    client_id: string;
    client_secret: string;
    redirect_uris?: string[];
  };
  web?: {
    client_id: string;
    client_secret: string;
  };
}

export function getSecretsPath(): string {
  return path.resolve(
    process.cwd(),
    process.env.YOUTUBE_CLIENT_SECRETS_PATH || "./credentials/youtube-client-secret.json"
  );
}

export function getTokenPath(): string {
  return path.resolve(
    process.cwd(),
    process.env.YOUTUBE_TOKEN_PATH || "./credentials/youtube-token.json"
  );
}

export function createOAuthClient(redirectUri = "http://127.0.0.1:42813/oauth2callback") {
  const secretsPath = getSecretsPath();
  if (!fs.existsSync(secretsPath)) {
    throw new Error(
      `Missing YouTube OAuth Desktop App client secrets file at: ${secretsPath}`
    );
  }
  const raw = JSON.parse(fs.readFileSync(secretsPath, "utf-8")) as ClientSecrets;
  const creds = raw.installed;
  if (!creds?.client_id || !creds?.client_secret) {
    throw new Error(
      `Invalid or non-Desktop App OAuth client secrets in ${secretsPath} (expected 'installed' object).`
    );
  }
  return new google.auth.OAuth2(creds.client_id, creds.client_secret, redirectUri);
}

function generatePkcePair(): { codeVerifier: string; codeChallenge: string } {
  const codeVerifier = crypto.randomBytes(32).toString("base64url");
  const codeChallenge = crypto
    .createHash("sha256")
    .update(codeVerifier)
    .digest("base64url");
  return { codeVerifier, codeChallenge };
}

export async function verifyChannel(oauth2Client: ReturnType<typeof createOAuthClient>) {
  const youtube = google.youtube({ version: "v3", auth: oauth2Client });
  const channelRes = await youtube.channels.list({ part: ["snippet"], mine: true });
  const channel = channelRes.data.items?.[0];
  if (!channel?.id) {
    throw new Error("Could not retrieve authenticated YouTube channel.");
  }
  const expectedId = process.env.YOUTUBE_EXPECTED_CHANNEL_ID?.trim();
  if (expectedId && channel.id !== expectedId) {
    throw new Error(
      `YouTube Channel Mismatch! Authenticated=${channel.id} (${channel.snippet?.title}), Expected=${expectedId}. Stopping to prevent wrong-channel upload.`
    );
  }
  return { id: channel.id, title: channel.snippet?.title || "Unknown Channel" };
}

export async function authorizeInteractive(): Promise<void> {
  const port = 42813;
  const redirectUri = `http://127.0.0.1:${port}/oauth2callback`;
  const oauth2Client = createOAuthClient(redirectUri);
  const tokenPath = getTokenPath();

  // Persist refreshed access tokens automatically
  oauth2Client.on("tokens", (newTokens) => {
    const existing = fs.existsSync(tokenPath)
      ? JSON.parse(fs.readFileSync(tokenPath, "utf-8"))
      : {};
    fs.writeFileSync(
      tokenPath,
      JSON.stringify({ ...existing, ...newTokens }, null, 2)
    );
  });

  if (fs.existsSync(tokenPath)) {
    const existing = JSON.parse(fs.readFileSync(tokenPath, "utf-8"));
    const scopeStr = String(existing.scope || "");
    const hasCaptionScope = scopeStr.includes("youtube.force-ssl");
    if (existing.refresh_token && hasCaptionScope) {
      oauth2Client.setCredentials(existing);
      const ch = await verifyChannel(oauth2Client);
      console.log(`✅ Existing OAuth token valid for channel: ${ch.title} (${ch.id})`);
      return;
    }
    if (!hasCaptionScope) {
      console.log("🔐 Existing OAuth token lacks caption scope (youtube.force-ssl). Re-authorizing...");
    }
  }

  const state = crypto.randomBytes(24).toString("hex");
  const { codeVerifier, codeChallenge } = generatePkcePair();

  const authUrl = oauth2Client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: SCOPES,
    state,
    code_challenge: codeChallenge,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    code_challenge_method: "S256" as any,
  });

  console.log("🔐 Opening browser for Google OAuth 2.0 consent (PKCE + state)...");
  console.log(`   Authorization URL: ${authUrl}\n`);

  const openCmd =
    process.platform === "win32"
      ? `start "" "${authUrl}"`
      : process.platform === "darwin"
      ? `open "${authUrl}"`
      : `xdg-open "${authUrl}"`;
  exec(openCmd);

  const code = await new Promise<string>((resolve, reject) => {
    const server = http.createServer((req, res) => {
      if (!req.url?.startsWith("/oauth2callback")) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      const url = new URL(req.url, `http://127.0.0.1:${port}`);
      const returnedState = url.searchParams.get("state");
      const authCode = url.searchParams.get("code");
      const err = url.searchParams.get("error");

      if (!authCode && !err) {
        res.writeHead(400);
        res.end("Missing authorization parameters.");
        return;
      }

      if (returnedState !== state) {
        res.writeHead(400, { "Content-Type": "text/html" });
        res.end("<h1>OAuth State Mismatch</h1><p>Possible CSRF attempt. Please retry.</p>");
        server.close();
        reject(new Error("OAuth state validation failed."));
        return;
      }

      if (err) {
        res.writeHead(400, { "Content-Type": "text/html" });
        res.end(`<h1>Authorization failed: ${err}</h1>`);
        server.close();
        reject(new Error(`OAuth error: ${err}`));
        return;
      }

      if (authCode) {
        res.writeHead(200, { "Content-Type": "text/html" });
        res.end(
          "<h1>Authorization successful!</h1><p>You can close this browser tab and return to Antigravity.</p>"
        );
        server.close();
        resolve(authCode);
      }
    });
    server.listen(port, "127.0.0.1");
  });

  const { tokens } = await oauth2Client.getToken({
    code,
    codeVerifier,
    redirect_uri: redirectUri,
  });
  oauth2Client.setCredentials(tokens);

  fs.mkdirSync(path.dirname(tokenPath), { recursive: true });
  fs.writeFileSync(tokenPath, JSON.stringify(tokens, null, 2));
  console.log(`✅ OAuth tokens saved securely to ${tokenPath}`);

  const ch = await verifyChannel(oauth2Client);
  console.log(`📺 Verified destination channel: ${ch.title} (${ch.id})`);
}

if (
  import.meta.url === `file://${process.argv[1].replace(/\\/g, "/")}` ||
  process.argv[1]?.endsWith("youtube-auth.ts")
) {
  authorizeInteractive().catch((err) => {
    console.error("❌ YouTube OAuth failed:", err.message);
    process.exit(1);
  });
}
