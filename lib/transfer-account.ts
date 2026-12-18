// La cuenta para pagar por transferencia (Parco y Jev, 17 dic 2026): la CLABE o la tarjeta que el
// negocio decide poner en su ficha, para que sus clientes la copien de un toque en lugar del
// papelito. El banco no se pregunta: sale de los tres primeros dígitos de la CLABE.

export type TransferAccountKind = 'clabe' | 'tarjeta';

/** Solo los dígitos, hasta 18. */
export function cleanAccount(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, 18);
}

export function accountKind(account: string): TransferAccountKind | null {
  if (/^\d{18}$/.test(account)) return 'clabe';
  if (/^\d{16}$/.test(account)) return 'tarjeta';
  return null;
}

/** El dígito de control de la CLABE: pesos 3, 7, 1 sobre los primeros 17. */
export function clabeIsValid(clabe: string): boolean {
  if (!/^\d{18}$/.test(clabe)) return false;
  const weights = [3, 7, 1];
  let sum = 0;
  for (let i = 0; i < 17; i++) sum += (Number(clabe[i]) * weights[i % 3]) % 10;
  return (10 - (sum % 10)) % 10 === Number(clabe[17]);
}

/** Luhn, el de toda tarjeta. */
export function cardIsValid(card: string): boolean {
  if (!/^\d{16}$/.test(card)) return false;
  let sum = 0;
  for (let i = 0; i < 16; i++) {
    let digit = Number(card[15 - i]);
    if (i % 2 === 1) { digit *= 2; if (digit > 9) digit -= 9; }
    sum += digit;
  }
  return sum % 10 === 0;
}

export function accountIsValid(account: string): boolean {
  const kind = accountKind(account);
  return kind === 'clabe' ? clabeIsValid(account) : kind === 'tarjeta' ? cardIsValid(account) : false;
}

/** Como lo imprime el banco: CLABE «012 180 01234567890 1», tarjeta «4152 3138 0000 1234». */
export function formatAccount(account: string): string {
  const digits = cleanAccount(account);
  if (digits.length > 16 || digits.startsWith('0')) {
    return [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6, 17), digits.slice(17)].filter(Boolean).join(' ');
  }
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

// Claves de banco del sistema de pagos (las tres primeras cifras de la CLABE). Solo las que la
// gente reconoce; si no está, la ficha dice «CLABE» sin banco.
const BANKS: Record<string, string> = {
  '002': 'Banamex', '012': 'BBVA', '014': 'Santander', '021': 'HSBC', '030': 'BanBajío',
  '036': 'Inbursa', '042': 'Mifel', '044': 'Scotiabank', '058': 'Banregio', '059': 'Invex',
  '062': 'Afirme', '072': 'Banorte', '127': 'Banco Azteca', '130': 'Compartamos', '137': 'BanCoppel',
  '638': 'Nu', '646': 'STP', '722': 'Mercado Pago', '728': 'Spin by OXXO',
};

export function bankFromClabe(clabe: string): string | null {
  return accountKind(clabe) === 'clabe' ? BANKS[clabe.slice(0, 3)] ?? null : null;
}

/** Lo que dice arriba del número: «CLABE · BBVA», «CLABE» o «Tarjeta». */
export function accountLabel(account: string): string {
  const kind = accountKind(account);
  if (kind === 'tarjeta') return 'Tarjeta';
  const bank = bankFromClabe(account);
  return bank ? `CLABE · ${bank}` : 'CLABE';
}

/** Lo que dice la caja de la ficha arriba del número: «Transferencia · CLABE BBVA»,
 *  «Transferencia · CLABE» o «Transferencia a tarjeta». */
export function transferHeading(account: string): string {
  const kind = accountKind(account);
  if (kind === 'tarjeta') return 'Transferencia a tarjeta';
  const bank = bankFromClabe(account);
  return bank ? `Transferencia · CLABE ${bank}` : 'Transferencia · CLABE';
}

export const TITULAR_MAX = 80;
