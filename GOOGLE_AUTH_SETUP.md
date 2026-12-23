# Google sign-in setup

Google sign-in is wired into the login and register form. The browser receives a Google ID token and sends it to `POST /api/auth/google`. The server verifies it with Google. Existing RideNao users sign in immediately with their current role. For a new Google user, the server returns a verified profile without creating an account; the user chooses Customer or Owner, then the client resubmits the ID token with that role. The server creates the account only after that choice. The token stays in page memory, so closing the tab before choosing a role restarts the flow next time.

## 1. Create a Google OAuth client ID

1. Open [Google Auth Platform](https://console.cloud.google.com/auth/overview) in Google Cloud Console and select or create a project.
2. Configure the app branding and audience. While the app is in testing mode, add the Google accounts you will use under test users.
3. Open **Clients**, create an OAuth client, and choose **Web application**.
4. Under **Authorized JavaScript origins**, add the frontend origin exactly, for example `http://localhost:3000` for local development. Add the production frontend origin too, such as `https://your-client-domain.example`.
5. Create the client and copy its **Client ID**. This app uses Google Identity Services ID tokens, so it does not need an OAuth client secret or redirect URI.

## 2. Add the environment values

Create `ridenao-client/.env.local` from `.env.example` and set:

```env
NEXT_PUBLIC_API_URL="http://localhost:5000"
NEXT_PUBLIC_GOOGLE_CLIENT_ID="your-web-client-id.apps.googleusercontent.com"
```

In `ridenao-server/.env`, set the **same client ID** and the frontend URL allowed by server CORS:

```env
GOOGLE_CLIENT_ID="your-web-client-id.apps.googleusercontent.com"
CLIENT_URL="http://localhost:3000"
```

For production, set the same values in the client and server hosting environment configuration, using the production client origin for `CLIENT_URL` and `NEXT_PUBLIC_API_URL` as the public backend URL. The client ID is public configuration; never put a client secret in the browser environment.

## 3. Restart and try it

Restart both dev servers after changing environment variables. Open `/login` or `/register` and use the Google button. On success, the server issues RideNao's JWT and the client routes the user to the dashboard for their stored role. If the Google button says it is not configured, check the client variable name and restart the Next.js server. If Google reports an origin or audience error, verify the authorized JavaScript origin and that both applications use the exact same client ID.

## Project endpoints and checks

- Client: Google Identity Services button in `components/AuthCard.tsx`.
- Server: `POST /api/auth/google` verifies the ID token audience against `GOOGLE_CLIENT_ID`, requires a verified Google email, rejects blocked accounts, and returns the RideNao JWT and user.
- Server CORS: `CLIENT_URL` must match the browser origin.

Google's setup guide: [Get your Google API client ID](https://developers.google.com/identity/oauth2/web/guides/get-google-api-clientid).
