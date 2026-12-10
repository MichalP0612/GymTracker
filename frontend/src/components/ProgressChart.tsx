import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from "recharts";

interface ProgressChartProps {
    data: {
        date: string;
        estimatedOneRepMax: number;
    }[];
}

const shortDate = (value: string) =>
    new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

const longDate = (value: string) =>
    new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

function ProgressChart({ data }: ProgressChartProps) {
    const values = data.map((point) => point.estimatedOneRepMax);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const step = Math.max(5, Math.ceil((max - min) / 20) * 5);
    const bottom = Math.max(0, Math.floor(min / step) * step - step);
    const top = Math.ceil(max / step) * step + step;
    const ticks = Array.from(
        { length: Math.round((top - bottom) / step) + 1 },
        (_, i) => bottom + i * step
    );

    return (
        <div style={{ width: "100%", height: 350 }}>
            <ResponsiveContainer>
                <AreaChart data={data} margin={{ top: 10, right: 16, bottom: 0, left: 0 }}>

                    <CartesianGrid stroke="var(--border)" vertical={false} />

                    <XAxis
                        dataKey="date"
                        tickFormatter={shortDate}
                        tick={{ fill: "var(--muted)", fontSize: 11 }}
                        tickLine={false}
                        axisLine={false}
                        tickMargin={10}
                        minTickGap={24}
                        padding={{ left: 8, right: 8 }}
                    />

                    <YAxis
                        domain={[bottom, top]}
                        ticks={ticks}
                        tick={{ fill: "var(--muted)", fontSize: 11 }}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(value) => `${value} kg`}
                        width={56}
                    />

                    <Tooltip
                        cursor={{ stroke: "var(--muted)", strokeDasharray: "4 4" }}
                        contentStyle={{
                            background: "var(--surface)",
                            border: "1px solid var(--border)",
                            borderRadius: 8,
                            fontSize: 12
                        }}
                        labelStyle={{ color: "var(--muted)" }}
                        itemStyle={{ color: "var(--text)" }}
                        labelFormatter={(label) => longDate(String(label))}
                        formatter={(value) => [`${Number(value).toFixed(2)} kg`, "Estimated 1RM"]}
                    />

                    <Area
                        type="monotone"
                        dataKey="estimatedOneRepMax"
                        stroke="var(--accent)"
                        strokeWidth={2.5}
                        fill="url(#progressFill)"
                        dot={{ r: 4, fill: "var(--surface)", stroke: "var(--accent)", strokeWidth: 2 }}
                        activeDot={{ r: 6, fill: "var(--accent)", stroke: "var(--surface)", strokeWidth: 2 }}
                    />

                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}

export default ProgressChart;