// El logo del negocio se guarda en el bucket `business-logos` de Patio. La app
// solo muestra logos de ahí, nunca una dirección de afuera (como las fotos de
// platillos). El servidor lo exige al guardarlo.
const BASE = (process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://gjfjsjlrgycrgmcbjrus.supabase.co').replace(/\/+$/, '');

export const BUSINESS_LOGO_PREFIX = `${BASE}/storage/v1/object/public/business-logos/`;

export function isBusinessLogoUrl(url: unknown): url is string {
  return typeof url === 'string'
    && url.length <= 600
    && url.startsWith(BUSINESS_LOGO_PREFIX)
    && !url.slice(BUSINESS_LOGO_PREFIX.length).includes('..');
}
