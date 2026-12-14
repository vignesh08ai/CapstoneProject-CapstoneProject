CREATE TABLE "Match" (
    "id" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "latestEventId" TEXT,
    "snapshot" JSONB,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Match_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Match_providerId_key" ON "Match"("providerId");

CREATE TABLE "ProcessedEvent" (
    "id" TEXT NOT NULL,
    "matchId" TEXT NOT NOT NULL,
    "sequence" BIGINT NOT NULL,
    "payload" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProcessedEvent_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ProcessedEvent_matchId_sequence_key"
    ON "ProcessedEvent"("matchId", "sequence");

CREATE INDEX "ProcessedEvent_matchId_createdAt_idx"
    ON "ProcessedEvent"("matchId", "createdAt");

ALTER TABLE "ProcessedEvent"
    ADD CONSTRAINT "ProcessedEvent_matchId_fkey"
    FOREIGN KEY ("matchId") REFERENCES "Match"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "NotificationDelivery" (
    "id" TEXT NOT NULL,
    "eventPreferenceKey" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NotificationDelivery_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "NotificationDelivery_eventPreferenceKey_key"
    ON "NotificationDelivery"("eventPreferenceKey");
