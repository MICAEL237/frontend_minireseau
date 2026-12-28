import { RoleGuard } from "@/guards/role.guard";
import { BookingForm } from "@/features/coiffures/components/booking-form";

export default function RendezVousPage() {
  return (
    <RoleGuard role="client" redirectTo="/admin/dashboard">
      <BookingForm />
    </RoleGuard>
  );
}
