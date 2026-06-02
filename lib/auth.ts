import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

// Admin email whitelist - only these emails will get admin role
export const ADMIN_EMAILS: readonly string[] = [
  "admin@gmail.com",
] as const;

/**
 * Check if an email address is in the admin whitelist
 */
export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return ADMIN_EMAILS.includes(email.toLowerCase().trim());
}

export type UserRole = "admin" | "user";

export type AppUser = {
  uid: string;
  email: string | null;
  role: UserRole;
  createdAt: Date | null;
};

type UserDocument = {
  email?: unknown;
  role?: unknown;
  createdAt?: Timestamp | Date;
};

export const USERS_COLLECTION = "users";

function parseRole(value: unknown): UserRole {
  return value === "admin" ? "admin" : "user";
}

function parseDate(value: UserDocument["createdAt"]): Date | null {
  if (!value) return null;
  if (value instanceof Date) return value;
  if ("toDate" in value && typeof value.toDate === "function") {
    return value.toDate();
  }
  return null;
}

export async function getUserProfile(user: User): Promise<AppUser> {
  const ref = doc(db, USERS_COLLECTION, user.uid);
  const snap = await getDoc(ref);
  const whitelistedAdmin = isAdminEmail(user.email);

  if (!snap.exists()) {
    // Determine role based on admin email whitelist
    const role: UserRole = whitelistedAdmin ? "admin" : "user";

    const profile = {
      email: user.email ?? "",
      role,
      createdAt: serverTimestamp(),
    };
    await setDoc(ref, profile);
    return {
      uid: user.uid,
      email: user.email,
      role,
      createdAt: null,
    };
  }

  const data = snap.data() as UserDocument;
  const role = whitelistedAdmin ? "admin" : parseRole(data.role);

  if (whitelistedAdmin && data.role !== "admin") {
    await updateDoc(ref, { role });
  }

  return {
    uid: user.uid,
    email: typeof data.email === "string" ? data.email : user.email,
    role,
    createdAt: parseDate(data.createdAt),
  };
}

export function watchAuthState(
  onChange: (user: AppUser | null) => void,
  onError?: (error: Error) => void
) {
  return onAuthStateChanged(
    auth,
    async (firebaseUser) => {
      try {
        onChange(firebaseUser ? await getUserProfile(firebaseUser) : null);
      } catch (error) {
        onError?.(error instanceof Error ? error : new Error("Auth failed"));
        onChange(null);
      }
    },
    (error) => onError?.(error)
  );
}

export async function loginWithEmail(email: string, password: string) {
  const credential = await signInWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );
  return getUserProfile(credential.user);
}

export async function signupWithEmail(email: string, password: string) {
  const credential = await createUserWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );
  const role: UserRole = isAdminEmail(credential.user.email ?? email)
    ? "admin"
    : "user";
  const profile = {
    email: credential.user.email ?? email.trim(),
    role,
    createdAt: serverTimestamp(),
  };
  await setDoc(doc(db, USERS_COLLECTION, credential.user.uid), profile);
  return getUserProfile(credential.user);
}

export function logout() {
  return signOut(auth);
}
