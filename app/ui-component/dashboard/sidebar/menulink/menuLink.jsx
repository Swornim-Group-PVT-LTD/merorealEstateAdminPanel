"use client";

import Link from "next/link";
import styles from "./menuLink.module.css";
import { usePathname } from "next/navigation";
import { MdOutlineExpandMore, MdChevronLeft } from "react-icons/md";
import { useState } from "react";
import exp from "constants";

const MenuLink = ({ item }) => {
  const pathname = usePathname();
  const [expand, setExpand] = useState(false);

  const expandToggle = (event) => {
    setExpand(!expand);
    if (item.path === "") {
      event.preventDefault();
    }
  };

  return (
    <Link
      href={item.path != "" ? item.path : ""}
      className={`${styles.container} ${
        pathname === item.path && styles.active
      }`}
      onClick={expandToggle}
    >
      {item.icon}
      {item.title}

      {item.submenu ? (
        expand ? (
          <MdChevronLeft />
        ) : (
          <MdOutlineExpandMore />
        )
      ) : (
        <></>
      )}
    </Link>
  );
};

export default MenuLink;
