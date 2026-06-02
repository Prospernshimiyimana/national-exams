import AdminSectionPage from "@/components/AdminSectionPage";

export default function AdminExamsPage() {
  return (
    <AdminSectionPage
      title="Exams"
      eyebrow="Catalog management"
      description="Manage every exam record from one admin dashboard page. Use the main dashboard table for live approval, PDF review, and deletion actions."
      iconName="exams"
      actions={[
        "Review exam metadata before learners see it in the public catalog.",
        "Open PDFs in a new tab to confirm file quality and relevance.",
        "Return to the dashboard table for live approve and delete controls.",
      ]}
      primaryHref="/admin"
      primaryLabel="Open exam table"
    />
  );
}
