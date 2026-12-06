# Firebase / Booking Setup

This project now uses a **manual bank-transfer booking flow** (no Paystack). Visitors do not sign in. They choose full or half payment, see bank details, get a 20-minute countdown, and upload a receipt. Admins confirm payments from the CMS.

## What Firebase is used for
- **Firestore**: website content (`site/content`) and booking records (`bookings`).
- **Auth**: admin-only sign in (no visitor accounts). Admin access is granted by an `admins/{uid}` document.
- **Cloud Functions**: only the admin seeding helper (`seedAdmin`) is needed now. The old Paystack payment function is no longer used by the app.

## Image / receipt uploads (Cloudinary)
The app uses Cloudinary for photo and receipt uploads (no Firebase Storage Blaze plan required).

1. Create a Cloudinary account/project.
2. In Cloudinary: **Settings → Upload → Upload presets** → create an **Unsigned** preset.
3. Add these to `.env`:

```env
VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
VITE_CLOUDINARY_UPLOAD_PRESET=your_unsigned_preset
```

If Cloudinary is not configured, uploads fall back to Firebase Storage (when configured) or a local compressed preview data URL in preview mode.

## Firebase setup
1. Create a Firebase project and a Web app. Copy the web config into `.env` (see `.env.example`).
2. Enable **Authentication → Sign-in method → Email/Password**.
3. Create **Cloud Firestore**.
4. Deploy Firestore rules from `firestore.rules`.

## Seed the admin account
Admins cannot create accounts in the UI. Create the first admin with the seed script:

```bash
cd functions
npm install
export GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json
export ADMIN_EMAIL=admin@johnhayhotels.com
export ADMIN_PASSWORD='a-strong-password'
export ADMIN_NAME='John Hay Hotels Admin'
npm run seed:admin
```

The script creates/updates the Auth user and writes `admins/{uid}`.

## Preview mode (no Firebase config)
When Firebase env vars are blank, the app runs in local preview mode:
- Content/bookings are stored in browser localStorage.
- Admin sign-in accepts only the preview admin from `.env.example` / env (`VITE_PREVIEW_ADMIN_EMAIL`, `VITE_PREVIEW_ADMIN_PASSWORD`).
- Receipt/image uploads use Cloudinary if configured; otherwise they use local compressed previews.

## Security note
The booking document write rules are intentionally permissive enough for no-account guest submissions (create + limited update for payment selection/receipt). For production, move booking creation/receipt validation behind a trusted backend (Cloud Function/App Check/rate limiting) to prevent spam bookings.
