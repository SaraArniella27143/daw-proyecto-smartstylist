import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import SessionRecovery from './features/auth/components/SessionRecovery';
import useAuthSession from './features/auth/useAuthSession';

function App() {
  const {
    user,
    checkingSession,
    sessionError,
    authenticate,
    retrySession,
    continueWithoutSession,
    endSession,
  } = useAuthSession();

  if (checkingSession) {
    return <main className="session-loading">Preparando tu espacio...</main>;
  }

  if (sessionError) {
    return (
      <SessionRecovery
        message={sessionError}
        onRetry={retrySession}
        onContinueWithoutSession={continueWithoutSession}
      />
    );
  }

  return user
    ? <HomePage user={user} onLogout={endSession} />
    : <LoginPage onAuthenticated={authenticate} />;
}

export default App;