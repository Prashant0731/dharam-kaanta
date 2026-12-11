import { FC, useState } from 'react';
import { User, Shield, Eye, Settings, Download } from 'lucide-react';
import { Delete } from 'lucide-react';
import { UserRole } from '../types';
import { authApi } from '../services/api';

const GITHUB_REPO = "Prashant0731/dharam-kaanta";
const RELEASES_URL = "https://github.com/" + GITHUB_REPO + "/releases";
const ACTIONS_URL = "https://github.com/" + GITHUB_REPO + "/actions/workflows/build-android.yml";

interface LoginPageProps {
  onLogin: (user: { id: string; name: string; role: UserRole }) => void;
}

export const LoginPage: FC<LoginPageProps> = ({ onLogin }) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>("operator");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Pre-fill PIN based on role for convenience (demo purposes)
  const rolePins: Record<UserRole, string> = {
    admin: "1234",
    operator: "1234",
    viewer: "1234",
  };

  const handleRoleChange = (role: UserRole) => {
    setSelectedRole(role);
    setPin(rolePins[role] || "");
    setError("");
  };

  const handleKeyPress = (value: string) => {
    if (value === "backspace") {
      if (pin.length > 0) {
        const newPin = pin.slice(0, -1);
        setPin(newPin);
      }
    } else if (pin.length < 4 && /^\d$/.test(value)) {
      const newPin = pin + value;
      setPin(newPin);
      if (newPin.length === 4) {
        handleLogin();
      }
    }
  };

  const handleLogin = async () => {
    if (pin.length !== 4) {
      setError("Please enter a 4-digit PIN");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      // Use the name from the user table based on role
      const nameMap: Record<UserRole, string> = {
        admin: "Admin",
        operator: "Operator 1",
        viewer: "Viewer",
      };
      const response = await authApi.login(nameMap[selectedRole], pin);
      
      // Verify the role matches
      if (response.user.role !== selectedRole) {
        setError("Invalid credentials for " + selectedRole + " role");
        return;
      }

      onLogin(response.user);
    } catch (err) {
      setError((err as Error).message || "Login failed. Please check your credentials.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-card">
          {/* Brand Header */}
          <div className="login-brand">
            <div className="login-logo">
              <Settings className="w-10 h-10 text-white" />
            </div>
            <h1 className="login-title" style={{ display: "inline-flex", alignItems: "center", marginLeft: "10px", whiteSpace: "nowrap", fontSize: "16px" }}>Dharam Kaanta - Weighbridge Management System</h1>
          </div>

          {/* Role Selection */}
          <div className="login-section">
            <label className="login-label">Select Role</label>
            <div className="role-tabs" role="tablist">
              {(["admin", "operator", "viewer"] as UserRole[]).map((role) => (
                <button
                  key={role}
                  role="tab"
                  aria-selected={selectedRole === role}
                  className={"role-tab " + (selectedRole === role ? "active" : "")}
                  onClick={() => handleRoleChange(role)}
                >
                  <span className="role-icon">
                    {role === "admin" && <Shield className="w-4 h-4" />}
                    {role === "operator" && <User className="w-4 h-4" />}
                    {role === "viewer" && <Eye className="w-4 h-4" />}
                  </span>
                  <span className="role-name">{role.charAt(0).toUpperCase() + role.slice(1)}</span>
                  <span className="role-desc">
                    {role === "admin" && "Full Access"}
                    {role === "operator" && "Edit Entries"}
                    {role === "viewer" && "View Only"}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* PIN Entry */}
          <div className="login-section" style={{ marginBottom: "12px" }}>
            <label className="login-label">Enter 4-Digit PIN</label>
            <div className="pin-display">
              {Array.from({ length: 4 }, (_, i) => (
                <div
                  key={i}
                  className={"pin-dot " + (i < pin.length ? "filled" : "")}
                >
                  {i < pin.length ? "\u2022" : ""}
                </div>
              ))}
            </div>

            <div className="pin-keypad" role="grid" aria-label="PIN keypad" style={{ gap: "3px", marginBottom: "8px" }}>
              {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
                <button
                  key={num}
                  onClick={() => handleKeyPress(num)}
                  className="pin-key"
                  role="gridcell"
                  disabled={isLoading}
                  style={{ fontSize: "12px", minHeight: "28px" }}
                >
                  {num}
                </button>
              ))}
              <button
                onClick={() => handleKeyPress("0")}
                className="pin-key pin-key-zero"
                role="gridcell"
                disabled={isLoading}
                style={{ fontSize: "12px", minHeight: "28px", gridColumn: "span 2" }}
              >
                0
              </button>
              <button
                onClick={() => handleKeyPress("backspace")}
                className="pin-key pin-key-backspace"
                role="gridcell"
                aria-label="Backspace"
                disabled={isLoading || pin.length === 0}
                style={{ fontSize: "12px", minHeight: "28px", gridColumn: "span 1" }}
              >
                <Delete className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={handleLogin}
              disabled={isLoading || pin.length !== 4}
              className="login-btn"
              style={{ padding: "4px 8px", fontSize: "11px", minHeight: "36px" }}
            >
              {isLoading ? "Logging in..." : "Unlock System"}
            </button>

            {error && <p className="login-error">{error}</p>}

            <div className="login-hint">
              <p>Demo PINs:</p>
              <ul>
                <li>Admin: <strong>1234</strong></li>
                <li>Operator: <strong>1234</strong></li>
                <li>Viewer: <strong>1234</strong></li>
              </ul>
            </div>

            {/* Download Android APK */}
            <div className="login-section" style={{ marginTop: "12px", paddingTop: "8px", borderTop: "1px solid var(--border-color)" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                <a
                  href={RELEASES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="login-btn"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "3px",
                    padding: "4px 8px",
                    fontSize: "10px",
                    textDecoration: "none",
                    color: "white",
                    backgroundColor: "var(--primary-color)",
                    borderRadius: "6px",
                    transition: "opacity 0.2s"
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.9"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; }}
                >
                  <Download className="w-4 h-4" />
                  <span>Download Android App (APK)</span>
                </a>
                <p style={{ fontSize: "10px", color: "var(--text-muted)", textAlign: "center", margin: 0 }}>
                  APKs available in <a href={RELEASES_URL} target="_blank" rel="noopener noreferrer" style={{ color: "var(--primary-color)" }}>GitHub Releases</a> (after version tags) or
                  <a href={ACTIONS_URL} target="_blank" rel="noopener noreferrer" style={{ color: "var(--primary-color)" }}>Actions Artifacts</a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
