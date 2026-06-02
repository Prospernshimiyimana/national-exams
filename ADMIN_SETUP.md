# Admin User Setup Guide

This guide explains how to manually create admin users for the Rwanda Exams Hub application.

## Overview

By default, all new users sign up with the role `"user"`. To grant admin access, you need to manually update the user's role in Firestore.

## Method 1: Firebase Console (Recommended)

### Step 1: Create User in Firebase Auth

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project "national-exams"
3. Navigate to **Authentication** → **Users** tab
4. Click **Add user**
5. Enter email and password
6. Click **Add user**

### Step 2: Get User UID

1. In the Authentication → Users tab
2. Find the user you just created
3. Copy the **User UID** (it looks like a random string like `abc123xyz456`)

### Step 3: Update Role in Firestore

1. Navigate to **Firestore Database** in Firebase Console
2. Go to the **users** collection
3. Click **Add document**
4. Document ID: Paste the User UID you copied
5. Add the following fields:
   - `email`: (string) - The user's email address
   - `role`: (string) - Set to `"admin"`
   - `createdAt`: (timestamp) - Current timestamp (auto-generated)
6. Click **Save**

## Method 2: Using Firebase CLI

### Prerequisites

Install Firebase CLI:
```bash
npm install -g firebase-tools
firebase login
```

### Create Admin User

```bash
# Add user to Firebase Auth
firebase auth:import users.csv --hash-algo=SCRYPT

# Or use the Firebase Admin SDK in a Node.js script
```

### Update Role in Firestore

```bash
# Use Firestore CLI
firebase firestore:update users/{USER_UID} --data '{"role":"admin"}'
```

## Method 3: Using Firebase Admin SDK (Script)

Create a temporary script `create-admin.js`:

```javascript
const admin = require('firebase-admin');
const serviceAccount = require('./service-account-key.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function createAdminUser(email, password) {
  // Create user in Auth
  const userRecord = await admin.auth().createUser({
    email: email,
    password: password
  });
  
  // Set role in Firestore
  await db.collection('users').doc(userRecord.uid).set({
    email: email,
    role: 'admin',
    createdAt: admin.firestore.FieldValue.serverTimestamp()
  });
  
  console.log(`Admin user created with UID: ${userRecord.uid}`);
}

createAdminUser('admin@example.com', 'secure-password');
```

Run with:
```bash
node create-admin.js
```

## Verification

After creating an admin user:

1. Log out of the application
2. Log in with the admin credentials
3. You should be redirected to `/admin` dashboard
4. The "Admin" link should appear in the navbar
5. You should be able to approve/delete exams

## Security Notes

- **Never commit service account keys** to version control
- **Use strong passwords** for admin accounts
- **Limit admin access** to trusted personnel only
- **Monitor admin activity** in Firebase Console
- **Consider implementing 2FA** for admin accounts (future enhancement)

## Troubleshooting

### User not redirected to /admin after login

- Verify the user document exists in Firestore `users` collection
- Check that the `role` field is exactly `"admin"` (case-sensitive)
- Ensure the User UID matches between Auth and Firestore
- Clear browser cache and try logging in again

### Admin link not showing in navbar

- Check browser console for errors
- Verify the user object includes the `role` field
- Ensure the Navbar component is receiving the correct user data
- Refresh the page after login

### Access denied to /admin page

- Check that RequireAuth component is being used with `role="admin"`
- Verify the user's role in Firestore
- Check Firebase Security Rules allow admin users to read/write

## Default Admin User

For development purposes, you can create a default admin user:

- Email: `admin@rwandaexams.com`
- Password: (set a strong password)
- Role: `admin`

Remember to change this password before deploying to production.
