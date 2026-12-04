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
import { HiOutlinePencilAlt, HiHome } from "react-icons/hi";
import Link from "next/link";
import BASE_URL from "../../urlConfig/urlConfig";
import { SearchContext } from "../SearchContext";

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
    const valueA = a[sortBy] ?? "";
    const valueB = b[sortBy] ?? "";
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
                <Table.HeadCell>Action</Table.HeadCell>
              </Table.Head>

              {isLoading ? (
                <Table.Body>
                  <Table.Row>
                    <Table.Cell colSpan={7} className="text-center">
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
                            {leadList.isActive ? (
                              <Badge color="warning">Pending</Badge>
                            ) : (
                              <Badge color="success">Called</Badge>
                            )}
                          </Table.Cell>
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
                      <Table.Cell colSpan={8} className="text-center">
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
