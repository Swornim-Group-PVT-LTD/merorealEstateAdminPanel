"use client";

import { useContext } from "react";
import { SearchContext } from "@/app/dashboard/SearchContext";
import { Pagination as FlowbitePagination, Table as FlowbiteTable } from "flowbite-react";
import { MdUnfoldMore } from "react-icons/md";

const tableTheme = { root: { shadow: "hidden" } };

function Table({ label, resultCount, children }) {
  const { searchQuery, setSearchQuery } = useContext(SearchContext);
  const filtered = Boolean(searchQuery);

  return (
    <>
      {resultCount !== undefined && (
        <div className="admin-table-summary">
          <span role="status">
            Showing {resultCount} {filtered ? "filtered " : ""}{resultCount === 1 ? "result" : "results"}
          </span>
          {filtered && <button type="button" onClick={() => setSearchQuery("")}>Show All</button>}
        </div>
      )}
      <div className="admin-table-scroll" role="region" aria-label={label} tabIndex={0}>
        <FlowbiteTable theme={tableTheme} aria-label={label}>
          {children}
        </FlowbiteTable>
      </div>
    </>
  );
}

function HeadCell({ onClick, children, ...props }) {
  return (
    <FlowbiteTable.HeadCell scope="col" {...props}>
      {onClick ? (
        <button className="admin-table-sort" type="button" onClick={onClick}>
          {children}
          <MdUnfoldMore aria-hidden="true" />
        </button>
      ) : children}
    </FlowbiteTable.HeadCell>
  );
}

Table.Head = FlowbiteTable.Head;
Table.Body = FlowbiteTable.Body;
Table.Row = FlowbiteTable.Row;
Table.Cell = FlowbiteTable.Cell;
Table.HeadCell = HeadCell;

export function Pagination({ totalPages, ...props }) {
  if (totalPages <= 1) return null;
  return <FlowbitePagination className="admin-pagination" aria-label="Table pages" totalPages={totalPages} {...props} />;
}

export default Table;
