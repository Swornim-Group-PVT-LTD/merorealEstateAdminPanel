"use client";
import { MdOutlineApartment, MdOutlineVisibility, MdOutlineVisibilityOff } from "react-icons/md";
import { useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useRouter } from "next/navigation";
import BASE_URL from "../../../urlConfig/urlConfig";
import { setCookie } from "nookies"; // Import setCookie from nookies
import Link from "next/link";

const LoginForm = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleInputChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (pending) return;
    setPending(true);

    try {
      const response = await fetch(`${BASE_URL}/Login/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const response_data = await response.json();

        // Destructure and set cookies
        const {
          id,
          profileImagePath,
          userName,
          firstName,
          lastName,
          occupation,
          address,
          contactNumber,
          email,
          expiration,
          post,
          role,
          token,
        } = response_data;

        // Set cookies with user data
        setCookie(null, "id", id, {
          maxAge: 30 * 24 * 60 * 60, // 30 days
          path: "/",
        });
        setCookie(null, "profileImagePath", profileImagePath, {
          maxAge: 30 * 24 * 60 * 60,
          path: "/",
        });
        setCookie(null, "userName", userName, {
          maxAge: 30 * 24 * 60 * 60,
          path: "/",
        });
        setCookie(null, "firstName", firstName, {
          maxAge: 30 * 24 * 60 * 60,
          path: "/",
        });
        setCookie(null, "lastName", lastName, {
          maxAge: 30 * 24 * 60 * 60,
          path: "/",
        });
        setCookie(null, "occupation", occupation, {
          maxAge: 30 * 24 * 60 * 60,
          path: "/",
        });
        setCookie(null, "address", address, {
          maxAge: 30 * 24 * 60 * 60,
          path: "/",
        });
        setCookie(null, "contactNumber", contactNumber, {
          maxAge: 30 * 24 * 60 * 60,
          path: "/",
        });
        setCookie(null, "email", email, {
          maxAge: 30 * 24 * 60 * 60,
          path: "/",
        });
        setCookie(null, "expiration", expiration, {
          maxAge: 30 * 24 * 60 * 60,
          path: "/",
        });
        setCookie(null, "post", post, {
          maxAge: 30 * 24 * 60 * 60,
          path: "/",
        });
        setCookie(null, "role", role, {
          maxAge: 30 * 24 * 60 * 60,
          path: "/",
        });
        setCookie(null, "token", token, {
          maxAge: 30 * 24 * 60 * 60,
          path: "/",
        });

        toast.success("Successfully Logged In!");
        router.replace("/dashboard");
        router.refresh();
      } else {
        const errorMessage = await response.text();
        console.error(`Failed to submit form data: ${errorMessage}`);
        toast.warning("Validation Error!", {
          position: "top-left",
        });
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Server Error!", {
        position: "top-right",
      });
    } finally {
      setPending(false);
    }
  };

  return (
    <main className="auth-screen">
      <section className="auth-card" aria-labelledby="login-heading">
        <div className="auth-brand"><span className="brand-mark"><MdOutlineApartment aria-hidden="true" /></span> Mero Real Estate</div>
        <h1 id="login-heading">Sign in</h1>
        <p className="auth-description">Access your real estate admin workspace.</p>
        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="email">Email address</label>
          <input id="email" name="email" type="email" autoComplete="username" value={formData.email} onChange={handleInputChange} required />
          <label htmlFor="password">Password</label>
          <div className="password-field">
            <input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" value={formData.password} onChange={handleInputChange} required />
            <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? <MdOutlineVisibilityOff aria-hidden="true" /> : <MdOutlineVisibility aria-hidden="true" />}
            </button>
          </div>
          <button className="primary-action" type="submit" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
        </form>
        <p className="auth-footer">Need an account? <Link href="/register">Register</Link></p>
      </section>
      <ToastContainer />
    </main>
  );
};

export default LoginForm;
