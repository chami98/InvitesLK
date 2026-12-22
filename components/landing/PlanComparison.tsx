"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";

type Column = { name: string; badge?: string; highlighted?: boolean };
type Row = { label: string; cells: string[] };

export function PlanComparison({ columns, rows }: { columns: Column[]; rows: Row[] }) {
  const [open, setOpen] = useState(false);
  const tint = (i: number) => (columns[i].highlighted ? "bg-hover text-ink" : "");

  return (
    <div className="mt-10 text-center">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="plan-comparison"
        onClick={() => setOpen(!open)}
        className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-line-strong bg-surface px-6 text-sm font-semibold text-ink-soft hover:bg-hover"
      >
        Compare all features
        <ChevronDown aria-hidden className={`h-4 w-4 motion-safe:transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      <div id="plan-comparison" hidden={!open} className="mt-6">
        {/* Focusable so keyboard users can scroll it on narrow screens. */}
        <div
          role="region"
          aria-label="Plan comparison"
          tabIndex={0}
          className="overflow-x-auto rounded-2xl border border-line bg-surface"
        >
          <table className="w-full min-w-[36rem] border-collapse text-left text-sm text-ink-soft">
            <caption className="sr-only">Features included in each plan</caption>
            <thead>
              <tr>
                <th scope="col" className="p-4 font-semibold text-ink">
                  Feature
                </th>
                {columns.map((column, i) => (
                  <th
                    key={column.name}
                    scope="col"
                    className={`p-4 align-bottom font-semibold text-ink ${column.highlighted ? "border-t-2 border-primary" : ""} ${tint(i)}`}
                  >
                    {column.badge ? (
                      <span className="mb-1 block text-xs text-primary">{column.badge}</span>
                    ) : null}
                    {column.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="border-t border-line">
                  <th scope="row" className="p-4 font-medium text-ink">
                    {row.label}
                  </th>
                  {row.cells.map((cell, i) => (
                    <td key={columns[i].name} className={`p-4 ${cell.startsWith("LKR") ? "whitespace-nowrap" : ""} ${tint(i)}`}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
