"use client";
import apiFetch from "@/app/urlConfig/apiFetch";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { MdAdd, MdArrowOutward, MdOutlineHomeWork, MdOutlinePeople, MdOutlineSupportAgent, MdOutlineContactPage } from "react-icons/md";
import BASE_URL from "../urlConfig/urlConfig";
import UserDetailsPage from "./userdetails/page";

const ActivityChart = dynamic(() => import("./chart"), {
  ssr: false,
  loading: () => <p className="chart-status" role="status">Loading activity chart…</p>,
});

const metrics = [
  { key: "properties", label: "Properties", endpoint: "Product/ProductList", href: "/dashboard/products/productList", icon: MdOutlineHomeWork, color: "green" },
  { key: "leads", label: "Customer leads", endpoint: "Lead/leadList", href: "/dashboard/customerLead", icon: MdOutlineContactPage, color: "amber" },
  { key: "agents", label: "Agents", endpoint: "Agent/AgentsList", href: "/dashboard/agent/agentList", icon: MdOutlineSupportAgent, color: "blue" },
  { key: "users", label: "Users", endpoint: "User", href: "/dashboard/userdetails", icon: MdOutlinePeople, color: "violet" },
];

export default function Dashboard() {
  const [records, setRecords] = useState(null);
  const [year, setYear] = useState(() => new Date().getFullYear());

  useEffect(() => {
    const controller = new AbortController();
    Promise.all(metrics.map(async ({ key, endpoint }) => {
      try {
        const response = await apiFetch(`${BASE_URL}/${endpoint}`, { signal: controller.signal });
        const data = response.ok ? await response.json() : null;
        return [key, Array.isArray(data) ? data : null];
      } catch {
        return [key, null];
      }
    })).then((entries) => {
      if (!controller.signal.aborted) setRecords(Object.fromEntries(entries));
    });

    return () => controller.abort();
  }, []);

  const years = new Set([new Date().getFullYear()]);
  for (const data of [records?.properties, records?.leads]) {
    for (const { createdDate } of data ?? []) {
      const entryYear = createdDate && new Date(createdDate).getFullYear();
      if (entryYear) years.add(entryYear);
    }
  }

  return (
    <div className="overview">
      <header className="overview-heading">
        <div>
          <h1>Dashboard</h1>
          <p>Track your properties, leads, and team in one place.</p>
        </div>
        <Link href="/dashboard/products" className="primary-action"><MdAdd aria-hidden="true" /> Add property</Link>
      </header>

      <section className="metric-grid" aria-label="Real estate totals">
        {metrics.map(({ key, label, href, icon: Icon, color }) => (
          <Link href={href} className="metric-card" key={key}>
            <span className={`metric-icon metric-${color}`}><Icon aria-hidden="true" /></span>
            <MdArrowOutward className="metric-arrow" aria-hidden="true" />
            <h2>{label}</h2>
            <strong>{records ? records[key]?.length.toLocaleString() ?? "—" : "…"}</strong>
            <small>{records && !records[key] ? "Unavailable" : "Total records"}</small>
          </Link>
        ))}
      </section>

      <section className="dashboard-panel" aria-labelledby="activity-heading">
        <header className="panel-heading">
          <div><h2 id="activity-heading">Property and lead activity</h2><p>New records by month</p></div>
          <select aria-label="Activity year" value={year} onChange={(event) => setYear(Number(event.target.value))}>
            {[...years].sort((a, b) => b - a).map((option) => <option key={option}>{option}</option>)}
          </select>
        </header>
        {!records ? <p className="chart-status" role="status">Loading activity…</p> :
          records.properties || records.leads ? (
            <>
              <ActivityChart properties={records.properties} leads={records.leads} year={year} />
              {(!records.properties || !records.leads) && <p className="chart-note">{records.properties ? "Customer lead" : "Property"} activity is unavailable.</p>}
            </>
          ) :
          <p className="chart-status">Activity is unavailable.</p>}
      </section>

      <section className="dashboard-panel" aria-labelledby="users-heading">
        <header className="panel-heading">
          <h2 id="users-heading">Registered users</h2>
          <Link className="panel-link" href="/dashboard/userdetails">View users <MdArrowOutward aria-hidden="true" /></Link>
        </header>
        <UserDetailsPage />
      </section>
    </div>
  );
}
