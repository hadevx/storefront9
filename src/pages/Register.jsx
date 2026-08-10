import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";

import Transition from "../components/Transition";
import AuthLayout from "../components/AuthLayout";
import Spinner from "../components/Spinner";
import { useRegisterUserMutation } from "../redux/queries/userApi";
import { setUserInfo } from "../redux/slices/authSlice";
import { registerUserSchema } from "../schema/userSchema";

const FIELDS = [
  {
    key: "name",
    label: "Full name",
    type: "text",
    autoComplete: "name",
    placeholder: "Layla Al-Sabah",
  },
  {
    key: "email",
    label: "Email",
    type: "email",
    autoComplete: "email",
    placeholder: "you@email.com",
  },
  { key: "phone", label: "Phone", type: "tel", autoComplete: "tel", placeholder: "8 digits" },
  {
    key: "password",
    label: "Password",
    type: "password",
    autoComplete: "new-password",
    placeholder: "At least 6 characters",
  },
  {
    key: "confirmPassword",
    label: "Confirm Password",
    type: "password",
    autoComplete: "new-password",
    placeholder: "At least 6 characters",
  },
];

export default function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [register, { isLoading }] = useRegisterUserMutation();

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();

    const parsed = registerUserSchema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }

    try {
      // confirmPassword is a client-side check only — the API never sees it.
      const { name, email, phone, password } = parsed.data;
      const user = await register({ name, email, phone, password }).unwrap();
      dispatch(setUserInfo({ ...user }));
      toast.success("Your account is ready");
      navigate("/", { replace: true });
    } catch (error) {
      toast.error(error?.data?.message || "We could not create that account");
    }
  };

  return (
    <Transition>
      <AuthLayout
        eyebrow="Account"
        title="Create your account."
        lead="One address, saved once. Faster checkout every time after that."
        image="/work/work-1.jpg"
        footer={
          <>
            Already have an account?{" "}
            <Link to="/login" className="link-wipe text-ink">
              Sign in
            </Link>
          </>
        }>
        <form onSubmit={submit} className="space-y-5">
          {FIELDS.map((field) => (
            <div key={field.key}>
              <label htmlFor={field.key} className="field-label">
                {field.label}
              </label>
              <input
                id={field.key}
                type={field.type}
                autoComplete={field.autoComplete}
                value={form[field.key]}
                onChange={set(field.key)}
                placeholder={field.placeholder}
                className="field"
              />
            </div>
          ))}

          <button type="submit" disabled={isLoading} className="btn btn-primary w-full">
            <span className="flex items-center gap-2">
              {isLoading ? <Spinner className="h-4 w-4" /> : null}
              {isLoading ? "Creating your account…" : "Create account"}
            </span>
          </button>

          <p className="text-xs leading-relaxed text-ink-faint">
            By creating an account you agree to our terms and to receive order updates. We never
            share your details.
          </p>
        </form>
      </AuthLayout>
    </Transition>
  );
}
