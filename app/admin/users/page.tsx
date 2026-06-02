"use client";

import { useEffect, useState } from "react";
import { Crown, Loader2, Shield, ShieldAlert, Trash2, Users } from "lucide-react";
import { motion } from "framer-motion";
import AdminLayout from "@/components/admin/AdminLayout";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { StatCardSkeleton } from "@/components/admin/AdminLoadingSkeleton";
import RequireAuth from "@/components/RequireAuth";
import Button from "@/components/Button";
import Modal from "@/components/Modal";
import { useAuth } from "@/components/AuthProvider";
import { fadeInUp, staggerContainer } from "@/lib/animations";
import { useToast } from "@/components/ToastProvider";
import {
  deleteUser,
  getAllUsers,
  promoteUserToAdmin,
  removeAdminPrivileges,
  type User,
} from "@/lib/admin/users";

type PendingAction =
  | { type: "promote"; user: User }
  | { type: "demote"; user: User }
  | { type: "delete"; user: User }
  | null;

function roleBadge(role: User["role"]) {
  if (role === "admin") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-100">
        <Crown className="size-3.5" aria-hidden />
        Admin
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200">
      <Users className="size-3.5" aria-hidden />
      User
    </span>
  );
}

export default function UsersPage() {
  const { success, error: toastError } = useToast();
  const { user, loading: authLoading } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionKey, setActionKey] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);

  useEffect(() => {
    if (authLoading) return;

    if (user?.role !== "admin") {
      return;
    }

    let cancelled = false;

    getAllUsers()
      .then((fetchedUsers) => {
        if (!cancelled) {
          setUsers(fetchedUsers);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          console.error("Failed to load users:", error);
          toastError("Failed to load users");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [authLoading, toastError, user?.role]);

  const adminCount = users.filter((user) => user.role === "admin").length;
  const userCount = users.filter((user) => user.role === "user").length;

  const confirmAction = async () => {
    if (!pendingAction) return;

    const { user, type } = pendingAction;
    const key = `${type}:${user.uid}`;
    setActionKey(key);

    try {
      if (type === "promote") {
        const result = await promoteUserToAdmin(user.uid);
        if (!result.success) {
          toastError(result.error || "Failed to promote user.");
          return;
        }
        setUsers((currentUsers) =>
          currentUsers.map((item) =>
            item.uid === user.uid ? { ...item, role: "admin" as const } : item
          )
        );
        success("User promoted to admin.");
      }

      if (type === "demote") {
        const result = await removeAdminPrivileges(user.uid);
        if (!result.success) {
          toastError(result.error || "Failed to remove admin privileges.");
          return;
        }
        setUsers((currentUsers) =>
          currentUsers.map((item) =>
            item.uid === user.uid ? { ...item, role: "user" as const } : item
          )
        );
        success("Admin privileges removed.");
      }

      if (type === "delete") {
        const result = await deleteUser(user.uid);
        if (!result.success) {
          toastError(result.error || "Failed to delete user.");
          return;
        }
        setUsers((currentUsers) =>
          currentUsers.filter((item) => item.uid !== user.uid)
        );
        success("User deleted.");
      }

      setPendingAction(null);
    } catch {
      toastError("User action failed.");
    } finally {
      setActionKey(null);
    }
  };

  const modalTitle =
    pendingAction?.type === "promote"
      ? "Promote user?"
      : pendingAction?.type === "demote"
        ? "Remove admin role?"
        : "Delete user?";

  const modalDescription =
    pendingAction?.type === "promote"
      ? "This user will gain full access to the admin console."
      : pendingAction?.type === "demote"
        ? "This user will become a regular account and lose admin access."
        : "This removes the user document from Firestore.";

  return (
    <RequireAuth role="admin">
      <AdminLayout>
        <motion.div
          className="space-y-8"
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
        >
          <AdminPageHeader
            eyebrow="Access Control"
            title="Users"
            description="Manage registered accounts, admin roles, and access to protected dashboard features."
            icon={Users}
          />

          <motion.section variants={fadeInUp}>
            {loading ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <StatCardSkeleton />
                <StatCardSkeleton />
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center gap-4">
                    <div className="flex size-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700 ring-1 ring-blue-100">
                      <Crown className="size-5" aria-hidden />
                    </div>
                    <div>
                      <p className="text-2xl font-semibold text-slate-950">
                        {adminCount}
                      </p>
                      <p className="text-sm text-slate-500">Admins</p>
                    </div>
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center gap-4">
                    <div className="flex size-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700 ring-1 ring-slate-200">
                      <Users className="size-5" aria-hidden />
                    </div>
                    <div>
                      <p className="text-2xl font-semibold text-slate-950">
                        {userCount}
                      </p>
                      <p className="text-sm text-slate-500">Regular users</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.section>

          <motion.section
            className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
            variants={fadeInUp}
          >
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="text-base font-semibold text-slate-950">User list</h2>
              <p className="mt-1 text-sm text-slate-500">
                {users.length} account{users.length === 1 ? "" : "s"} found
              </p>
            </div>

            {loading ? (
              <div className="flex justify-center py-16">
                <Loader2 className="size-8 animate-spin text-slate-400" aria-hidden />
              </div>
            ) : users.length === 0 ? (
              <div className="px-6 py-16 text-center">
                <Users className="mx-auto size-12 text-slate-300" aria-hidden />
                <p className="mt-4 text-lg font-semibold text-slate-950">
                  No users found
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  Registered accounts will appear here after signup.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {users.map((user) => (
                  <motion.div
                    key={user.uid}
                    className="grid gap-4 px-5 py-4 transition hover:bg-slate-50 lg:grid-cols-[1.5fr_0.7fr_0.8fr_1fr] lg:items-center"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-slate-950 text-sm font-semibold text-white">
                        {user.email[0]?.toUpperCase() || "U"}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-slate-950">
                          {user.email}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">{user.uid}</p>
                      </div>
                    </div>
                    <div>{roleBadge(user.role)}</div>
                    <div className="text-sm text-slate-500">
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString()
                        : "Joined date unavailable"}
                    </div>
                    <div className="flex flex-wrap gap-2 lg:justify-end">
                      {user.role === "user" ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          disabled={Boolean(actionKey)}
                          onClick={() => setPendingAction({ type: "promote", user })}
                        >
                          <Shield className="size-4" aria-hidden />
                          Promote
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          disabled={Boolean(actionKey)}
                          onClick={() => setPendingAction({ type: "demote", user })}
                        >
                          <ShieldAlert className="size-4" aria-hidden />
                          Demote
                        </Button>
                      )}
                      <Button
                        type="button"
                        size="sm"
                        variant="danger"
                        disabled={Boolean(actionKey)}
                        onClick={() => setPendingAction({ type: "delete", user })}
                      >
                        <Trash2 className="size-4" aria-hidden />
                        Delete
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.section>
        </motion.div>

        <Modal
          open={Boolean(pendingAction)}
          title={modalTitle}
          description={modalDescription}
          onClose={() => setPendingAction(null)}
        >
          <div className="space-y-5">
            <div className="rounded-lg bg-slate-50 p-4 text-sm text-slate-700">
              {pendingAction?.user.email}
            </div>
            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setPendingAction(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant={pendingAction?.type === "delete" ? "danger" : "primary"}
                onClick={() => void confirmAction()}
                disabled={Boolean(actionKey)}
              >
                {actionKey ? "Working..." : "Confirm"}
              </Button>
            </div>
          </div>
        </Modal>
      </AdminLayout>
    </RequireAuth>
  );
}
