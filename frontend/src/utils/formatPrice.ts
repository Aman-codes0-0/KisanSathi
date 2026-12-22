/**
 * Indian currency and date formatting utilities for KisanSaathi.
 */

export function formatPrice(amount: number | string | undefined | null): string {
  if (amount === undefined || amount === null) return '₹--';
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(num)) return '₹--';
  return '₹' + num.toLocaleString('en-IN', { maximumFractionDigits: 0 });
}

export function formatPriceChange(change: number | undefined | null): { text: string; isPositive: boolean; isNeutral: boolean } {
  if (change === undefined || change === null || change === 0) {
    return { text: '₹0', isPositive: false, isNeutral: true };
  }
  const isPositive = change > 0;
  const sign = isPositive ? '+₹' : '-₹';
  return {
    text: `${sign}${Math.abs(change).toLocaleString('en-IN')}`,
    isPositive,
    isNeutral: false,
  };
}

export function formatDateHi(dateStr: string | undefined): string {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    const monthsHi = [
      'जनवरी', 'फरवरी', 'मार्च', 'अप्रैल', 'मई', 'जून',
      'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'
    ];
    return `${d.getDate()} ${monthsHi[d.getMonth()]}`;
  } catch {
    return dateStr;
  }
}

export function getDayNameHi(dateStr: string | undefined): string {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    const daysHi = ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'];
    return daysHi[d.getDay()];
  } catch {
    return '';
  }
}

