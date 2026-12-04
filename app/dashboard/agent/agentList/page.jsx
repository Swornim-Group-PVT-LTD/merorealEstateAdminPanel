"use client";
import apiFetch from "@/app/urlConfig/apiFetch";
import React, { useState, useEffect, useContext } from "react";
import {
  Button,
  Badge,
  Modal,
  Breadcrumb,
  Tooltip,
  ToggleSwitch,
} from "flowbite-react";
import Table, { Pagination } from "@/app/ui-component/dashboard/table/table";
import { HiOutlinePencilAlt, HiOutlineEye, HiOutlinePlus, HiHome } from "react-icons/hi";
import Image from "next/image";
import Link from "next/link";
import BASE_URL from "../../../urlConfig/urlConfig";
import SERVER_URL from "../../../urlConfig/serverUrl";
import { SearchContext } from "../../SearchContext";

const AgentLists = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  const [sortBy, setSortBy] = useState(null);
  const [sortOrder, setSortOrder] = useState("asc");
  const [selectedRow, setSelectedRow] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [agentListData, setAgentListData] = useState([]);
  const [openModalConfirmation, setOpenModalConfirmation] = useState(false);

  const [agentId, setAgentId] = useState(null);

  const { searchQuery } = useContext(SearchContext);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await apiFetch(`${BASE_URL}/Agent/AgentsList`);
      if (response.ok) {
        const data = await response.json();
        console.log(data);
        const processedData = data.map((agentList) => ({
          ...agentList,
          imagePath: agentList.agentImgPath.replace("~", ""),
          isActive: agentList.status === true,
        }));
        setAgentListData(processedData);
      } else {
        console.error("Failed to fetch data");
      }
    } catch (error) {
      console.error("Error:", error);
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
  const filteredData = agentListData.filter(
    (user) =>
      user.agentCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.agentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.designation.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.contact.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.id.toLowerCase().includes(searchQuery.toLowerCase())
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

  const handleViewDetails = (agent) => {
    setSelectedRow(agent);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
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
    setAgentId(id);
    setOpenModalConfirmation(true);
  };

  const confirmStatusChange = async () => {
    try {
      const detailsResponse = await apiFetch(
        `${BASE_URL}/Agent/UpdateAgents?id=${agentId}`
      );
      if (!detailsResponse.ok) {
        throw new Error("Failed to fetch category details");
      }

      const AgentDetails = await detailsResponse.json();
      console.log(AgentDetails);

      const formData = new FormData();
      formData.append("id", AgentDetails.id);
      formData.append("AgentCode", AgentDetails.agentCode);
      formData.append("AgentName", AgentDetails.agentName);
      formData.append("Designation", AgentDetails.designation);
      formData.append("Address", AgentDetails.address);
      formData.append("Experience", AgentDetails.experience);
      formData.append("Skill", AgentDetails.skill);
      formData.append("Email", AgentDetails.email);
      formData.append("Contact", AgentDetails.contact);
      formData.append("Description", AgentDetails.description);
      formData.append("FBLink", AgentDetails.fbLink);
      formData.append("WebsiteLink", AgentDetails.websiteLink);
      formData.append("LinkedInLink", AgentDetails.LinkedInLink);
      formData.append("status", !AgentDetails.status);
      formData.append("deleted", AgentDetails.deleted);

      if (AgentDetails.thumbnailImagePath) {
        formData.append("ImgFile", AgentDetails.agentImgPath);
      }

      const updateResponse = await apiFetch(`${BASE_URL}/Agent/UpdateAgents`, {
        method: "POST",
        body: formData,
      });

      if (updateResponse.ok) {
        await fetchData(); // Refresh the data after update
      } else {
        const errorMessage = await updateResponse.text();
        console.error(`Error: ${errorMessage}`);
      }
    } catch (error) {
      console.error("Server Error:", error);
    } finally {
      setOpenModalConfirmation(false);
    }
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
          <Link href="/dashboard/agent">Add Agent</Link>
        </Breadcrumb.Item>
        <Breadcrumb.Item>Agent List</Breadcrumb.Item>
      </Breadcrumb>
      <div className="mt-4">
        <Link href="/dashboard/agent">
          <Button className=" text-white shadow-sm">
            <HiOutlinePlus />
            &nbsp; Add Agent
          </Button>
        </Link>
      </div>
      <div className="py-4">
        <Table label="Agents" resultCount={sortedData.length}>
          <Table.Head>
            <Table.HeadCell onClick={() => handleSort("id")}>
              {getSortIcon("id")} SN
            </Table.HeadCell>
            <Table.HeadCell onClick={() => handleSort("agentCode")}>
              {getSortIcon("agentCode")} Agent Code
            </Table.HeadCell>
            <Table.HeadCell onClick={() => handleSort("agentName")}>
              {getSortIcon("agentName")} Agent Name
            </Table.HeadCell>
            <Table.HeadCell onClick={() => handleSort("designation")}>
              {getSortIcon("designation")} Designation
            </Table.HeadCell>
            <Table.HeadCell onClick={() => handleSort("email")}>
              {getSortIcon("email")} Email Address
            </Table.HeadCell>
            <Table.HeadCell onClick={() => handleSort("contact")}>
              {getSortIcon("contact")} Phone Number
            </Table.HeadCell>
            <Table.HeadCell onClick={() => handleSort("isActive")}>
              {getSortIcon("isActive")} Status
            </Table.HeadCell>
            <Table.HeadCell onClick={() => handleSort("isActive")}>
              {getSortIcon("isActive")} Update Status
            </Table.HeadCell>
            <Table.HeadCell>Action</Table.HeadCell>
          </Table.Head>
          <Table.Body>
            {currentItems.length > 0 ? (
              currentItems.map((agent, index) => (
                <Table.Row key={agent.id} className="hover:bg-gray-100">
                  <Table.Cell>{getSerialNumber(index)}</Table.Cell>
                  <Table.Cell>{highlightText(agent.agentCode)}</Table.Cell>
                  <Table.Cell>
                    <div className="flex items-center">
                      <div className="flex-shrink-0 w-10 h-10">
                        <Image
                          className="w-full h-full rounded-full"
                          src={`${SERVER_URL}${agent.imagePath}`}
                          alt=""
                          width={50}
                          height={50}
                        />
                      </div>
                      <div className="ml-3">
                        <p className="text-gray-600">
                          {highlightText(agent.agentName)}
                        </p>
                      </div>
                    </div>
                  </Table.Cell>
                  <Table.Cell>{highlightText(agent.designation)}</Table.Cell>
                  <Table.Cell>{highlightText(agent.email)}</Table.Cell>
                  <Table.Cell>{highlightText(agent.contact)}</Table.Cell>
                  <Table.Cell>
                    {agent.isActive ? (
                      <Badge color="success" style={{ width: "fit-content" }}>
                        Active
                      </Badge>
                    ) : (
                      <Badge color="failure" style={{ width: "fit-content" }}>
                        Inactive
                      </Badge>
                    )}
                  </Table.Cell>
                  <Table.Cell>
                    <ToggleSwitch
                      checked={agent.isActive}
                      onChange={() =>
                        handleStatusToggle(agent.id, agent.isActive)
                      }
                    />
                  </Table.Cell>
                  <Table.Cell>
                    <div className="flex">
                      <Tooltip
                        content="View Summary Details"
                        placement="bottom"
                      >
                        <button
                          type="button"
                          className="admin-table-action"
                          aria-label="View agent"
                          onClick={() => handleViewDetails(agent)}
                        >
                          <HiOutlineEye aria-hidden="true" />
                        </button>
                      </Tooltip>
                      <Link href={`/dashboard/agent/updateAgent/${agent.id}`}
                        className="admin-table-action"
                        aria-label="Edit details"
                        title="Edit details"
                      >
                        <HiOutlinePencilAlt aria-hidden="true" />
                      </Link>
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
      <Modal show={isModalOpen} onClose={handleCloseModal}>
        {selectedRow && (
          <div className="modal-content">
            <div className="modal-header">
              <button className="close-btn" onClick={handleCloseModal}>
                &times;
              </button>
            </div>
            <div className="modal-body">
              <h2 className="modal-title ml-4">Details</h2>
              <hr className="mt-4" />
              <div>
                <Table label="Agent details">
                  <Table.Body>
                    <Table.Row>
                      <Table.Cell>
                        <strong>Full name:</strong>
                      </Table.Cell>
                      <Table.Cell>{selectedRow.agentName}</Table.Cell>
                    </Table.Row>

                    <Table.Row>
                      <Table.Cell>
                        <strong>Designation:</strong>
                      </Table.Cell>
                      <Table.Cell>{selectedRow.designation}</Table.Cell>
                    </Table.Row>
                    <Table.Row>
                      <Table.Cell>
                        <strong>Email Address:</strong>
                      </Table.Cell>
                      <Table.Cell>{selectedRow.email}</Table.Cell>
                    </Table.Row>
                    <Table.Row>
                      <Table.Cell>
                        <strong>Phone Number:</strong>
                      </Table.Cell>
                      <Table.Cell>{selectedRow.contact}</Table.Cell>
                    </Table.Row>
                    <Table.Row>
                      <Table.Cell>
                        <strong>Status:</strong>
                      </Table.Cell>
                      <Table.Cell>
                        {selectedRow.isActive ? (
                          <Badge color="success">Active</Badge>
                        ) : (
                          <Badge color="failure">Inactive</Badge>
                        )}
                      </Table.Cell>
                    </Table.Row>
                  </Table.Body>
                </Table>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal show={openModalConfirmation} onClose={() => setOpenModal(false)}>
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
};

export default AgentLists;
