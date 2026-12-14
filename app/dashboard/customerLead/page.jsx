"use client";
import { dateFormatter, recordTimestamp } from "@/app/ui-component/dashboard/record-date";
import { RecordStatus } from "@/app/ui-component/dashboard/record-details";
import DeleteRowAction from "@/app/ui-component/dashboard/table/delete-row-action";
import apiFetch from "@/app/urlConfig/apiFetch";
import React, { useState, useEffect, useContext } from "react";
import {
  Spinner,
  Breadcrumb,
} from "flowbite-react";
import Table, { Pagination } from "@/app/ui-component/dashboard/table/table";
import { HiOutlinePencilAlt, HiHome } from "react-icons/hi";
import Link from "next/link";
import BASE_URL from "../../urlConfig/urlConfig";

import { SearchContext } from "../SearchContext";

const defaultFilters = { status: "", dateField: "createdDate", from: "", through: "" };

function LeadDate({ value }) {
  const timestamp = recordTimestamp(value);
  return Number.isFinite(timestamp)
    ? <time className="whitespace-nowrap" dateTime={new Date(timestamp).toISOString()}>{dateFormatter.format(timestamp)}</time>
    : "—";
}

const CustomerLeads = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [userData, setUserData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState(defaultFilters);
  const [itemsPerPage] = useState(5);
  const [sortBy, setSortBy] = useState(null);
  const [sortOrder, setSortOrder] = useState("asc");
  const { searchQuery } = useContext(SearchContext);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await apiFetch(`${BASE_URL}/Lead/leadList`);
      if (response.ok) {
        const data = await response.json();
        const processedData = data.map((leadList) => ({
          ...leadList,
          isActive: leadList.status === true,
        }));
        setUserData(processedData);
      } else {
        setLoadError(true);
      }
    } catch (error) {
      setLoadError(true);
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

  const hasDates = Boolean(filters.from || filters.through);
  const rangeStart = filters.from ? Date.parse(`${filters.from}T00:00:00`) : -Infinity;
  const endDate = filters.through ? new Date(`${filters.through}T00:00:00`) : null;
  const rangeEnd = endDate ? endDate.setDate(endDate.getDate() + 1) : Infinity;
  const invalidRange = rangeStart >= rangeEnd;

  const sortedData = invalidRange ? [] : userData.filter((lead) => {
    if (filters.status && lead.isActive !== (filters.status === "pending")) return false;
    if (hasDates) {
      const timestamp = recordTimestamp(lead[filters.dateField]);
      if (!Number.isFinite(timestamp) || timestamp < rangeStart || timestamp >= rangeEnd) return false;
    }
    return [lead.property, lead.address, [lead.firstName, lead.lastName].filter(Boolean).join(" "),
      lead.email, lead.isActive ? "Pending" : "Called"]
      .some((value) => String(value ?? "").toLowerCase().includes(query));
  }).sort((a, b) => {
    if (!sortBy) return 0;
    const sortingDates = sortBy === "createdDate" || sortBy === "updatedDate";
    const first = sortingDates ? recordTimestamp(a[sortBy]) : a[sortBy];
    const second = sortingDates ? recordTimestamp(b[sortBy]) : b[sortBy];
    if (sortingDates && Number.isNaN(first)) return Number.isNaN(second) ? 0 : 1;
    if (sortingDates && Number.isNaN(second)) return -1;
    if (first === second) return 0;
    const comparison = first > second ? 1 : -1;
    return sortOrder === "asc" ? comparison : -comparison;
  });

  function changeFilter(event) {
    const { name, value } = event.target;
    setFilters((previous) => ({ ...previous, [name]: value }));
    setCurrentPage(1);
  }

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

  const highlightText = (text) => {
    if (!query || text == null) return text;
    const parts = text.split(new RegExp(`(${searchQuery.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi"));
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
    <div className="">
      <Breadcrumb
        aria-label="Solid background breadcrumb example"
        className="bg-slate-50 px-5 py-3  rounded-md mt-4"
      >
        <Breadcrumb.Item icon={HiHome}>
          <Link href="/dashboard">Dashboard</Link>
        </Breadcrumb.Item>
        <Breadcrumb.Item>Customer Lead</Breadcrumb.Item>
      </Breadcrumb>
      <div className="container">
        <fieldset className="content-surface mt-4 p-4">
          <legend className="px-2 text-sm font-semibold">Lead filters</legend>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5 xl:items-end">
            <div className="record-field">
              <label htmlFor="lead-status-filter">Status</label>
              <select id="lead-status-filter" name="status" value={filters.status} onChange={changeFilter}>
                <option value="">All statuses</option>
                <option value="pending">Pending</option>
                <option value="called">Called</option>
              </select>
            </div>
            <div className="record-field">
              <label htmlFor="lead-date-field">Filter by date</label>
              <select id="lead-date-field" name="dateField" value={filters.dateField} onChange={changeFilter}>
                <option value="createdDate">Added date</option>
                <option value="updatedDate">Updated date</option>
              </select>
            </div>
            <div className="record-field">
              <label htmlFor="lead-date-from">From date</label>
              <input id="lead-date-from" name="from" type="date" value={filters.from} onChange={changeFilter}
                aria-invalid={invalidRange} aria-describedby={invalidRange ? "lead-range-error" : "lead-date-help"} />
            </div>
            <div className="record-field">
              <label htmlFor="lead-date-through">Through date</label>
              <input id="lead-date-through" name="through" type="date" value={filters.through} onChange={changeFilter}
                aria-invalid={invalidRange} aria-describedby={invalidRange ? "lead-range-error" : "lead-date-help"} />
            </div>
            <button type="button" className="w-fit rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold disabled:opacity-50"
              disabled={!filters.status && !hasDates && filters.dateField === defaultFilters.dateField}
              onClick={() => { setFilters(defaultFilters); setCurrentPage(1); }}>
              Clear filters
            </button>
          </div>
          <p id="lead-date-help" className="mt-2 text-xs text-slate-600">Dates and times use your browser’s time zone.</p>
          {invalidRange && <p id="lead-range-error" role="alert" className="mt-2 text-sm text-red-700">
            Enter an end date at or after the start date.
          </p>}
        </fieldset>
        <div>
          <div className="py-4">
            <div className="min-w-0">
              <Table label="Customer leads" resultCount={isLoading ? undefined : sortedData.length}>
                <Table.Head>
                  <Table.HeadCell onClick={() => handleSort("id")}>
                    {getSortIcon("id")} SN
                  </Table.HeadCell>
                  <Table.HeadCell onClick={() => handleSort("firstName")}>
                    {getSortIcon("firstName")} Full Name
                  </Table.HeadCell>
                  <Table.HeadCell onClick={() => handleSort("address")}>
                    {getSortIcon("address")} Address
                  </Table.HeadCell>
                  <Table.HeadCell onClick={() => handleSort("email")}>
                    {getSortIcon("email")} Email
                  </Table.HeadCell>
                  <Table.HeadCell onClick={() => handleSort("property")}>
                    {getSortIcon("property")} Property
                  </Table.HeadCell>
                  <Table.HeadCell onClick={() => handleSort("isActive")}>
                    {getSortIcon("isActive")} Status
                  </Table.HeadCell>
                  <Table.HeadCell onClick={() => handleSort("createdDate")}>
                    {getSortIcon("createdDate")} Added
                  </Table.HeadCell>
                  <Table.HeadCell onClick={() => handleSort("updatedDate")}>
                    {getSortIcon("updatedDate")} Updated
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
                      currentItems.map((leadList, index) => (
                        <Table.Row key={leadList.id}>
                          <Table.Cell>{getSerialNumber(index)}</Table.Cell>
                          <Table.Cell>
                            {highlightText(
                              [leadList.firstName, leadList.lastName].filter(Boolean).join(" ")
                            )}
                          </Table.Cell>
                          <Table.Cell>
                            {highlightText(leadList.address)}
                          </Table.Cell>
                          <Table.Cell>
                            {highlightText(leadList.email)}
                          </Table.Cell>
                          <Table.Cell>
                            {highlightText(leadList.property)}
                          </Table.Cell>
                          <Table.Cell>
                            <RecordStatus active={leadList.isActive} followUp onLabel="Pending" offLabel="Called" />
                          </Table.Cell>
                          <Table.Cell><LeadDate value={leadList.createdDate} /></Table.Cell>
                          <Table.Cell><LeadDate value={leadList.updatedDate} /></Table.Cell>
                          <Table.Cell>
                            <div className="admin-table-actions">
                              <Link
                                href={`/dashboard/customerLead/UpdateCustomerLead/${leadList.id}`}
                                className="admin-table-action"
                                aria-label="Edit details"
                                title="Edit details"
                              >
                                <HiOutlinePencilAlt aria-hidden="true" />
                              </Link>
                              <DeleteRowAction entity="customer lead" id={leadList.id} name={[leadList.firstName, leadList.lastName].filter(Boolean).join(" ")}
                                onDeleted={(id) => setUserData((records) => records.filter((item) => item.id !== id))} />
                            </div>
                          </Table.Cell>
                        </Table.Row>
                      ))
                    ) : (
                      <Table.Row>
                        <Table.Cell colSpan={9} className="text-center">
                          {loadError ? "Customer leads are unavailable." : invalidRange
                            ? "Correct the date range to see customer leads."
                            : "No customer leads match your filters."}
                        </Table.Cell>
                      </Table.Row>
                    )}
                  </Table.Body>
                )}
              </Table>
            </div>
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
      </div>
    </div>
  );
};

export default CustomerLeads;
