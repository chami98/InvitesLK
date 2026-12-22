"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, Download } from "lucide-react";
import { Button, cardClass, errorClass, inputClass, labelClass } from "@/components/ui";
import type { SeatingTable, RSVPRow, GuestSeating } from "@/lib/supabase";

type DraggedGuest = {
  rsvpId: string;
  name: string;
};

export function SeatingChart({
  coupleSlug,
  rsvpResponses,
}: {
  coupleSlug: string;
  rsvpResponses: RSVPRow[];
}) {
  const [tables, setTables] = useState<SeatingTable[]>([]);
  const [seating, setSeating] = useState<GuestSeating[]>([]);
  const [draggedGuest, setDraggedGuest] = useState<DraggedGuest | null>(null);
  const [newTableCapacity, setNewTableCapacity] = useState("8");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);

  // Fetch seating data
  useEffect(() => {
    const fetchSeating = async () => {
      try {
        const [tablesRes, seatingRes] = await Promise.all([
          fetch(`/api/seating/tables?coupleSlug=${coupleSlug}`),
          fetch(`/api/seating/assign?coupleSlug=${coupleSlug}`),
        ]);

        if (!tablesRes.ok || !seatingRes.ok) throw new Error("Failed to fetch seating data");

        const { tables: tablesData } = await tablesRes.json();
        const { seating: seatingData } = await seatingRes.json();

        setTables(tablesData || []);
        setSeating(seatingData || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load seating data");
      } finally {
        setLoading(false);
      }
    };

    fetchSeating();
  }, [coupleSlug]);

  // Add new table
  const addTable = async () => {
    try {
      const res = await fetch("/api/seating/tables", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          coupleSlug,
          tableNumber: Math.max(...tables.map((t) => t.table_number), 0) + 1,
          capacity: Number(newTableCapacity),
        }),
      });

      if (!res.ok) throw new Error("Failed to create table");

      const { table } = await res.json();
      setTables([...tables, table]);
      setNewTableCapacity("8");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create table");
    }
  };

  // Delete table
  const deleteTable = async (tableId: string) => {
    try {
      const res = await fetch(`/api/seating/tables?tableId=${tableId}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Failed to delete table");

      setTables(tables.filter((t) => t.id !== tableId));
      setSeating(seating.filter((s) => s.seating_table_id !== tableId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete table");
    }
  };

  // Assign guest to table
  const assignGuestToTable = async (rsvpId: string, tableId: string) => {
    try {
      const guest = attendingGuests.find((g) => g.id === rsvpId);
      if (!guest) return;

      const res = await fetch("/api/seating/assign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ coupleSlug, rsvpId, tableId }),
      });

      if (!res.ok) throw new Error("Failed to assign guest");

      const newSeating: GuestSeating = {
        id: Math.random().toString(),
        rsvp_id: rsvpId,
        seating_table_id: tableId,
        guest_name: guest.guest_name,
        couple_slug: coupleSlug,
        created_at: new Date().toISOString(),
      };

      setSeating([...seating.filter((s) => s.rsvp_id !== rsvpId), newSeating]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to assign guest");
    }
  };

  // Remove guest from table
  const removeGuestFromTable = async (rsvpId: string) => {
    try {
      const res = await fetch("/api/seating/assign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ coupleSlug, rsvpId, tableId: null }),
      });

      if (!res.ok) throw new Error("Failed to unassign guest");

      setSeating(seating.filter((s) => s.rsvp_id !== rsvpId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to unassign guest");
    }
  };

  // Export seating chart
  const exportToCSV = () => {
    const rows = tables.map((table) => {
      const guestList = seating
        .filter((s) => s.seating_table_id === table.id)
        .map((s) => s.guest_name)
        .join(", ");

      return [
        `Table ${table.table_number}`,
        table.capacity,
        guestList.length > 0 ? guestList : "(empty)",
      ];
    });

    const csv = [
      ["Table", "Capacity", "Guests"],
      ...rows,
    ]
      .map((r) => r.map((c) => `"${c}"`).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `seating-${coupleSlug}-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  };

  const attendingGuests = rsvpResponses.filter(
    (r) => r.attendance === "attending" || r.attendance === "maybe"
  );

  const assignedGuestIds = new Set(seating.map((s) => s.rsvp_id));
  const unassignedGuests = attendingGuests.filter((g) => !assignedGuestIds.has(g.id));

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div role="status" className="text-muted">Loading seating data...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Error message */}
      {error && (
        <div role="alert" className={errorClass}>
          {error}
        </div>
      )}

      {/* Controls */}
      <div className={cardClass}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label htmlFor="table-capacity" className={`block ${labelClass}`}>
              Table capacity
            </label>
            <input
              id="table-capacity"
              type="number"
              min="1"
              max="20"
              value={newTableCapacity}
              onChange={(e) => setNewTableCapacity(e.target.value)}
              className={`${inputClass} mt-2`}
            />
          </div>
          <Button variant="primary" onClick={addTable}>
            <Plus size={16} aria-hidden />
            Add table
          </Button>
          <Button onClick={exportToCSV} disabled={tables.length === 0}>
            <Download size={16} aria-hidden />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Section Header */}
      <div className="mt-8">
        <p className="mb-4 text-sm font-semibold text-ink">
          Seating tables {tables.length > 0 && `(${tables.length})`}
        </p>

        {/* Seating layout */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tables.length === 0 ? (
            <div className={`${cardClass} col-span-full py-12 text-center text-sm text-muted`}>
              No tables yet. Create tables to start seating guests.
            </div>
        ) : (
          tables.map((table) => {
            const tableGuests = seating.filter((s) => s.seating_table_id === table.id);
            const isSelected = selectedTableId === table.id;
            return (
              <TableCard
                key={table.id}
                table={table}
                guests={tableGuests}
                isSelected={isSelected}
                onSelect={() => {
                  if (draggedGuest) {
                    assignGuestToTable(draggedGuest.rsvpId, table.id);
                    setDraggedGuest(null);
                    setSelectedTableId(null);
                  } else {
                    setSelectedTableId(isSelected ? null : table.id);
                  }
                }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (draggedGuest) {
                    assignGuestToTable(draggedGuest.rsvpId, table.id);
                    setDraggedGuest(null);
                  }
                }}
                onRemoveGuest={removeGuestFromTable}
                onDeleteTable={deleteTable}
              />
            );
          })
        )}
        </div>
      </div>

      {/* Unassigned guests */}
      <div className="mt-8">
        <p className="mb-4 text-sm font-semibold text-ink">
          Unassigned guests ({unassignedGuests.length})
        </p>
        <div className={cardClass}>
          {unassignedGuests.length === 0 ? (
            <p className="text-sm text-muted">All guests are assigned!</p>
          ) : (
            <div className="space-y-2">
              {unassignedGuests.map((guest) => (
                <div
                  key={guest.id}
                  draggable
                  onDragStart={() =>
                    setDraggedGuest({ rsvpId: guest.id, name: guest.guest_name })
                  }
                  onDragEnd={() => setDraggedGuest(null)}
                  onMouseDown={() => {
                    if (draggedGuest?.rsvpId === guest.id) {
                      setDraggedGuest(null);
                    } else {
                      setDraggedGuest({ rsvpId: guest.id, name: guest.guest_name });
                    }
                  }}
                  className={`select-none rounded-lg border px-3 py-2 text-sm cursor-grab active:cursor-grabbing ${
                    draggedGuest?.rsvpId === guest.id
                      ? "border-primary bg-panel-ink text-primary"
                      : "border-line-strong bg-surface text-ink hover:bg-hover"
                  }`}
                >
                  {guest.guest_name}
                  {draggedGuest?.rsvpId === guest.id && (
                    <span className="ml-2 text-xs font-medium text-primary">(selected)</span>
                  )}
                </div>
              ))}
            </div>
          )}
          {draggedGuest && (
            <p className="mt-4 text-xs text-muted">
              ✓ {draggedGuest.name} selected. Tap a table to assign.
            </p>
          )}
        </div>
        </div>
    </div>
  );
}

function TableCard({
  table,
  guests,
  isSelected,
  onSelect,
  onDragOver,
  onDrop,
  onRemoveGuest,
  onDeleteTable,
}: {
  table: SeatingTable;
  guests: GuestSeating[];
  isSelected: boolean;
  onSelect: () => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
  onRemoveGuest: (rsvpId: string) => void;
  onDeleteTable: (tableId: string) => void;
}) {
  return (
    <div
      onClick={onSelect}
      onDragOver={onDragOver}
      onDrop={onDrop}
      onDragEnter={(e) => {
        e.preventDefault();
        e.currentTarget.classList.add("border-primary", "bg-panel-ink");
      }}
      onDragLeave={(e) => {
        e.currentTarget.classList.remove("border-primary", "bg-panel-ink");
      }}
      className={`select-none rounded-xl border-2 border-dashed p-4 shadow-sm cursor-pointer ${
        isSelected
          ? "border-primary bg-panel-ink"
          : "border-line-strong bg-surface hover:border-primary hover:bg-hover"
      }`}
    >
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h4 className="font-semibold text-ink">Table {table.table_number}</h4>
          <p className={`mt-1 text-xs ${guests.length >= table.capacity ? "font-semibold text-warn" : "text-muted"}`}>
            {guests.length} / {table.capacity} guests{guests.length >= table.capacity ? " · full" : ""}
          </p>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDeleteTable(table.id);
          }}
          className="text-muted hover:text-danger"
        >
          <Trash2 size={16} />
        </button>
      </div>

      <div className="space-y-2">
        {guests.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted">
            {isSelected ? "Select a guest to assign" : "Drag guests here or tap to select"}
          </p>
        ) : (
          guests.map((guest) => (
            <div
              key={guest.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-line bg-app px-3 py-1 text-sm"
            >
              <span className="text-ink">{guest.guest_name}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveGuest(guest.rsvp_id);
                }}
                className="text-muted hover:text-danger"
              >
                ×
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
