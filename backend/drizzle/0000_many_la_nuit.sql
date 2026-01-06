CREATE TYPE "public"."assignment_status" AS ENUM('active', 'completed', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."bed_status" AS ENUM('free', 'occupied', 'maintenance');--> statement-breakpoint
CREATE TYPE "public"."bed_type" AS ENUM('standard', 'ICU', 'oxygen', 'monitoring');--> statement-breakpoint
CREATE TYPE "public"."room_type" AS ENUM('standard', 'ICU', 'oxygen', 'monitoring');--> statement-breakpoint
CREATE TYPE "public"."severity" AS ENUM('T1', 'T2', 'T3');--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('CHIEF', 'OPERATOR');--> statement-breakpoint
CREATE TABLE "assignments" (
	"id" serial PRIMARY KEY NOT NULL,
	"patient_id" integer NOT NULL,
	"bed_id" integer NOT NULL,
	"start_date" timestamp NOT NULL,
	"end_date" timestamp,
	"status" "assignment_status" DEFAULT 'active' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "beds" (
	"id" serial PRIMARY KEY NOT NULL,
	"room_id" integer NOT NULL,
	"bed_number" varchar(50) NOT NULL,
	"bed_type" "bed_type" NOT NULL,
	"status" "bed_status" DEFAULT 'free' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "hospitals" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "patients" (
	"id" serial PRIMARY KEY NOT NULL,
	"snils" varchar(20) NOT NULL,
	"name" varchar(100) NOT NULL,
	"surname" varchar(100) NOT NULL,
	"patronymic" varchar(100),
	"severity" "severity" NOT NULL,
	"admission_date" timestamp NOT NULL,
	"discharge_date" timestamp,
	CONSTRAINT "patients_snils_unique" UNIQUE("snils")
);
--> statement-breakpoint
CREATE TABLE "repurposing_log" (
	"id" serial PRIMARY KEY NOT NULL,
	"ward_id" integer,
	"room_id" integer,
	"old_type" "room_type" NOT NULL,
	"new_type" "room_type" NOT NULL,
	"old_zone_id" integer,
	"new_zone_id" integer,
	"start_date" timestamp NOT NULL,
	"end_date" timestamp
);
--> statement-breakpoint
CREATE TABLE "rooms" (
	"id" serial PRIMARY KEY NOT NULL,
	"ward_id" integer NOT NULL,
	"room_number" varchar(50) NOT NULL,
	"beds_count" integer DEFAULT 1 NOT NULL,
	"current_type" "room_type" NOT NULL,
	"zone_id" integer
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"login" varchar(100) NOT NULL,
	"password" varchar(255) NOT NULL,
	"name" varchar(100) NOT NULL,
	"surname" varchar(100) NOT NULL,
	"patronymic" varchar(100),
	"role" "user_role" NOT NULL,
	CONSTRAINT "users_login_unique" UNIQUE("login")
);
--> statement-breakpoint
CREATE TABLE "wards" (
	"id" serial PRIMARY KEY NOT NULL,
	"hospital_id" integer NOT NULL,
	"name" varchar(255) NOT NULL,
	"type_default" "room_type" NOT NULL,
	"current_type" "room_type" NOT NULL,
	"zone_id" integer
);
--> statement-breakpoint
CREATE TABLE "zones" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	"description" text
);
--> statement-breakpoint
ALTER TABLE "assignments" ADD CONSTRAINT "assignments_patient_id_patients_id_fk" FOREIGN KEY ("patient_id") REFERENCES "public"."patients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assignments" ADD CONSTRAINT "assignments_bed_id_beds_id_fk" FOREIGN KEY ("bed_id") REFERENCES "public"."beds"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "beds" ADD CONSTRAINT "beds_room_id_rooms_id_fk" FOREIGN KEY ("room_id") REFERENCES "public"."rooms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "repurposing_log" ADD CONSTRAINT "repurposing_log_ward_id_wards_id_fk" FOREIGN KEY ("ward_id") REFERENCES "public"."wards"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "repurposing_log" ADD CONSTRAINT "repurposing_log_room_id_rooms_id_fk" FOREIGN KEY ("room_id") REFERENCES "public"."rooms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "repurposing_log" ADD CONSTRAINT "repurposing_log_old_zone_id_zones_id_fk" FOREIGN KEY ("old_zone_id") REFERENCES "public"."zones"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "repurposing_log" ADD CONSTRAINT "repurposing_log_new_zone_id_zones_id_fk" FOREIGN KEY ("new_zone_id") REFERENCES "public"."zones"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rooms" ADD CONSTRAINT "rooms_ward_id_wards_id_fk" FOREIGN KEY ("ward_id") REFERENCES "public"."wards"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rooms" ADD CONSTRAINT "rooms_zone_id_zones_id_fk" FOREIGN KEY ("zone_id") REFERENCES "public"."zones"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wards" ADD CONSTRAINT "wards_hospital_id_hospitals_id_fk" FOREIGN KEY ("hospital_id") REFERENCES "public"."hospitals"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wards" ADD CONSTRAINT "wards_zone_id_zones_id_fk" FOREIGN KEY ("zone_id") REFERENCES "public"."zones"("id") ON DELETE no action ON UPDATE no action;