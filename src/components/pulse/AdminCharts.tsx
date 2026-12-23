import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card } from "./Card";

const axis = { stroke: "var(--muted-foreground)", fontSize: 11 };
const tip = {
  contentStyle: {
    background: "var(--card)",
    border: "1px solid var(--border)",
    borderRadius: 12,
    color: "var(--foreground)",
  },
};

function ChartCard({ title, children }: { title: string; children: React.ReactElement }) {
  return (
    <Card>
      <h3 className="mb-3 font-display text-base font-bold">{title}</h3>
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          {children}
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

export function BarCard({
  title,
  data,
}: {
  title: string;
  data: { name: string; count: number }[];
}) {
  return (
    <ChartCard title={title}>
      <BarChart data={data} layout="vertical" margin={{ left: 8, right: 8 }}>
        <CartesianGrid stroke="var(--border)" horizontal={false} />
        <XAxis type="number" allowDecimals={false} {...axis} />
        <YAxis type="category" dataKey="name" width={110} {...axis} />
        <Tooltip {...tip} cursor={{ fill: "var(--secondary)" }} />
        <Bar dataKey="count" fill="var(--primary)" radius={[0, 6, 6, 0]} />
      </BarChart>
    </ChartCard>
  );
}

export function LineCard({
  title,
  data,
}: {
  title: string;
  data: { day: string; count: number }[];
}) {
  return (
    <ChartCard title={title}>
      <LineChart data={data} margin={{ left: -16, right: 8 }}>
        <CartesianGrid stroke="var(--border)" vertical={false} />
        <XAxis dataKey="day" {...axis} />
        <YAxis allowDecimals={false} {...axis} />
        <Tooltip {...tip} />
        <Line
          type="monotone"
          dataKey="count"
          stroke="var(--teal)"
          strokeWidth={2.5}
          dot={{ r: 3 }}
          isAnimationActive={false}
        />
      </LineChart>
    </ChartCard>
  );
}
