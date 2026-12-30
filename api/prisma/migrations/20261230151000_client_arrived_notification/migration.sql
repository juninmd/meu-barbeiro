-- AlterTable
ALTER TABLE "Appointment" ADD COLUMN "arrivedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "Membership" ALTER COLUMN "notificationTypes" SET DEFAULT ARRAY['NEW_APPOINTMENT', 'CANCELLATION', 'RESCHEDULE', 'NO_SHOW', 'CLIENT_ARRIVED', 'DAILY_SUMMARY']::TEXT[];

-- Enable client arrival alerts for existing memberships that haven't opted in yet.
UPDATE "Membership"
SET "notificationTypes" = array_append("notificationTypes", 'CLIENT_ARRIVED')
WHERE NOT ('CLIENT_ARRIVED' = ANY("notificationTypes"));
