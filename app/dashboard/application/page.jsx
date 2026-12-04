"use client";
import React, { useState, useEffect, useContext } from "react";
import {
  Button,
  Pagination,
  Table,
  Badge,
  Spinner,
  Breadcrumb,
  Tooltip,
} from "flowbite-react";
import { HiOutlineEye, HiHome } from "react-icons/hi";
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
      const response = await fetch(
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

  const indexOfLastItem = currentPage * itemsPerPage;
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
        <div className="-mx-4 sm:-mx-8 px-4 sm:px-8 py-4 overflow-x-auto">
          <div className="content-surface inline-block min-w-full overflow-hidden">
            <Table>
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
                            <Link
                              href={`/dashboard/application/updateApplication/${leadList.id}`}
                            >
                              <Tooltip content="View Details">
                                <Button className="rounded-full">
                                  <HiOutlineEye />
                                </Button>
                              </Tooltip>
                            </Link>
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
            currentPage={currentPage}
            totalPages={Math.ceil(sortedData.length / itemsPerPage)}
            onPageChange={setCurrentPage}
            showIcons
          />
        </div>
      </div>
    </div>
  );
};

export default Application;
