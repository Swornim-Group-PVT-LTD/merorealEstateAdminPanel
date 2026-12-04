"use client";
import DeleteRowAction from "@/app/ui-component/dashboard/table/delete-row-action";
import apiFetch from "@/app/urlConfig/apiFetch";
import React, { useState, useEffect, useContext } from "react";
import {
  Badge,
  Spinner,
  Breadcrumb,
} from "flowbite-react";
import Table, { Pagination } from "@/app/ui-component/dashboard/table/table";
import { HiOutlinePencilAlt, HiOutlinePlus, HiHome } from "react-icons/hi";
import Link from "next/link";
import BASE_URL from "../../../urlConfig/urlConfig";
import { SearchContext } from "../../SearchContext";

const ProductLists = () => {
  const [productData, setProductData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  const [isLoading, setIsLoading] = useState(true);
  const [sortBy, setSortBy] = useState(null);
  const [sortOrder, setSortOrder] = useState("asc");

  const { searchQuery } = useContext(SearchContext);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await apiFetch(`${BASE_URL}/Product/ProductList`);
      if (response.ok) {
        const data = await response.json();
        const processedData = data.map((product) => ({
          ...product,
          isActive: product.status === true,
        }));
        setProductData(processedData);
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

  // Filter the userData based on the search query
  const filteredData = productData.filter((user) => {
    const query = searchQuery.toLowerCase();
    const isActiveSearch = "active".includes(query)
      ? true
      : "inactive".includes(query)
      ? false
      : null;

    return (
      user.productCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.price.toString().toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.propertyStatusValue
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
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

  const getBadgeColor = (status) => {
    switch (status) {
      case "Sold":
        return "bg-green-500";
      case "Leased":
        return "bg-yellow-500";
      case "Sale":
        return "bg-red-500";
      case "Rent":
        return "bg-blue-500";
      default:
        return "bg-gray-500";
    }
  };

  const totalPages = Math.ceil(sortedData.length / itemsPerPage);
  const visiblePage = Math.min(currentPage, Math.max(1, totalPages));
  const indexOfLastItem = visiblePage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = sortedData.slice(indexOfFirstItem, indexOfLastItem);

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

  return (
    <div className="container">
      <Breadcrumb
        aria-label="Solid background breadcrumb example"
        className="bg-slate-50 px-5 py-3 rounded-md mt-4"
      >
        <Breadcrumb.Item icon={HiHome}>
          <Link href="/dashboard">Dashboard</Link>
        </Breadcrumb.Item>
        <Breadcrumb.Item>
          <Link href="/dashboard/products">Add Product</Link>
        </Breadcrumb.Item>
        <Breadcrumb.Item>Product List</Breadcrumb.Item>
      </Breadcrumb>

      <div className="mt-4">
        <Link href="/dashboard/products" className="primary-action">
          <HiOutlinePlus aria-hidden="true" /> Add property
        </Link>
      </div>

      <div className="py-4">
        <Table label="Property listings" resultCount={isLoading ? undefined : sortedData.length}>
          <Table.Head>
            <Table.HeadCell onClick={() => handleSort("id")}>
              {getSortIcon("id")} SN
            </Table.HeadCell>
            <Table.HeadCell onClick={() => handleSort("productCode")}>
              {getSortIcon("productCode")} Product Code
            </Table.HeadCell>
            <Table.HeadCell onClick={() => handleSort("productName")}>
              {getSortIcon("productName")} Product
            </Table.HeadCell>
            <Table.HeadCell onClick={() => handleSort("address")}>
              {getSortIcon("address")} Address
            </Table.HeadCell>
            <Table.HeadCell onClick={() => handleSort("price")}>
              {getSortIcon("price")} Price
            </Table.HeadCell>
            <Table.HeadCell onClick={() => handleSort("propertyStatusValue")}>
              {getSortIcon("propertyStatusValue")} Property Status
            </Table.HeadCell>
            <Table.HeadCell onClick={() => handleSort("isActive")}>
              {getSortIcon("isActive")} Status
            </Table.HeadCell>

            <Table.HeadCell>Action</Table.HeadCell>
          </Table.Head>

          {isLoading ? (
            <Table.Body>
              <Table.Row>
                <Table.Cell colSpan={7}>
                  <div className="flex justify-center items-center h-36">
                    <Spinner />
                  </div>
                </Table.Cell>
              </Table.Row>
            </Table.Body>
          ) : (
            <Table.Body>
              {currentItems.length > 0 ? (
                currentItems.map((product, index) => (
                  <Table.Row key={product.id}>
                    <Table.Cell>{getSerialNumber(index)}</Table.Cell>
                    <Table.Cell>
                      {highlightText(product.productCode)}
                    </Table.Cell>
                    <Table.Cell>
                      {highlightText(product.productName)}
                    </Table.Cell>
                    <Table.Cell>{highlightText(product.address)}</Table.Cell>
                    <Table.Cell>
                      {highlightText(product.price.toString())}
                    </Table.Cell>
                    <Table.Cell>
                      <Badge
                        className={`${getBadgeColor(
                          product.propertyStatusValue
                        )}`}
                        style={{ width: "fit-content" }}
                      >
                        <span className="text-white">
                          {highlightText(product.propertyStatusValue)}
                        </span>
                      </Badge>
                    </Table.Cell>
                    <Table.Cell>
                      {product.isActive ? (
                        <Badge color="success" style={{ width: "fit-content" }}>
                          {highlightText("Active")}
                        </Badge>
                      ) : (
                        <Badge color="failure" style={{ width: "fit-content" }}>
                          {highlightText("Inactive")}
                        </Badge>
                      )}
                    </Table.Cell>
                    <Table.Cell>
                      <div className="admin-table-actions">
                        <Link
                          href={`/dashboard/products/updataProduct/${product.id}`}
                          className="admin-table-action"
                          aria-label="Edit details"
                          title="Edit details"
                        >
                          <HiOutlinePencilAlt aria-hidden="true" />
                        </Link>
                        <DeleteRowAction entity="property" id={product.id} name={product.productName}
                          onDeleted={(id) => setProductData((records) => records.filter((item) => item.id !== id))} />
                      </div>
                    </Table.Cell>
                  </Table.Row>
                ))
              ) : (
                <Table.Row>
                  <Table.Cell colSpan={8} className="text-center">
                    No Items Found
                  </Table.Cell>
                </Table.Row>
              )}
            </Table.Body>
          )}
        </Table>
      </div>

      <div className="flex justify-end mt-4">
        <Pagination
          currentPage={visiblePage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          showIcons
        />
      </div>
    </div>
  );
};

export default ProductLists;
