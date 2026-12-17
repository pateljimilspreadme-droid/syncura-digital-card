"use client";

import { useActionState, useState } from "react";
import { Plus, ChevronDown, ChevronUp } from "lucide-react";
import {
  bulkCreateQrTagsAction,
  type BulkTagActionState,
} from "@/app/admin/(protected)/tags/actions";

interface BulkTagGeneratorFormProps {
  suggestedStartNumber: number;
}

const initialState: BulkTagActionState = {};

export function BulkTagGeneratorForm({
  suggestedStartNumber,
}: BulkTagGeneratorFormProps) {
  const [open, setOpen] = useState(false);
  const [state, formAction, isPending] = useActionState(
    bulkCreateQrTagsAction,
    initialState
  );

  return (
    <section className="rounded-xl border border-slate-200 bg-white">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between px-5 py-4 text-left"
      >
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E3F7F5] text-[#0B7A72]">
            <Plus className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Generate Bulk Pre-Printed QR Tags
            </h2>
            <p className="text-xs text-slate-500">
              Create sequential tags (e.g. SYN-0001 to SYN-0100) for printing
              and partner distribution.
            </p>
          </div>
        </div>
        {open ? (
          <ChevronUp className="h-4 w-4 text-slate-500" />
        ) : (
          <ChevronDown className="h-4 w-4 text-slate-500" />
        )}
      </button>

      {open && (
        <form
          action={formAction}
          className="border-t border-slate-200 px-5 py-4"
        >
          {state.error && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
              {state.error}
            </div>
          )}
          {state.successMessage && (
            <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
              {state.successMessage}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label
                htmlFor="prefix"
                className="block text-xs font-medium text-slate-700"
              >
                Prefix
              </label>
              <input
                id="prefix"
                name="prefix"
                type="text"
                defaultValue="SYN"
                required
                maxLength={12}
                className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm uppercase text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="startNumber"
                className="block text-xs font-medium text-slate-700"
              >
                Start Number
              </label>
              <input
                id="startNumber"
                name="startNumber"
                type="number"
                min={1}
                defaultValue={suggestedStartNumber}
                required
                className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="count"
                className="block text-xs font-medium text-slate-700"
              >
                Quantity (max 250)
              </label>
              <input
                id="count"
                name="count"
                type="number"
                min={1}
                max={250}
                defaultValue={50}
                required
                className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="batchName"
                className="block text-xs font-medium text-slate-700"
              >
                Batch Name
              </label>
              <input
                id="batchName"
                name="batchName"
                type="text"
                defaultValue="Batch-1"
                required
                maxLength={80}
                className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="partnerName"
                className="block text-xs font-medium text-slate-700"
              >
                Partner / Hotel (Optional)
              </label>
              <input
                id="partnerName"
                name="partnerName"
                type="text"
                placeholder="e.g. City Parking"
                maxLength={80}
                className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </div>
          </div>

          <input type="hidden" name="padLength" value="4" />

          <div className="mt-4 flex items-center justify-end">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              <span>{isPending ? "Generating..." : "Generate Tags"}</span>
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
