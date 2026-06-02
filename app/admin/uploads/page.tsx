import AdminSectionPage from "@/components/AdminSectionPage";

export default function AdminUploadsPage() {
  return (
    <AdminSectionPage
      title="Uploads"
      eyebrow="Submission intake"
      description="Monitor the upload workflow and jump into the public upload form when you need to add a new exam file."
      iconName="uploads"
      actions={[
        "Keep uploaded files organized before they enter the review queue.",
        "Use consistent metadata so exams stay easy to search and filter.",
        "Add a new exam through the upload workflow when the catalog needs updates.",
      ]}
      primaryHref="/upload"
      primaryLabel="Upload exam"
    />
  );
}
