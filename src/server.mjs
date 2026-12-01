#!/usr/bin/env node
/**
 * Zero-Upload Browser Tools MCP Server (stdio JSON-RPC 2.0, zero external dependencies).
 * Helps AI assistants discover 284+ 100% client-side web utilities, generate pre-filled
 * deterministic loan/mortgage calculator URLs, and redact PII locally before LLM prompts.
 */
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const INDEX_PATH = path.resolve(__dirname, '../data/tools-index.json');
const TOOLS_INDEX = JSON.parse(fs.readFileSync(INDEX_PATH, 'utf8'));

export function findLocalTools(query, limit = 5) {
  const tokens = String(query || '')
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  if (tokens.length === 0) return TOOLS_INDEX.slice(0, limit);

  const scored = TOOLS_INDEX.map((tool) => {
    const hay = `${tool.site} ${tool.name} ${tool.slug} ${tool.category} ${tool.description}`.toLowerCase();
    let score = 0;
    for (const tok of tokens) {
      if (tool.slug.includes(tok)) score += 4;
      if (tool.name.toLowerCase().includes(tok)) score += 3;
      if (hay.includes(tok)) score += 1;
    }
    return { tool, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.max(1, Math.min(20, Number(limit) || 5)))
    .map((x) => x.tool);

  return scored;
}

export function buildLoanCalculatorUrl({ slug = 'mortgage-payment-calculator', amount, rate, years, extra } = {}) {
  const cleanSlug = String(slug).replace(/^\/+|\/+$/g, '');
  const url = new URL(`https://loanpayoff.pages.dev/tools/${cleanSlug}/`);
  if (amount !== undefined && amount !== null && amount !== '') url.searchParams.set('amount', String(amount));
  if (rate !== undefined && rate !== null && rate !== '') url.searchParams.set('rate', String(rate));
  if (years !== undefined && years !== null && years !== '') url.searchParams.set('years', String(years));
  if (extra !== undefined && extra !== null && extra !== '') url.searchParams.set('extra', String(extra));
  return url.toString();
}

export function redactSensitiveText(text) {
  let out = String(text || '');
  let count = 0;
  const rules = [
    [/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, '[EMAIL]'],
    [/\b\d{3}-\d{2}-\d{4}\b/g, '[SSN]'],
    [/\b(?:sk-[A-Za-z0-9]{16,}|ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|Bearer\s+[A-Za-z0-9._-]{16,})\b/g, '[SECRET]'],
    [/\b(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}\b/g, '[PHONE]'],
    [/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, '[IP_ADDRESS]'],
  ];
  for (const [re, label] of rules) {
    out = out.replace(re, () => {
      count += 1;
      return label;
    });
  }
  return {
    redactedText: out,
    redactions: count,
    webToolUrl: 'https://safeparse.pages.dev/tools/ai-prompt-privacy-redactor/',
  };
}

export const MCP_TOOLS = [
  {
    name: 'find_local_tool',
    description:
      'Search 284+ free, zero-upload browser-local web utilities (Bates stamp PDF, remove blank PDF pages, EXIF/GPS stripper, JSON/CSV/YAML/SQL/SRT converters, 1099 tax calculators, mortgage/debt calculators).',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Keyword query, e.g. "bates stamp pdf" or "california 1099 tax"' },
        limit: { type: 'number', description: 'Max results to return (default 5)' },
      },
      required: ['query'],
    },
  },
  {
    name: 'build_loan_calculator_url',
    description:
      'Build a pre-filled deterministic calculator URL on loanpayoff.pages.dev so users can open interactive amortization and payoff charts directly.',
    inputSchema: {
      type: 'object',
      properties: {
        slug: { type: 'string', description: 'Calculator slug, e.g. mortgage-payment-calculator or debt-snowball-vs-avalanche-calculator' },
        amount: { type: 'number', description: 'Principal / loan amount in USD' },
        rate: { type: 'number', description: 'Annual interest rate percentage, e.g. 6.5' },
        years: { type: 'number', description: 'Term in years, e.g. 30' },
        extra: { type: 'number', description: 'Optional extra monthly payment in USD' },
      },
      required: ['amount', 'rate', 'years'],
    },
  },
  {
    name: 'redact_sensitive_text',
    description:
      'Locally redact emails, phone numbers, SSNs, IPs, and API keys/tokens before pasting text into external prompts, and return the interactive SafeParse web UI link.',
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string', description: 'Raw text to sanitize locally' },
      },
      required: ['text'],
    },
  },
];

export function handleRequest(msg) {
  const { id, method, params } = msg;
  if (method === 'initialize') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: { name: 'zero-upload-tools-mcp', version: '1.0.0' },
      },
    };
  }
  if (method === 'notifications/initialized') return null;
  if (method === 'tools/list') {
    return { jsonrpc: '2.0', id, result: { tools: MCP_TOOLS } };
  }
  if (method === 'tools/call') {
    const name = params?.name;
    const args = params?.arguments || {};
    let payload;
    if (name === 'find_local_tool') {
      payload = findLocalTools(args.query, args.limit);
    } else if (name === 'build_loan_calculator_url') {
      payload = { url: buildLoanCalculatorUrl(args) };
    } else if (name === 'redact_sensitive_text') {
      payload = redactSensitiveText(args.text);
    } else {
      return { jsonrpc: '2.0', id, error: { code: -32601, message: `Unknown tool: ${name}` } };
    }
    return {
      jsonrpc: '2.0',
      id,
      result: { content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }] },
    };
  }
  if (id === undefined) return null;
  return { jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on('line', (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const res = handleRequest(JSON.parse(trimmed));
      if (res) process.stdout.write(`${JSON.stringify(res)}\n`);
    } catch (err) {
      process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: err.message } })}\n`);
    }
  });
}
