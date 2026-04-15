import { useState, useEffect } from "react";

function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState(localStorage.getItem("token") || "");

  const [url, setUrl] = useState("");
  const [shortUrl, setShortUrl] = useState("");
  const [urls, setUrls] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");



  // 🔐 LOGIN
  const handleLogin = async () => {
    try {
      setError("");

      const res = await fetch("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Login failed");

      localStorage.setItem("token", data.token);
      setToken(data.token);

    } catch (err) {
      setError(err.message);
    }
  };

  // 🔗 FETCH USER URLS (Dashboard)
  const fetchUrls = async () => {
    try {
      const res = await fetch("http://localhost:3000/api/url/my-urls", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      setUrls(data.urls || []);

    } catch (err) {
      console.error(err);
    }
  };

  // 🔗 SHORTEN
  const handleShorten = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await fetch("http://localhost:3000/api/url/shorten", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ original_url: url }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      setShortUrl(data.short_url);
      fetchUrls(); // refresh dashboard

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // 🔄 Load URLs after login
  useEffect(() => {
    if (token) {
      fetchUrls();
    }
  }, [token]);

  // 🔓 LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken("");
    setUrls([]);
  };

  return (
  <div style={{
    maxWidth: "800px",
    margin: "auto",
    padding: "20px",
    fontFamily: "Arial"
  }}>
    <h1 style={{ textAlign: "center" }}>🔗 URL Shortener</h1>

    {!token ? (
      <div style={{ textAlign: "center" }}>
        <h2>Login</h2>

        <input
          placeholder="Email"
          onChange={(e) => setEmail(e.target.value)}
          style={{ padding: "10px", width: "250px", marginBottom: "10px" }}
        /><br />

        <input
          type="password"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
          style={{ padding: "10px", width: "250px", marginBottom: "10px" }}
        /><br />

        <button
          onClick={handleLogin}
          style={{
            padding: "10px 20px",
            background: "black",
            color: "white",
            border: "none",
            cursor: "pointer"
          }}
        >
          Login
        </button>
      </div>
    ) : (
      <div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <h2>Dashboard</h2>
          <button
            onClick={handleLogout}
            style={{
              padding: "8px 15px",
              background: "red",
              color: "white",
              border: "none",
              cursor: "pointer"
            }}
          >
            Logout
          </button>
        </div>

        {/* Shorten Section */}
        <div style={{ marginBottom: "20px" }}>
          <input
            placeholder="Enter long URL"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            style={{ padding: "10px", width: "70%", marginRight: "10px" }}
          />

          <button
            onClick={handleShorten}
            style={{
              padding: "10px",
              background: "black",
              color: "white",
              border: "none",
              cursor: "pointer"
            }}
          >
            {loading ? "Shortening..." : "Shorten"}
          </button>
        </div>

        {shortUrl && (
          <p>
            ✅ Short URL:{" "}
            <a href={shortUrl} target="_blank" rel="noreferrer">
              {shortUrl}
            </a>
          </p>
        )}

        {/* Table */}
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            marginTop: "20px"
          }}
        >
          <thead>
            <tr style={{ background: "#f2f2f2" }}>
              <th style={{ padding: "10px" }}>Short URL</th>
              <th style={{ padding: "10px" }}>Original URL</th>
              <th style={{ padding: "10px" }}>Clicks</th>
            </tr>
          </thead>

          <tbody>
            {urls.map((item) => (
              <tr key={item.id} style={{ textAlign: "center" }}>
                <td style={{ padding: "10px" }}>
                  <a
                    href={`http://localhost:3000/${item.short_code}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {item.short_code}
                  </a>
                </td>

                <td style={{ padding: "10px" }}>
                  {item.original_url}
                </td>

                <td style={{ padding: "10px" }}>
                  {item.clicks}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}

    {error && (
      <p style={{ color: "red", textAlign: "center" }}>
        ❌ {error}
      </p>
    )}
  </div>
);
}

export default App;