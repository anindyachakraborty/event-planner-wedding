import {
  collection,
  type FirestoreDataConverter,
  type QueryDocumentSnapshot,
} from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import type {
  AppUser,
  WeddingEvent,
  PlannerTask,
  VendorBooking,
  DressItem,
  CateringItem,
  DecorationItem,
  PhotoBoardItem,
  EntryPlan,
  BudgetEntry,
} from "@/lib/types";

function makeConverter<T extends { id: string }>(): FirestoreDataConverter<T> {
  return {
    toFirestore(data: T) {
      const { id, ...rest } = data;
      return rest;
    },
    fromFirestore(snapshot: QueryDocumentSnapshot) {
      return { id: snapshot.id, ...snapshot.data() } as T;
    },
  };
}

export const usersCol = collection(db, "users").withConverter(makeConverter<AppUser>());
export const eventsCol = collection(db, "events").withConverter(makeConverter<WeddingEvent>());
export const tasksCol = collection(db, "tasks").withConverter(makeConverter<PlannerTask>());
export const vendorsCol = collection(db, "vendors").withConverter(makeConverter<VendorBooking>());
export const dressesCol = collection(db, "dresses").withConverter(makeConverter<DressItem>());
export const cateringCol = collection(db, "cateringItems").withConverter(makeConverter<CateringItem>());
export const decorationsCol = collection(db, "decorations").withConverter(makeConverter<DecorationItem>());
export const photoBoardsCol = collection(db, "photoBoards").withConverter(makeConverter<PhotoBoardItem>());
export const entriesCol = collection(db, "entries").withConverter(makeConverter<EntryPlan>());
export const budgetCol = collection(db, "budgetEntries").withConverter(makeConverter<BudgetEntry>());
