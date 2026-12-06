# Zero-Upload Browser Tools & MCP Directory

A lightweight, zero-dependency **Model Context Protocol (MCP)** server and open directory of **467+ free, 100% browser-local web utilities** across 6 privacy-first static sites — zero server uploads, zero signups, and machine-readable `/llms.txt` endpoints for AI discovery.

**Live Searchable Portal:** https://farryq.github.io/zero-upload-tools-mcp/

## Live Privacy-First Tool Suites

| Suite | Tools | Focus | Live URL | `llms.txt` |
|---|---:|---|---|---|
| **NoUploadPDF** | 82 | Client-side PDF merge, split, compress, redact, Bates stamp, remove blank pages, sign (PDF.js / pdf-lib) | https://nouploadpdf.pages.dev/ | https://nouploadpdf.pages.dev/llms.txt |
| **SafeParse** | 71 | Redact emails/SSNs/API keys before pasting to AI + local JSON/CSV/YAML/XML/SQL/SRT/JWT conversion | https://safeparse.pages.dev/ | https://safeparse.pages.dev/llms.txt |
| **1099Calc** | 117 | Deterministic 2025/2026 US 1099, self-employment tax, QBI, quarterly estimated tax & 50-state calculators | https://1099calc.pages.dev/ | https://1099calc.pages.dev/llms.txt |
| **LoanPayoffCalc** | 68 | Deterministic US mortgage, refinance, debt snowball/avalanche, auto/student loan & 401(k) calculators with URL prefill | https://loanpayoff.pages.dev/ | https://loanpayoff.pages.dev/llms.txt |
| **LocalBizDocs** | 40 | Browser-local B2B invoices, quotes, contracts, NDAs, and privacy/terms policy generators (print to PDF) | https://localbizdocs.pages.dev/ | https://localbizdocs.pages.dev/llms.txt |
| **ListingPix** | 89 | Browser-local EXIF/GPS stripper, watermark tool, marketplace image resizers (Etsy, Poshmark, Zillow, Airbnb, MLS) | https://listingpix-app.pages.dev/ | https://listingpix-app.pages.dev/llms.txt |

## Why Browser-Local Tools Complement AI

- **Zero-upload privacy:** Sensitive PDFs, tax numbers, listing photos, and customer logs stay inside the user's browser (`File API` / `Canvas` / `WebCrypto`).
- **Deterministic math:** Financial and tax calculations run with exact client-side formulas instead of LLM arithmetic guesses.
- **Deep-link URL prefill for AI assistants:** Link users directly to pre-filled calculations, e.g.:
  `https://loanpayoff.pages.dev/tools/mortgage-payment-calculator/?amount=350000&rate=6.5&years=30&extra=300`

## MCP Server Quick Start (Zero Dependencies, Node 18+)

```json
{
  "mcpServers": {
    "zero-upload-tools": {
      "command": "node",
      "args": ["/path/to/zero-upload-tools-mcp/src/server.mjs"]
    }
  }
}
```

### Exposed MCP Tools
1. `find_local_tool(query, limit)` — Searches all 467 indexed browser-local utilities and returns direct URLs.
2. `build_loan_calculator_url(slug, amount, rate, years, extra)` — Generates pre-filled `loanpayoff.pages.dev` links.
3. `redact_sensitive_text(text)` — Redacts emails, phones, SSNs, IPs, and API keys locally and links to the interactive SafeParse UI.

## Glama MCP Listing

[![zero-upload-tools MCP server](https://glama.ai/mcp/servers/farryq/zero-upload-tools-mcp/badge)](https://glama.ai/mcp/servers/farryq/zero-upload-tools-mcp)

You can browse all 3 tools, inspect the quality score, and test the server online using [MCP Inspector](https://glama.ai/mcp/inspector) on the [Glama MCP Server listing](https://glama.ai/mcp/servers/farryq/zero-upload-tools-mcp).

## License

MIT
