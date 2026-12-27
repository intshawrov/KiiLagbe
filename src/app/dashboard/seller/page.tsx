import DashboardPlaceholder from "@/components/dashboard/DashboardPlaceholder";

export default function SellerDashboardPage() {
  return (
    <DashboardPlaceholder
      title="Seller Dashboard"
      subtitle="Manage your listings and sales — seller tools arrive in later phases."
      roleLabel="Seller"
      stats={[
        { label: "My Listings", value: "—" },
        { label: "Incoming Orders", value: "—" },
        { label: "Pending Payouts", value: "—" },
        { label: "Seller Rating", value: "—" },
      ]}
      sections={[
        { title: "My Listings", description: "Your published and draft listings will be managed here." },
        { title: "Add Listing", description: "Post a pre-owned product with photos, price, and condition." },
        { title: "Incoming Orders", description: "Accept and fulfil orders from buyers in your community." },
        { title: "Seller Application", description: "Apply to become a seller when applications open in a later phase." },
      ]}
    />
  );
}
