-- CreateTable
CREATE TABLE "SiteContent" (
    "key" TEXT NOT NULL PRIMARY KEY,
    "kind" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "alt" TEXT,
    "updatedAt" DATETIME NOT NULL,
    "updatedBy" TEXT
);
