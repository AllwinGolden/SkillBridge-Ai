// Lightweight guard for this state-based app. Keeps the component reusable if routing is added later.
export default function ProtectedRoute({ authenticated, children }) {
  return authenticated ? children : null;
}
