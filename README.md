<a href="https://blackcat.co.ke" title="Njagi Muriithi // BlackCat Signal Commons">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/header-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="./assets/header-light.svg">
    <img alt="Njagi Muriithi (m0th3rch1p) — Full-Stack Systems Engineer & Cloud Architect in Nairobi, Kenya" src="./assets/header-dark.svg" width="100%">
  </picture>
</a>

Full-stack systems engineer and cloud architect based in **Nairobi, Kenya**. 10+ years moving from Cisco/MikroTik routing and Linux racks to cloud architecture, M-Pesa payment pipelines, and offline-first software built for real-world power and connectivity constraints.

Home base is **[blackcat.co.ke](https://blackcat.co.ke)** — running on one 939 MB Linux VPS, one SQLite WAL file, and Cloudflare. No multi-region failover theater.

### Selected Systems

| System | Scope | Architecture |
| :--- | :--- | :--- |
| **[BlackCat Signal Commons](https://blackcat.co.ke)** | Engineering lab, shared 4×16 WebAudio sequencer arena & living books | Single 939 MB VPS · SQLite WAL · SSE · procedural 2D canvas · stateless MCP server (`/api/mcp`) |
| **[Maweng](https://maweng.co.ke)** *(formerly Pesanalysis · [gateway](https://github.com/m0th3rch1p/maweng-truemarkets))* | Offline-first Kenyan mobile-money ledger (M-Pesa, Airtel Money, Fuliza, chamas) | On-device SMS & PDF parsing · encrypted SQLCipher · deterministic TypeScript core · Kotlin/Android · Cloudflare Durable Objects |
| **PropOps** | Residential property & letting operations (~280-unit complex) | Single Go binary · WhatsApp tenant intake · idempotent M-Pesa Daraja C2B/STK reconciliation |
| **Medhi** | Data-sovereign clinic triage | Deterministic 19-category red-flag rules engine · Kenya-hosted VPS · PHI isolated from LLMs |
| **AgriFusion** | Offline soil advisory & fertilizer dosage engine | Local TypeScript QUEFTS port · read-only PostgreSQL + RLS · strict number-grounding checks |

### Field Notes & Boundaries

Production write-ups live on **[blackcat.co.ke](https://blackcat.co.ke)**:

- **FN-01 · The Zero-Asset Budget** — Zero stock photos, zero WebGL, idle-halted 2D canvas, native scrolling. *(Even this profile banner dropped from 6.26 MB of GIF-in-SVG to ~14 KB of hand-coded vectors.)*
- **FN-02 · One 939 MB VPS, One SQLite File, Zero Theater** — One Go or Node binary behind SQLite or Postgres beats a microservice mesh nobody has the headcount to operate. If a spreadsheet or off-the-shelf SaaS solves it faster, ship that instead.
- **FN-03 · Deterministic Cores, Leashed AI** — Pure math and finite-state machines own ledgers, dosages, and clinical triage. Models stay behind strict guardrails with zero direct write access to source-of-truth state.

### Toolbox

| Layer | Stack |
| :--- | :--- |
| **Backend & Data** | Go · Node.js · PostgreSQL · SQLite / SQLCipher · Cloudflare Durable Objects · M-Pesa / Daraja |
| **Product & Edge** | TypeScript · Kotlin / Android · React · Vue · PWAs · WebAudio / 2D Canvas |
| **Infra & Cloud** | Linux · Docker · Cloudflare · AWS · Azure · Oracle Cloud · Kubernetes *(only when earned)* |
| **Networks & Iron** | Cisco · MikroTik · Fortinet · Sophos · VLAN / VPN |

### Talk to the Site

`blackcat.co.ke` speaks content negotiation and stateless JSON-RPC 2.0 MCP out of the box:

```bash
# Pull the clean, boilerplate-free Markdown dossier
curl -H "Accept: text/markdown" https://blackcat.co.ke

# Or inspect the live MCP toolset (get_dossier, arena_flip, pet_cat, place_hype_buzzword...)
curl -s -X POST https://blackcat.co.ke/api/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

---

**[blackcat.co.ke](https://blackcat.co.ke)** · **[maweng.co.ke](https://maweng.co.ke)** · **[njagi@blackcat.co.ke](mailto:njagi@blackcat.co.ke)**

<sub>Header telemetry refreshes daily at 07:00 EAT via a zero-dependency Node script and GitHub Actions.</sub>
