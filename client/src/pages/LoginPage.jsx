import AuthForm from '../features/auth/components/AuthForm';
import AuthStory from '../features/auth/components/AuthStory';
import '../features/auth/auth.css';

export default function LoginPage({ onAuthenticated }) {
  return (
    <main className="auth-page">
      <AuthStory />
      <section className="auth-panel">
        <AuthForm onAuthenticated={onAuthenticated} />
        <span className="auth-bottom-note">HECHO PARA VESTIRTE DE TI.</span>
      </section>
    </main>
  );
}
