import RegisterForm from '@/components/RegisterForm';
import { safeNextPath } from '@/lib/nextPath';

export const metadata = { title: 'Create an account' };

export default async function RegisterPage({ searchParams }) {
  const query = await searchParams;
  return (
    <div style={{ padding: '2rem 0' }}>
      <h2>Create an account</h2>
      <RegisterForm next={safeNextPath(query.next)} />
    </div>
  );
}
