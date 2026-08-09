import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { Eye, EyeOff } from "lucide-react";

import Transition from "../components/Transition";
import AuthLayout from "../components/AuthLayout";
import Spinner from "../components/Spinner";
import { useLoginUserMutation } from "../redux/queries/userApi";
import { setUserInfo } from "../redux/slices/authSlice";
import { loginUserSchema } from "../schema/userSchema";

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [login, { isLoading }] = useLoginUserMutation();

  const submit = async (event) => {
    event.preventDefault();

    const parsed = loginUserSchema.safeParse({ email, password });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }

    try {
      const user = await login({ email, password }).unwrap();
      dispatch(setUserInfo({ ...user }));
      toast.success(`Welcome back${user?.name ? `, ${user.name.split(" ")[0]}` : ""}`);
      // Sends the customer back to whatever PrivateRoute bounced them off.
      navigate(location.state?.from || "/", { replace: true });
    } catch (error) {
      toast.error(error?.data?.message || "Those details did not match an account");
    }
  };

  return (
    <Transition>
      <AuthLayout
        eyebrow="Account"
        title="Welcome back."
        lead="Sign in to check out faster and follow your orders."
        image="/work/work-3.jpg"
        footer={
          <>
            New here?{" "}
            <Link to="/register" className="link-wipe text-ink">
              Create an account
            </Link>
          </>
        }
      >
        <form onSubmit={submit} className="space-y-5">
          <div>
            <label htmlFor="email" className="field-label">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@email.com"
              className="field"
            />
          </div>

          <div>
            <label htmlFor="password" className="field-label">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={visible ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                className="field pr-12"
              />
              <button
                type="button"
                onClick={() => setVisible((current) => !current)}
                aria-label={visible ? "Hide password" : "Show password"}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-faint transition-colors hover:text-ink"
              >
                {visible ? <EyeOff size={16} strokeWidth={1.5} /> : <Eye size={16} strokeWidth={1.5} />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={isLoading} className="btn btn-primary w-full">
            <span className="flex items-center gap-2">
              {isLoading ? <Spinner className="h-4 w-4" /> : null}
              {isLoading ? "Signing in…" : "Sign in"}
            </span>
          </button>
        </form>
      </AuthLayout>
    </Transition>
  );
}
