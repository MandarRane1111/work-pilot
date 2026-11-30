
import { useState } from "react";
import { motion } from "framer-motion";
import {
  BriefcaseBusiness,
  Eye,
  EyeOff,
  LockKeyhole,
  UserRound,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    const success = onLogin(username, password);

    if (!success) {
      setError("Incorrect username or password.");
      setPassword("");
    } else {
      setError("");
    }
  }

  return (
    <main className="login-page">

      <div className="login-brand">
        <div className="login-brand-icon">
          <BriefcaseBusiness size={23} />
        </div>
        <span>WorkPilot</span>
      </div>

      <motion.form
        className="login-card"
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >

        <div className="login-icon">
          <ShieldCheck size={25} />
        </div>

        <p className="login-eyebrow">PRIVATE WORKSPACE</p>
        <h1>Welcome back.</h1>

        <p className="login-subtitle">
          Sign in to continue tracking your work.
        </p>

        <label className="login-field">
          USERNAME

          <div className="login-input">
            <UserRound size={17} />
            <input
              value={username}
              onChange={(event) => {
                setUsername(event.target.value);
                setError("");
              }}
              placeholder="Enter username"
              autoComplete="username"
              required
            />
          </div>
        </label>

        <label className="login-field">
          PASSWORD

          <div className="login-input">
            <LockKeyhole size={17} />

            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setError("");
              }}
              placeholder="Enter password"
              autoComplete="current-password"
              required
            />

            <button
              type="button"
              className="login-password-toggle"
              onClick={() => setShowPassword((value) => !value)}
              aria-label="Toggle password visibility"
            >
              {showPassword
                ? <EyeOff size={17} />
                : <Eye size={17} />}
            </button>
          </div>
        </label>

        {error && <p className="login-error">{error}</p>}

        <button type="submit" className="login-submit">
          Sign in
          <ArrowRight size={17} />
        </button>

        <div className="login-footer">
          <ShieldCheck size={14} />
          AUTHORIZED ACCESS ONLY
        </div>

      </motion.form>

      <p className="login-bottom">
        TRACK YOUR WORK. MEASURE YOUR PROGRESS.
      </p>

    </main>
  );
}

export default Login;
