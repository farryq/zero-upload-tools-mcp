import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { buildLoanCalculatorUrl, findLocalTools, handleRequest, redactSensitiveText } from '../src/server.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const index = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../data/tools-index.json'), 'utf8'));

test('tools-index covers all 6 sites and 467 tools', () => {
  assert.equal(index.length, 467);
  const sites = new Set(index.map((t) => t.site));
  assert.deepEqual([...sites].sort(), ['1099Calc', 'ListingPix', 'LoanPayoffCalc', 'LocalBizDocs', 'NoUploadPDF', 'SafeParse']);
});

test('findLocalTools matches Bates stamp and California 1099', () => {
  const bates = findLocalTools('bates stamp pdf', 3);
  assert.ok(bates.length > 0);
  assert.ok(bates.some((t) => t.url.includes('nouploadpdf.pages.dev/tools/')));

  const tax = findLocalTools('california 1099', 3);
  assert.ok(tax.length > 0);
  assert.ok(tax.some((t) => t.url.includes('1099calc.pages.dev/tools/')));
});

test('buildLoanCalculatorUrl generates prefilled URL', () => {
  const url = buildLoanCalculatorUrl({ amount: 350000, rate: 6.5, years: 30, extra: 300 });
  assert.equal(
    url,
    'https://loanpayoff.pages.dev/tools/mortgage-payment-calculator/?amount=350000&rate=6.5&years=30&extra=300'
  );
});

test('redactSensitiveText scrubs PII locally', () => {
  const res = redactSensitiveText('Email alice@example.com, SSN 123-45-6789, IP 10.0.0.1');
  assert.equal(res.redactions, 3);
  assert.ok(!res.redactedText.includes('alice@example.com'));
  assert.ok(!res.redactedText.includes('123-45-6789'));
});

test('MCP JSON-RPC initialize and tools/list work', () => {
  const init = handleRequest({ jsonrpc: '2.0', id: 1, method: 'initialize' });
  assert.equal(init.result.serverInfo.name, 'zero-upload-tools-mcp');
  const list = handleRequest({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
  assert.equal(list.result.tools.length, 3);
});
