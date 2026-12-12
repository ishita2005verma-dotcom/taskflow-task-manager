import React from "react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  function change(e) { setForm({ ...form, [e.target.name]: e.target.value }); }

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (form.password.length < 6) return setError("Password must be at least 6 characters.");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/register", form);
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to create account. Check the server connection.");
    } finally { setLoading(false); }
  }

  return (
    <main className="auth-wrap">
      <section className="auth-card">
        <div className="eyebrow">GET STARTED</div>
        <h1>Create your account</h1>
        <p className="muted">A clearer day starts with a simple plan.</p>
        {error && <div className="alert">{error}</div>}
        <form onSubmit={submit} className="form">
          <label>Full name<input name="name" value={form.name} onChange={change} placeholder="Your name" required maxLength="60" /></label>
          <label>Email address<input type="email" name="email" value={form.email} onChange={change} placeholder="you@example.com" required /></label>
          <label>Password<input type="password" name="password" value={form.password} onChange={change} placeholder="At least 6 characters" minLength="6" required /></label>
          <button className="button button-primary full" disabled={loading}>{loading ? "Creating account..." : "Create account"}</button>
        </form>
        <p className="auth-switch">Already registered? <Link to="/login">Sign in</Link></p>
      </section>
    </main>
  );
}
