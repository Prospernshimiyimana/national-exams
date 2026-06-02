import AdminSectionPage from "@/components/AdminSectionPage";

export default function AdminSettingsPage() {
  return (
    <AdminSectionPage
      title="Settings"
      eyebrow="Rwanda Exams Hub"
      description="Configure admin settings for the Rwanda national exam papers platform. Manage access controls, review workflows, and system preferences."
      iconName="settings"
      actions={[
        "Review and update Firestore security rules for proper access control.",
        "Configure admin email whitelist in firestore.rules for team access.",
        "Set up exam review guidelines and approval workflows.",
        "Monitor system performance and user analytics settings.",
      ]}
      primaryHref="/admin"
      primaryLabel="Back to dashboard"
    />
  );
}
