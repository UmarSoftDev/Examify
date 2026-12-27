import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import styles from "./Analytics.module.css";

const COLORS = {
  average: "#1d4ed8",
  highest: "#0f766e",
  lowest: "#b91c1c",
  pass: "#166534",
  fail: "#b91c1c",
  subject: "#1d4ed8",
  trend: "#1d4ed8",
};

const ChartFrame = ({ title, children, empty, emptyText }) => {
  return (
    <article className={styles.chartCard}>
      <h3 className={styles.cardTitle}>{title}</h3>
      {empty ? <p className={styles.emptyChart}>{emptyText}</p> : children}
    </article>
  );
};

export const ClassPerformanceChart = ({ stats }) => {
  const hasData = Boolean(stats && stats.resultCount > 0);
  const data = hasData
    ? [
        { name: "Average", value: stats.classAverage },
        { name: "Highest", value: stats.highestScore },
        { name: "Lowest", value: stats.lowestScore },
      ]
    : [];

  return (
    <ChartFrame
      title="Class performance"
      empty={!hasData}
      emptyText="No finalized results yet, so this chart is hidden to avoid misleading scores."
    >
      <div className={styles.chartBody}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="name" />
            <YAxis domain={[0, 100]} />
            <Tooltip formatter={(value) => [`${value}%`, "Percentage"]} />
            <Legend />
            <Bar dataKey="value" name="Percentage" radius={[6, 6, 0, 0]}>
              <Cell fill={COLORS.average} />
              <Cell fill={COLORS.highest} />
              <Cell fill={COLORS.lowest} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartFrame>
  );
};

export const PassFailChart = ({ stats }) => {
  const passed = stats?.passed || 0;
  const failed = stats?.failed || 0;
  const hasData = passed + failed > 0;
  const data = [
    { name: "Passed", value: passed },
    { name: "Failed", value: failed },
  ];

  return (
    <ChartFrame
      title="Pass / fail distribution"
      empty={!hasData}
      emptyText="Pass and fail counts appear after students have finalized results."
    >
      <div className={styles.chartBody}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={80}
              label
            >
              <Cell fill={COLORS.pass} />
              <Cell fill={COLORS.fail} />
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </ChartFrame>
  );
};

export const SubjectPerformanceChart = ({ subjects }) => {
  const data = (subjects || []).filter((item) => item.studentsEvaluated > 0);
  const hasData = data.length > 0;

  return (
    <ChartFrame
      title="Subject-wise average percentage"
      empty={!hasData}
      emptyText="Subject averages appear when at least one finalized result exists."
    >
      <div className={styles.chartBody}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="subject" />
            <YAxis domain={[0, 100]} />
            <Tooltip formatter={(value) => [`${value}%`, "Average"]} />
            <Legend />
            <Bar
              dataKey="averagePercentage"
              name="Average %"
              fill={COLORS.subject}
              radius={[6, 6, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartFrame>
  );
};

export const PerformanceTrendChart = ({ trend }) => {
  const data = (trend || []).map((item) => ({
    name: item.exam,
    percentage: item.percentage,
  }));
  const hasData = data.length > 0;

  return (
    <article className={`${styles.chartCard} ${styles.chartFull}`}>
      <h3 className={styles.cardTitle}>Individual performance trend</h3>
      {!hasData ? (
        <p className={styles.emptyChart}>
          A trend line appears after this student has at least one finalized exam result.
        </p>
      ) : (
        <div className={styles.chartBody}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" />
              <YAxis domain={[0, 100]} />
              <Tooltip formatter={(value) => [`${value}%`, "Percentage"]} />
              <Legend />
              <Line
                type="monotone"
                dataKey="percentage"
                name="Percentage"
                stroke={COLORS.trend}
                strokeWidth={2}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </article>
  );
};
