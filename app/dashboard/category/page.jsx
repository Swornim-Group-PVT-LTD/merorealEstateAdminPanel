"use client";

import { useRef } from "react";
import { MdOutlineCategory, MdOutlineAccountTree } from "react-icons/md";
import CreateCategoryDialog from "./create-category-dialog";
import CategoryList from "./categoryList/categoryList";
import SubCategoryList from "./subCategoryList/subCategoryList";
import styles from "./catalog.module.css";

export default function Category() {
  const childRef = useRef();
  const subchildRef = useRef();

  return (
    <div className={styles.catalog}>
      <section className={styles.panel} aria-labelledby="category-list-heading">
        <header className={styles.heading}>
          <span className={styles.icon}><MdOutlineCategory aria-hidden="true" /></span>
          <div className={styles.title}>
            <h2 id="category-list-heading">Property categories</h2>
            <p>Group listings by property type.</p>
          </div>
          <CreateCategoryDialog kind="category" onCreated={() => childRef.current?.fetchData()} />
        </header>
        <CategoryList ref={childRef} />
      </section>

      <section className={styles.panel} aria-labelledby="subcategory-list-heading">
        <header className={styles.heading}>
          <span className={styles.icon}><MdOutlineAccountTree aria-hidden="true" /></span>
          <div className={styles.title}>
            <h2 id="subcategory-list-heading">Subcategories</h2>
            <p>Organize listings within each category.</p>
          </div>
          <CreateCategoryDialog kind="subcategory" onCreated={() => subchildRef.current?.fetchData()} />
        </header>
        <SubCategoryList ref={subchildRef} />
      </section>
    </div>
  );
}
