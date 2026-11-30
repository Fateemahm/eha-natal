import Link from "next/link";
import Header from "@/components/Header";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Info,
  MapPin,
} from "lucide-react";

export default async function BookAppointmentPage({ searchParams }) {
  const { booking } = await searchParams;

  return (
    <main className="min-h-screen bg-[#FFFCF8]">
      <Header />

      <div className="mx-auto max-w-5xl px-5 py-10 md:px-8">
        <Link
          href="/appointments"
          className="inline-flex items-center gap-2 text-sm text-[#805B91] hover:underline"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Antenatal Calendar
        </Link>

        <div className="mt-8">
          <span className="rounded-full bg-[#F5EDF7] px-4 py-2 text-sm font-medium text-[#805B91]">
            Appointment Booking
          </span>
          <h1 className="mt-5 text-3xl font-bold text-[#684477] md:text-4xl">
            Book Your Healthcare Appointment
          </h1>
          <p className="mt-4 max-w-2xl leading-7 text-[#655B6B]">
            Choose your state and a healthcare facility to see available
            appointment dates and times.
          </p>
        </div>

        {booking === "confirmed" && (
          <div
            className="mt-6 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-green-800"
            role="status"
          >
            <CheckCircle2 size={20} aria-hidden="true" />
            <p className="font-medium">
              Your appointment has been booked successfully.
            </p>
          </div>
        )}

        <div className="mt-8 flex gap-3 rounded-2xl border border-[#F0E8EF] bg-white p-5">
          <Info
            className="mt-1 shrink-0 text-[#805B91]"
            size={21}
            aria-hidden="true"
          />
          <div>
            <h2 className="font-semibold text-[#684477]">
              Choose a time that works for you
            </h2>
            <p className="mt-1 text-sm leading-6 text-[#655B6B]">
              Select any future date and a time in 30-minute increments. Your
              appointment will be saved once confirmed.
            </p>
          </div>
        </div>

        <div className="mt-10 rounded-2xl bg-[#F5EDF7] p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <MapPin className="mt-1 shrink-0 text-[#805B91]" aria-hidden="true" />
            <div>
              <h2 className="text-xl font-semibold text-[#684477]">
                Find an appointment near you
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#655B6B]">
                Select a state, choose a facility, and browse the available
                appointment times for your preferred date.
              </p>
              <Link
                href="/appointments/book/select"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#805B91] px-6 py-3 font-medium text-white transition hover:bg-[#684477]"
              >
                <CalendarDays size={18} aria-hidden="true" />
                Find and book a time
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        <Link
          href="/appointments"
          className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#805B91] hover:underline"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Return to Antenatal Calendar
        </Link>
      </div>
    </main>
  );
}
