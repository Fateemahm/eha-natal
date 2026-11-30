/*
  Warnings:

  - You are about to drop the column `lgaId` on the `HealthcareFacility` table. All the data in the column will be lost.
  - You are about to drop the `Appointment` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `AppointmentService` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `AppointmentSlot` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `FacilityService` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `LGA` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `stateId` to the `HealthcareFacility` table without a default value. This is not possible if the table is not empty.
  - Added the required column `createdBy` to the `State` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Appointment" DROP CONSTRAINT "Appointment_slotId_fkey";

-- DropForeignKey
ALTER TABLE "Appointment" DROP CONSTRAINT "Appointment_userId_fkey";

-- DropForeignKey
ALTER TABLE "AppointmentSlot" DROP CONSTRAINT "AppointmentSlot_facilityServiceId_fkey";

-- DropForeignKey
ALTER TABLE "FacilityService" DROP CONSTRAINT "FacilityService_facilityId_fkey";

-- DropForeignKey
ALTER TABLE "FacilityService" DROP CONSTRAINT "FacilityService_serviceId_fkey";

-- DropForeignKey
ALTER TABLE "HealthcareFacility" DROP CONSTRAINT "HealthcareFacility_lgaId_fkey";

-- DropForeignKey
ALTER TABLE "LGA" DROP CONSTRAINT "LGA_stateId_fkey";

-- AlterTable
ALTER TABLE "HealthcareFacility" DROP COLUMN "lgaId",
ADD COLUMN     "stateId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "State" ADD COLUMN     "createdBy" TEXT NOT NULL;

-- DropTable
DROP TABLE "Appointment";

-- DropTable
DROP TABLE "AppointmentService";

-- DropTable
DROP TABLE "AppointmentSlot";

-- DropTable
DROP TABLE "FacilityService";

-- DropTable
DROP TABLE "LGA";

-- AddForeignKey
ALTER TABLE "HealthcareFacility" ADD CONSTRAINT "HealthcareFacility_stateId_fkey" FOREIGN KEY ("stateId") REFERENCES "State"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
