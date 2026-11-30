"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import { ArrowLeft, CalendarDays, Clock, MapPin } from "lucide-react";

const fieldClass =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-gray-800 outline-none focus:border-[#7461A8] focus:ring-2 focus:ring-purple-100 disabled:bg-gray-100";

const appointmentTimes = Array.from({ length: 48 }, (_, index) => {
  const hour = String(Math.floor(index / 2)).padStart(2, "0");
  const minute = index % 2 === 0 ? "00" : "30";
  return `${hour}:${minute}`;
});

function localDateValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatTime(time) {
  const [hour, minute] = time.split(":").map(Number);
  return new Date(2000, 0, 1, hour, minute).toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function BookingForm() {
  const router = useRouter();
  const [states, setStates] = useState([]);
  const [stateId, setStateId] = useState("");
  const [facilityId, setFacilityId] = useState("");
  const [date, setDate] = useState(localDateValue(new Date()));
  const [time, setTime] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadOptions() {
      try {
        const response = await fetch("/api/appointments/booking", {
          signal: controller.signal,
          cache: "no-store",
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load appointment options.");
        }

        setStates(data.states);
      } catch (loadError) {
        if (loadError.name !== "AbortError") {
          console.error("Load appointment options error:", loadError);
          setError(loadError.message || "Unable to load appointment options.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadOptions();
    return () => controller.abort();
  }, []);

  const facilities = useMemo(
    () => states.find((state) => state.id === stateId)?.facilities || [],
    [stateId, states]
  );
  const facility = facilities.find((item) => item.id === facilityId);
  const timesForSelectedDate =
    date === localDateValue(new Date())
      ? appointmentTimes.filter(
          (appointmentTime) => new Date(`${date}T${appointmentTime}`) > new Date()
        )
      : appointmentTimes;

  function handleStateChange(event) {
    setStateId(event.target.value);
    setFacilityId("");
    setTime("");
  }

  function handleFacilityChange(event) {
    setFacilityId(event.target.value);
    setTime("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/appointments/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          facilityId,
          startAt: new Date(`${date}T${time}`).toISOString(),
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to book this appointment.");
      }

      setStateId("");
      setFacilityId("");
      setDate(localDateValue(new Date()));
      setTime("");
      router.replace("/appointments/book?booking=confirmed");
    } catch (submitError) {
      console.error("Book appointment error:", submitError);
      setError(submitError.message || "Unable to book this appointment.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#FFFCF8]">
      <Header />
      <div className="mx-auto max-w-4xl px-5 py-10 md:px-8">
        <Link
          href="/appointments/book"
          className="inline-flex items-center gap-2 text-sm text-[#805B91] hover:underline"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to appointment booking
        </Link>

        <div className="mt-7">
          <h1 className="text-3xl font-bold text-[#684477]">
            Choose an appointment time
          </h1>
          <p className="mt-2 text-[#655B6B]">
            Select your state, facility, date, and any half-hour time.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-7 space-y-6 rounded-2xl border border-[#F0E8EF] bg-white p-5 shadow-sm sm:p-8"
        >
          {loading ? (
            <p className="py-5 text-center text-sm text-gray-500">
              Loading states and facilities...
            </p>
          ) : (
            <>
              <div>
                <label
                  htmlFor="booking-state"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  State
                </label>
                <select
                  id="booking-state"
                  value={stateId}
                  onChange={handleStateChange}
                  required
                  className={fieldClass}
                >
                  <option value="">Choose a state</option>
                  {states.map((state) => (
                    <option key={state.id} value={state.id}>
                      {state.name}
                    </option>
                  ))}
                </select>
                {states.length === 0 && (
                  <p className="mt-2 text-sm text-gray-500">
                    No states are available for booking yet.
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="booking-facility"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Health facility
                </label>
                <select
                  id="booking-facility"
                  value={facilityId}
                  onChange={handleFacilityChange}
                  disabled={!stateId}
                  required
                  className={fieldClass}
                >
                  <option value="">Choose a facility</option>
                  {facilities.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
                {stateId && facilities.length === 0 && (
                  <p className="mt-2 text-sm text-gray-500">
                    There are no facilities in this state yet.
                  </p>
                )}
                {facility?.address && (
                  <p className="mt-2 flex items-center gap-1 text-sm text-gray-500">
                    <MapPin size={14} aria-hidden="true" />
                    {facility.address}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="booking-date"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Date
                </label>
                <input
                  id="booking-date"
                  type="date"
                  value={date}
                  min={localDateValue(new Date())}
                  onChange={(event) => {
                    setDate(event.target.value);
                    setTime("");
                  }}
                  required
                  className={fieldClass}
                />
              </div>

              <div>
                <label
                  htmlFor="booking-time"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Time
                </label>
                <select
                  id="booking-time"
                  value={time}
                  onChange={(event) => setTime(event.target.value)}
                  disabled={!facilityId || timesForSelectedDate.length === 0}
                  required
                  className={fieldClass}
                >
                  <option value="">
                    {timesForSelectedDate.length
                      ? "Choose a time"
                      : "No future times remain today"}
                  </option>
                  {timesForSelectedDate.map((appointmentTime) => (
                    <option key={appointmentTime} value={appointmentTime}>
                      {formatTime(appointmentTime)}
                    </option>
                  ))}
                </select>
                {facilityId && (
                  <p className="mt-2 flex items-center gap-1 text-sm text-gray-500">
                    <Clock size={14} aria-hidden="true" />
                    Appointments are available every 30 minutes, around the
                    clock.
                  </p>
                )}
              </div>

              {error && (
                <p
                  className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
                  role="alert"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={!facilityId || !time || submitting}
                className="w-full rounded-xl bg-[#805B91] px-6 py-3 font-semibold text-white transition hover:bg-[#684477] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {submitting ? "Booking..." : "Confirm appointment"}
              </button>
            </>
          )}
        </form>
      </div>
    </main>
  );
}
