"use client";

import { Fragment } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  MdMenu, MdOutlineApartment, MdOutlineDashboard, MdOutlineHomeWork, MdOutlineCategory,
  MdOutlinePeople, MdOutlineSupportAgent, MdOutlineDescription,
  MdOutlineImage, MdOutlineTableChart, MdOutlineShoppingBag, MdOutlinePerson, MdOutlineAddBox,
} from "react-icons/md";
import Logout from "../../logout/logout";

const sections = [
  { items: [["Overview", "/dashboard", MdOutlineDashboard]] },
  {
    title: "Properties",
    items: [
      ["Property listings", "/dashboard/products/productList", MdOutlineHomeWork, "/dashboard/products/updataProduct"],
      ["Add property", "/dashboard/products", MdOutlineAddBox],
      ["Categories", "/dashboard/category", MdOutlineCategory],
      ["Carousel images", "/dashboard/carouselimage", MdOutlineImage, null, [
        ["Carousel list", "/dashboard/carouselimage/list", MdOutlineTableChart, "/dashboard/carouselimage/updateCarouselImage"],
      ]],
    ],
  },
  {
    title: "Operations",
    items: [
      ["Customer leads", "/dashboard/customerLead", MdOutlinePeople],
      ["Applications", "/dashboard/application", MdOutlineDescription],
      ["Orders", "/dashboard/orderlist", MdOutlineShoppingBag],
      ["Agents", "/dashboard/agent/agentList", MdOutlineSupportAgent, "/dashboard/agent/updateAgent", [
        ["Add agent", "/dashboard/agent", MdOutlineAddBox],
      ]],
    ],
  },
  {
    title: "Account",
    items: [
      ["Users", "/dashboard/userdetails", MdOutlinePeople],
      ["My profile", "/dashboard/userprofile", MdOutlinePerson],
    ],
  },
];

export default function Sidebar({ close, collapsed, toggleCollapsed }) {
  const pathname = usePathname();

  function renderLink([label, href, Icon, updatePath, submenu]) {
    const active = pathname === href ||
      (updatePath && pathname.startsWith(`${updatePath}/`)) ||
      (!submenu && !["/dashboard", "/dashboard/products", "/dashboard/agent"].includes(href) && pathname.startsWith(`${href}/`));

    return (
      <Link key={href} href={href} aria-label={label} title={collapsed ? label : undefined}
        aria-current={active ? "page" : undefined} onClick={close}>
        <span className="nav-icon"><Icon aria-hidden="true" /></span>
        <span className="nav-label">{label}</span>
      </Link>
    );
  }

  return (
    <>
      <div className="workspace-sidebar-header">
        <button
          className="workspace-menu workspace-menu-desktop"
          type="button"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          aria-controls="workspace-sidebar-links"
          onClick={toggleCollapsed}
        >
          <MdMenu aria-hidden="true" />
        </button>
        <Link className="workspace-brand" href="/dashboard" onClick={close}>
          <span className="brand-mark"><MdOutlineApartment aria-hidden="true" /></span>
          <span>Mero Real Estate<small>Admin workspace</small></span>
        </Link>
      </div>
      <nav id="workspace-sidebar-links" className="workspace-nav" aria-label="Dashboard navigation">
        {sections.map(({ title, items }) => (
          <div className="nav-group" key={title || "Overview"}>
            {title && <p>{title}</p>}
            {items.map((item) => (
              <Fragment key={item[1]}>
                {renderLink(item)}
                {item[4] && <div className="nav-submenu">{item[4].map(renderLink)}</div>}
              </Fragment>
            ))}
          </div>
        ))}
      </nav>
      <div className="workspace-signout"><Logout /></div>
    </>
  );
}
