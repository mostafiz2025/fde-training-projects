'use client';

import { useRouter } from 'next/navigation';
import { LoginForm } from '@/components/LoginForm';

export default function Login() {
  const router = useRouter();
  return (
    <>
      <h1>Sign in to Acme Textiles leave</h1>
      <LoginForm onSignedIn={() => router.push('/')} />
    </>
  );
}
