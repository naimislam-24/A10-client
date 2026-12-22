import axios from "axios";

import { API_URL, withAuth } from "@/lib/api-client";
import type { ApiEnvelope } from "@/types/api";
import type { ISlot, ISlotForm, SlotListData } from "@/types/slot";

/**
 * Slot API used by the doctor workspace.
 *
 * Every request identifies the signed-in doctor by email — the API resolves the
 * doctor document (`role: "doctor"`) from it, so the email must always be sent:
 * in the body for POST/PATCH and as a query parameter for GET/DELETE.
 */
export const slotService = {
  /** Paginated, searchable list of the doctor's own slots. */
  getAll: async (
    page: number,
    search: string,
    email: string,
  ): Promise<ApiEnvelope<SlotListData>> =>
    withAuth(email, (config) =>
      axios.get<ApiEnvelope<SlotListData>>(
        `${API_URL}/api/slots/my-slots`,
        {
          ...config,
          params: { page, limit: 10, search, email },
        },
      ),
    ),

  /** Opens a new bookable slot on the doctor's schedule. */
  create: async (data: ISlotForm, email: string): Promise<ApiEnvelope<ISlot>> =>
    withAuth(email, (config) =>
      axios.post<ApiEnvelope<ISlot>>(
        `${API_URL}/api/slots`,
        { ...data, email },
        config,
      ),
    ),

  /** Applies new date/time/fee/mode values to an open slot. */
  update: async (
    id: string,
    data: ISlotForm,
    email: string,
  ): Promise<ApiEnvelope<ISlot>> =>
    withAuth(email, (config) =>
      axios.patch<ApiEnvelope<ISlot>>(
        `${API_URL}/api/slots/${id}`,
        { ...data, email },
        config,
      ),
    ),

  /** Removes a slot that has not been booked yet. */
  delete: async (id: string, email: string): Promise<ApiEnvelope<null>> =>
    withAuth(email, (config) =>
      axios.delete<ApiEnvelope<null>>(`${API_URL}/api/slots/${id}`, {
        ...config,
        params: { email },
      }),
    ),
};
