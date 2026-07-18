"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import type { BudgetEntry } from "@/lib/types";

const COLORS = ["#1f6f54", "#c9a24b", "#8fbfab", "#e0c485"];

export function BudgetBarChart({ entries }: { entries: BudgetEntry[] }) {
  const data = entries.map((e) => ({
    name: e.side && e.side !== "Shared" ? `${e.category} (${e.side})` : e.category,
    Estimated: e.estimated,
    Actual: e.actual,
  }));

  return (
    <ResponsiveContainer width="100%" height={320}>
      <BarChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
        <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
        <XAxis dataKey="name" tick={{ fontSize: 12 }} interval={0} angle={-20} textAnchor="end" height={60} />
        <YAxis tick={{ fontSize: 12 }} />
        <Tooltip />
        <Legend />
        <Bar dataKey="Estimated" fill="#8fbfab" radius={[4, 4, 0, 0]} />
        <Bar dataKey="Actual" fill="#1f6f54" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function BudgetSplitChart({ entries }: { entries: BudgetEntry[] }) {
  const totalPaid = entries.reduce((sum, e) => sum + e.paid, 0);
  const totalRemaining = entries.reduce((sum, e) => sum + Math.max(e.actual - e.paid, 0), 0);
  const data = [
    { name: "Paid", value: totalPaid },
    { name: "Remaining", value: totalRemaining },
  ];

  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={60} outerRadius={100} paddingAngle={2}>
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}
