"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";

const fieldClass =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-gray-800 outline-none focus:border-[#7461A8] focus:ring-2 focus:ring-purple-100";

export default function Modal() {
  const [states, setStates] = useState([]);
  const [selectedStateId, setSelectedStateId] = useState("");
  const [selectedFacilityId, setSelectedFacilityId] = useState("");
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const [dialog, setDialog] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const facilities = useMemo(() => {
    const allFacilities = states.flatMap((state) =>
      state.facilities.map((facility) => ({
        ...facility,
        stateId: state.id,
        stateName: state.name,
      }))
    );

    return selectedStateId
      ? allFacilities.filter((facility) => facility.stateId === selectedStateId)
      : allFacilities;
  }, [selectedStateId, states]);

  const selectedFacility = facilities.find(
    (facility) => facility.id === selectedFacilityId
  );

  const loadLocations = useCallback(async (signal) => {
    try {
      const response = await fetch("/api/admin/locations", { signal });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load locations.");
      }

      setStates(data.states);
      setPageError("");
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("Load admin locations error:", error);
        setPageError(error.message || "Unable to load locations.");
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadLocations(controller.signal);
    return () => controller.abort();
  }, [loadLocations]);

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setFormError("");

    const formData = new FormData(event.currentTarget);
    const type = dialog;
    const payload =
      type === "state"
        ? { type, name: formData.get("name") }
        : {
            type,
            name: formData.get("name"),
            stateId: formData.get("stateId"),
            address: formData.get("address"),
            phone: formData.get("phone"),
            email: formData.get("email"),
          };

    try {
      const response = await fetch("/api/admin/locations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to add location.");
      }

      const controller = new AbortController();
      await loadLocations(controller.signal);
      if (type === "state") setSelectedStateId(data.state.id);
      if (type === "facility") {
        setSelectedStateId(data.facility.stateId);
        setSelectedFacilityId(data.facility.id);
      }
      setDialog("");
      setAddMenuOpen(false);
    } catch (error) {
      console.error("Add admin location error:", error);
      setFormError(error.message || "Unable to add location.");
    } finally {
      setSaving(false);
    }
  }

  function openDialog(type) {
    setFormError("");
    setDialog(type);
    setAddMenuOpen(false);
  }

  return (
    <section className="mt-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-[#684477]">
            States and health facilities
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Browse locations or add new states and facilities.
          </p>
        </div>
        <div className="relative">
          <button
            type="button"
            onClick={() => setAddMenuOpen((isOpen) => !isOpen)}
            aria-expanded={addMenuOpen}
            className="rounded-lg bg-[#805B91] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#684477]"
          >
            + Add
          </button>
          {addMenuOpen && (
            <div className="absolute right-0 z-10 mt-2 w-52 rounded-xl border border-[#E8DFEA] bg-white p-2 shadow-lg">
              <button
                type="button"
                onClick={() => openDialog("state")}
                className="block w-full rounded-lg px-3 py-2 text-left text-sm text-gray-700 hover:bg-[#F5EDF7]"
              >
                Add state
              </button>
              <button
                type="button"
                onClick={() => openDialog("facility")}
                disabled={states.length === 0}
                className="block w-full rounded-lg px-3 py-2 text-left text-sm text-gray-700 hover:bg-[#F5EDF7] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Add health facility
              </button>
            </div>
          )}
        </div>
      </div>

      {pageError && (
        <p
          className="mb-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert"
        >
          {pageError}
        </p>
      )}

      {loading ? (
        <p className="py-8 text-center text-sm text-gray-500">
          Loading states and facilities...
        </p>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          <section className="rounded-xl border border-[#E8DFEA] bg-white p-5">
            <h3 className="font-semibold text-[#684477]">States</h3>
            <label
              htmlFor="location-state-select"
              className="mb-2 mt-4 block text-sm font-medium text-gray-700"
            >
              Filter by state
            </label>
            <select
              id="location-state-select"
              value={selectedStateId}
              onChange={(event) => {
                setSelectedStateId(event.target.value);
                setSelectedFacilityId("");
              }}
              className={fieldClass}
            >
              <option value="">All states</option>
              {states.map((state) => (
                <option key={state.id} value={state.id}>
                  {state.name}
                </option>
              ))}
            </select>
            <ul className="mt-4 max-h-80 divide-y divide-[#F0E8EF] overflow-y-auto">
              {states
                .filter(
                  (state) => !selectedStateId || state.id === selectedStateId
                )
                .map((state) => (
                  <li
                    key={state.id}
                    className="flex items-center justify-between gap-3 py-3 text-sm"
                  >
                    <span className="font-medium text-gray-800">
                      {state.name}
                    </span>
                    <span className="text-gray-500">
                      {state.facilities.length} facilities
                    </span>
                  </li>
                ))}
              {states.length === 0 && (
                <li className="py-4 text-sm text-gray-500">
                  No states have been added yet.
                </li>
              )}
            </ul>
          </section>

          <section className="rounded-xl border border-[#E8DFEA] bg-white p-5">
            <h3 className="font-semibold text-[#684477]">Health facilities</h3>
            <p className="mb-4 mt-2 text-sm text-gray-500">
              {selectedStateId
                ? `Facilities in ${states.find((state) => state.id === selectedStateId)?.name}`
                : "Facilities across all states"}
            </p>
            <label
              htmlFor="location-facility-select"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Select a health facility
            </label>
            <select
              id="location-facility-select"
              value={selectedFacilityId}
              onChange={(event) => setSelectedFacilityId(event.target.value)}
              disabled={facilities.length === 0}
              className={fieldClass}
            >
              {facilities.length === 0 ? (
                <option value="">
                  {selectedStateId
                    ? "No facilities in this state"
                    : "No facilities available"}
                </option>
              ) : (
                <>
                  <option value="">All facilities</option>
                  {facilities.map((facility) => (
                    <option key={facility.id} value={facility.id}>
                      {facility.name} ({facility.stateName})
                    </option>
                  ))}
                </>
              )}
            </select>
            <ul className="mt-4 max-h-80 divide-y divide-[#F0E8EF] overflow-y-auto">
              {(selectedFacility ? [selectedFacility] : facilities).map(
                (facility) => (
                  <li key={facility.id} className="py-3">
                    <p className="text-sm font-medium text-gray-800">
                      {facility.name}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {[facility.stateName, facility.address]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </li>
                )
              )}
              {facilities.length === 0 && (
                <li className="py-4 text-sm text-gray-500">
                  No health facilities match this state.
                </li>
              )}
            </ul>
          </section>
        </div>
      )}

      {dialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) setDialog("");
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-location-title"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="mb-5 flex items-center justify-between gap-4">
              <h2
                id="add-location-title"
                className="text-xl font-bold text-[#684477]"
              >
                {dialog === "state" ? "Add a state" : "Add a health facility"}
              </h2>
              <button
                type="button"
                onClick={() => setDialog("")}
                disabled={saving}
                aria-label="Close dialog"
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="location-name"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  {dialog === "state" ? "State name" : "Facility name"}
                </label>
                <input
                  id="location-name"
                  name="name"
                  required
                  maxLength={120}
                  className={fieldClass}
                />
              </div>

              {dialog === "facility" && (
                <>
                  <div>
                    <label
                      htmlFor="facility-state"
                      className="mb-2 block text-sm font-medium text-gray-700"
                    >
                      State
                    </label>
                    <select
                      id="facility-state"
                      name="stateId"
                      required
                      defaultValue={selectedStateId}
                      className={fieldClass}
                    >
                      <option value="" disabled>
                        Choose a state
                      </option>
                      {states.map((state) => (
                        <option key={state.id} value={state.id}>
                          {state.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="facility-address"
                      className="mb-2 block text-sm font-medium text-gray-700"
                    >
                      Address (optional)
                    </label>
                    <input
                      id="facility-address"
                      name="address"
                      maxLength={300}
                      className={fieldClass}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="facility-phone"
                      className="mb-2 block text-sm font-medium text-gray-700"
                    >
                      Phone (optional)
                    </label>
                    <input
                      id="facility-phone"
                      name="phone"
                      type="tel"
                      maxLength={40}
                      className={fieldClass}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="facility-email"
                      className="mb-2 block text-sm font-medium text-gray-700"
                    >
                      Email (optional)
                    </label>
                    <input
                      id="facility-email"
                      name="email"
                      type="email"
                      maxLength={254}
                      className={fieldClass}
                    />
                  </div>
                </>
              )}

              {formError && (
                <p
                  className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
                  role="alert"
                >
                  {formError}
                </p>
              )}
              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-lg bg-[#805B91] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#684477] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Saving..." : dialog === "state" ? "Add state" : "Add facility"}
              </button>
            </form>
          </section>
        </div>
      )}
    </section>
  );
}
