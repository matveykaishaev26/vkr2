import { pgTable, serial, varchar, integer, timestamp, text, pgEnum } from 'drizzle-orm/pg-core';

// Enums
export const severityEnum = pgEnum('severity', ['T1', 'T2', 'T3']);
export const bedTypeEnum = pgEnum('bed_type', ['standard', 'ICU', 'oxygen', 'monitoring']);
export const bedStatusEnum = pgEnum('bed_status', ['free', 'occupied', 'maintenance']);
export const assignmentStatusEnum = pgEnum('assignment_status', ['active', 'completed', 'cancelled']);
export const roomTypeEnum = pgEnum('room_type', ['standard', 'ICU', 'oxygen', 'monitoring']);
export const userRoleEnum = pgEnum('user_role', ['CHIEF', 'OPERATOR']);

// Zones
export const zones = pgTable('zones', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
});

// Hospitals
export const hospitals = pgTable('hospitals', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
});

// Wards
export const wards = pgTable('wards', {
  id: serial('id').primaryKey(),
  hospitalId: integer('hospital_id').references(() => hospitals.id).notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  typeDefault: roomTypeEnum('type_default').notNull(),
  currentType: roomTypeEnum('current_type').notNull(),
  zoneId: integer('zone_id').references(() => zones.id),
});

// Rooms
export const rooms = pgTable('rooms', {
  id: serial('id').primaryKey(),
  wardId: integer('ward_id').references(() => wards.id).notNull(),
  roomNumber: varchar('room_number', { length: 50 }).notNull(),
  bedsCount: integer('beds_count').notNull().default(1),
  currentType: roomTypeEnum('current_type').notNull(),
  zoneId: integer('zone_id').references(() => zones.id),
});

// Beds
export const beds = pgTable('beds', {
  id: serial('id').primaryKey(),
  roomId: integer('room_id').references(() => rooms.id).notNull(),
  bedNumber: varchar('bed_number', { length: 50 }).notNull(),
  bedType: bedTypeEnum('bed_type').notNull(),
  status: bedStatusEnum('status').notNull().default('free'),
});

// Patients
export const patients = pgTable('patients', {
  id: serial('id').primaryKey(),
  snils: varchar('snils', { length: 20 }).notNull().unique(),
  name: varchar('name', { length: 100 }).notNull(),
  surname: varchar('surname', { length: 100 }).notNull(),
  patronymic: varchar('patronymic', { length: 100 }),
  severity: severityEnum('severity').notNull(),
  admissionDate: timestamp('admission_date').notNull(),
  dischargeDate: timestamp('discharge_date'),
});

// Assignments
export const assignments = pgTable('assignments', {
  id: serial('id').primaryKey(),
  patientId: integer('patient_id').references(() => patients.id).notNull(),
  bedId: integer('bed_id').references(() => beds.id).notNull(),
  startDate: timestamp('start_date').notNull(),
  endDate: timestamp('end_date'),
  status: assignmentStatusEnum('status').notNull().default('active'),
});

// Repurposing Log
export const repurposingLog = pgTable('repurposing_log', {
  id: serial('id').primaryKey(),
  wardId: integer('ward_id').references(() => wards.id),
  roomId: integer('room_id').references(() => rooms.id),
  oldType: roomTypeEnum('old_type').notNull(),
  newType: roomTypeEnum('new_type').notNull(),
  oldZoneId: integer('old_zone_id').references(() => zones.id),
  newZoneId: integer('new_zone_id').references(() => zones.id),
  startDate: timestamp('start_date').notNull(),
  endDate: timestamp('end_date'),
});

// Users
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  login: varchar('login', { length: 100 }).notNull().unique(),
  password: varchar('password', { length: 255 }).notNull(),
  name: varchar('name', { length: 100 }).notNull(),
  surname: varchar('surname', { length: 100 }).notNull(),
  patronymic: varchar('patronymic', { length: 100 }),
  role: userRoleEnum('role').notNull(),
});
