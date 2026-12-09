"use client";
import { useActionState } from "react";
import { save } from "./actions";
import type { Employee } from "../../../lib/register";

export function SalaryForm({ employee: e }: { employee: Employee }) {
  const [message, action, pending] = useActionState(
    save.bind(null, e.id, e.version),
    "",
  );
  return (
    <form action={action} className="edit">
      <h2>Record salary change</h2>
      <p>Effective immediately. Use fictional data only.</p>
      <label>
        New annual base ({e.currency})
        <input
          key={e.version}
          name="amount"
          inputMode="decimal"
          required
          defaultValue={(e.salary / 100).toFixed(2)}
          pattern="[0-9]+(\.[0-9]{1,2})?"
        />
      </label>
      <label>
        Reason
        <textarea
          name="reason"
          required
          maxLength={240}
          placeholder="Why is this salary changing?"
        />
      </label>
      <button disabled={pending}>
        {pending ? "Saving…" : "Save salary change"}
      </button>
      <span role="status">{message}</span>
    </form>
  );
}
