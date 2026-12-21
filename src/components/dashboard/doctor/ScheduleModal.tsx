"use client";

import { useState } from "react";
import { X, CalendarDays, Clock, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { getApiErrorMessage } from "@/lib/api-error";
import { slotService } from "@/services/slot.service";
import { ISlot, ISlotForm } from "@/types/slot";
import { useSession } from "@/lib/auth-client";

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  editingSlot: ISlot | null;
}

const getToday = () => {
  const date = new Date();
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 10);
};

/** Blank form for a new slot, or the current values when editing one. */
const buildForm = (slot: ISlot | null): ISlotForm =>
  slot
    ? {
        date: slot.date,
        startTime: slot.startTime,
        endTime: slot.endTime,
        fee: slot.fee,
        mode: slot.mode,
      }
    : {
        date: getToday(),
        startTime: "10:00",
        endTime: "10:30",
        fee: 1500,
        mode: "Online",
      };

export default function ScheduleModal({
  open,
  onClose,
  onSuccess,
  editingSlot,
}: Props) {
  const [loading, setLoading] = useState(false);

  // The parent keys this modal by slot id, so mounting always starts from the
  // right values: a blank form for "add", the slot's values for "edit".
  const [form, setForm] = useState<ISlotForm>(() => buildForm(editingSlot));

  const { data: session, isPending } = useSession();
  const userEmail = session?.user?.email;

  if (!open) return null;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: name === "fee" ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (form.startTime >= form.endTime) {
      toast.error("End time must be after start time");
      return;
    }

    if (form.date < getToday()) {
      toast.error("Please select a valid date");
      return;
    }

    if (!Number.isFinite(form.fee) || form.fee < 0) {
      toast.error("Invalid consultation fee");
      return;
    }

    if (isPending) {
      toast.error("Checking your session. Please try again in a moment.");
      return;
    }

    if (!userEmail) {
      toast.error("You must be signed in to manage your schedule");
      return;
    }

    try {
      setLoading(true);

      if (editingSlot) {
        await slotService.update(editingSlot._id, form, userEmail);
        toast.success("Schedule updated successfully");
      } else {
        await slotService.create(form, userEmail);
        toast.success("New consultation slot added");
      }

      onSuccess();
      onClose();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Something went wrong"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-2xl">
        {/* Modal Header */}
        <div className="mb-5 flex items-start justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              {editingSlot
                ? "Edit Consultation Slot"
                : "Add New Consultation Slot"}
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Doctor ID and clinic affiliation are automatically attached from
              your session.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-gray-500 hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Date */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Date
            </label>

            <div className="relative">
              <input
                type="date"
                name="date"
                min={getToday()}
                value={form.date}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-200 bg-[#F7FAFA] px-3 py-2.5 text-sm outline-none focus:border-teal-600"
              />
              <CalendarDays
                size={16}
                className="pointer-events-none absolute right-3 top-3 text-gray-400"
              />
            </div>
          </div>

          {/* Time */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Start Time
              </label>

              <div className="relative">
                <input
                  type="time"
                  name="startTime"
                  value={form.startTime}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-200 bg-[#F7FAFA] px-3 py-2.5 text-sm outline-none focus:border-teal-600"
                />
                <Clock
                  size={15}
                  className="pointer-events-none absolute right-3 top-3 text-gray-400"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                End Time
              </label>

              <div className="relative">
                <input
                  type="time"
                  name="endTime"
                  value={form.endTime}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-200 bg-[#F7FAFA] px-3 py-2.5 text-sm outline-none focus:border-teal-600"
                />
                <Clock
                  size={15}
                  className="pointer-events-none absolute right-3 top-3 text-gray-400"
                />
              </div>
            </div>
          </div>

          {/* Fee & Mode */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Fee (BDT)
              </label>

              <input
                type="number"
                name="fee"
                min="0"
                value={form.fee}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-200 bg-[#F7FAFA] px-3 py-2.5 text-sm outline-none focus:border-teal-600"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Mode
              </label>

              <select
                name="mode"
                value={form.mode}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-200 bg-[#F7FAFA] px-3 py-2.5 text-sm outline-none focus:border-teal-600"
              >
                <option value="Online">Online</option>
                <option value="In-Person">In-Person</option>
              </select>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading || isPending}
              className="flex items-center gap-2 rounded-lg bg-[#07999A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#087F80] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              {loading
                ? "Please wait..."
                : isPending
                  ? "Checking session..."
                  : editingSlot
                    ? "Update Time Slot"
                    : "Publish Time Slot"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
