"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useContext, useEffect, useState } from "react";
import { parseCookies } from "nookies";
import { MdOutlinePerson, MdSearch } from "react-icons/md";
import { SearchContext } from "../../../dashboard/SearchContext";

const searchableRoutes = new Set([
  "/dashboard", "/dashboard/products/productList", "/dashboard/userdetails",
  "/dashboard/category", "/dashboard/agent/agentList", "/dashboard/orderlist",
  "/dashboard/customerLead", "/dashboard/application", "/dashboard/carouselimage", "/dashboard/carouselimage/list",
]);

export default function Navbar() {
  const pathname = usePathname();
  const { searchQuery, setSearchQuery } = useContext(SearchContext);
  const [name, setName] = useState("");

  useEffect(() => {
    setName(parseCookies().firstName || "");
  }, []);

  useEffect(() => {
    setSearchQuery("");
  }, [pathname, setSearchQuery]);

  return (
    <>
      <span className="workspace-header-title">Admin workspace</span>
      {searchableRoutes.has(pathname) && (
        <label className="workspace-search">
          <MdSearch aria-hidden="true" />
          <input type="search" aria-label="Search records" placeholder="Search records" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} />
        </label>
      )}
      <Link className="workspace-account" href="/dashboard/userprofile" aria-label="My profile">
        <span className="account-icon"><MdOutlinePerson aria-hidden="true" /></span>
        <span>{name || "My profile"}</span>
      </Link>
    </>
  );
}
