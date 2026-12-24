import { useState } from "react";
import { X } from "lucide-react";
import { KANBAN_COLORS } from "../data/mockData.js";
import Modal from "./Modal.jsx";
import { MAX_KANBAN_COLUMNS } from "../constants/ui.js";
import { normalizeStatusId } from "../services/statusConfigService.js";

const colorSwatches = {
  slate: { label: "Slate Gray", hex: "#8592A6" },
  blue: { label: "Royal Blue", hex: "#5285F2" },
  amber: { label: "Amber Yellow", hex: "#FFB84D" },
  emerald: { label: "Mint Green", hex: "#42B883" },
  violet: { label: "Vivid Purple", hex: "#7C3AED" },
  rose: { label: "Coral Pink", hex: "#F45D75" },
  cyan: { label: "Teal Cyan", hex: "#4BB0C7" },
  indigo: { label: "Periwinkle", hex: "#818CF8" },
};

export default function AddStatusModal({ columns, onClose, onSubmit }) {
  const [name, setName] = useState("");
  const [color, setColor] = useState("blue");
  const [error, setError] = useState("");

  function submit(event) {
    event.preventDefault();
    const label = name.trim();
    if (!label) {
      setError("Enter a status name.");
      return;
    }
    if (columns.some((column) => column.label.toLowerCase() === label.toLowerCase())) {
      setError("A status with this name already exists.");
      return;
    }
    const id = normalizeStatusId(label);
    if (!id) {
      setError("Status name must contain letters or numbers.");
      return;
    }
    if (columns.some((column) => column.id === id)) {
      setError("A status with this ID already exists.");
      return;
    }
    if (columns.length >= MAX_KANBAN_COLUMNS) {
      setError("Maximum of 10 statuses reached.");
      return;
    }
    onSubmit({ label, color });
  }

  return (
    <Modal
      labelledBy="add-status-title"
      onClose={onClose}
      panelClassName="max-w-[460px] p-6"
    >
        <div className="mb-5 flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 id="add-status-title" className="text-lg font-semibold text-[#0F172A]">Add Status</h2>
            <p className="mt-1 text-xs text-[#64748B]">
              Columns extend sideways in a single row ({columns.length} of {MAX_KANBAN_COLUMNS} used).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:text-slate-600"
            aria-label="Close dialog"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <form onSubmit={submit}>
          <label className="mb-1.5 block text-sm font-medium text-[#0F172A]">
            Status Name <span className="text-[#EF4444]" aria-hidden="true">*</span>
            <input
              maxLength={28}
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setError("");
              }}
              className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#2563EB]"
              placeholder="e.g. Code Review, Blocked, Ready for QA"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "add-status-error" : undefined}
            />
            {error && <span id="add-status-error" className="mt-1.5 block text-xs text-rose-600" role="alert">{error}</span>}
          </label>
          <fieldset className="mt-5">
            <legend className="mb-2.5 text-sm font-medium text-slate-800">Accent Color</legend>
            <div className="flex items-center gap-2" role="radiogroup" aria-label="Accent Color">
              {KANBAN_COLORS.map((value) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-label={`${colorSwatches[value].label} color`}
                  aria-checked={color === value}
                  onClick={() => setColor(value)}
                  className={`size-11 shrink-0 cursor-pointer rounded-xl border-2 transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    color === value
                      ? "border-white ring-2 ring-slate-900 ring-offset-2 ring-offset-white"
                      : "border-transparent"
                  }`}
                  style={{ backgroundColor: colorSwatches[value].hex }}
                  title={colorSwatches[value].label}
                />
              ))}
            </div>
          </fieldset>
          <div className="mt-7 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
            >
              Add Status
            </button>
          </div>
        </form>
    </Modal>
  );
}
