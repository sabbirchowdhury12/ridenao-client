"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google";
import { api, ApiEnvelope, AuthUser, dashboardPath, getApiError, UserRole } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";

type AuthCardProps = {
  mode: "login" | "register";
};

function GoogleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className="size-5">
      <path fill="#FFC107" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5h6.6c3.9-3.6 6.1-8.8 6.1-14.9Z" />
      <path fill="#FF3D00" d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.6-5c-1.8 1.2-4.1 1.9-6.9 1.9-5.3 0-9.8-3.6-11.4-8.4H5.8v5.2A20 20 0 0 0 24 44Z" />
      <path fill="#4CAF50" d="M12.6 27.7a12 12 0 0 1 0-7.4v-5.2H5.8a20 20 0 0 0 0 17.8l6.8-5.2Z" />
      <path fill="#1976D2" d="M24 12c3 0 5.7 1 7.8 3.1l5.8-5.8A19.2 19.2 0 0 0 24 4 20 20 0 0 0 5.8 15.1l6.8 5.2C14.2 15.6 18.7 12 24 12Z" />
    </svg>
  );
}

function Field({
  label,
  name,
  type = "text",
  placeholder,
  autoComplete,
  minLength,
}: {
  label: string;
  name: string;
  type?: string;
  placeholder: string;
  autoComplete: string;
  minLength?: number;
}) {
  return (
    <label className="flex flex-col gap-2 text-sm font-semibold text-foreground">
      {label}
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required
        minLength={minLength}
        className="h-12 rounded-xl border border-border bg-white px-3.5 text-sm font-normal text-foreground outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-primary focus:ring-2 focus:ring-primary/15"
      />
    </label>
  );
}

export default function AuthCard({ mode }: AuthCardProps) {
  const isRegister = mode === "register";
  const router = useRouter();
  const { setAuthenticatedUser } = useAuth();
  const [formMessage, setFormMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  function finishLogin(token: string, user: AuthUser) {
    setAuthenticatedUser(token, user);
    const requestedPath = new URLSearchParams(window.location.search).get("returnTo");
    const destination = requestedPath?.startsWith("/") && !requestedPath.startsWith("//")
      ? requestedPath
      : dashboardPath(user.role);
    router.push(destination);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormMessage("");
    setIsSubmitting(true);
    const values = new FormData(event.currentTarget);
    const credentials = {
      email: String(values.get("email") ?? "").trim().toLowerCase(),
      password: String(values.get("password") ?? ""),
    };

    try {
      if (isRegister) {
        await api.post<ApiEnvelope<AuthUser>>("/api/auth/register", {
          name: String(values.get("name") ?? "").trim(),
          ...credentials,
          role: String(values.get("role") ?? "CUSTOMER") as UserRole,
        });
      }

      const { data } = await api.post<ApiEnvelope<{ token: string; user: AuthUser }>>(
        "/api/auth/login",
        credentials,
      );
      finishLogin(data.data.token, data.data.user);
    } catch (error) {
      setFormMessage(getApiError(error, "Unable to authenticate. Please try again."));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleSuccess(idToken?: string) {
    if (!idToken) {
      setFormMessage("Google did not return an ID token. Please try again.");
      return;
    }

    setIsSubmitting(true);
    setFormMessage("");
    try {
      const { data } = await api.post<ApiEnvelope<{ token: string; user: AuthUser }>>(
        "/api/auth/google",
        { idToken },
      );
      finishLogin(data.data.token, data.data.user);
    } catch (error) {
      setFormMessage(getApiError(error, "Google sign-in failed. Please try again."));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex flex-1 items-center justify-center bg-background px-4 py-12 sm:px-6 sm:py-16">
      <section className="w-full max-w-md rounded-3xl border border-border bg-surface p-6 shadow-xl shadow-slate-900/5 sm:p-9">
        <div className="mb-7 text-center">
          <span className="mx-auto mb-4 grid size-12 place-items-center rounded-2xl bg-red-50 text-primary">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none">
              <path d="m4 14 1.5-5a2 2 0 0 1 1.9-1.4h9.2A2 2 0 0 1 18.5 9L20 14v4h-2v-1H6v1H4v-4Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
              <path d="M5 13h14" stroke="currentColor" strokeWidth="1.6" />
              <circle cx="7.5" cy="14.5" r="1" fill="currentColor" />
              <circle cx="16.5" cy="14.5" r="1" fill="currentColor" />
            </svg>
          </span>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {isRegister ? "Create your account" : "Welcome back"}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {isRegister
              ? "Join RideNao and find a ride for your next trip."
              : "Log in to continue to your RideNao account."}
          </p>
        </div>

        {googleClientId ? (
          <GoogleOAuthProvider clientId={googleClientId}>
            <GoogleLogin
              onSuccess={({ credential }) => void handleGoogleSuccess(credential)}
              onError={() => setFormMessage("Google sign-in failed. Please try again.")}
              width="100%"
              text="continue_with"
              shape="rectangular"
              theme="outline"
              size="large"
            />
          </GoogleOAuthProvider>
        ) : (
          <button
            type="button"
            disabled
            title="Set NEXT_PUBLIC_GOOGLE_CLIENT_ID to enable Google sign-in"
            className="flex h-12 w-full cursor-not-allowed items-center justify-center gap-3 rounded-xl border border-border bg-white text-sm font-semibold text-muted opacity-75"
          >
            <GoogleMark />
            Google sign-in unavailable
          </button>
        )}

        <div className="my-6 flex items-center gap-3 text-xs text-slate-400">
          <span className="h-px flex-1 bg-border" />
          <span>or use your email</span>
          <span className="h-px flex-1 bg-border" />
        </div>

        <form
          className="space-y-4"
          onSubmit={handleSubmit}
        >
          {isRegister && (
            <>
              <Field label="Your name" name="name" placeholder="e.g. Amina Rahman" autoComplete="name" minLength={2} />
              <label className="flex flex-col gap-2 text-sm font-semibold text-foreground">
                I want to
                <select
                  name="role"
                  defaultValue="CUSTOMER"
                  className="h-12 rounded-xl border border-border bg-white px-3.5 text-sm font-normal text-foreground outline-none transition hover:border-slate-300 focus:border-primary focus:ring-2 focus:ring-primary/15"
                >
                  <option value="CUSTOMER">Rent a car</option>
                  <option value="OWNER">List my cars</option>
                </select>
              </label>
            </>
          )}
          <Field label="Email address" name="email" type="email" placeholder="you@example.com" autoComplete="email" />
          <Field
            label="Password"
            name="password"
            type="password"
            placeholder={isRegister ? "At least 6 characters" : "Enter your password"}
            autoComplete={isRegister ? "new-password" : "current-password"}
            minLength={isRegister ? 6 : undefined}
          />

          {!isRegister && (
            <div className="flex justify-end">
              <span className="text-xs font-medium text-muted">Use your registered email and password.</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex h-12 w-full items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-wait disabled:opacity-70"
          >
            {isSubmitting ? "Please wait…" : isRegister ? "Create account" : "Log in"}
          </button>
        </form>

        {formMessage && (
          <p role="status" className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-center text-xs font-medium text-amber-800">
            {formMessage}
          </p>
        )}

        <p className="mt-6 text-center text-sm text-muted">
          {isRegister ? "Already have an account?" : "New to RideNao?"}{" "}
          <Link
            href={isRegister ? "/login" : "/register"}
            className="font-semibold text-primary transition-colors hover:text-primary-hover"
          >
            {isRegister ? "Log in" : "Create an account"}
          </Link>
        </p>
      </section>
    </main>
  );
}
