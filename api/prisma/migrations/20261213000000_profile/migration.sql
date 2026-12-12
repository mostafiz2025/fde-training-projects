ALTER TABLE "app_user" ADD COLUMN "phone" TEXT, ADD COLUMN "department" TEXT, ADD COLUMN "joining_date" DATE;

CREATE TABLE "user_photo" (
    "user_id" UUID NOT NULL,
    "content_type" TEXT NOT NULL,
    "data" BYTEA NOT NULL,
    CONSTRAINT "user_photo_pkey" PRIMARY KEY ("user_id")
);

ALTER TABLE "user_photo" ADD CONSTRAINT "user_photo_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "app_user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
