import { CarForm } from "@/components/cars";
import { AdminBackLink } from "@/components/admin/admin-back-link";

export default async function NewCarPage() {
  return (
    <div className="bg-background min-h-screen">
      <div className="container mx-auto px-4 py-4 sm:py-8">
        <AdminBackLink href="/admin/cars" label="Vehículos" />
        <CarForm mode="create" />
      </div>
    </div>
  );
}
