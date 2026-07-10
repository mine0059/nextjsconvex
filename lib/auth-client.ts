import { convexClient } from '@convex-dev/better-auth/client/plugins';
import type { AuthClient } from '@convex-dev/better-auth/react';
import { createAuthClient } from 'better-auth/react';

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
  plugins: [convexClient()],
}) as unknown as AuthClient;
