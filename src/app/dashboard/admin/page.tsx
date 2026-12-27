import DashboardPlaceholder from "@/components/dashboard/DashboardPlaceholder";

export default function AdminDashboardPage() {
  return (
    <DashboardPlaceholder
      title="Admin Dashboard"
      subtitle="Marketplace oversight — moderation tools arrive in later phases."
      roleLabel="Admin"
      stats={[
        { label: "Total Users", value: "—" },
        { label: "Pending Listings", value: "—" },
        { label: "Seller Applications", value: "—" },
        { label: "Open Orders", value: "—" },
      ]}
      sections={[
        { title: "User Management", description: "Review members and roles when accounts launch." },
        { title: "Listing Approvals", description: "Approve or reject submitted listings before they go public." },
        { title: "Seller Applications", description: "Review applications from members who want to sell." },
        { title: "Orders & Payments", description: "Monitor transactions and payment records (payments are a later phase)." },
      ]}
    />
  );
}
