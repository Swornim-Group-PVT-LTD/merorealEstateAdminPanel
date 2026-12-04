"use client";

import Link from "next/link";
import { MdOutlineCollections } from "react-icons/md";
import ImageDetailsList from "../imageDetailsList/imageDetailsList";
import styles from "../carousel.module.css";

export default function CarouselList() {
  return (
    <div className={styles.workspace}>
      <header className={styles.hero}>
        <div className={styles.heroTitle}>
          <span className={styles.heroIcon}><MdOutlineCollections aria-hidden="true" /></span>
          <div>
            <h1>Carousel list</h1>
            <p>Review, edit, or delete carousel slides.</p>
          </div>
        </div>
        <Link href="/dashboard/carouselimage" className="primary-action">Image library</Link>
      </header>
      <ImageDetailsList view="table" />
    </div>
  );
}
