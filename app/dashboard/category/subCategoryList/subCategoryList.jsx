"use client";
import DeleteRowAction from "@/app/ui-component/dashboard/table/delete-row-action";
import ConfirmationDialog from "@/app/ui-component/feedback/confirmation-dialog";
import apiFetch from "@/app/urlConfig/apiFetch";
import React, {
  useState,
  useEffect,
  forwardRef,
  useImperativeHandle,
  useContext,
} from "react";
import {
  Spinner,
} from "flowbite-react";
import { CatalogEmpty, CatalogStatus } from "../catalog-table";
import styles from "../catalog.module.css";
import Table, { Pagination } from "@/app/ui-component/dashboard/table/table";
import { HiOutlinePencilAlt } from "react-icons/hi";
import Link from "next/link";
import BASE_URL from "../../../urlConfig/urlConfig";
import { SearchContext } from "../../SearchContext";

const SubCategoryList = forwardRef(({}, ref) => {
  const [subCategoryList, setSubCategoryList] = useState([]); // Initialize with an empty array
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  const [isLoading, setIsLoading] = useState(true); // Added loading state

  const [sortBy, setSortBy] = useState(null);
  const [sortOrder, setSortOrder] = useState("asc");
  const [openModal, setOpenModal] = useState(false);

  const [currentSubCategoryId, setCurrentSubCategoryId] = useState(null);

  const { searchQuery } = useContext(SearchContext);

  const handleSort = (key) => {
    if (sortBy === key) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(key);
      setSortOrder("asc");
    }
  };

  const filteredData = subCategoryList.filter((user) => {
    const query = searchQuery.toLowerCase();
    const isActiveSearch = "active".includes(query)
      ? true
      : "inactive".includes(query)
      ? false
      : null;

    return (
      user.subCategoryCode.toLowerCase().includes(query) ||
      user.subCategoryTitle.toLowerCase().includes(query) ||
      user.categoryTitle.toLowerCase().includes(query) ||
      (isActiveSearch !== null ? user.isActive === isActiveSearch : false)
    );
  });

  const sortedData = filteredData.sort((a, b) => {
    if (sortBy) {
      const compareValue = a[sortBy] > b[sortBy] ? 1 : -1;
      return sortOrder === "asc" ? compareValue : compareValue * -1;
    }
    return 0;
  });

  const getSortIcon = (key) => {
    if (sortBy === key) {
      return sortOrder === "asc" ? <span>&uarr;</span> : <span>&darr;</span>;
    }
    return null;
  };

  const totalPages = Math.ceil(sortedData.length / itemsPerPage);
  const visiblePage = Math.min(currentPage, Math.max(1, totalPages));
  const indexOfLastItem = visiblePage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = sortedData.slice(indexOfFirstItem, indexOfLastItem);

  useImperativeHandle(ref, () => ({
    fetchData,
  }));

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await apiFetch(
        `${BASE_URL}/MenuSubCategory/SubCategoryList`
      );
      if (response.ok) {
        const data = await response.json();
        const processedData = data.map((subCatList) => ({
          ...subCatList,
          isActive: subCatList.status === true,
        }));
        setSubCategoryList(processedData);
      } else {
        console.error("Failed to fetch data");
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setIsLoading(false); // Set loading to false when data fetching is complete
    }
  };

  // Function to highlight text
  const highlightText = (text) => {
    if (!searchQuery) return text;
    const parts = text.split(new RegExp(`(${searchQuery.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi"));
    return parts.map((part, index) =>
      part.toLowerCase() === searchQuery.toLowerCase() ? (
        <span key={index} className="bg-yellow-200">
          {part}
        </span>
      ) : (
        part
      )
    );
  };

  const handleStatusToggle = async (id, currentStatus) => {
    setCurrentSubCategoryId(id);
    setOpenModal(true);
  };

  const confirmStatusChange = async () => {
    setIsLoading(true);

    try {
      const detailsResponse = await apiFetch(
        `${BASE_URL}/MenuSubCategory/UpdateSubMenuCategory?id=${currentSubCategoryId}`
      );
      if (!detailsResponse.ok) {
        throw new Error("Failed to fetch category details");
      }

      const categoryDetails = await detailsResponse.json();

      const formData = new FormData();
      formData.append("id", categoryDetails.id);
      formData.append("categoryID", categoryDetails.categoryID);
      formData.append("categoryTitle", categoryDetails.categoryTitle);
      formData.append("subCategoryCode", categoryDetails.subCategoryCode);
      formData.append("subCategoryName", categoryDetails.subCategoryName);
      formData.append("status", !categoryDetails.status);
      formData.append("deleted", categoryDetails.deleted);

      if (categoryDetails.thumbnailImagePath) {
        formData.append("ThumbnailImgFile", categoryDetails.thumbnailImagePath);
      }

      const updateResponse = await apiFetch(
        `${BASE_URL}/MenuSubCategory/UpdateSubCategory`,
        {
          method: "POST",
          body: formData,
        }
      );

      if (updateResponse.ok) {
        await fetchData(); // Refresh the data after update
      } else {
        const errorMessage = await updateResponse.text();
        console.error(`Error: ${errorMessage}`);
      }
    } catch (error) {
      console.error("Server Error:", error);
    } finally {
      setIsLoading(false);
      setOpenModal(false);
    }
  };

  return (
    <div className={styles.records}>
      <Table label="Subcategories" resultCount={isLoading ? undefined : sortedData.length}>
        <Table.Head>
          <Table.HeadCell onClick={() => handleSort("subCategoryTitle")}>
            {getSortIcon("subCategoryTitle")} Subcategory
          </Table.HeadCell>
          <Table.HeadCell onClick={() => handleSort("subCategoryCode")}>
            {getSortIcon("subCategoryCode")} Code
          </Table.HeadCell>
            <Table.HeadCell onClick={() => handleSort("categoryTitle")}>
              {getSortIcon("categoryTitle")} Parent category
            </Table.HeadCell>
          <Table.HeadCell onClick={() => handleSort("isActive")}>
            {getSortIcon("isActive")} Status
          </Table.HeadCell>
          <Table.HeadCell className={styles.actionColumn}>Actions</Table.HeadCell>
        </Table.Head>
        <Table.Body>
          {isLoading ? (
            <Table.Row>
              <Table.Cell colSpan={5}><Spinner aria-label="Loading subcategories" /></Table.Cell>
            </Table.Row>
          ) : currentItems.length ? (
            currentItems.map((subcategory) => (
              <Table.Row key={subcategory.id}>
                <Table.Cell><span className={styles.recordName}>{highlightText(subcategory.subCategoryTitle)}</span></Table.Cell>
                <Table.Cell><span className={styles.code}>{highlightText(subcategory.subCategoryCode)}</span></Table.Cell>
                <Table.Cell>{highlightText(subcategory.categoryTitle)}</Table.Cell>
                <Table.Cell>
                  <CatalogStatus
                    active={subcategory.isActive}
                    title={subcategory.subCategoryTitle}
                    onChange={() => handleStatusToggle(subcategory.id, subcategory.isActive)}
                  />
                </Table.Cell>
                <Table.Cell className={styles.actionColumn}>
                  <div className="admin-table-actions">
                    <Link
                      href={`/dashboard/category/subCategoryList/updateSubCategoryList/${subcategory.id}`}
                      className={styles.edit}
                      aria-label={`Edit ${subcategory.subCategoryTitle}`}
                    >
                      <HiOutlinePencilAlt aria-hidden="true" /> Edit
                    </Link>
                    <DeleteRowAction entity="subcategory" id={subcategory.id} name={subcategory.subCategoryTitle}
                      onDeleted={(id) => setSubCategoryList((records) => records.filter((item) => item.id !== id))} />
                  </div>
                </Table.Cell>
              </Table.Row>
            ))
          ) : (
            <Table.Row>
              <Table.Cell colSpan={5}>
                <CatalogEmpty
                  filtered={Boolean(searchQuery)}
                  title="subcategories"
                  description="Add a subcategory to organize listings within a category."
                />
              </Table.Cell>
            </Table.Row>
          )}
        </Table.Body>
      </Table>
      {totalPages > 1 && (
        <div className={styles.pagination}>
          <Pagination currentPage={visiblePage} totalPages={totalPages} onPageChange={setCurrentPage} showIcons />
        </div>
      )}
      <ConfirmationDialog
        open={openModal}
        title="Change subcategory status?"
        description="This will update whether the subcategory is active."
        label="Change status"
        onCancel={() => setOpenModal(false)}
        onConfirm={confirmStatusChange}
      />
    </div>
  );
});

// Add a display name to the component
SubCategoryList.displayName = "SubCategoryList";

export default SubCategoryList;
