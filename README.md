[فارسی](README.fa.md) · **English**

![Animated Rahkaran ERP core exchanging requests and responses with four client APIs](docs/media/payvandgate-hero.gif)

[4K motion graphic](docs/media/payvandgate-hero-4k.mp4) · [Render source](tools/render_hero.py)

[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE) [![CI workflow](https://img.shields.io/badge/CI-workflow-grey)](.github/workflows/ci.yml) ![Style](https://img.shields.io/badge/style-ESLint-4930aa) ![Stack](https://img.shields.io/badge/stack-TypeScript%20%2F%20Java-2776ac) ![Latency](https://img.shields.io/badge/ERP_latency-not_measured-lightgrey)

# PayvandGate

An Express gateway for trusted applications that need to call Rahkaran ERP services using one sales-office account. A Java helper handles the RSA step during login. Use it for a reporting reader or a back-office integration; the upstream service, not this gateway, defines business operations.

| Capability | Behavior |
| --- | --- |
| 🔐 Session | One cookie per proxy process; simultaneous refreshes share one login. |
| 🔁 Transport | Keep-alive pools, up to 32 sockets per origin, 10 s per attempt. GET/HEAD retry selected transient failures twice with backoff and jitter. |
| 📦 Payloads | JSON requests and JSON-serialized responses. No SOAP/XML envelope processing, streaming or tenant isolation. |
| 📊 Visibility | Completion logs contain method, status and duration, not bodies or URLs. The loopback test reports one local round trip; it is not an ERP benchmark. |

```mermaid
flowchart TD
  A[Client application] --> B[PayvandGate under /api]
  B --> C[HTTP client with cached session]
  C --> D[Rahkaran system services]
  D -->|403 once| E[Shared login refresh]
  E --> F[Get session challenge]
  F --> G[Private RSA helper]
  G --> H[Submit newLogin and store cookie]
  H --> C
  D -->|Success| I[Parse upstream response]
  I --> J[Return JSON to client]
```

## Quickstart without an ERP account

With Node 20 and pnpm 9.5.0, run the loopback example and unit tests. The example starts a temporary gateway and ERP stub, calls `/api/read?limit=1`, checks the response, and closes both listeners. No `.env` or Java runtime is needed for this example.

```sh
# From the extracted project directory
cd proxy
pnpm install --frozen-lockfile
pnpm test
```

## Connect a sandbox

Upgrading an existing Compose deployment? Stop the previous stack using its original project name before starting `payvandgate`, so the loopback port is free. Existing `RAHKARAN_*` settings and `/api` paths are unchanged.

From the repository root, run `cp .env.example .env`. Set `RAHKARAN_URL` to the trusted HTTPS service base and supply `RAHKARAN_USERNAME`, `RAHKARAN_PASSWORD` and `RAHKARAN_SALES_OFFICE_ID` privately. `RSA_URL` defaults to the internal Compose service. For a standalone Node process use `proxy/.env.example` from the `proxy/` directory instead.

```sh
docker compose up --build -d
# Set ERP_READ_PATH to an approved read-only service path beginning with /.
curl --fail-with-body "http://127.0.0.1:8182/api${ERP_READ_PATH:?Set a sandbox read path}"
docker compose down
```

**Trust boundary:** The gateway does not authenticate callers. Keep the loopback binding; place authentication, TLS and a route allowlist in front of any shared deployment. The RSA helper receives sensitive query parameters: isolate its network and disable URL logging/tracing on that hop. A 403 triggers one replay even for writes; confirm upstream semantics before enabling write traffic.

## API contract

| Interface | Method and path | Input / authentication | Result |
| --- | --- | --- | --- |
| Client → gateway | Any `/api/<service-path>` | Query string and optional JSON body; no client token accepted as ERP identity. Only Accept, Content-Type and Accept-Language forwarded. | Upstream 2xx status and JSON; final upstream failure → 500; invalid JSON → 400. |
| Gateway → ERP | GET `/DSD/API/system.svc/session` | No payload | Session ID and RSA parameters on success. |
| Gateway → RSA (internal) | GET `/encrypt` | Query fields `password`, `m`, `e`; no ERP cookie | 200 with ciphertext. |
| Gateway → ERP | POST `/DSD/API/system.svc/newLogin` | JSON: `username`, encrypted `password`, `salesOfficeId`, `sessionId` | Successful login supplies `Set-Cookie` for subsequent ERP calls. |

See [contributing and release policy](CONTRIBUTING.md) and the [MIT license](LICENSE).
