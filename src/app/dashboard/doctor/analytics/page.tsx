"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Wallet,
  Loader2,
} from "lucide-react";

import { toast } from "sonner";

import ScheduleModal from "@/components/dashboard/doctor/ScheduleModal";
import { getApiErrorMessage } from "@/lib/api-error";
import { slotService } from "@/services/slot.service";
import { ISlot, ISlotPagination } from "@/types/slot";
import { useSession } from "@/lib/auth-client";

// Deep link from the dashboard's "Add slot" action (`/analytics#add-slot`).
// Subscribing to the hash keeps the open state derived from the URL without
// setting state inside an effect.
const subscribeToHashChange = (onStoreChange: () => void) => {
  window.addEventListener("hashchange", onStoreChange);

  return () => window.removeEventListener("hashchange", onStoreChange);
};

const getHashSnapshot = () => window.location.hash;
const getServerHashSnapshot = () => "";

const clearAddSlotHash = () => {
  if (window.location.hash !== "#add-slot") return;

  window.history.replaceState(
    null,
    "",
    `${window.location.pathname}${window.location.search}`,
  );
  window.dispatchEvent(new HashChangeEvent("hashchange"));
};

export default function DoctorAnalyticsPage() {
  const [slots, setSlots] = useState<ISlot[]>([]);
  const [pagination, setPagination] = useState<ISlotPagination>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });

  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState<ISlot | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data: session, isPending } = useSession();
  const userEmail = session?.user?.email;

  const fetchSlots = useCallback(async () => {
    // The API identifies the doctor from the signed-in session — wait for it.
    if (!userEmail) return;

    try {
      setLoading(true);

      const response = await slotService.getAll(page, search, userEmail);

      setSlots(response.data.slots);
      setPagination(response.data.pagination);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to load schedule"));
    } finally {
      setLoading(false);
    }
  }, [page, search, userEmail]);

  useEffect(() => {
    // Still resolving the session: keep the table in its loading state.
    if (isPending || !userEmail) return;

    const timer = setTimeout(() => {
      fetchSlots();
    }, 300);

    return () => clearTimeout(timer);
  }, [fetchSlots, isPending, userEmail]);

  // The table only spins while a fetch is actually possible: while the session
  // resolves, or once the signed-in email is known. Signed-out visitors fall
  // through to the empty state instead of loading forever.
  const showLoading = loading && (isPending || Boolean(userEmail));

  const hash = useSyncExternalStore(
    subscribeToHashChange,
    getHashSnapshot,
    getServerHashSnapshot,
  );
  const addSlotRequested = hash === "#add-slot";
  const showModal = modalOpen || addSlotRequested;
  const activeEditingSlot = modalOpen ? editingSlot : null;

  const handleAdd = () => {
    clearAddSlotHash();
    setEditingSlot(null);
    setModalOpen(true);
  };

  const handleEdit = (slot: ISlot) => {
    clearAddSlotHash();
    setEditingSlot(slot);
    setModalOpen(true);
  };

  const handleDelete = async (slot: ISlot) => {
    if (slot.status === "Booked") {
      toast.error("Booked slots cannot be deleted");
      return;
    }

    if (!userEmail) {
      toast.error("You must be signed in to manage your schedule");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete the slot on ${slot.date}?`,
    );

    if (!confirmed) return;

    try {
      setDeletingId(slot._id);

      await slotService.delete(slot._id, userEmail);
      toast.success("Slot deleted successfully");

      // Removing the only row on a later page would leave the table empty even
      // though earlier pages still hold slots, so step back to the previous page.
      if (page > 1 && slots.length === 1) {
        setPage((prev) => prev - 1);
      } else {
        await fetchSlots();
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to delete slot"));
    } finally {
      setDeletingId(null);
    }
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(":").map(Number);
    const period = hours >= 12 ? "PM" : "AM";
    const formattedHours = hours % 12 || 12;

    return `${String(formattedHours).padStart(2, "0")}:${String(
      minutes,
    ).padStart(2, "0")} ${period}`;
  };

  return (
    <div className="min-h-screen bg-[#F5F9F9] p-4 md:p-6">
      {/* Page Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold text-[#202D35]">
              Schedule & Time Slots
            </h1>

            <span className="rounded-full bg-[#DDF4ED] px-2.5 py-1 text-[10px] font-bold text-[#16836E]">
              VERIFIED
            </span>
          </div>

          <p className="mt-1 text-xs text-gray-500">
            Create and manage consultation availability (automatic overlap
            prevention)
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          {/* Search */}
          <div className="relative">
            <Search size={16} className="absolute left-3 top-3 text-gray-400" />

            <input
              type="text"
              placeholder="Filter date or mode..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-teal-600 sm:w-56"
            />
          </div>

          {/* Add Slot */}
          <button
            onClick={handleAdd}
            className="flex items-center justify-center gap-2 rounded-lg bg-[#07999A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#087F80]"
          >
            <Plus size={17} />
            Add Slot
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-500">Total Slots</p>
            <CalendarDays size={18} className="text-teal-600" />
          </div>
          <h2 className="mt-2 text-2xl font-bold text-gray-800">
            {pagination.total}
          </h2>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
          <p className="text-xs text-gray-500">Available Slots</p>
          <h2 className="mt-2 text-2xl font-bold text-emerald-600">
            {slots.filter((s) => s.status === "Available").length}
          </h2>
          <p className="mt-1 text-[10px] text-gray-400">Current page</p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-500">Booked Slots</p>
            <Wallet size={18} className="text-amber-600" />
          </div>
          <h2 className="mt-2 text-2xl font-bold text-amber-600">
            {slots.filter((s) => s.status === "Booked").length}
          </h2>
          <p className="mt-1 text-[10px] text-gray-400">Current page</p>
        </div>
      </div>

      {/* Schedule Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] border-collapse text-left">
            <thead className="border-b border-gray-200 bg-[#FAFCFC]">
              <tr className="text-xs font-semibold text-gray-500">
                <th className="px-4 py-4">Date</th>
                <th className="px-4 py-4">Time Window</th>
                <th className="px-4 py-4">Mode</th>
                <th className="px-4 py-4">Fee</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-4 py-4 text-center">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {showLoading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-16 text-center text-sm text-gray-500"
                  >
                    Loading schedule...
                  </td>
                </tr>
              ) : slots.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center">
                    <CalendarDays
                      size={35}
                      className="mx-auto mb-2 text-gray-300"
                    />
                    <p className="text-sm font-semibold text-gray-600">
                      No consultation slots found
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      Add your first consultation slot.
                    </p>
                  </td>
                </tr>
              ) : (
                slots.map((slot) => (
                  <tr key={slot._id} className="transition hover:bg-[#F9FCFC]">
                    <td className="whitespace-nowrap px-4 py-4 text-xs font-semibold text-gray-800">
                      {slot.date}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-xs text-gray-700">
                      {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                          slot.mode === "Online"
                            ? "bg-[#E4F5F3] text-[#168C85]"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {slot.mode}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-xs font-semibold text-[#168B83]">
                      ৳{slot.fee.toLocaleString("en-BD")}
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                          slot.status === "Booked"
                            ? "bg-[#FFF1D9] text-[#A66B12]"
                            : "bg-[#DDF5EC] text-[#17846B]"
                        }`}
                      >
                        {slot.status.toUpperCase()}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          disabled={
                            slot.status === "Booked" || deletingId !== null
                          }
                          onClick={() => handleEdit(slot)}
                          title="Edit slot"
                          className="rounded-md border border-gray-200 p-1.5 text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          <Pencil size={14} />
                        </button>

                        <button
                          disabled={
                            slot.status === "Booked" || deletingId !== null
                          }
                          onClick={() => handleDelete(slot)}
                          title="Delete slot"
                          aria-busy={deletingId === slot._id}
                          className="rounded-md border border-gray-200 p-1.5 text-rose-500 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          {deletingId === slot._id ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <Trash2 size={14} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col justify-between gap-3 border-t border-gray-200 px-4 py-3 sm:flex-row sm:items-center">
          <p className="text-xs text-gray-500">
            Items per page: 10
            <span className="mx-3">Total: {pagination.total}</span>
          </p>

          <div className="flex items-center justify-end gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((prev) => prev - 1)}
              className="flex items-center gap-1 rounded-md px-2 py-1.5 text-xs text-gray-500 hover:bg-gray-100 disabled:opacity-40"
            >
              <ChevronLeft size={15} />
              Previous
            </button>

            <span className="flex h-8 min-w-8 items-center justify-center rounded-md bg-[#07999A] px-2 text-xs font-semibold text-white">
              {page}
            </span>

            <button
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((prev) => prev + 1)}
              className="flex items-center gap-1 rounded-md px-2 py-1.5 text-xs text-gray-500 hover:bg-gray-100 disabled:opacity-40"
            >
              Next
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Modal — mounted per open and keyed by slot so the form always starts fresh */}
      {showModal && (
        <ScheduleModal
          key={activeEditingSlot?._id ?? "new-slot"}
          open={showModal}
          onClose={() => {
            clearAddSlotHash();
            setModalOpen(false);
            setEditingSlot(null);
          }}
          onSuccess={fetchSlots}
          editingSlot={activeEditingSlot}
        />
      )}
    </div>
  );
}
