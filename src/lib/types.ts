
import { FieldValue } from "firebase/firestore";

export type TaskStatus = "Started & Ongoing" | "Approved" | "Rejected" | "Paid" | "Pending Review";

export type Faq = {
  question: string;
  answer: string;
};

export type Task = {
  id: string; // Document ID from Firestore
  name: string;
  reward: number; // Payout to the user
  totalReward?: number; // Total amount from the advertiser
  icon?: string;
  hint?: string;
  banner?: string;
  description: string;
  cardDescription?: string; // New field for the homepage card
  steps: string; // Storing as a single string, separated by newlines
  link: string;
  isInstant: boolean;
  isHighPaying: boolean;
  isLimitedTime?: boolean;
  offerEndDate?: string | FieldValue;
  youtubeLink?: string;
  faqs?: Faq[];
  createdAt?: FieldValue;
  verificationType?: 'automatic' | 'screenshot';
  copyPasteComment?: string;
};

export type User = {
    id: string; // Should be UID from Firebase
    fullName?: string;
    email?: string;
    phone?: string;
    upiId?: string;
};

export type Transaction = {
  id?: string; // Document ID from Firestore
  userId: string;
  taskId: string;
  title: string; // e.g., "PlayerzPot Task" or "Referral Bonus"
  amount: number;
  status: TaskStatus;
  date: Date | FieldValue;
  screenshotURLs?: string[];
};

export type Banner = {
  id: string; // Document ID from Firestore
  title: string;
  imageUrl: string;
  link?: string;
  createdAt: FieldValue;
};


// This can be used for a joined view if needed
export type UserTask = {
  transactionId: number;
  user: User;
  task: Task;
  status: TaskStatus;
  date: Date;
};

export type UserActivity = {
    id?: string;
    userName: string;
    taskName: string;
    reward: number;
}
