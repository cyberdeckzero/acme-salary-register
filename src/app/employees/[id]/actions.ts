"use server";
import { revalidatePath } from "next/cache";
import { db } from "../../../lib/db";
import { changeSalary } from "../../../lib/register";

export async function save(
  id: string,
  version: number,
  _previous: string,
  form: FormData,
) {
  const result = await changeSalary(
    db,
    id,
    version,
    String(form.get("amount") ?? ""),
    String(form.get("reason") ?? ""),
  );
  if (result === "saved") {
    revalidatePath(`/employees/${id}`);
    revalidatePath("/");
  }
  return {
    saved: "Salary change recorded.",
    invalid:
      "Enter a positive salary with up to two decimals and a reason of 1–240 characters.",
    unchanged: "The proposed salary is the current salary.",
    missing: "This employee no longer exists.",
    conflict:
      "Another change was saved first. Reload this page and review the current salary.",
  }[result];
}
