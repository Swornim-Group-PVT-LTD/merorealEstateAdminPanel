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

const CustomerLeads = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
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

  const filteredData = userData.filter((user) => {
    const query = searchQuery.toLowerCase();
    const isActiveSearch = "pending".includes(query)
      ? true
      : "called".includes(query)
      ? false
      : null;

    return (
      user.property.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (
        user.firstName.toLowerCase() +
        " " +
        user.lastName.toLowerCase()
      ).includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (isActiveSearch !== null ? user.isActive === isActiveSearch : false)
    );
  });

  const sortedData = filteredData.sort((a, b) => {
    if (sortBy) {
      const compareValue = a[sortBy] > b[sortBy] ? 1 : -1;
      return sortOrder === "asc" ? compareValue : -compareValue;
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
                      currentItems.map((leadList, index) => (
                        <Table.Row key={leadList.id}>
                          <Table.Cell>{getSerialNumber(index)}</Table.Cell>
                          <Table.Cell>
                            {highlightText(
                              leadList.firstName + " " + leadList.lastName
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
                            {leadList.isActive ? (
                              <Badge
                                color="warning"
                                style={{ width: "fit-content" }}
                              >
                                {highlightText("Pending")}
                              </Badge>
                            ) : (
                              <Badge
                                color="success"
                                style={{ width: "fit-content" }}
                              >
                                {highlightText("Called")}
                              </Badge>
                            )}
                          </Table.Cell>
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
                        <Table.Cell colSpan={8} className="text-center">
                          {loadError ? "Customer leads are unavailable." : "No customer leads found."}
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
