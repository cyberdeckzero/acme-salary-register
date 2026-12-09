"use client";
import { useActionState } from "react";
import { Check, LoaderCircle } from "lucide-react";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { Textarea } from "../../../components/ui/textarea";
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
        <Input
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
        <Textarea
          name="reason"
          required
          maxLength={240}
          placeholder="Why is this salary changing?"
        />
      </label>
      <Button disabled={pending}>
        {pending && (
          <LoaderCircle className="pending-icon" aria-hidden="true" />
        )}
        {pending ? "Saving…" : "Save salary change"}
      </Button>
      <span
        role="status"
        className={
          message === "Salary change recorded."
            ? "save-success"
            : "save-message"
        }
      >
        {message === "Salary change recorded." && <Check size={16} />} {message}
      </span>
    </form>
  );
}
