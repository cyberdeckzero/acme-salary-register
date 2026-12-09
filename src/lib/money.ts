export const salaryLimit = 99_999_999_999; // minor units; 10,000 salaries still sum exactly in JS

export function parseSalary(text: string): number {
  const value = text.trim();
  if (!/^\d{1,9}(?:\.\d{1,2})?$/.test(value)) {
    throw new Error("Enter a positive amount with at most two decimal places.");
  }
  const [whole, fraction = ""] = value.split(".");
  const minor = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  if (minor < 1 || minor > salaryLimit)
    throw new Error("Salary is outside the supported range.");
  return minor;
}

export function money(minor: number, currency: string) {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency,
    currencyDisplay: "code",
  }).format(minor / 100);
}
