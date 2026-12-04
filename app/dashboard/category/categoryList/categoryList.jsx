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

const CategoryList = forwardRef(({}, ref) => {
  const [isLoading, setIsLoading] = useState(true);
  const [userData, setUserData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  const [sortBy, setSortBy] = useState(null);
  const [sortOrder, setSortOrder] = useState("asc");
  const [openModal, setOpenModal] = useState(false);
  const [currentCategoryId, setCurrentCategoryId] = useState(null);

  const { searchQuery } = useContext(SearchContext);

  useImperativeHandle(ref, () => ({
    fetchData,
  }));

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await apiFetch(`${BASE_URL}/MenuCategory/CategoryList`);
      if (response.ok) {
        const data = await response.json();
        const processedData = data.map((carouselList) => ({
          ...carouselList,
          isActive: carouselList.status === true,
        }));
        setUserData(processedData);
      } else {
        console.error("Failed to fetch data");
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSort = (key) => {
    if (sortBy === key) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(key);
      setSortOrder("asc");
    }
  };

  const filteredData = userData.filter((user) => {
    const query = searchQuery.toLowerCase();
    const isActiveSearch = "active".includes(query)
      ? true
      : "inactive".includes(query)
      ? false
      : null;
    return (
      user.categoryTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.categoryCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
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
    setCurrentCategoryId(id);
    setOpenModal(true);
  };

  const confirmStatusChange = async () => {
    setIsLoading(true);
    try {
      const detailsResponse = await apiFetch(
        `${BASE_URL}/MenuCategory/UpdateMenuCategory?id=${currentCategoryId}`
      );
      if (!detailsResponse.ok) {
        throw new Error("Failed to fetch category details");
      }
      const categoryDetails = await detailsResponse.json();

      const formData = new FormData();
      formData.append("id", categoryDetails.id);
      formData.append("categoryCode", categoryDetails.categoryCode);
      formData.append("categoryName", categoryDetails.categoryTitle);
      formData.append("status", !categoryDetails.status);
      formData.append("deleted", categoryDetails.deleted);

      if (categoryDetails.thumbnailImagePath) {
        formData.append("imagePath", categoryDetails.thumbnailImagePath);
      }

      const updateResponse = await apiFetch(
        `${BASE_URL}/MenuCategory/UpdateMenuCategory`,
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
      <Table label="Categories" resultCount={isLoading ? undefined : sortedData.length}>
        <Table.Head>
          <Table.HeadCell onClick={() => handleSort("categoryTitle")}>
            {getSortIcon("categoryTitle")} Category
          </Table.HeadCell>
          <Table.HeadCell onClick={() => handleSort("categoryCode")}>
            {getSortIcon("categoryCode")} Code
          </Table.HeadCell>
          <Table.HeadCell onClick={() => handleSort("isActive")}>
            {getSortIcon("isActive")} Status
          </Table.HeadCell>
          <Table.HeadCell className={styles.actionColumn}>Actions</Table.HeadCell>
        </Table.Head>
        <Table.Body>
          {isLoading ? (
            <Table.Row>
              <Table.Cell colSpan={4}><Spinner aria-label="Loading categories" /></Table.Cell>
            </Table.Row>
          ) : currentItems.length ? (
            currentItems.map((category) => (
              <Table.Row key={category.id}>
                <Table.Cell><span className={styles.recordName}>{highlightText(category.categoryTitle)}</span></Table.Cell>
                <Table.Cell><span className={styles.code}>{highlightText(category.categoryCode)}</span></Table.Cell>
                <Table.Cell>
                  <CatalogStatus
                    active={category.isActive}
                    title={category.categoryTitle}
                    onChange={() => handleStatusToggle(category.id, category.isActive)}
                  />
                </Table.Cell>
                <Table.Cell className={styles.actionColumn}>
                  <div className="admin-table-actions">
                    <Link
                      href={`/dashboard/category/updateCatagory/${category.id}`}
                      className={styles.edit}
                      aria-label={`Edit ${category.categoryTitle}`}
                    >
                      <HiOutlinePencilAlt aria-hidden="true" /> Edit
                    </Link>
                    <DeleteRowAction entity="category" id={category.id} name={category.categoryTitle}
                      onDeleted={(id) => setUserData((records) => records.filter((item) => item.id !== id))} />
                  </div>
                </Table.Cell>
              </Table.Row>
            ))
          ) : (
            <Table.Row>
              <Table.Cell colSpan={4}>
                <CatalogEmpty
                  filtered={Boolean(searchQuery)}
                  title="categories"
                  description="Add a category to group your property listings."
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
        title="Change category status?"
        description="This will update whether the category is active."
        label="Change status"
        onCancel={() => setOpenModal(false)}
        onConfirm={confirmStatusChange}
      />
    </div>
  );
});

// Add a display name to the component
CategoryList.displayName = "CategoryList";

export default CategoryList;
