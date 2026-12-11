"use client";

import { useState, Suspense } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Manrope, JetBrains_Mono } from "next/font/google";
import { FiEye, FiEyeOff } from "react-icons/fi";

const manrope = Manrope({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });

const labelClass = "block text-base font-medium text-black mb-1.5";
const inputClass = `${jetbrainsMono.className} w-full bg-transparent border-0 border-b border-gray-300 px-0 py-3 text-base text-black focus:outline-none focus:border-black transition disabled:opacity-40`;

// Toast Type Definition
interface ToastState {
  id: number;
  text: string;
  type: "success" | "error";
}

function LoginForm() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Toast state
  const [toast, setToast] = useState<ToastState | null>(null);

  // Toast dikhane ka function
  const showToast = (text: string, type: "success" | "error" = "error") => {
    setToast({ id: Date.now(), text, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Username input handler — pura username hamesha lowercase
  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUsername(e.target.value.toLowerCase());
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!username.trim()) {
      showToast("Username is required", "error");
      return;
    }
    if (!password) {
      showToast("Password is required", "error");
      return;
    }

    setLoading(true);
    setToast(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        showToast(data.error || "Invalid username or password", "error");
        return;
      }

      showToast("Login successful!", "success");

      setTimeout(() => {
        router.replace("/home");
        router.refresh();
      }, 600);

    } catch (err) {
      showToast("Something went wrong. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`${manrope.className} min-h-screen bg-white text-black flex relative`}>

      {/* TOAST NOTIFICATION COMPONENT */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className={`fixed top-5 right-5 z-50 flex items-center gap-3 max-w-sm rounded-xl border px-4 py-3 text-sm font-medium shadow-xl transition ${
            toast.type === "success"
              ? "bg-black text-white border-black"
              : "bg-white text-red-700 border-red-300"
          }`}
        >
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Close notification"
            className={`ml-1 text-base leading-none hover:opacity-70 transition cursor-pointer ${
              toast.type === "success" ? "text-white" : "text-red-700"
            }`}
          >
            ×
          </button>
        </div>
      )}

      {/* Left Side Image */}
      <div className="hidden lg:flex lg:w-1/2 h-screen items-center justify-center p-10 border-r">
        <Image src="/login.png" alt="Login" width={500} height={500} className="object-contain" priority />
      </div>

      {/* Right Side Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <Image src="/logo.png" alt="Logo" width={240} height={80} className="object-contain object-left" priority />
          </div>

          <h1 className="text-xl font-bold mb-8">A to Zee Switchgear Engineering (SMC) Pvt Ltd.</h1>
          <h2 className="text-lg font-semibold mb-6">Login</h2>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className={labelClass}>Username:</label>
              <input
                type="text"
                value={username}
                onChange={handleUsernameChange}
                className={inputClass}
                placeholder="Enter Username"
                disabled={loading}
                autoFocus
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    document.getElementById("password-input")?.focus();
                  }
                }}
              />
            </div>

            <div>
              <label className={labelClass}>Password:</label>
              <div className="relative">
                <input
                  id="password-input"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${inputClass} pr-10`}
                  placeholder="Enter Password"
                  disabled={loading}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      e.currentTarget.form?.requestSubmit();
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-0 top-1/2 -translate-y-1/2 p-2 hover:opacity-70 transition"
                >
                  {showPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </div>

            {/* Forgot Password (left, small + light) + Login button (right) */}
            <div className="flex items-center justify-between pt-2">
              <a
                href="/forgot-password"
                className="text-sm font-medium text-gray-400 hover:text-gray-600 transition cursor-pointer"
              >
                Forgot Password?
              </a>

              <button
                type="submit"
                disabled={loading}
                className="text-lg font-semibold hover:opacity-70 disabled:opacity-50 flex items-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></span>
                    Logging in...
                  </>
                ) : (
                  "Login >"
                )}
              </button>
            </div>
          </form>

          {/* Developed by credit */}
          <p className="mt-10 text-center text-xs text-gray-500">
            Developed by <span className="font-semibold text-black">Muhammad Hassan Jaffer</span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return <Suspense fallback={<div>Loading...</div>}><LoginForm /></Suspense>;
}