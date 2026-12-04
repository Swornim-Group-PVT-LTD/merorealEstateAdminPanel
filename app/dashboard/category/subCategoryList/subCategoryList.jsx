"use client";
import React, {
  useState,
  useEffect,
  forwardRef,
  useImperativeHandle,
  useContext,
} from "react";
import {
  Button,
  Pagination,
  Table,
  Badge,
  Spinner,
  ToggleSwitch,
  Modal,
} from "flowbite-react";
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

  const onPageChange = (page) => setCurrentPage(page);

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

  const indexOfLastItem = currentPage * itemsPerPage;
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
      const response = await fetch(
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

  const getSerialNumber = (index) => {
    if (sortBy == "id") {
      const totalItems = sortedData.length;
      if (sortOrder === "asc") {
        return indexOfFirstItem + index + 1;
      } else {
        return totalItems - indexOfFirstItem - index;
      }
    }

    return indexOfFirstItem + index + 1;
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
      const detailsResponse = await fetch(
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

      const updateResponse = await fetch(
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
    <div>
      <div className="container">
        <div>
          <div className="-mx-4 sm:-mx-8 px-4 sm:px-8 py-4 overflow-x-auto">
            <div className="content-surface inline-block min-w-full overflow-hidden">
              <Table className="min-w-full leading-normal">
                <Table.Head>
                  <Table.HeadCell onClick={() => handleSort("id")}>
                    {getSortIcon("id")} SN
                  </Table.HeadCell>
                  <Table.HeadCell onClick={() => handleSort("subCategoryCode")}>
                    {getSortIcon("subCategoryCode")} Sub Category Code
                  </Table.HeadCell>
                  <Table.HeadCell onClick={() => handleSort("categoryName")}>
                    {getSortIcon("categoryName")} Category
                  </Table.HeadCell>
                  <Table.HeadCell onClick={() => handleSort("subCategoryName")}>
                    {getSortIcon("subCategoryName")} Sub Category
                  </Table.HeadCell>
                  <Table.HeadCell onClick={() => handleSort("isActive")}>
                    {getSortIcon("isActive")}Status
                  </Table.HeadCell>
                  <Table.HeadCell onClick={() => handleSort("isActive")}>
                    {getSortIcon("isActive")}Update Status Status
                  </Table.HeadCell>
                  <Table.HeadCell>Action</Table.HeadCell>
                </Table.Head>

                {isLoading ? (
                  <Table.Body>
                    <Table.Row className="col-span-4">
                      <Table.Cell colSpan={5}>
                        <div className="flex justify-center items-center h-36">
                          <Spinner />
                        </div>
                      </Table.Cell>
                    </Table.Row>
                  </Table.Body>
                ) : (
                  <Table.Body>
                    {currentItems.length > 0 ? (
                      currentItems.map((subCategory, index) => (
                        <Table.Row key={subCategory.id}>
                          <Table.Cell>{getSerialNumber(index)}</Table.Cell>
                          <Table.Cell>
                            <div className="flex">
                              <div className="ml-3">
                                <p className="text-gray-900 whitespace-no-wrap">
                                  {highlightText(subCategory.subCategoryCode)}
                                </p>
                              </div>
                            </div>
                          </Table.Cell>
                          <Table.Cell>
                            <p className="text-gray-900 whitespace-no-wrap">
                              {highlightText(subCategory.categoryTitle)}
                            </p>
                          </Table.Cell>
                          <Table.Cell>
                            <p className="text-gray-900 whitespace-no-wrap">
                              {highlightText(subCategory.subCategoryTitle)}
                            </p>
                          </Table.Cell>
                          <Table.Cell>
                            {subCategory.isActive ? (
                              <Badge
                                color="success"
                                style={{ width: "fit-content" }}
                              >
                                {highlightText("Active")}
                              </Badge>
                            ) : (
                              <Badge
                                color="failure"
                                style={{ width: "fit-content" }}
                              >
                                {highlightText("Inactive")}
                              </Badge>
                            )}
                          </Table.Cell>

                          <Table.Cell>
                            <ToggleSwitch
                              checked={subCategory.isActive}
                              onChange={() =>
                                handleStatusToggle(
                                  subCategory.id,
                                  subCategory.isActive
                                )
                              }
                            />
                          </Table.Cell>
                          <Table.Cell>
                            <Link
                              href={`/dashboard/category/subCategoryList/updateSubCategoryList/${subCategory.id}`}
                            >
                              <Button className="cursor-pointer text-lime-50 mr-2 hover:text-white-700">
                                <HiOutlinePencilAlt /> &nbsp;Edit Sub Category
                              </Button>
                            </Link>
                          </Table.Cell>
                        </Table.Row>
                      ))
                    ) : (
                      <Table.Row>
                        <Table.Cell colSpan={6} className="text-center">
                          No Items Found
                        </Table.Cell>
                      </Table.Row>
                    )}
                  </Table.Body>
                )}
              </Table>
            </div>
          </div>
        </div>

        <div className="flex justify-end mt-4">
          <Pagination
            currentPage={currentPage}
            totalPages={Math.ceil(sortedData.length / itemsPerPage)}
            onPageChange={onPageChange}
            showIcons
          />
        </div>
      </div>
      <Modal show={openModal} onClose={() => setOpenModal(false)}>
        <Modal.Header>Update Confirmation</Modal.Header>
        <Modal.Body>Are you sure you want to change the status?</Modal.Body>
        <Modal.Footer>
          <Button onClick={confirmStatusChange} className="text-white">
            Yes
          </Button>
          <Button
            className="bg-red-600 text-gray-50"
            onClick={() => setOpenModal(false)}
          >
            Cancel
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
});

// Add a display name to the component
SubCategoryList.displayName = "SubCategoryList";

export default SubCategoryList;
