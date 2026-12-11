# PayvandGate review notes

Base: `e285ccb` on `main`. Local changes only; no fork publication, remote writes, history rewrite or endpoint removal.

## Architecture findings

The original controller created one Axios instance per process, not per incoming request. It shared the instance across the ERP and RSA origins, passed through caller headers, dropped query strings, logged request bodies, and let concurrent 403 responses trigger independent logins. The revised clients use separate per-origin pools; only the ERP client holds the session cookie. Refresh coordination is process-local: deploy separate instances for separate accounts. This is an asynchronous JSON bridge, not a general SOAP or streaming proxy. No live load test or ERP service was used.

## Verification in the editing environment

- Four characterization tests passed against the original services before modifying their behavior. Seven final Node tests passed, including a real loopback HTTP request, using the host Node/Express/Axios installation, transpilation without type checking, and an isolated logger. This is **not** a pass against the repository lockfile.
- The pnpm 9.5.0 frozen install encountered registry HTTP 429. Local strict checking against host packages stopped on the two unavailable Winston packages. Locked lint, type checking and tests must run in CI; no Java compiler or Docker was available here.
- Local README links and banner SVG syntax checked. GitHub rendering, remote shields, Mermaid rendering and Compose commands were not verified. The workflow badge links to the local CI definition rather than reporting the upstream project's status. No deployment was polled for latency.
- A limited pattern scan of 36 unique blobs reachable from the cloned refs flagged 7 candidates. Earlier examples contain populated configuration fields; their validity has not been tested. Review privately, rotate any actual secrets, and coordinate any history cleanup with the maintainer. Blank examples in the working tree do not sanitize old commits. This is not a comprehensive secret audit.

Before production, verify the pinned dependencies and container images against current advisories; review caller authentication, permitted ERP routes, process-local session scope and gateway time/resource limits. Test the ERP login and the legacy 403 replay contract with a sandbox, particularly for writes. Keep credentials and helper query strings out of intermediate access logs.
