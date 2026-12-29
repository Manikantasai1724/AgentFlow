import { useRouter } from 'next/router';
import { API_URL } from '../utils/api';

const messages = new Map([
  ['unavailable', 'Google sign-in is not configured. You can still use email and password.'],
  ['denied', 'Google sign-in was canceled. Try again or continue with email.'],
  ['expired', 'Your sign-in request expired or was already used. Please start again.'],
  ['unverified', 'Choose a Google account with a verified email address.'],
  ['conflict', 'This email already has an account. Sign in with the original method or choose a different Google account.'],
  ['failed', 'Google sign-in failed. Please try again or use email and password.'],
]);

export default function GoogleSignIn({ page, disabled }: {
  page: 'login' | 'register';
  disabled: boolean;
}) {
  const { query } = useRouter();
  const message = typeof query.google === 'string' && messages.get(query.google);
  return (
    <>
      {message && (
        <p role="alert" className="mb-4 rounded-2xl bg-rose-500/10 p-4 text-sm text-rose-700 dark:text-rose-300">
          {message}
        </p>
      )}
      <button
        type="button"
        disabled={disabled}
        onClick={() => window.location.assign(API_URL.replace(/\/$/, '') + '/auth/google?page=' + page)}
        className="flex h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-full border border-[#747775] bg-white text-sm font-medium text-[#1f1f1f] transition-colors hover:bg-[#f2f6fc] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500 disabled:cursor-wait disabled:opacity-60"
      >
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 18 18">
          <path fill="#4285F4" d="M17.64 9.205c0-.639-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.258h2.909c1.702-1.567 2.683-3.875 2.683-6.614Z" />
          <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.957-2.18l-2.91-2.259c-.805.54-1.835.859-3.047.859a5.402 5.402 0 0 1-5.074-3.73H.918v2.332A9 9 0 0 0 9 18Z" />
          <path fill="#FBBC05" d="M3.926 10.69a5.41 5.41 0 0 1 0-3.38V4.978H.918a9.007 9.007 0 0 0 0 8.044l3.008-2.332Z" />
          <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.441 1.346l2.582-2.582C13.463.892 11.426 0 9 0A9 9 0 0 0 .918 4.978L3.926 7.31A5.402 5.402 0 0 1 9 3.58Z" />
        </svg>
        Continue with Google
      </button>
      <div className="my-5 flex items-center gap-3 text-xs text-[var(--color-text-secondary)]">
        <span className="h-px flex-1 bg-[var(--color-border-subtle)]" />
        or continue with email
        <span className="h-px flex-1 bg-[var(--color-border-subtle)]" />
      </div>
    </>
  );
}
