import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";

import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import LoadingSpinner from "../components/ui/LoadingSpinner";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, googleLogin, loading } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError("");
      await login(form);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Login failed.");
    }
  };

  const handleGoogle = async (credentialResponse) => {
    try {
      setError("");
      if (!credentialResponse?.credential) {
        throw new Error("Google credential missing.");
      }
      await googleLogin(credentialResponse.credential);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Google login failed.");
    }
  };

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[420px] items-center px-4 py-4 md:py-6">
      <section className="frosted-card w-full p-5">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-gradient-to-r from-amber-500 to-orange-500 text-3xl text-white">
          HB
        </div>
        <h1 className="hb-page-title mt-4 text-center font-display text-slate-900">Habit Buddy</h1>
        <p className="hb-body mt-1 text-center text-slate-500">Welcome back! Sign in to continue</p>

        <div className="mt-6 flex justify-center">
          <GoogleLogin onSuccess={handleGoogle} onError={() => setError("Google login failed.")} />
        </div>

        <div className="my-4 flex items-center gap-3 text-slate-400">
          <span className="h-px flex-1 bg-slate-200" />
          <span>or</span>
          <span className="h-px flex-1 bg-slate-200" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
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
            {loading ? <LoadingSpinner className="mx-auto" /> : "Sign In"}
          </Button>
        </form>
        {error ? <p className="mt-3 text-sm text-rose-700">{error}</p> : null}
        <p className="hb-body mt-4 text-center text-slate-600">
          Don&apos;t have an account?{" "}
          <Link className="font-semibold text-orange-600" to="/register">
            Sign Up
          </Link>
        </p>
      </section>
    </div>
  );
}
