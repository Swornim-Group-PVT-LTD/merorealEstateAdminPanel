"use client";

import { destroyCookie } from "nookies";
import { useRouter } from "next/navigation";
import { MdLogout } from "react-icons/md";

export default function Logout() {
  const router = useRouter();

  function handleLogout() {
    destroyCookie(null, "token", { path: "/" });
    router.replace("/login");
    router.refresh();
  }

  return (
    <button type="button" onClick={handleLogout}>
      <MdLogout aria-hidden="true" /> Sign out
    </button>
  );
}
