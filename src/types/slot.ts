export type SlotMode = "Online" | "In-Person";

export type SlotStatus = "Available" | "Booked";

export interface ISlot {
  _id: string;
  doctorId: string;
  doctorName: string;
  clinicId: string;
  date: string;
  startTime: string;
  endTime: string;
  fee: number;
  mode: SlotMode;
  status: SlotStatus;
}

export interface ISlotForm {
  date: string;
  startTime: string;
  endTime: string;
  fee: number;
  mode: SlotMode;
}

export interface ISlotPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/** Payload of `GET /api/slots/my-slots`. */
export interface SlotListData {
  slots: ISlot[];
  pagination: ISlotPagination;
}
