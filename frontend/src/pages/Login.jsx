import React from "react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  function change(e) { setForm({ ...form, [e.target.name]: e.target.value }); }

  async function submit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", form);
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to log in. Check the server connection.");
    } finally { setLoading(false); }
  }

  return (
    <main className="auth-wrap">
      <section className="auth-card">
        <div className="eyebrow">WELCOME BACK</div>
        <h1>Sign in to TaskFlow</h1>
        <p className="muted">Pick up where you left off.</p>
        {error && <div className="alert">{error}</div>}
        <form onSubmit={submit} className="form">
          <label>Email address<input type="email" name="email" value={form.email} onChange={change} placeholder="you@example.com" required /></label>
          <label>Password<input type="password" name="password" value={form.password} onChange={change} placeholder="Your password" required /></label>
          <button className="button button-primary full" disabled={loading}>{loading ? "Signing in..." : "Sign in"}</button>
        </form>
        <p className="auth-switch">New to TaskFlow? <Link to="/register">Create an account</Link></p>
      </section>
    </main>
  );
}
