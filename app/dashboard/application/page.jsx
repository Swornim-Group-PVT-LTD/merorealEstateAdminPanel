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

function ApplicationDate({ value }) {
  const timestamp = recordTimestamp(value);
  return Number.isFinite(timestamp)
    ? <time className="whitespace-nowrap" dateTime={new Date(timestamp).toISOString()}>{dateFormatter.format(timestamp)}</time>
    : "—";
}

const Application = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [userData, setUserData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  const [sortBy, setSortBy] = useState(null);
  const [sortOrder, setSortOrder] = useState("asc");
  const { searchQuery } = useContext(SearchContext);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await apiFetch(
        `${BASE_URL}/ApplicationForm/ApplicationFormList`
      );
      if (response.ok) {
        const data = await response.json();
        const processedData = data.map((leadList) => ({
          ...leadList,
          isActive: leadList.status === true,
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
    setSortOrder(
      sortBy === key ? (sortOrder === "asc" ? "desc" : "asc") : "asc"
    );
    setSortBy(key);
  };

  const filteredData = userData.filter((user) => {
    const query = searchQuery.toLowerCase();
    const isActiveSearch = query.includes("pending")
      ? true
      : query.includes("called")
      ? false
      : null;

    return (
      user?.property?.toLowerCase()?.includes(query) ||
      user?.address?.toLowerCase()?.includes(query) ||
      `${user?.firstName} ${user?.lastName}`.toLowerCase().includes(query) ||
      user?.emailAddress?.toLowerCase()?.includes(query) ||
      (isActiveSearch !== null ? user.isActive === isActiveSearch : false)
    );
  });

  const sortedData = [...filteredData].sort((a, b) => {
    if (!sortBy) return 0;
    if (sortBy === "createdDate" || sortBy === "updatedDate") {
      const first = recordTimestamp(a[sortBy]);
      const second = recordTimestamp(b[sortBy]);
      if (!Number.isFinite(first)) return Number.isFinite(second) ? 1 : 0;
      if (!Number.isFinite(second)) return -1;
      return sortOrder === "asc" ? first - second : second - first;
    }
    const valueA = String(a[sortBy] ?? "");
    const valueB = String(b[sortBy] ?? "");
    return sortOrder === "asc"
      ? valueA.localeCompare(valueB)
      : valueB.localeCompare(valueA);
  });

  const totalPages = Math.ceil(sortedData.length / itemsPerPage);
  const visiblePage = Math.min(currentPage, Math.max(1, totalPages));
  const indexOfLastItem = visiblePage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = sortedData.slice(indexOfFirstItem, indexOfLastItem);

  const getSortIcon = (key) => {
    if (sortBy === key) {
      return sortOrder === "asc" ? <span>&uarr;</span> : <span>&darr;</span>;
    }
    return null;
  };

  return (
    <div>
      <Breadcrumb className="bg-slate-50 px-5 py-3 rounded-md mt-4">
        <Breadcrumb.Item icon={HiHome}>
          <Link href="/dashboard">Dashboard</Link>
        </Breadcrumb.Item>
        <Breadcrumb.Item>Application</Breadcrumb.Item>
      </Breadcrumb>

      <div className="container">
        <div className="py-4">
          <div className="min-w-0">
            <Table label="Applications" resultCount={isLoading ? undefined : sortedData.length}>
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
                <Table.HeadCell onClick={() => handleSort("emailAddress")}>
                  {getSortIcon("emailAddress")} Email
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
                  {getSortIcon("updatedDate")} Modified
                </Table.HeadCell>
                <Table.HeadCell>Action</Table.HeadCell>
              </Table.Head>

              {isLoading ? (
                <Table.Body>
                  <Table.Row>
                    <Table.Cell colSpan={9} className="text-center">
                      <Spinner />
                    </Table.Cell>
                  </Table.Row>
                </Table.Body>
              ) : (
                <Table.Body>
                  {currentItems.length > 0 ? (
                    currentItems
                      .filter((leadList) => !leadList.deleted) // Exclude deleted items
                      .map((leadList, index) => (
                        <Table.Row key={leadList.id}>
                          <Table.Cell>
                            {indexOfFirstItem + index + 1}
                          </Table.Cell>
                          <Table.Cell>{`${leadList.firstName} ${leadList.lastName} `}</Table.Cell>
                          <Table.Cell>{leadList.address}</Table.Cell>
                          <Table.Cell>{leadList.emailAddress}</Table.Cell>
                          <Table.Cell>{leadList.property || "N/A"}</Table.Cell>
                          <Table.Cell>
                            <RecordStatus active={leadList.isActive} followUp onLabel="Pending" offLabel="Called" />
                          </Table.Cell>
                          <Table.Cell><ApplicationDate value={leadList.createdDate} /></Table.Cell>
                          <Table.Cell><ApplicationDate value={leadList.updatedDate} /></Table.Cell>
                          <Table.Cell>
                            <div className="admin-table-actions">
                              <Link
                                href={`/dashboard/application/updateApplication/${leadList.id}`}
                                className="admin-table-action"
                                aria-label="Edit details"
                                title="Edit details"
                              >
                                <HiOutlinePencilAlt aria-hidden="true" />
                              </Link>
                              <DeleteRowAction entity="application" id={leadList.id} name={[leadList.firstName, leadList.lastName].filter(Boolean).join(" ")}
                                onDeleted={(id) => setUserData((records) => records.filter((item) => item.id !== id))} />
                            </div>
                          </Table.Cell>
                        </Table.Row>
                      ))
                  ) : (
                    <Table.Row>
                      <Table.Cell colSpan={9} className="text-center">
                        No Items Found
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
  );
};

export default Application;
