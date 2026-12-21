const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(input: string | number): string {
  return String(input).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit);
}

export function formatToman(amount: number): string {
  return `${Math.round(amount).toLocaleString('fa-IR')} تومان`;
}

export function formatPriceNumber(amount: number): string {
  return Math.round(amount).toLocaleString('fa-IR');
}

export function formatCount(count: number): string {
  return count.toLocaleString('fa-IR');
}

export function formatMillion(amount: number): string {
  const millions = amount / 1_000_000;
  if (millions >= 100) {
    return `${Math.round(millions).toLocaleString('fa-IR')} میلیون`;
  }
  return `${Number(millions.toFixed(1)).toLocaleString('fa-IR')} میلیون`;
}
