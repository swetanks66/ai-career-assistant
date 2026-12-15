import { useContext, useState } from "react";
import { AuthContext } from "../auth.conext";
import { logout } from "../services/auth.api";

const LogoutButton = () => {
  const { setUser, setLoading } = useContext(AuthContext);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    setLoading(true);
    try {
      await logout();
      setUser(null);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      setLoggingOut(false);
    }
  };

  return (
    <button
      type="button"
      className="logout-button"
      onClick={handleLogout}
      disabled={loggingOut}
    >
      {loggingOut ? "Logging out..." : "Log out"}
    </button>
  );
};

export default LogoutButton;
