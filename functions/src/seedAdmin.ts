import { applicationDefault, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";

/**
 * Creates (or updates) the single seeded administrator used by the CMS.
 *
 * Usage:
 *   export GOOGLE_APPLICATION_CREDENTIALS=/absolute/path/service-account.json
 *   ADMIN_EMAIL=owner@johnhayhotels.com ADMIN_PASSWORD='strong-password' npm run seed:admin
 *
 * The script writes both the Firebase Auth user and the `admins/{uid}` record
 * that Firestore rules and Cloud Functions check. It is safe to run again to
 * reset the password.
 */
const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD || "";
const name = (process.env.ADMIN_NAME || "Hotel Admin").trim();

async function main() {
  if (!email || !password) {
    console.error("Missing ADMIN_EMAIL or ADMIN_PASSWORD.");
    console.error(
      "Example: ADMIN_EMAIL=owner@example.com ADMIN_PASSWORD='a-long-password' npm run seed:admin",
    );
    process.exitCode = 1;
    return;
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    console.error("ADMIN_EMAIL does not look like an email address.");
    process.exitCode = 1;
    return;
  }
  if (password.length < 8) {
    console.error("ADMIN_PASSWORD must be at least 8 characters.");
    process.exitCode = 1;
    return;
  }

  initializeApp({ credential: applicationDefault() });
  const auth = getAuth();
  const db = getFirestore();

  let uid: string;
  try {
    const existing = await auth.getUserByEmail(email);
    uid = existing.uid;
    await auth.updateUser(uid, {
      password,
      displayName: name,
      emailVerified: true,
      disabled: false,
    });
    console.log(`Updated the existing Firebase Auth user for ${email}.`);
  } catch (error) {
    if ((error as { code?: string }).code !== "auth/user-not-found")
      throw error;
    const created = await auth.createUser({
      email,
      password,
      displayName: name,
      emailVerified: true,
    });
    uid = created.uid;
    console.log(`Created the Firebase Auth user for ${email}.`);
  }

  await db.doc(`admins/${uid}`).set(
    {
      email,
      name,
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true },
  );

  console.log("");
  console.log("Admin account is ready.");
  console.log(`  Email: ${email}`);
  console.log(`  UID:   ${uid}`);
  console.log(`  Firestore doc: admins/${uid}`);
  console.log("");
  console.log(
    "Sign in at /#admin with the password you provided. Account creation is disabled there.",
  );
}

main().catch((error) => {
  console.error("Could not seed the admin account.");
  console.error(error);
  process.exitCode = 1;
});
