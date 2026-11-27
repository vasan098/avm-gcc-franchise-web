import { USD_RATE } from '../config/countries';

export function convertInrToUsd(inr) {
  if (typeof inr !== 'number' || !Number.isFinite(inr) || inr === 0) return 0;
  const roundedInr = Math.round(inr / 10) * 10;
  return Math.round((roundedInr / USD_RATE) * 100) / 100;
}

function roundStep(v, step) {
  if (!step) return v;
  const r = Math.round(v / step) * step;
  return Math.round(r * 1000) / 1000;
}

export function inrToLocal(inr, country) {
  if (typeof inr !== 'number' || !Number.isFinite(inr) || inr === 0) return 0;
  const sign = inr < 0 ? -1 : 1;
  const usd = convertInrToUsd(Math.abs(inr));
  return sign * roundStep(usd * country.usdRate, country.roundTo);
}

export function formatMoney(amount, country, withSymbol = true) {
  const num = Number(amount) || 0;
  const dec = typeof country.decimals === 'number' ? country.decimals : 2;
  const absFormatted = Math.abs(num).toLocaleString('en-US', {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec,
  });
  const sign = num < 0 ? '-' : '';
  return withSymbol ? `${sign}${country.currency}\u00A0${absFormatted}` : `${sign}${absFormatted}`;
}

export function formatMoneyFromInr(inr, country, withSymbol = true) {
  const local = inrToLocal(Number(inr) || 0, country);
  const dec = country.decimals >= 3 ? 2 : 0;
  const hasCents = Math.abs(local - Math.round(local)) > 0.001;
  const minDec = hasCents ? Math.min(country.decimals, 2) : dec;
  const absFormatted = Math.abs(local).toLocaleString('en-US', {
    minimumFractionDigits: minDec,
    maximumFractionDigits: country.decimals,
  });
  const sign = local < 0 ? '-' : '';
  return withSymbol ? `${sign}${country.currency}\u00A0${absFormatted}` : `${sign}${absFormatted}`;
}

export function formatSarcFine(inr, country) {
  const dec = country.decimals >= 3 ? 3 : 2;
  return ((inr / USD_RATE) * country.usdRate).toLocaleString('en-US', {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec,
  });
}
