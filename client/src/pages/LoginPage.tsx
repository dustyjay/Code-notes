import { AuthForm } from '../features/auth/components/auth-form';

export default function LoginPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-white px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-brand text-xl font-bold text-white">
            C
          </div>
          <h1 className="text-2xl font-bold">Welcome back</h1>
          <p className="mt-2 text-sm muted">
            Sign in to continue to your workspaces.
          </p>
        </div>
        <div className="panel p-7">
          <AuthForm mode="login" />
        </div>
      </div>
    </main>
  );
}
