export function canonicalUpc(digits: string): string {
  return digits.replace(/^0+(?=\d)/, "");
}
