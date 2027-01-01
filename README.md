# Vapiria Staff Portal
Responsive Romanian Helper/Staff recruitment portal.

## Included
- Google and email/password Firebase Authentication.
- Role selection, interactive sample quiz, applicant details (Minecraft username, real name, Discord, notification email), score calculation and applicant status.
- Admin application review UI with approve/reject/delete actions.
- Firestore security rules based on the trusted Firebase custom claim `admin: true`.
- Firebase Cloud Messaging service worker scaffold.

## Firebase setup (required before production)
1. Create a Firebase project and register a Web App. Put its config values in `assets/app.js` and `firebase-messaging-sw.js`.
2. Enable Authentication → Google and Email/Password.
3. Create Firestore database and publish `firestore.rules`.
4. In Firebase Authentication, grant the trusted administrator the custom claim `admin: true` using the Firebase Admin SDK from a secure server environment. Never set admin claims from browser code.
5. Enable Firebase Cloud Messaging, create a Web Push certificate key and replace `YOUR_FIREBASE_WEB_PUSH_CERTIFICATE_KEY`. Add notification permission handling and save tokens under the authenticated UID.
6. Enable Firebase App Check with reCAPTCHA Enterprise (or a supported reCAPTCHA provider) and enforce it for Firestore/Auth where supported. The visible checkbox in the demo is NOT a real CAPTCHA and is not security protection.
7. For admin notifications on new applications and applicant notifications on decisions, deploy a trusted Cloud Function triggered by Firestore create/update events. The client scaffold stores notification tokens; it does not send push notifications itself.
8. Add email delivery (e.g. Firebase Extension/SendGrid) if you also want email notifications; browser push does not send email.

## Important
The app currently contains starter questions and a client-side quiz score preview. For production, move answer keys and scoring into a trusted Cloud Function, store questions in Firestore, and implement admin CRUD through that function. Do not rely on client-calculated scores for staff selection. No Firebase credentials or admin account are embedded here.
