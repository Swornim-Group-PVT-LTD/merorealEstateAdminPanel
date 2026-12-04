"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { MdClose, MdMenu } from "react-icons/md";
import Navbar from "../ui-component/dashboard/navbar/navbar";
import Sidebar from "../ui-component/dashboard/sidebar/sidebar";
import { SearchProvider } from "./SearchContext";

const pageTitles = {
  productList: "Property listings",
  updataProduct: "Edit property",
  category: "Categories",
  updateSubCategoryList: "Edit subcategory",
  updateCarouselImage: "Edit carousel image",
  customerLead: "Customer leads",
  UpdateCustomerLead: "Edit customer lead",
  application: "Applications",
  updateApplication: "Edit application",
  orderlist: "Orders",
  agentList: "Agents",
  updateAgent: "Edit agent",
  userdetails: "Users",
  userprofile: "My profile",
};

export default function Layout({ children }) {
  const pathname = usePathname();
  const title = pathname.split("/").map((segment) => pageTitles[segment]).filter(Boolean).at(-1);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <SearchProvider>
      <div className={sidebarCollapsed ? "workspace sidebar-collapsed" : "workspace"} onKeyDown={(event) => {
        if (event.key === "Escape") closeMenu();
      }}>
        {menuOpen && <button className="workspace-overlay" type="button" aria-label="Dismiss navigation" onClick={closeMenu} />}
        <aside id="workspace-navigation" className={`workspace-sidebar ${menuOpen ? "is-open" : ""}`}>
          <Sidebar
            close={closeMenu}
            collapsed={sidebarCollapsed}
            toggleCollapsed={() => setSidebarCollapsed((collapsed) => !collapsed)}
          />
        </aside>
        <div className="workspace-body">
          <header className="workspace-header">
            <button className="workspace-menu workspace-menu-mobile" type="button" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} aria-controls="workspace-navigation" onClick={() => setMenuOpen((open) => !open)}>
              {menuOpen ? <MdClose aria-hidden="true" /> : <MdMenu aria-hidden="true" />}
            </button>
            <Navbar />
          </header>
          <main className="workspace-main">
            {title && <h1 className="page-title">{title}</h1>}
            {children}
          </main>
        </div>
      </div>
    </SearchProvider>
  );
}
