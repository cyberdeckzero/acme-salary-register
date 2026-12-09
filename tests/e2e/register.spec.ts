import { expect, test } from "@playwright/test";

test("HR can trace a salary decision into the cohort's spend", async ({
  page,
}) => {
  await page.goto("/?page=400");
  await page.getByLabel("Country").selectOption("India");
  await page.getByLabel("Department").selectOption("Engineering");
  await page.getByRole("button", { name: "Apply filters" }).click();
  await expect(page.getByText(/Page 1 of/)).toBeVisible();
  const spend = page.getByTestId("total-INR");
  const amount = (text: string) => Number(text.replace(/[^\d.]/g, ""));
  const before = amount(await spend.innerText());
  await page.getByRole("link", { name: /EMP-00001/ }).click();
  const input = page.getByLabel(/New annual base/);
  const next = Number(await input.inputValue()) + 1000;
  await input.fill(next.toFixed(2));
  await page
    .getByLabel("Reason")
    .fill("Annual compensation review (synthetic demo)");
  await page.getByRole("button", { name: "Save salary change" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Salary change recorded",
  );
  await page.reload();
  await expect(input).toHaveValue(next.toFixed(2));
  await expect(
    page.getByText("Annual compensation review (synthetic demo)").first(),
  ).toBeVisible();
  await page.getByRole("link", { name: "Back to selection" }).click();
  await expect(spend).toBeVisible();
  expect(amount(await spend.innerText())).toBe(before + 1000);
});
