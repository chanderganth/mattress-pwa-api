import admin from 'firebase-admin';

let initialized = false;

export function initFirebase() {
  if (initialized) return;
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (!projectId || !clientEmail || !privateKey) {
    console.warn('Firebase Admin not fully configured. Auth verification will be disabled.');
    return;
  }

  admin.initializeApp({
    credential: admin.credential.cert({ projectId, clientEmail, privateKey })
  });
  initialized = true;
  console.log('Firebase Admin initialized');
}

export function getAuth() {
  if (!initialized) initFirebase();
  return admin.auth();
}
