import LoginForm from '@/components/LoginForm';
import { safeNextPath } from '@/lib/nextPath';

export const metadata = { title: 'Log in' };

// A Server Component reads ?next= from the URL and passes a safe version to the form.
export default async function LoginPage({ searchParams }) {
  const query = await searchParams;
  return (
    <div style={{ padding: '2rem 0' }}>
      <h2>Log in</h2>
      <LoginForm next={safeNextPath(query.next)} />
    </div>
  );
}
