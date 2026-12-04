import Bovinos from "./pages/Bovinos";
import Login from "./pages/Login";
import { AuthProvider, useAuth } from "./context/AuthContext";

function AppContent() {
  const { session } = useAuth();
  return session ? <Bovinos /> : <Login />;
}

export default function App() {
  return <AuthProvider><AppContent /></AuthProvider>;
}
