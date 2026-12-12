'use client';

import { useRouter } from 'next/navigation';
import { LoginForm } from '@/components/LoginForm';

export default function Login() {
  const router = useRouter();
  return (
    <>
      <div className="auth-cloth">
        <p className="brand">Acme Textiles</p>
        <p className="auth-line">Every day of leave, counted once and counted right.</p>
      </div>
      <div className="auth-form">
        <h1>Sign in to Acme Textiles leave</h1>
        <LoginForm onSignedIn={() => router.push('/')} />
      </div>
    </>
  );
}
