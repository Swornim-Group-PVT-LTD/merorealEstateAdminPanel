"use client";
import { RecordStatus } from "@/app/ui-component/dashboard/record-details";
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

const itemsPerPage = 20;
const dateFormatter = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

function listingTimestamp(value) {
  if (!value) return NaN;
  const timestamp = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(value) ? value : `${value.replace(" ", "T")}Z`;
  return Date.parse(timestamp);
}

const ProductLists = () => {
  const [productData, setProductData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [propertyStatus, setPropertyStatus] = useState("");
  const [createdFrom, setCreatedFrom] = useState("");
  const [createdThrough, setCreatedThrough] = useState("");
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

  const query = searchQuery.trim().toLowerCase();
  useEffect(() => { setCurrentPage(1); }, [query]);

  const statusOptions = [...new Set([propertyStatus, ...productData.map((product) => product.propertyStatusValue)]
    .filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const rangeStart = createdFrom ? Date.parse(createdFrom) : -Infinity;
  const rangeEnd = createdThrough ? Date.parse(createdThrough) + 60_000 : Infinity;
  const invalidRange = Number.isNaN(rangeStart) || Number.isNaN(rangeEnd) || rangeStart >= rangeEnd;

  const sortedData = invalidRange ? [] : productData.filter((product) => {
    if (propertyStatus && product.propertyStatusValue !== propertyStatus) return false;
    if (createdFrom || createdThrough) {
      const created = listingTimestamp(product.createdDate);
      if (!Number.isFinite(created) || created < rangeStart || created >= rangeEnd) return false;
    }

    const matchingAvailability = "active".includes(query)
      ? product.isActive
      : "inactive".includes(query) && !product.isActive;
    return matchingAvailability || [product.productCode, product.productName, product.address, product.price,
      product.id, product.propertyStatusValue].some((value) => String(value ?? "").toLowerCase().includes(query));
  }).sort((a, b) => {
    if (!sortBy) return 0;
    const first = sortBy === "createdDate" ? listingTimestamp(a.createdDate) : a[sortBy];
    const second = sortBy === "createdDate" ? listingTimestamp(b.createdDate) : b[sortBy];
    if (first === second) return 0;
    if (sortBy === "createdDate" && Number.isNaN(first)) return Number.isNaN(second) ? 0 : 1;
    if (sortBy === "createdDate" && Number.isNaN(second)) return -1;
    const comparison = first > second ? 1 : -1;
    return sortOrder === "asc" ? comparison : -comparison;
  });

  function changeFilter(setFilter, value) {
    setFilter(value);
    setCurrentPage(1);
  }

  function clearFilters() {
    setPropertyStatus("");
    setCreatedFrom("");
    setCreatedThrough("");
    setCurrentPage(1);
  }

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
    if (!query || text == null) return text;
    const parts = String(text).split(new RegExp(`(${searchQuery.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi"));
    return parts.map((part, index) =>
      part.toLowerCase() === query ? (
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

      <fieldset className="content-surface mt-4 p-4">
        <legend className="px-2 text-sm font-semibold">Listing filters</legend>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
          <div className="record-field">
            <label htmlFor="listing-status-filter">Property status</label>
            <select id="listing-status-filter" value={propertyStatus}
              onChange={(event) => changeFilter(setPropertyStatus, event.target.value)}>
              <option value="">All property statuses</option>
              {statusOptions.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
          </div>
          <div className="record-field">
            <label htmlFor="listing-created-from">Created from</label>
            <input id="listing-created-from" type="datetime-local" value={createdFrom}
              aria-describedby={invalidRange ? "listing-date-error" : "listing-date-help"} aria-invalid={invalidRange}
              onChange={(event) => changeFilter(setCreatedFrom, event.target.value)} />
          </div>
          <div className="record-field">
            <label htmlFor="listing-created-through">Created through</label>
            <input id="listing-created-through" type="datetime-local" value={createdThrough}
              aria-describedby={invalidRange ? "listing-date-error" : "listing-date-help"} aria-invalid={invalidRange}
              onChange={(event) => changeFilter(setCreatedThrough, event.target.value)} />
          </div>
          <button type="button" onClick={clearFilters} disabled={!propertyStatus && !createdFrom && !createdThrough}
            className="w-fit rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold disabled:opacity-50">
            Clear filters
          </button>
        </div>
        <p id="listing-date-help" className="mt-2 text-xs text-slate-600">Dates and times use your browser’s time zone.</p>
        {invalidRange && <p id="listing-date-error" role="alert" className="mt-2 text-sm text-red-700">
          Enter an end date and time at or after the start.
        </p>}
      </fieldset>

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

            <Table.HeadCell onClick={() => handleSort("createdDate")}>
              {getSortIcon("createdDate")} Created
            </Table.HeadCell>
            <Table.HeadCell>Action</Table.HeadCell>
          </Table.Head>

          {isLoading ? (
            <Table.Body>
              <Table.Row>
                <Table.Cell colSpan={9}>
                  <div className="flex justify-center items-center h-36">
                    <Spinner />
                  </div>
                </Table.Cell>
              </Table.Row>
            </Table.Body>
          ) : (
            <Table.Body>
              {currentItems.length > 0 ? (
                currentItems.map((product, index) => {
                  const created = listingTimestamp(product.createdDate);
                  return (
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
                        {highlightText(product.price)}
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
                        <RecordStatus active={product.isActive} />
                      </Table.Cell>
                      <Table.Cell>
                        {Number.isFinite(created)
                          ? <time dateTime={new Date(created).toISOString()}>{dateFormatter.format(created)}</time>
                          : "—"}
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
                  );
                })
              ) : (
                <Table.Row>
                  <Table.Cell colSpan={9} className="text-center">
                    {invalidRange ? "Correct the date range to see listings." : "No listings match your filters."}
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
