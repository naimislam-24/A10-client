import axios from "axios";

import { API_URL, withAuth } from "@/lib/api-client";
import type { ApiEnvelope } from "@/types/api";
import type {
  ChatConversationEntry,
  ChatReplyData,
} from "@/types/chat";

/**
 * Conversational AI Health Assistant API. Runs through `withAuth` so the
 * Better Auth JWT is attached (and refreshed once on a 401) for every role —
 * patient, doctor and admin alike. Gemini itself is only ever called by the
 * Express backend; no key or model configuration reaches this bundle.
 */
export const chatService = {
  sendMessage: async (
    email: string | undefined,
    message: string,
    conversationHistory: ChatConversationEntry[],
  ): Promise<ApiEnvelope<ChatReplyData>> =>
    withAuth<ApiEnvelope<ChatReplyData>>(email, (config) =>
      axios.post<ApiEnvelope<ChatReplyData>>(
        `${API_URL}/api/chat`,
        { message, conversationHistory },
        { ...config, timeout: 60_000 },
      ),
    ),
};
