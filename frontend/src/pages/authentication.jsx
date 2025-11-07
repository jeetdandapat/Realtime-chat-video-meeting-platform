import React, { useState, useContext } from "react";
import { AuthContext } from "../contexts/AuthContext";

const bgImage ="../public/aaa.jpg";
      
export default function Authentication() {
  const [formState, setFormState] = useState(0);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const { handleRegister, handleLogin } = useContext(AuthContext);

  const handleAuth = async () => {
    try {
      if (formState === 0) {
        await handleLogin(username, password);
      } else {
        const result = await handleRegister(name, username, password);
        setMessage(result);
        setName("");
        setUsername("");
        setPassword("");
        setFormState(0);
      }
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Error occurred");
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.left} className="left">
        <div style={styles.card}>
          <h2 style={styles.heading}>{formState === 0 ? "Login" : "Register"}</h2>

          {formState === 1 && (
            <div style={styles.inputGroup}>
              <label style={styles.label}>Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={styles.input}
              />
            </div>
          )}

          <div style={styles.inputGroup}>
            <label style={styles.label}>Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={styles.input}
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={styles.input}
            />
          </div>

          {error && <p style={styles.error}>{error}</p>}
          {message && <p style={styles.message}>{message}</p>}

          <button onClick={handleAuth} style={styles.button}>
            {formState === 0 ? "Login" : "Register"}
          </button>

          <p style={styles.switchText}>
            {formState === 0 ? "Don't have an account?" : "Already registered?"}{" "}
            <span
              style={styles.switchLink}
              onClick={() => {
                setFormState(formState === 0 ? 1 : 0);
                setError("");
                setMessage("");
              }}
            >
              {formState === 0 ? "Register here" : "Login here"}
            </span>
          </p>
        </div>
      </div>

      {/* Right side image panel */}
      <div style={styles.right} className="right-panel" />
    </div>
  );
}

const styles = {
  page: {
    display: "flex",
    height: "100vh",
    width: "100vw",
    overflow: "hidden",
    fontFamily: "Arial, sans-serif",
    flexDirection: "row",
  },
  left: {
    width: "100%",
    backgroundColor: "#000",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
    height: "100vh",
  },
  right: {
    width: "50%",
    height: "100vh",
    flexShrink: 0,
    backgroundImage: `url(${bgImage})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    // ✅ NO display: "none" here!
  },
  card: {
    background: "#1e1e1e",
    padding: "40px",
    borderRadius: "12px",
    width: "90%",
    maxWidth: "450px",
    boxShadow: "0 0 20px rgba(0, 255, 255, 0.3)",
    color: "#ffffff",
  },
  heading: {
    textAlign: "center",
    marginBottom: "20px",
    color: "#00ffff",
    fontSize: "24px",
  },
  inputGroup: {
    marginBottom: "15px",
  },
  label: {
    display: "block",
    marginBottom: "5px",
    fontSize: "14px",
    color: "#cccccc",
  },
  input: {
    width: "100%",
    padding: "10px",
    borderRadius: "6px",
    border: "1px solid #444",
    background: "#2a2a2a",
    color: "#fff",
    outline: "none",
  },
  button: {
    width: "100%",
    padding: "12px",
    marginTop: "10px",
    borderRadius: "6px",
    backgroundColor: "#00ffff",
    color: "#000",
    fontWeight: "bold",
    border: "none",
    cursor: "pointer",
  },
  error: {
    color: "red",
    textAlign: "center",
    marginTop: "5px",
  },
  message: {
    color: "green",
    textAlign: "center",
    marginTop: "5px",
  },
  switchText: {
    textAlign: "center",
    marginTop: "15px",
    color: "#aaa",
  },
  switchLink: {
    color: "#00ffff",
    cursor: "pointer",
    textDecoration: "underline",
  },
};

// ✅ Media query to show/hide the image panel on desktop
if (typeof window !== "undefined") {
  const style = document.createElement("style");
  style.innerHTML = `
    .right-panel {
      display: none;
    }

    @media (min-width: 768px) {
      .right-panel {
        display: block !important;
      }
      .left {
        width: 50% !important;
      }
    }
  `;
  document.head.appendChild(style);
}
