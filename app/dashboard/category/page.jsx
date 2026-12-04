"use client";
import { useRef } from "react";
import AddCategory from "./addCategory/addCategory";
import CategoryList from "./categoryList/categoryList";
import SubCategoryList from "./subCategoryList/subCategoryList";
import SubCategoryModal from "./categoryList/subCategoryModal";

const Category = () => {
  const childRef = useRef();
  const subchildRef = useRef();
  return (
    <>
      <AddCategory childRef={childRef} />
      <CategoryList ref={childRef} />
      <SubCategoryModal subchildRef={subchildRef} />
      <SubCategoryList ref={subchildRef} />
    </>
  );
};

export default Category;
