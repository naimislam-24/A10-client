/** A turn in the conversation sent to `POST /api/chat`. */
export type ChatRole = "user" | "assistant";

/** Payload entry for `conversationHistory`. */
export interface ChatConversationEntry {
  role: ChatRole;
  content: string;
}

/** A real, approved CareSync doctor attached to an assistant reply. */
export interface RecommendedDoctor {
  id: string;
  name: string;
  image: string | null;
  specialty: string;
  specialtyTitle: string;
  department: string;
  clinic: string;
  city: string;
  consultationFee: string;
  experienceYears: number | null;
  qualifications: string[];
  rating: number | null;
  reviewCount: number;
  verificationStatus: "pending" | "approved" | "rejected";
  verified: boolean;
}

/** Payload of `POST /api/chat`. */
export interface ChatReplyData {
  reply: string;
  doctors: RecommendedDoctor[];
  recommendedDepartments: string[];
  timestamp: string;
}

/** One rendered bubble in the chat window. */
export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  /** Epoch milliseconds used for the bubble timestamp. */
  createdAt: number;
  doctors?: RecommendedDoctor[];
  recommendedDepartments?: string[];
  /** Set when the request failed so the bubble can offer a retry. */
  failed?: boolean;
}
