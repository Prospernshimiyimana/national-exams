import { db } from "@/lib/firebase";
import { collection, getDocs, doc, updateDoc, deleteDoc, query, orderBy } from "firebase/firestore";

export interface User {
  uid: string;
  email: string;
  role: "admin" | "user";
  createdAt?: string;
}

const USERS_COLLECTION = "users";

function isPermissionDenied(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "permission-denied"
  );
}

/**
 * Fetch all users from Firestore
 */
export async function getAllUsers(): Promise<User[]> {
  try {
    const usersRef = collection(db, USERS_COLLECTION);
    const q = query(usersRef, orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);
    
    const users: User[] = [];
    snapshot.forEach((doc) => {
      const data = doc.data();
      users.push({
        uid: doc.id,
        email: data.email || "Unknown",
        role: data.role || "user",
        createdAt: data.createdAt,
      });
    });
    
    return users;
  } catch (error) {
    if (isPermissionDenied(error)) {
      console.warn(
        "Could not fetch users because Firestore denied access. Make sure the signed-in account is an admin and the latest firestore.rules are deployed."
      );
      return [];
    }

    console.error("Error fetching users:", error);
    throw new Error("Failed to fetch users");
  }
}

/**
 * Promote a user to admin
 */
export async function promoteUserToAdmin(uid: string): Promise<{ success: boolean; error?: string }> {
  try {
    const userDocRef = doc(db, USERS_COLLECTION, uid);
    await updateDoc(userDocRef, { role: "admin" });
    return { success: true };
  } catch (error) {
    console.error("Error promoting user to admin:", error);
    return { success: false, error: "Failed to promote user to admin" };
  }
}

/**
 * Remove admin privileges from a user
 */
export async function removeAdminPrivileges(uid: string): Promise<{ success: boolean; error?: string }> {
  try {
    const userDocRef = doc(db, USERS_COLLECTION, uid);
    await updateDoc(userDocRef, { role: "user" });
    return { success: true };
  } catch (error) {
    console.error("Error removing admin privileges:", error);
    return { success: false, error: "Failed to remove admin privileges" };
  }
}

/**
 * Delete a user from Firestore
 */
export async function deleteUser(uid: string): Promise<{ success: boolean; error?: string }> {
  try {
    const userDocRef = doc(db, USERS_COLLECTION, uid);
    await deleteDoc(userDocRef);
    return { success: true };
  } catch (error) {
    console.error("Error deleting user:", error);
    return { success: false, error: "Failed to delete user" };
  }
}
