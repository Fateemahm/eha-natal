import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import BookingForm from "./booking-form";

export default async function SelectAppointmentPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/sign-in?callbackUrl=%2Fappointments%2Fbook%2Fselect");
  }

  return <BookingForm />;
}
