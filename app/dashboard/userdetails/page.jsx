"use client";
import Link from "next/link";
import apiFetch from "@/app/urlConfig/apiFetch";
import React, { useEffect, useState, useContext } from "react";
import { Spinner
} from "flowbite-react";
import Table, { Pagination } from "@/app/ui-component/dashboard/table/table";
import BASE_URL from "../../urlConfig/urlConfig";
import { SearchContext } from "../SearchContext";

const UserDetailsPage = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [userData, setUserData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  const [sortBy, setSortBy] = useState(null);
  const [sortOrder, setSortOrder] = useState("asc");

  const { searchQuery } = useContext(SearchContext);

  const handleSort = (key) => {
    if (sortBy === key) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(key);
      setSortOrder("asc");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await apiFetch(`${BASE_URL}/User`);
      if (response.ok) {
        const data = await response.json();
        if (!Array.isArray(data)) throw new Error("Unexpected user list response");
        setUserData(data);
      } else {
        setLoadError(true);
      }
    } catch (error) {
      setLoadError(true);
    } finally {
      setIsLoading(false);
    }
  };

  // Filter the userData based on the search query
  const filteredData = userData.filter(
    (user) => [user.username, user.email, user.id].some((value) =>
      String(value ?? "").toLowerCase().includes(searchQuery.toLowerCase())
    )
  );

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
    if (sortBy === "id") {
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
    const parts = String(text ?? "").split(new RegExp(`(${searchQuery.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi"));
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
      <Link href="/dashboard/userdetails/create">Create an account</Link>
      <div className="py-4">
        <Table label="Registered users" resultCount={isLoading ? undefined : sortedData.length}>
          <Table.Head>
            <Table.HeadCell onClick={() => handleSort("id")}>
              {getSortIcon("id")} SN
            </Table.HeadCell>
            <Table.HeadCell onClick={() => handleSort("id")}>
              {getSortIcon("id")}ID
            </Table.HeadCell>
            <Table.HeadCell onClick={() => handleSort("username")}>
              {getSortIcon("username")}User Name
            </Table.HeadCell>
            <Table.HeadCell onClick={() => handleSort("email")}>
              {getSortIcon("email")}Email
            </Table.HeadCell>
            <Table.HeadCell onClick={() => handleSort("status")}>
              {getSortIcon("status")}Status
            </Table.HeadCell>
            <Table.HeadCell></Table.HeadCell>
          </Table.Head>

          {isLoading ? (
            <Table.Body>
              <Table.Row>
                <Table.Cell colSpan={6}>
                  <div className="flex justify-center items-center h-36">
                    <Spinner />
                  </div>
                </Table.Cell>
              </Table.Row>
            </Table.Body>
          ) : (
            <Table.Body>
              {currentItems.length > 0 ? (
                currentItems.map((user, index) => (
                  <Table.Row key={user.id}>
                    <Table.Cell>{getSerialNumber(index)}</Table.Cell>
                    <Table.Cell>{highlightText(user.id)}</Table.Cell>
                    <Table.Cell>{highlightText(user.username)}</Table.Cell>
                    <Table.Cell>{highlightText(user.email)}</Table.Cell>
                    <Table.Cell>
                      <span className="relative inline-block px-3 py-1 font-semibold text-green-900 leading-tight">
                        <span
                          aria-hidden
                          className="absolute inset-0 bg-green-200 opacity-50 rounded-full"
                        ></span>
                        <span className="relative">Active</span>
                      </span>
                    </Table.Cell>
                    <Table.Cell>
                      <button
                        type="button"
                        className="inline-block text-gray-500 hover:text-gray-700"
                      >
                        <svg
                          className="inline-block h-6 w-6 fill-current"
                          viewBox="0 0 24 24"
                        >
                          <path d="M12 6a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4zm-2 6a2 2 0 104 0 2 2 0 00-4 0z" />
                        </svg>
                      </button>
                    </Table.Cell>
                  </Table.Row>
                ))
              ) : (
                <Table.Row>
                  <Table.Cell colSpan={6} className="text-center">
                    {loadError ? "User records are unavailable." : "No users found."}
                  </Table.Cell>
                </Table.Row>
              )}
            </Table.Body>
          )}
        </Table>
      </div>

      {sortedData.length > itemsPerPage && <div className="flex justify-end mt-4">
        <Pagination
          currentPage={visiblePage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          showIcons
        />
      </div>}
    </div>
  );
};

export default UserDetailsPage;
