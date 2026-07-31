export interface ChatUser {
  _id: string;
  name: string;
  avatarUrl: string;
}

export interface Conversation {
  _id: string;
  participants: ChatUser[];
  listing?: { _id: string; book: { title: string; coverImageUrl: string } };
  lastMessage?: { text: string; sender: string; sentAt: string };
  updatedAt: string;
}

export interface Message {
  _id: string;
  conversation: string;
  sender: ChatUser;
  text: string;
  readBy: string[];
  createdAt: string;
}
