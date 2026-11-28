import { AuthProvider } from "../contexts/AuthContext";
import { ErrorBoundary } from "../components/common/ErrorBoundary";
import { AppRouter } from "./AppRouter";

export default function App() {
  return (
    <AuthProvider>
      <ErrorBoundary>
        <AppRouter />
      </ErrorBoundary>
    </AuthProvider>
  );
}
