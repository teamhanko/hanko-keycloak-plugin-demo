# Hanko Keycloak Plugin Demo

A React-based admin dashboard for demonstrating and testing the [Hanko Keycloak Plugin](https://github.com/teamhanko/hanko-keycloak-plugin). It lets administrators manage WebAuthn and FIDO UAF (passwordless) authenticator devices for users in a Keycloak realm.

## Features

- **User listing** — browse users in the configured Keycloak realm
- **Device management** — view all registered WebAuthn and FIDO UAF authenticators per user
- **WebAuthn registration** — register a new WebAuthn (passkey/security key) device for a user
- **UAF registration** — initiate a FIDO UAF registration flow with QR code for mobile scanning
- **Rename devices** — update the display name of any registered device
- **Deregister devices** — remove authenticator devices from a user's account
- **UAF request status** — view and cancel pending UAF authentication requests

## Tech Stack

- **React 18** + **Vite**
- **React Bootstrap** (Bootstrap 5)
- **Keycloak JS 26.x** — authentication and SSO
- **@keycloak/keycloak-admin-client 26.x** — Keycloak Admin REST API
- **hanko-webauthn** — WebAuthn/UAF device management
- **qrcode** — QR code generation for UAF flows

## Prerequisites

- Node.js 18+
- A running Keycloak instance (26.x) with the Hanko plugin installed
- Maven (to build the plugin from source)

## Setup

### 1. Install and configure Keycloak with the Hanko plugin

1. [Download Keycloak](https://www.keycloak.org/getting-started/getting-started-zip#_download_keycloak) and extract it (referred to as `<KEYCLOAK_ROOT>`).
2. Clone the plugin repo: `https://github.com/teamhanko/hanko-keycloak-plugin`
3. Build the plugin: `mvn clean package`
4. Copy the JAR to Keycloak:
   ```
   cp hanko-plugin-keycloak/target/hanko-plugin-keycloak.jar <KEYCLOAK_ROOT>/providers/
   ```
5. [Start Keycloak](https://www.keycloak.org/getting-started/getting-started-zip#_start_keycloak) and [create an admin user](https://www.keycloak.org/getting-started/getting-started-zip#_create_an_admin_user).
6. Import the realm:
   - Open the [Keycloak Admin Console](http://localhost:8080/admin)
   - Click `master` → `Create realm`
   - Under `Resource file`, select `react-keycloak.json` from the root of this project
   - Click `Create`

### 2. Configure the app

Create a `.env` file in the project root:

```env
VITE_KC_REALM="react-keycloak"
VITE_KC_URL="http://localhost:8080"
VITE_KC_ClIENT_ID="react-keycloak"
```

### 3. Run the app

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 4. Configure authentication flows

The prepared realm for the demo application contains 2 authentication flows intended for use as the browser flow:

- `browser flow with hanko - 2FA`: This flow uses Hanko authentication as a second factor after a first factor Password
- `browser flow with hanko - alternative`: This flow uses Hanko authentication as an alternative first factor to a Password

These are currently not configured realm wide but rather through client specific overrides. To change the 
flow, 

1. Log into the admin console.
2. Select `Manage Realms`
3. Select `react-keycloak` as the realm.
4. Go to `Clients` → `Advanced` → `Authentication flow overrides` → `Browser flow` and select the desired flow. Click 
`Save`.

> [!IMPORTANT]
> The realm already contains example users but these users do not have any WebAuthn/UAF credentials registered yet.
> If you want to use the `browser with hanko 2FA` flow, you need to register a WebAuthn/UAF credential for the user 
> `user` with password `password`. Because this is a bit complicated to do by hand, we recommend starting out with the 
> `browser with hanko alternative` flow. This way you can log in with one of the preconfigured admin users via 
>  password and then create WebAuthn/UAF credentials in for users after login. 

#### Configure Hanko-Multi-Authenticator

In the admin console, select the `react-keycloak` realm, then select `Configure` - `Authentication` in the left sidebar.
For the two flows provided by the realm file (`browser flow with hanko - 2FA`, `browser flow with hanko - alternative`)
find the `Hanko Multi Authenticator` step and click the cog icon to open the settings. Configure your 
API credentials under `Hanko API KEY ID` and `Hanko API KEY`. Click `Save`.

### 5. Logging in with example users

The realm contains 2 example users:

- `user1` with password `user1`
- `admin1` with password `admin1`

The demo application is designed as an _admin_ console which means that in principle `user1` will not have access
to the application, i.e., the user can perform authentication but ultimately is denied access du to missing admin 
permissions. Its main purpose is to demonstrate how to use the `admin1` user and the plugin's admin API extension
to manage WebAuthn/UAF credentials _for_ users. 

Before logging in with the `admin1` user, please see the note at the end of the 
[previous section](#4-configure-authentication-flows)
