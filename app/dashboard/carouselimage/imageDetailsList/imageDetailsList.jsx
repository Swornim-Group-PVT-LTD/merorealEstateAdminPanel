import {
  useEffect,
  useState,
  forwardRef,
  useImperativeHandle,
  useContext,
} from "react";
import { useRouter } from "next/navigation";
import {
  Table,
  Pagination,
  Badge,
  Modal,
  Button,
  Spinner,
  Tooltip,
  ToggleSwitch,
} from "flowbite-react";
import { ToastContainer, toast } from "react-toastify";
import { HiOutlineEye } from "react-icons/hi";
import "react-toastify/dist/ReactToastify.css";
import Link from "next/link";
import Image from "next/image";
import BASE_URL from "../../../urlConfig/urlConfig";
import SERVER_URL from "../../../urlConfig/serverUrl";

import { SearchContext } from "../../SearchContext";

const ImageDetailsList = forwardRef(function ImageDetailsList({}, ref) {
  const [carouselImageList, setCarouselImageList] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  const [sortBy, setSortBy] = useState(null);
  const [sortOrder, setSortOrder] = useState("asc");
  const [selectedRow, setSelectedRow] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [openModal, setOpenModal] = useState(false);
  const [currentImageId, setCurrentImageId] = useState(null);

  const { searchQuery } = useContext(SearchContext);

  const router = useRouter();

  // For refreshing list
  useImperativeHandle(ref, () => ({
    fetchData,
  }));

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`${BASE_URL}/Caruosel/CaruoselList`);
      if (response.ok) {
        const data = await response.json();
        const processedData = data.map((image) => ({
          ...image,
          imagePath: image.imagePath.replace(/~/g, ""),
          isActive: image.status === true,
        }));
        setCarouselImageList(processedData);
      } else {
        console.error("Failed to fetch data");
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchDataForStatus = async (id) => {
    try {
      const response = await fetch(
        `${BASE_URL}/Caruosel/CaruoselInfoUpdate?id=${id}`
      );
      if (response.ok) {
        const data = await response.json();
        return data.status === true;
      } else {
        console.error("Failed to fetch data");
      }
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const handleSort = (key) => {
    const order = sortBy === key && sortOrder === "asc" ? "desc" : "asc";
    const sortedData = [...carouselImageList].sort((a, b) => {
      if (a[key] < b[key]) {
        return order === "asc" ? -1 : 1;
      }
      if (a[key] > b[key]) {
        return order === "asc" ? 1 : -1;
      }
      return 0;
    });
    setCarouselImageList(sortedData);
    setSortBy(key);
    setSortOrder(order);
  };

  const filteredData = carouselImageList.filter((image) => {
    const query = searchQuery.toLowerCase();
    const isActiveSearch = "active".includes(query)
      ? true
      : "inactive".includes(query)
      ? false
      : null;

    return (
      image.caruoselTitle.toLowerCase().includes(query) ||
      image.imageName.toLowerCase().includes(query) ||
      image.caruoselLink.toLowerCase().includes(query) ||
      (isActiveSearch !== null ? image.isActive === isActiveSearch : false)
    );
  });

  const getSortIcon = (key) => {
    if (sortBy === key) {
      return sortOrder === "asc" ? <span>&uarr;</span> : <span>&darr;</span>;
    }
    return null;
  };

  const handleViewImage = (image) => {
    setSelectedRow(image);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleImageChange = async () => {
    if (currentImageId === null) return;

    try {
      const currentStatus = await fetchDataForStatus(currentImageId);
      const updatedStatus = !currentStatus;

      const imageToUpdate = carouselImageList.find(
        (image) => image.id === currentImageId
      );

      const response = await fetch(`${BASE_URL}/Caruosel/CaruoselInfoUpdate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: imageToUpdate.id,
          imagePath: imageToUpdate.imagePath,
          imageName: imageToUpdate.imageName,
          caruoselTitle: imageToUpdate.caruoselTitle,
          caruoselDescription: imageToUpdate.caruoselDescription,
          caruoselLink: imageToUpdate.caruoselLink,
          status: updatedStatus,
          deleted: imageToUpdate.deleted,
        }),
      });
      if (response.ok) {
        alert("updated");
        fetchData(); // Refresh data
        setOpenModal(false);
      } else {
        toast.error("Failed to update status.");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("An error occurred while updating status.");
    }
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);

  const getSerialNumber = (index) => {
    if (sortBy == "id") {
      const totalItems = currentItems.length;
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
    <div className="">
      <div className="container">
        <div>
          <div className="-mx-4 sm:-mx-8 px-4 sm:px-8 py-4 overflow-x-auto">
            <div className="content-surface inline-block min-w-full overflow-hidden">
              <Table>
                <Table.Head>
                  <Table.HeadCell onClick={() => handleSort("id")}>
                    {getSortIcon("id")} SN
                  </Table.HeadCell>
                  <Table.HeadCell onClick={() => handleSort("caruoselTitle")}>
                    {getSortIcon("caruoselTitle")} Title
                  </Table.HeadCell>
                  <Table.HeadCell onClick={() => handleSort("imageName")}>
                    {getSortIcon("imageName")} Image
                  </Table.HeadCell>
                  <Table.HeadCell>Link</Table.HeadCell>
                  <Table.HeadCell>Status</Table.HeadCell>
                  <Table.HeadCell>Update Status</Table.HeadCell>
                  <Table.HeadCell>Action</Table.HeadCell>
                </Table.Head>

                {isLoading ? (
                  <Table.Body>
                    <Table.Row className="col-span-4">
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
                      currentItems.map((image, index) => (
                        <Table.Row key={image.id}>
                          <Table.Cell>
                            {indexOfFirstItem + index + 1}
                          </Table.Cell>
                          <Table.Cell>
                            {highlightText(image.caruoselTitle)}
                          </Table.Cell>
                          <Table.Cell>
                            <div className="flex items-center">
                              <Image
                                src={`${SERVER_URL}${image.imagePath}`}
                                alt={image.imagePath}
                                width={50}
                                height={20}
                              />
                              <Tooltip content="View Image" placement="bottom">
                                <Button
                                  onClick={() => handleViewImage(image)}
                                  className="ml-2 text-lime-50 bg-lime-700 hover:text-white-700"
                                >
                                  <HiOutlineEye />
                                </Button>
                              </Tooltip>
                            </div>
                          </Table.Cell>
                          <Table.Cell>
                            {highlightText(image.caruoselLink)}
                          </Table.Cell>
                          <Table.Cell>
                            {image.isActive ? (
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
                            <div>
                              <ToggleSwitch
                                checked={image.isActive}
                                onChange={() => {
                                  setCurrentImageId(image.id);
                                  setOpenModal(true);
                                }}
                              />
                            </div>
                          </Table.Cell>
                          <Table.Cell>
                            <div className="flex justify-right">
                              <div>
                                <Link
                                  href={`/dashboard/carouselimage/updateCarouselImage/${image.id}`}
                                >
                                  <Tooltip
                                    content="View Details"
                                    placement="bottom"
                                  >
                                    <Button className="rounded-full">
                                      <HiOutlineEye />
                                    </Button>
                                  </Tooltip>
                                </Link>
                              </div>
                            </div>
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
        <div className="flex overflow-x-auto flex justify-end mt-4">
          <Pagination
            currentPage={currentPage}
            totalPages={Math.ceil(carouselImageList.length / itemsPerPage)}
            onPageChange={setCurrentPage}
            showiconsq="true"
          />
        </div>
      </div>

      <Modal show={isModalOpen} onClose={handleCloseModal}>
        {selectedRow && (
          <div className="bg-white p-8 rounded-lg shadow-md">
            <button
              className="absolute top-4 right-4 text-gray-500"
              onClick={handleCloseModal}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
            <Image
              src={`${SERVER_URL}${selectedRow.imagePath}`}
              alt={selectedRow.imagePath}
              width={1000}
              height={600}
            />
          </div>
        )}
      </Modal>

      <Modal show={openModal} onClose={() => setOpenModal(false)}>
        <Modal.Header>Update Confirmation</Modal.Header>
        <Modal.Body>Are you sure you want to change the status?</Modal.Body>
        <Modal.Footer>
          <Button onClick={handleImageChange} className="text-white">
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

      <ToastContainer />
    </div>
  );
});

export default ImageDetailsList;
