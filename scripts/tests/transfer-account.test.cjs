/* global __dirname */
// Pagar con transferencia en la ficha (Parco y Jev, 17 dic 2026): la cuenta se valida y se escribe
// como la imprime el banco; el banco sale de la CLABE y nunca se pregunta.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');

const root = path.resolve(__dirname, '../..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

function load() {
  const code = ts.transpileModule(read('lib/transfer-account.ts'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const module = { exports: {} };
  new Function('module', 'exports', code)(module, module.exports);
  return module.exports;
}

test('a CLABE and a card are checked by their own control digit', () => {
  const { accountIsValid, accountKind, cleanAccount } = load();
  assert.equal(cleanAccount('012 180 01234567890 9'), '012180012345678909');
  assert.equal(accountKind('012180012345678909'), 'clabe');
  assert.equal(accountIsValid('012180012345678909'), true);
  assert.equal(accountIsValid('012180012345678908'), false, 'a misread last digit is caught');
  assert.equal(accountKind('4152313800001237'), 'tarjeta');
  assert.equal(accountIsValid('4152313800001237'), true);
  assert.equal(accountIsValid('4152313800001234'), false);
  assert.equal(accountIsValid('12345'), false);
});

test('the bank comes from the CLABE and the number is grouped like the bank prints it', () => {
  const { accountLabel, formatAccount, bankFromClabe } = load();
  assert.equal(bankFromClabe('012180012345678909'), 'BBVA');
  assert.equal(accountLabel('012180012345678909'), 'CLABE · BBVA');
  assert.equal(accountLabel('999180012345678909'), 'CLABE', 'an unknown bank says only CLABE');
  assert.equal(accountLabel('4152313800001237'), 'Tarjeta');
  const { transferHeading } = load();
  assert.equal(transferHeading('072180002345678904'), 'Transferencia · CLABE Banorte');
  assert.equal(transferHeading('999180012345678909'), 'Transferencia · CLABE');
  assert.equal(transferHeading('4152313800001237'), 'Transferencia a tarjeta');
  assert.equal(formatAccount('012180012345678909'), '012 180 01234567890 9');
  assert.equal(formatAccount('4152313800001237'), '4152 3138 0000 1237');
  assert.equal(formatAccount('0121'), '012 1', 'a CLABE being typed groups as a CLABE');
});

function loadSummary() {
  const code = ts.transpileModule(read('lib/payment-summary.ts'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const module = { exports: {} };
  new Function('module', 'exports', code)(module, module.exports);
  return module.exports;
}

test('the ficha says payments in words and takes cash for granted', () => {
  const { paymentSummary, paymentsSpoken } = loadSummary();
  const label = (payments, account = false) => paymentSummary(payments, account)?.label ?? null;
  assert.equal(label(['Efectivo']), 'Solo efectivo');
  assert.equal(label(['Efectivo', 'Tarjeta']), 'Tarjeta');
  assert.equal(label(['Efectivo', 'Tarjeta', 'Transferencia']), 'Tarjeta y transferencia');
  assert.equal(label(['Efectivo', 'Transferencia']), 'Transferencia');
  assert.equal(label(['Efectivo', 'Tarjeta', 'Transferencia'], true), 'Tarjeta y transferencia', 'with an account it names the same methods; the arrow says it opens');
  assert.equal(label(['Efectivo', 'Transferencia'], true), 'Transferencia');
  assert.equal(paymentSummary(['Efectivo', 'Transferencia'], true).opensAccount, true);
  assert.equal(paymentSummary(['Efectivo', 'Transferencia'], false).opensAccount, false, 'without an account there is nothing to open');
  assert.equal(paymentSummary(['Efectivo', 'Tarjeta'], false).opensAccount, false);
  assert.equal(label(['Tarjeta']), 'Tarjeta', 'never «Sin efectivo»: a missing cash mark is usually forgotten');
  assert.equal(label([]), null);
  assert.equal(paymentsSpoken(['Efectivo', 'Tarjeta', 'Transferencia']), 'Acepta efectivo, tarjeta y transferencia');
});

test('«Transferencia ⌄» in the data row unfolds the account in place, like the hours', () => {
  const ficha = read('app/patio/[id].tsx');
  assert.match(ficha, /factColumnPayments: \{ justifyContent: 'flex-start', paddingHorizontal: 8 \}/, 'the word starts where lib/facts-row.ts centers it and the arrow hangs after it (Parco, 23 dic 2026)');
  assert.doesNotMatch(read('lib/payment-summary.ts'), /label: [^}]*Transferir/, 'the row names the method; «Copiar» is the only action');
  assert.match(ficha, /paymentSummary\(patio\.payments, hasTransfer\)/);
  assert.match(ficha, /setShowSchedule\(false\); setShowTransfer/, 'opening one closes the other');
  assert.match(ficha, /showTransfer && hasTransfer && \(\s*<TransferAccountPanel/);
  assert.doesNotMatch(ficha, />Transferir</, '«Transferir» lives in the data row, not by WhatsApp');
  assert.doesNotMatch(ficha, /PAYMENT_ORDER/, 'the payment icons are gone');
  assert.doesNotMatch(read('components/foodie-filter-bar.tsx'), /'Efectivo'/, 'no cash filter: everyone takes cash');
  const box = read('components/transfer-account-box.tsx');
  assert.match(box, /tone="neutral"/, 'Copiar is the gray button, never a second orange');
  assert.match(box, /adjustsFontSizeToFit/, 'the number never breaks across lines');
  assert.match(box, /Haptics/);
  const server = read('supabase/migrations/20261217140000_pagar_con_transferencia.sql');
  assert.match(server, /transfer_cuenta/);
  assert.match(server, /grant select \(transfer_cuenta, transfer_titular\)/);
});

// Auditoría del 28 dic 2026 (M4): la lista de cuentas de todos los negocios no se puede bajar.
test('the account is asked for one business at a time, only when it is opened', () => {
  const server = read('supabase/migrations/20261228150000_seguridad_visitas_clabe.sql');
  assert.match(server, /revoke select \(transfer_cuenta, transfer_titular\) on public\.negocios from public, anon, authenticated/);
  assert.match(server, /function public\.patio_transfer_account\(target uuid\)/);
  assert.doesNotMatch(read('lib/patios.ts'), /select\([^)]*transfer_(cuenta|titular)/);
  assert.match(read('components/transfer-account-box.tsx'), /<RetryLine text="No pudimos cargar la cuenta"/);
});
