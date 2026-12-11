import 'dotenv/config';
import type { ServiceConfig } from '../../types';

function required(key: string): string {
  const value = process.env[key];
  if (!value?.trim()) throw new Error(`Missing ${key}`);
  return value;
}
function baseUrl(key: string): string {
  const value = required(key);
  let url: URL;
  try { url = new URL(value); } catch { throw new Error(`Invalid ${key}`); }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) throw new Error(`Invalid ${key}`);
  return url.href.replace(/\/$/, '');
}
const config: ServiceConfig = {
  rahkaran: { url: baseUrl('RAHKARAN_URL'), username: required('RAHKARAN_USERNAME'), password: required('RAHKARAN_PASSWORD'), salesOfficeId: required('RAHKARAN_SALES_OFFICE_ID') },
  rsa: { url: baseUrl('RSA_URL') },
};
export default config;
