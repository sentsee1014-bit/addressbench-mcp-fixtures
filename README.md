# AddressBench MCP & Deterministic CI Address Fixtures

[![Remote MCP](https://img.shields.io/badge/MCP-Streamable%20HTTP-2563eb)](https://mcp.addressbench.com/.well-known/mcp.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)
[![Zero Real PII](https://img.shields.io/badge/PII-Zero%20Real%20Data-0f766e)](https://addressbench.com/methodology/)

Deterministic, regulator-safe synthetic address fixture packs (JSON + Excel-safe CSV) and 1-command Remote MCP configuration for **Playwright, Cypress, Stripe/Avalara checkout QA, and AI coding agents** — powered by [AddressBench](https://addressbench.com/).

## Why This Repo Exists

Random address generators (including default `faker.location`) frequently emit **geographically mismatched city/state/ZIP/area-code tuples**, strip leading zeros in Northeast US ZIP codes (`03101` → `3101`) when exported to CSV/Excel, or collide with real people's phone numbers and residential streets.

Every fixture in this repository and from the [AddressBench Remote MCP Server](https://mcp.addressbench.com/.well-known/mcp.json):
- **Passes strict postal + NANP area-code cross-checks** (e.g., `Wilmington, DE 19801` + `(302)`, `Portland, OR 97204` + `(503)`, `Manchester, NH 03101` + `(603)`).
- **Uses regulator-reserved test telecom ranges only** (NANP `555-0100–0199`, UK Ofcom `01632 960xxx`, DE Bundesnetzagentur `030 23125xxx`, AU ACMA `0491 570 xxx`) and RFC 2606 email domains (`example.com`, `example.org`, `example.net`).
- **Preserves leading-zero ZIP codes in CSV** via UTF-8 BOM + Excel-safe formula quoting (`="03101"`, `="02108"`).
- **Supports deterministic seeds** so CI failures reproduce identically on every developer machine.

## 1-Command Remote MCP Setup (Zero API Key)

Connect any Streamable HTTP MCP client directly to `https://mcp.addressbench.com/mcp`:

```json
{
  "mcpServers": {
    "addressbench": {
      "url": "https://mcp.addressbench.com/mcp"
    }
  }
}
```

### Exposed MCP Tools
1. `generate_synthetic_test_address` — Deterministic QA address for `US`, `TW`, `JP`, `UK`, `DE`, `CA`, `AU` with `tax_free_only` toggle (`DE`, `OR`, `NH`, `MT`, `AK`) and reproducible `seed`.
2. `validate_postal_format` — Normalizes and validates postal codes across `US`, `TW`, `JP`, `UK`/`GB`, `DE`, `CA`, `AU` plus no-postal-code markets `HK` and `AE` (Unicode NFKC normalization + leading-zero hints).
3. `generate_qa_dataset` — Generates 1–50 deterministic rows in JSON or Excel-safe CSV.

## Included Fixture Packs

| File | Coverage | Primary QA Scenarios |
|---|---|---|
| [`fixtures/us-tax-free-states.json`](./fixtures/us-tax-free-states.json) | All 5 US 0% statewide sales-tax states (`DE`, `OR`, `NH`, `MT`, `AK`) + 2 taxable controls (`MA` leading-zero, `TX`) | Stripe Tax / Avalara 0% tax assertions, state-vs-local caveat testing (Anchorage vs Juneau, Billings vs Big Sky) |
| [`fixtures/us-tax-free-states.csv`](./fixtures/us-tax-free-states.csv) | Same 7 deterministic US rows with UTF-8 BOM & `="03101"` quoting | Bulk CSV importer & Excel round-trip regression tests |
| [`fixtures/global-edge-cases.json`](./fixtures/global-edge-cases.json) | `US`, `JP`, `TW`, `GB`, `DE`, `AU`, `HK`, `AE` | Full-width Japanese hyphens (`〒150-0001`), Taiwan 3+3 postal codes, UK outward/inward spacing, no-postal-code markets |
| [`configs/mcp-clients.json`](./configs/mcp-clients.json) | Claude Desktop, Cursor, Antigravity, VS Code MCP snippets | Drop-in agent tool configuration |

## Live Smoke Test (Node 22+, Zero Dependencies)

```bash
node scripts/smoke-test-mcp.mjs
```

The smoke test verifies:
1. `GET https://mcp.addressbench.com/.well-known/mcp.json` returns `200` and advertises Streamable HTTP transport.
2. `POST https://mcp.addressbench.com/mcp` (`tools/list`) exposes all 3 tools.
3. Calling `generate_synthetic_test_address` twice with the same `seed` returns byte-identical deterministic output with regulator-safe phone/email compliance.

## Full Workbench & Documentation

- Interactive 24-country workbench: [addressbench.com](https://addressbench.com/)
- US 5 Tax-Free States QA matrix & caveats: [addressbench.com/tax-free-us-address/](https://addressbench.com/tax-free-us-address/)
- Synthetic test persona generator (SSA non-issuable SSN + Stripe sandbox cards): [addressbench.com/test-identity-generator/](https://addressbench.com/test-identity-generator/)
- CI / MCP integration guide: [addressbench.com/guides/faker-address-validation-failures-ci-mcp/](https://addressbench.com/guides/faker-address-validation-failures-ci-mcp/)

## License

MIT — safe for internal QA suites, open-source test harnesses, and CI pipelines. All records are 100% synthetic and non-deliverable.
