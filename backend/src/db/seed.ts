import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';
import * as dotenv from 'dotenv';
import { zones, hospitals, wards, rooms, beds, patients, users, assignments, repurposingLog } from './schema';

dotenv.config();

const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/hospital_db';
const client = postgres(connectionString);
const db = drizzle(client, { schema });

export async function seed() {
  console.log('Starting seed...');

  // --- Очистка таблиц (без удаления пользователей, чтобы не было duplicate key)
  await db.delete(beds);
  await db.delete(rooms);
  await db.delete(wards);
  await db.delete(hospitals);
  await db.delete(patients);
  await db.delete(assignments);
  await db.delete(repurposingLog);
  await db.delete(zones);

  // --- Создание зон
  const [zone1] = await db.insert(zones).values({
    name: 'Зона А',
    description: 'Основная зона стационара',
  }).returning();

  const [zone2] = await db.insert(zones).values({
    name: 'Зона Б',
    description: 'Реанимационная зона',
  }).returning();

  // --- Создание больницы
  const [hospital] = await db.insert(hospitals).values({
    name: 'Городская больница №1',
  }).returning();

  // --- Создание отделений
  const [ward1] = await db.insert(wards).values({
    hospitalId: hospital.id,
    name: 'Терапевтическое отделение',
    typeDefault: 'standard',
    currentType: 'standard',
    zoneId: zone1.id,
  }).returning();

  const [ward2] = await db.insert(wards).values({
    hospitalId: hospital.id,
    name: 'Реанимационное отделение',
    typeDefault: 'ICU',
    currentType: 'ICU',
    zoneId: zone2.id,
  }).returning();

  const [ward3] = await db.insert(wards).values({
    hospitalId: hospital.id,
    name: 'Отделение кислородной терапии',
    typeDefault: 'oxygen',
    currentType: 'oxygen',
    zoneId: zone1.id,
  }).returning();

  // --- Создание палат
  const [room1] = await db.insert(rooms).values({
    wardId: ward1.id,
    roomNumber: '101',
    bedsCount: 4,
    currentType: 'standard',
    zoneId: zone1.id,
  }).returning();

  const [room2] = await db.insert(rooms).values({
    wardId: ward1.id,
    roomNumber: '102',
    bedsCount: 3,
    currentType: 'standard',
    zoneId: zone1.id,
  }).returning();

  const [room3] = await db.insert(rooms).values({
    wardId: ward2.id,
    roomNumber: '201',
    bedsCount: 2,
    currentType: 'ICU',
    zoneId: zone2.id,
  }).returning();

  const [room4] = await db.insert(rooms).values({
    wardId: ward3.id,
    roomNumber: '301',
    bedsCount: 3,
    currentType: 'oxygen',
    zoneId: zone1.id,
  }).returning();

  // --- Создание коек
  for (let i = 1; i <= room1.bedsCount; i++) {
    await db.insert(beds).values({
      roomId: room1.id,
      bedNumber: `${room1.roomNumber}-${i}`,
      bedType: 'standard',
      status: 'free',
    });
  }

  for (let i = 1; i <= room2.bedsCount; i++) {
    await db.insert(beds).values({
      roomId: room2.id,
      bedNumber: `${room2.roomNumber}-${i}`,
      bedType: 'standard',
      status: 'free',
    });
  }

  for (let i = 1; i <= room3.bedsCount; i++) {
    await db.insert(beds).values({
      roomId: room3.id,
      bedNumber: `${room3.roomNumber}-${i}`,
      bedType: 'ICU',
      status: 'free',
    });
  }

  for (let i = 1; i <= room4.bedsCount; i++) {
    await db.insert(beds).values({
      roomId: room4.id,
      bedNumber: `${room4.roomNumber}-${i}`,
      bedType: 'oxygen',
      status: 'free',
    });
  }

  // --- Создание пациентов
  await db.execute('TRUNCATE TABLE patients RESTART IDENTITY CASCADE');

  await db.insert(patients)
    .values([
      { snils: '123-456-789-01', surname: 'Иванов', name: 'Иван', patronymic: 'Иванович', severity: 'T3', admissionDate: new Date('2024-01-15') },
      { snils: '123-456-789-02', surname: 'Петров', name: 'Петр', patronymic: 'Петрович', severity: 'T2', admissionDate: new Date('2024-01-16') },
      { snils: '123-456-789-03', surname: 'Сидоров', name: 'Сидор', patronymic: 'Сидорович', severity: 'T1', admissionDate: new Date('2024-01-17') },
      { snils: '123-456-789-04', surname: 'Козлова', name: 'Мария', patronymic: 'Сергеевна', severity: 'T3', admissionDate: new Date('2024-01-18') },
      { snils: '123-456-789-05', surname: 'Смирнов', name: 'Алексей', patronymic: 'Владимирович', severity: 'T2', admissionDate: new Date('2024-01-19') },
      { snils: '123-456-789-06', surname: 'Новикова', name: 'Елена', patronymic: 'Дмитриевна', severity: 'T1', admissionDate: new Date('2024-01-20') },
    ])
    .onConflictDoNothing({ target: patients.snils });

  // --- Создание пользователей (без дублей)
  await db.insert(users).values([
    {
      login: 'chief',
      password: 'chief123',
      name: 'Иван',
      surname: 'Петров',
      patronymic: 'Сергеевич',
      role: 'CHIEF',
    },
    {
      login: 'operator',
      password: 'operator123',
      name: 'Мария',
      surname: 'Иванова',
      patronymic: 'Александровна',
      role: 'OPERATOR',
    },
  ])
  .onConflictDoNothing({ target: users.login });

  console.log('Seed completed successfully!');
}

seed()
  .then(() => {
    console.log('Database seeded successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Error seeding database:', error);
    console.error(error.stack);
    process.exit(1);
  });
