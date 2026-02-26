import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import LoadingSpinner from "../components/ui/LoadingSpinner";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register, loading } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError("");
      await register(form);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Registration failed.");
    }
  };

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[420px] items-center px-4 py-4 md:py-6">
      <section className="frosted-card w-full p-5">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-gradient-to-r from-amber-500 to-orange-500 text-3xl text-white">
          HB
        </div>
        <h1 className="hb-page-title mt-4 text-center font-display text-slate-900">Create Account</h1>
        <p className="hb-body mt-1 text-center text-slate-500">Start your habit journey</p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <Input
            label="Name"
            value={form.name}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
            placeholder="Your name"
            required
          />
          <Input
            label="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
            placeholder="you@email.com"
            required
          />
          <Input
            label="Password"
            type="password"
            value={form.password}
            onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
            placeholder="********"
            required
          />
          <Button type="submit" className="w-full">
            {loading ? <LoadingSpinner className="mx-auto" /> : "Sign Up"}
          </Button>
        </form>
        {error ? <p className="mt-3 text-sm text-rose-700">{error}</p> : null}
        <p className="hb-body mt-4 text-center text-slate-600">
          Already have an account?{" "}
          <Link className="font-semibold text-orange-600" to="/login">
            Sign In
          </Link>
        </p>
      </section>
    </div>
  );
}
