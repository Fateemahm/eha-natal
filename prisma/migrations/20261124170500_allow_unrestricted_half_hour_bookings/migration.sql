-- Preserve existing bookings while moving them from published slots to
-- directly selected facility appointment times.
ALTER TABLE "Appointment"
ADD COLUMN "facilityId" TEXT,
ADD COLUMN "startAt" TIMESTAMP(3),
ADD COLUMN "endAt" TIMESTAMP(3);

UPDATE "Appointment" AS appointment
SET
    "facilityId" = slot."facilityId",
    "startAt" = slot."startAt",
    "endAt" = slot."endAt"
FROM "AppointmentSlot" AS slot
WHERE appointment."slotId" = slot."id";

ALTER TABLE "Appointment"
ALTER COLUMN "facilityId" SET NOT NULL,
ALTER COLUMN "startAt" SET NOT NULL,
ALTER COLUMN "endAt" SET NOT NULL;

ALTER TABLE "Appointment"
DROP CONSTRAINT "Appointment_slotId_fkey";

DROP INDEX "Appointment_userId_slotId_key";

ALTER TABLE "Appointment"
DROP COLUMN "slotId";

CREATE INDEX "Appointment_facilityId_startAt_idx"
ON "Appointment"("facilityId", "startAt");

ALTER TABLE "Appointment"
ADD CONSTRAINT "Appointment_facilityId_fkey"
FOREIGN KEY ("facilityId") REFERENCES "HealthcareFacility"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

DROP TABLE "AppointmentSlot";
