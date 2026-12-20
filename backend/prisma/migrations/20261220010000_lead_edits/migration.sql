-- AlterTable: the Waiting rule counts from the last status move, not from edits
ALTER TABLE "Lead" ADD COLUMN "statusChangedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
UPDATE "Lead" SET "statusChangedAt" = "updatedAt";

-- CreateTable
CREATE TABLE "LeadChange" (
    "id" TEXT NOT NULL,
    "leadId" TEXT NOT NULL,
    "field" TEXT NOT NULL,
    "oldValue" TEXT,
    "newValue" TEXT,
    "changedById" TEXT NOT NULL,
    "changedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LeadChange_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LeadChange_leadId_changedAt_idx" ON "LeadChange"("leadId", "changedAt");

-- AddForeignKey
ALTER TABLE "LeadChange" ADD CONSTRAINT "LeadChange_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "Lead"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LeadChange" ADD CONSTRAINT "LeadChange_changedById_fkey" FOREIGN KEY ("changedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
