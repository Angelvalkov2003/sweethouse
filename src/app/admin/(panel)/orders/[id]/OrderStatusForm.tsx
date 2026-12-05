"use client";

import { useActionState } from "react";
import { FormMessage, SaveButton, type ActionState } from "@/components/admin/ui";
import { Select, Textarea } from "@/components/ui/fields";
import { ORDER_STATUS_LABELS, ORDER_STATUSES, type OrderStatus } from "@/types/database";
import { updateOrder } from "../../../actions/orders";

export function OrderStatusForm({ id, status, note }: { id: number; status: OrderStatus; note: string }) {
  const [state, action] = useActionState<ActionState, FormData>(updateOrder, {});
  return (
    <form action={action} className="mt-4 space-y-4">
      <input type="hidden" name="id" value={id} />
      <Select label="Статус" name="status" defaultValue={status}>
        {ORDER_STATUSES.map((s) => (
          <option key={s} value={s}>
            {ORDER_STATUS_LABELS[s]}
          </option>
        ))}
      </Select>
      <Textarea label="Бележка (вижда се само тук)" name="admin_note" defaultValue={note} rows={3} />
      <div className="flex flex-wrap items-center gap-4">
        <SaveButton state={state} />
        <FormMessage state={state.ok ? undefined : state} />
      </div>
    </form>
  );
}
