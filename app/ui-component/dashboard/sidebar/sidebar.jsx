"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  MdOutlineApartment, MdOutlineDashboard, MdOutlineHomeWork, MdOutlineCategory,
  MdOutlinePeople, MdOutlineSupportAgent, MdOutlineDescription,
  MdOutlineImage, MdOutlineShoppingBag, MdOutlinePerson, MdOutlineAddBox,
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
      ["Carousel images", "/dashboard/carouselimage", MdOutlineImage],
    ],
  },
  {
    title: "Operations",
    items: [
      ["Customer leads", "/dashboard/customerLead", MdOutlinePeople],
      ["Applications", "/dashboard/application", MdOutlineDescription],
      ["Orders", "/dashboard/orderlist", MdOutlineShoppingBag],
      ["Agents", "/dashboard/agent/agentList", MdOutlineSupportAgent, "/dashboard/agent/updateAgent"],
      ["Add agent", "/dashboard/agent", MdOutlineAddBox],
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

export default function Sidebar({ close }) {
  const pathname = usePathname();

  return (
    <>
      <Link className="workspace-brand" href="/dashboard" onClick={close}>
        <span className="brand-mark"><MdOutlineApartment aria-hidden="true" /></span>
        <span>Mero Real Estate<small>Admin workspace</small></span>
      </Link>
      <nav className="workspace-nav" aria-label="Dashboard navigation">
        {sections.map(({ title, items }) => (
          <div className="nav-group" key={title || "Overview"}>
            {title && <p>{title}</p>}
            {items.map(([label, href, Icon, updatePath]) => {
              const active = pathname === href ||
                (updatePath && pathname.startsWith(`${updatePath}/`)) ||
                (!["/dashboard", "/dashboard/products", "/dashboard/agent"].includes(href) && pathname.startsWith(`${href}/`));
              return (
                <Link key={href} href={href} aria-current={active ? "page" : undefined} onClick={close}>
                  <span className="nav-icon"><Icon aria-hidden="true" /></span>{label}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="workspace-signout"><Logout /></div>
    </>
  );
}
