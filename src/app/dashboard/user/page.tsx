import DashboardPlaceholder from "@/components/dashboard/DashboardPlaceholder";

export default function UserDashboardPage() {
  return (
    <DashboardPlaceholder
      title="My Dashboard"
      subtitle="Your Kiilagbe activity at a glance — once accounts launch."
      roleLabel="User"
      stats={[
        { label: "My Orders", value: "—" },
        { label: "Active Orders", value: "—" },
        { label: "Saved Listings", value: "—" },
        { label: "Reviews Given", value: "—" },
      ]}
      sections={[
        { title: "My Orders", description: "Track purchases from other community members here in a later phase." },
        { title: "Saved Listings", description: "Your shortlist of pre-owned finds will live here." },
        { title: "Profile Settings", description: "Name, photo, location, and preferences — coming soon." },
        { title: "Become a Seller", description: "Apply to sell your own pre-owned products in a later phase." },
      ]}
    />
  );
}
