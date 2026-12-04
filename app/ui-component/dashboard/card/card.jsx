import { MdHouse } from "react-icons/md";
import { MdAccountCircle } from "react-icons/md";
import { MdRealEstateAgent } from "react-icons/md";
import { MdAddChart } from "react-icons/md";
import { FaArrowUp, FaArrowDown } from "react-icons/fa";

import styles from "./card.module.css";
import { Badge } from "flowbite-react";

const Card = ({ productCount, userCount, agentCount, leadCount, productChange, userChange, agentChange, leadChange }) => {
  return (
    <>
      <div className={styles.container}>
        <MdHouse size={30} />
        <div className={`${styles.texts} text-sm sm:text-base`}>
          <span className={styles.title}>Total Product</span>
          <span className={styles.number}>{productCount}</span>
          <span className={styles.detail}>
            <Badge style={{ width: "fit-content", marginTop:"3px", height:"20px", padding:"12px", background:"white"}}>
              <span className={productChange > 0 ? styles.positive : styles.negative}>
                {Math.abs(productChange).toFixed(1)}%
                {productChange > 0 ? <FaArrowUp className="inline-block align-middle ml-1 text-green-500" size={14} /> : <FaArrowDown className="inline-block align-middle ml-1 text-red-500" size={14} />}
              </span>{" "}
            </Badge>
          </span>
        </div>
      </div>
      <div className={styles.container2}>
        <MdAccountCircle size={30} />
        <div className={`${styles.texts} text-sm sm:text-base`}>
          <span className={styles.title}>Total Users</span>
          <span className={styles.number}>{userCount}</span>
          <span className={styles.detail}>
            <Badge style={{ width: "fit-content", marginTop:"3px", height:"20px", padding:"12px", background:"white"}}>
              <span className={userChange > 0 ? styles.positive : styles.negative}>
                {Math.abs(userChange).toFixed(1)}%
                {userChange > 0 ? <FaArrowUp className="inline-block align-middle ml-1 text-green-500" size={14} /> : <FaArrowDown className="inline-block align-middle ml-1 text-red-500" size={14} />}
              </span>{" "}
            </Badge>
          </span>
        </div>
      </div>
      <div className={styles.container3}>
        <MdRealEstateAgent size={30} />
        <div className={`${styles.texts} text-sm sm:text-base`}>
          <span className={styles.title}>Total Agents</span>
          <span className={styles.number}>{agentCount}</span>
          <span className={styles.detail}>
            <Badge  style={{ width: "fit-content", marginTop:"3px", height:"20px", padding:"12px", background:"white"}}>
              <span className={agentChange > 0 ? styles.positive : styles.negative}>
                {Math.abs(agentChange).toFixed(1)}%
                {agentChange > 0 ? <FaArrowUp className="inline-block align-middle ml-1 text-green-500" size={14} /> : <FaArrowDown className="inline-block align-middle ml-1 text-red-500" size={14} />}
              </span>{" "}
            </Badge>
          </span>
        </div>
      </div>
      <div className={styles.container4}>
        <MdAddChart size={30} />
        <div className={`${styles.texts} text-sm sm:text-base`}>
          <span className={styles.title}>Total Leads</span>
          <span className={styles.number}>{leadCount}</span>
          <span className={styles.detail}>
            <Badge  style={{ width: "fit-content", marginTop:"3px", height:"20px", padding:"12px", background:"white"}}>
              <span className={leadChange > 0 ? styles.positive : styles.negative}>
                {Math.abs(leadChange).toFixed(1)}%
                {leadChange > 0 ? <FaArrowUp className="inline-block align-middle ml-1 text-green-500" size={14} /> : <FaArrowDown className="inline-block align-middle ml-1 text-red-500" size={14} />}
              </span>{" "}
            </Badge>
          </span>
        </div>
      </div>
    </>
  );
};

export default Card;
