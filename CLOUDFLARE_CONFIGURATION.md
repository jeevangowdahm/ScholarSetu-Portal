# ScholarSetu AI — Cloudflare Edge Architecture & Configuration

## 1. Cloudflare Account & Edge Topology

- **Account Holder:** Jeevangowdahm6@gmail.com
- **Account ID:** `0a237a09a9b1bc9e625fc6a8082ae5ba` (Authenticated via Cloudflare MCP API)
- **Active Edge Ingress:** Cloudflare Quick Tunnel (`cloudflared`)
- **Active Public URL:** `https://cho-mount-discretion-buildings.trycloudflare.com`
- **Internal Target:** `http://localhost:5173` (Vite Frontend with FastAPI reverse proxy on `/api`)

---

## 2. Edge Security & Protection Architecture

### 2.1 Web Application Firewall (WAF) & DDoS Mitigation
1. **Layer 7 DDoS Shielding:** Cloudflare Edge terminates all external TLS handshakes using HTTP/2 and HTTP/3 (QUIC), absorbing SYN floods, UDP amplification, and layer 7 volumetric attacks before traffic touches origin ports.
2. **Managed Rulesets:**
   - SQLi (SQL Injection) inspection on query strings and JSON payloads.
   - XSS (Cross-Site Scripting) filtering on user-submitted scholarship notes and application forms.
   - RCE & Path Traversal mitigation protecting file preview endpoints (`/api/v1/vault/documents/...`).

### 2.2 Cloudflare Turnstile (Privacy-First Human Verification)
- **Front-end Widget:** Non-intrusive Turnstile challenge rendered during registration and critical actions.
- **Server-Side Verification (`siteverify`):**
  - Endpoint: `https://challenges.cloudflare.com/turnstile/v0/siteverify`
  - Implementation: [backend/app/security/turnstile.py](file:///C:/scholarship/backend/app/security/turnstile.py)
  - Security checks: Token signature, remote client IP, timestamp freshness, and secret key validation.

### 2.3 Edge Caching vs. Private Data Isolation
To prevent sensitive data leakage while accelerating static delivery:

| Asset Type | Route Pattern | Cache Policy | Edge Directive |
|---|---|---|---|
| **Static Assets** | `/assets/*`, `/images/*`, `/videos/*` | `Cache-Control: public, max-age=31536000, immutable` | Cached on Cloudflare CDN Edge nodes globally |
| **API Catalog** | `/api/v1/schemes/filter-options` | `Cache-Control: public, max-age=3600, s-maxage=86400` | Edge cached with automatic invalidation on catalog update |
| **Student Auth** | `/api/v1/auth/*` | `Cache-Control: no-store, no-cache, must-revalidate, private` | **Bypass Cache (Never Stored on Edge)** |
| **Vault Files** | `/api/v1/vault/documents/*` | `Cache-Control: private, no-store, max-age=0` | **Bypass Cache (Direct Stream from Cipher Storage)** |
| **Applications** | `/api/v1/applications/*` | `Cache-Control: private, no-store, must-revalidate` | **Bypass Cache (Strict Per-User Authorization)** |

---

## 3. Tunnel Configuration (`cloudflared`)

The running daemon executes:
```powershell
& "C:\scholarship\tools\cloudflared.exe" tunnel --url http://localhost:5173 --http-host-header "localhost:5173"
```
Key security features:
- **No Inbound Open Ports:** Zero open router ports or static public IP requirements.
- **Outbound WireGuard/QUIC Tunnels:** Secure encrypted outbound tunnel to Cloudflare Edge PoPs.
- **Automatic TLS Provisioning:** Cloudflare Managed Let's Encrypt / Google Trust Services TLS 1.3 certificates.
