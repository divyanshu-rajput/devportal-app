#!/usr/bin/env node

import admin from 'firebase-admin';
import {
  DEMO_USERS,
  DEMO_SERVICES,
  DEMO_PIPELINES,
  DEMO_INCIDENTS,
  DEMO_HEALTH,
} from './seed-data.mjs';

const PROJECT_ID = 'devportal-97ec9';
const USE_EMULATORS = process.argv.includes('--emulators') || !process.argv.includes('--production');

if (USE_EMULATORS) {
  process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8080';
  process.env.FIREBASE_AUTH_EMULATOR_HOST = '127.0.0.1:9099';
  process.env.FIREBASE_DATABASE_EMULATOR_HOST = '127.0.0.1:9000';
  console.log('Seeding Firebase emulators…');
} else {
  console.log('Seeding production Firebase project (use with care)…');
}

admin.initializeApp({ projectId: PROJECT_ID });

const db = admin.firestore();
const rtdb = admin.database();
const auth = admin.auth();
const now = admin.firestore.Timestamp.now();

async function clearEmulatorData() {
  if (!USE_EMULATORS) return;

  const collections = ['users', 'services', 'pipelines', 'incidents'];
  for (const name of collections) {
    const snap = await db.collection(name).get();
    if (snap.empty) continue;
    const batch = db.batch();
    snap.docs.forEach(doc => batch.delete(doc.ref));
    await batch.commit();
    console.log(`  cleared ${name}`);
  }

  await rtdb.ref('health').remove();
  console.log('  cleared RTDB health');
}

async function seedAuthUsers() {
  const uidByEmail = new Map();

  for (const user of DEMO_USERS) {
    let record;
    try {
      record = await auth.getUserByEmail(user.email);
      await auth.updateUser(record.uid, {
        password: user.password,
        displayName: user.displayName,
        emailVerified: true,
      });
    } catch (e) {
      if (e.code === 'auth/user-not-found') {
        record = await auth.createUser({
          email: user.email,
          password: user.password,
          displayName: user.displayName,
          emailVerified: true,
        });
      } else {
        throw e;
      }
    }

    uidByEmail.set(user.email, record.uid);
    await db.collection('users').doc(record.uid).set({
      uid: record.uid,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
      teamId: user.teamId,
      avatarUrl: '',
      isOnCall: user.role === 'admin',
      createdAt: now,
    });
    console.log(`  user ${user.email} (${user.role})`);
  }

  return uidByEmail;
}

async function seedServices(uidByEmail) {
  const ownerUid = uidByEmail.get('dev@devportal.local');

  for (const service of DEMO_SERVICES) {
    const { id, ...data } = service;
    await db
      .collection('services')
      .doc(id)
      .set({
        ...data,
        ownerId: ownerUid,
        repoUrl: data.repoUrl ?? '',
        docsUrl: data.docsUrl ?? '',
        healthCheckUrl: data.healthCheckUrl ?? '',
        createdAt: now,
        updatedAt: now,
      });
    console.log(`  service ${service.name}`);
  }
}

async function seedPipelines() {
  for (const pipeline of DEMO_PIPELINES) {
    const { id, ...data } = pipeline;
    await db
      .collection('pipelines')
      .doc(id)
      .set({
        ...data,
        startedAt: now,
      });
    console.log(`  pipeline ${id}`);
  }
}

async function seedIncidents() {
  for (const incident of DEMO_INCIDENTS) {
    const { id, ...data } = incident;
    await db
      .collection('incidents')
      .doc(id)
      .set({
        ...data,
        startedAt: now,
      });
    console.log(`  incident ${id}`);
  }
}

async function seedHealth() {
  await rtdb.ref('health').set(DEMO_HEALTH);
  console.log(`  RTDB health (${Object.keys(DEMO_HEALTH).length} services)`);
}

async function main() {
  try {
    await clearEmulatorData();
    const uidByEmail = await seedAuthUsers();
    await seedServices(uidByEmail);
    await seedPipelines();
    await seedIncidents();
    await seedHealth();

    console.log('\nSeed complete.');
    console.log('Demo logins (emulator):');
    for (const u of DEMO_USERS) {
      console.log(`  ${u.email} / ${u.password} (${u.role})`);
    }
  } catch (err) {
    console.error('Seed failed:', err.message);
    if (USE_EMULATORS) {
      console.error('Make sure emulators are running: npm run emulators');
    }
    process.exit(1);
  }
}

main();
