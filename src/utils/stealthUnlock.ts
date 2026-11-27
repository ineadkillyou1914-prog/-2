export function normalizeStealthDigits(str: string): string {
  return str
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .trim();
}

export function isFourDigitUnlockCandidate(raw: string): boolean {
  const normalized = normalizeStealthDigits(raw);
  return /^\d{4}(:LucidAbyss)?$/.test(normalized);
}
