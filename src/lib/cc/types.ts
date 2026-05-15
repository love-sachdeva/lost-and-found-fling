export type ItemType = "lost" | "found";
export type ItemStatus =
  | "open"
  | "possible"
  | "claim_requested"
  | "more_proof"
  | "reunited"
  | "rejected";

export interface Item {
  id: string;
  type: ItemType;
  title: string;
  description: string;
  imageUrl: string;
  imageHash?: string;
  location: string;
  dateTime: string; // ISO
  category: string;
  color: string;
  posterId: string;
  posterName: string;
  status: ItemStatus;
  tags: string[];
}

export interface ChatMessage {
  id: string;
  fromId: string;
  fromName: string;
  text: string;
  ts: number;
}

export interface Claim {
  id: string;
  itemId: string;
  claimantId: string;
  claimantName: string;
  reason: string;
  hiddenDetail: string;
  handover: string;
  message: string;
  status: "claim_requested" | "more_proof" | "rejected" | "accepted";
  createdAt: number;
  matchScore?: number;
  messages: ChatMessage[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: "student" | "security";
  avatarColor: string;
  avatarUrl?: string;
}

export interface Notification {
  id: string;
  text: string;
  ts: number;
  read?: boolean;
  channel?: "app" | "email" | "whatsapp";
}
