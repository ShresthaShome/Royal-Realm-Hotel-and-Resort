"use client";

import { useMemo, type FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Mail, Lock, CheckCircle, RotateCcw } from "lucide-react";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function page() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [resendCooldown, setResendCooldown] = useState(0);

  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const isFormValid = useMemo(() => {
    if (step === 1) return email.trim().length > 5;
    if (step === 2)
      return (
        code.length === 6 &&
        password.length >= 8 &&
        password === confirmPassword
      );
    return true;
  }, [email, code, password, confirmPassword, step]);

  const startCooldown = () => {
    setResendCooldown(60);
    const interval = setInterval(() => {
      setResendCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleSendEmail = async (e: FormEvent, isResend = false) => {
    e.preventDefault();
    if (!email.trim() || loading || resendCooldown > 0) return;

    setLoading(true);
    setMessage("");

    try {
      const response = await axios.post(`${API_URL}/otp/reset`, {
        email: email,
      });

      const data = response.data;

      if (data.status) {
        setMessage(
          isResend
            ? "🔄 New OTP sent successfully. Check your inbox!"
            : "📩 OTP sent! Please check your email for the 6-digit code."
        );
        setStep(2);
        startCooldown();
      } else {
        setMessage(
          `❌ Error: ${
            data.message || "Unable to send OTP. Check the email address."
          }`
        );
      }
    } catch (err) {
      setMessage("❌ Network error. Please try again later.");
    }

    setLoading(false);
  };

  const handleResetPassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!isFormValid || loading) return;

    setLoading(true);
    setMessage("");

    try {
      const response = await axios.post(`${API_URL}/otp/resetPassword`, {
        email,
        code,
        password,
        password_confirmation: confirmPassword,
      });

      const data = response.data;

      if (data.status) {
        setMessage("✅ Password reset successful! Redirecting to login...");
        setStep(3);
        setTimeout(() => {
          router.push("/login");
        }, 3000);
      } else {
        setMessage(
          `❌ Reset Failed: ${data.message || "Invalid or expired code."}`
        );
      }
    } catch (err) {
      setMessage("❌ Network error. Could not connect to the server.");
      console.log("err", err);
    }

    setLoading(false);
  };

  const RenderButtonContent = ({ text }: { text: string }) => (
    <div className="flex justify-center items-center gap-2">
      {loading ? (
        <>
          <Loader2 className="h-5 w-5 animate-spin" />
          {text.includes("OTP") ? "Sending..." : "Processing..."}
        </>
      ) : (
        text
      )}
    </div>
  );

  const getMessageClasses = (msg: string) => {
    if (
      msg.includes("success") ||
      msg.includes("OTP sent") ||
      msg.includes("New OTP")
    )
      return "text-green-600 bg-green-50 border-green-300";
    if (msg.includes("Error") || msg.includes("Failed") || msg.includes("❌"))
      return "text-red-600 bg-red-50 border-red-300";
    return "text-gray-600 border-gray-300";
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 p-4">
      <div className="bg-white w-full max-w-md p-8 rounded-2xl shadow-2xl border border-gray-100">
        <div className="flex flex-col items-center mb-8">
          <Lock className="h-10 w-10 text-emerald-600 mb-3" />
          <h2 className="text-3xl font-extrabold text-gray-900">
            Forgot Password
          </h2>
        </div>

        {message && (
          <div
            className={`p-3 mb-6 rounded-lg border text-sm font-medium ${getMessageClasses(
              message
            )}`}
          >
            {message}
          </div>
        )}

        {step === 1 && (
          <>
            <p className="text-gray-500 text-center mb-6">
              Enter your email to receive a password reset code.
            </p>

            <form onSubmit={handleSendEmail} className="space-y-6">
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="email"
                  placeholder="name@example.com"
                  className="w-full border border-gray-300 pl-10 pr-4 py-3 rounded-xl focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 transition-colors"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className={`w-full text-white py-3 rounded-xl transition-all font-semibold shadow-lg ${
                  isFormValid && !loading
                    ? "bg-emerald-600 hover:bg-emerald-700 cursor-pointer"
                    : "bg-gray-400 cursor-not-allowed"
                }`}
                disabled={!isFormValid || loading}
              >
                <RenderButtonContent text="Send Reset Code" />
              </button>
            </form>
          </>
        )}

        {step === 2 && (
          <>
            <p className="text-gray-600 text-center mb-6">
              Verification code sent to{" "}
              <b className="text-emerald-600">{email}</b>. Please enter the code
              below.
            </p>

            <form onSubmit={handleResetPassword} className="space-y-6">
              <div className="flex flex-col items-center gap-3">
                <label className="text-sm font-medium text-gray-700">
                  6-Digit Code
                </label>
                <InputOTP
                  value={code}
                  onChange={setCode}
                  maxLength={6}
                  className="[&>*]:focus-within:ring-2 [&>*]:focus-within:ring-emerald-300"
                >
                  <InputOTPGroup>
                    {[...Array(6)].map((_, index) => (
                      <InputOTPSlot
                        key={index}
                        index={index}
                        className="w-10 h-10 text-lg border-gray-300"
                      />
                    ))}
                  </InputOTPGroup>
                </InputOTP>

                <div className="text-xs mt-3">
                  {resendCooldown > 0 ? (
                    <p className="text-gray-500">
                      Resend available in:{" "}
                      <span className="font-bold text-emerald-600">
                        {resendCooldown}s
                      </span>
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => handleSendEmail(e, true)}
                      className="cursor-pointer text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1 transition-colors disabled:opacity-50"
                      disabled={loading}
                    >
                      <RotateCcw className="h-3 w-3" /> Resend Code
                    </button>
                  )}
                </div>
              </div>

              <input
                type="password"
                placeholder="New Password (min 8 chars)"
                className="w-full border border-gray-300 px-4 py-3 rounded-xl focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
              />

              <input
                type="password"
                placeholder="Confirm New Password"
                className="w-full border border-gray-300 px-4 py-3 rounded-xl focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />

              <button
                type="submit"
                className={`w-full text-white py-3 rounded-xl transition-all font-semibold shadow-lg ${
                  isFormValid && !loading
                    ? "bg-emerald-600 hover:bg-emerald-700 cursor-pointer"
                    : "bg-gray-400 cursor-not-allowed"
                }`}
                disabled={!isFormValid || loading}
              >
                <RenderButtonContent text="Reset Password" />
              </button>
            </form>
          </>
        )}

        {step === 3 && (
          <div className="text-center py-8">
            <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
            <h3 className="text-2xl font-semibold text-gray-800 mb-2">
              Success!
            </h3>
            <p className="text-gray-600">
              Your password has been securely updated.
            </p>
            <button
              onClick={() => router.push("/login")}
              className="mt-6 w-full bg-emerald-600 text-white py-3 rounded-xl hover:bg-emerald-700 transition-colors font-semibold"
            >
              Go to Login
            </button>
          </div>
        )}

        <div className="text-center mt-6 pt-4 border-t border-gray-100">
          <p className="text-sm text-gray-500">
            Remembered your password?{" "}
            <a
              href="/login"
              className="text-emerald-600 hover:underline font-medium"
            >
              Go to Login
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
