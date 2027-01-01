import { useEffect, useState } from "react";
import {
  LayoutDashboard, Database, ChartNoAxesCombined, BrainCircuit, Bot,
  Bike, Clock3, CalendarDays, TrendingUp, RefreshCw, AlertCircle, Download,
  Search, ChevronLeft, ChevronRight, ArrowUpDown, Send, Sparkles,
  Activity, FileText
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  BarChart, Bar, LineChart, Line
} from "recharts";
import {
  getHealth, getSummary, getHourlyDemand, getWeekdayDemand, getMonthlyDemand,
  getSeasonDemand, getWeatherDemand, getHeatmap, getWorkingdayDemand,
  getTemperatureDemand, getHumidityDemand, getMonthlySeasonDemand,
  getCorrelation, getInsights, getRecords, predictDemand, askAssistant
} from "./services/api";
import "./index.css";
import "./App.css";
import LandingPage from "./LandingPage";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const NAV = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "explore", label: "Explore Data", icon: Database },
  { id: "insights", label: "Demand Insights", icon: ChartNoAxesCombined },
  { id: "predict", label: "Prediction Studio", icon: BrainCircuit },
  { id: "assistant", label: "AI Assistant", icon: Bot, tag: "RAG" },
];

const COLORS = {
  blue: "var(--chart-primary)",
  mid: "var(--chart-secondary)",
  warm: "var(--chart-highlight)",
  grid: "var(--chart-grid)",
  axis: "var(--chart-axis)",
  text: "var(--text)"
};

const TOOLTIP = {
  background: "var(--panel2)",
  border: "1px solid var(--border)",
  borderRadius: 9,
  color: "var(--text)"
};

const SEASONS = [
  { value: "", label: "All seasons" },
  { value: 1, label: "Spring" },
  { value: 2, label: "Summer" },
  { value: 3, label: "Fall" },
  { value: 4, label: "Winter" }
];

const WEATHER = [
  { value: "", label: "All weather" },
  { value: 1, label: "Clear" },
  { value: 2, label: "Mist / Cloudy" },
  { value: 3, label: "Light rain / snow" },
  { value: 4, label: "Heavy rain" }
];

const fmt = (v) =>
  Number(v || 0).toLocaleString("en-US", { maximumFractionDigits: 0 });

const fmt2 = (v) =>
  Number(v || 0).toLocaleString("en-US", { maximumFractionDigits: 2 });

const formatDate = (value) => {
  if (!value) return "Unavailable";

  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return String(value).slice(0, 10);
  }

  return date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
};

/*
  The weekday endpoint provides average demand for individual days.
  We combine Monday-Friday into Weekday and Saturday-Sunday into Weekend.

  This is deliberately separate from the workingday endpoint because
  non-working days can also include public holidays.
*/
function getWeekdayWeekendComparison(weekdays = []) {
  const dayNames = {
    monday: "weekday",
    tuesday: "weekday",
    wednesday: "weekday",
    thursday: "weekday",
    friday: "weekday",
    saturday: "weekend",
    sunday: "weekend"
  };

  const numericDays = {
    0: "weekday",
    1: "weekday",
    2: "weekday",
    3: "weekday",
    4: "weekday",
    5: "weekend",
    6: "weekend"
  };

  const groups = {
    Weekday: [],
    Weekend: []
  };

  weekdays.forEach((item) => {
    const rawDay = item.day ?? item.weekday ?? item.day_name;
    const day = String(rawDay ?? "").trim().toLowerCase();

    let group = dayNames[day];

    if (!group && day !== "") {
      const numericDay = Number(day);
      if (Number.isInteger(numericDay)) {
        group = numericDays[numericDay];
      }
    }

    if (!group) return;

    const value = Number(item.count ?? item.mean ?? item.average ?? 0);

    if (Number.isFinite(value)) {
      groups[group === "weekday" ? "Weekday" : "Weekend"].push(value);
    }
  });

  return ["Weekday", "Weekend"]
    .filter((name) => groups[name].length > 0)
    .map((name) => ({
      day_type: name,
      count: groups[name].reduce((total, value) => total + value, 0) /
        groups[name].length
    }));
}

function SectionTitle({ eyebrow, title, description, action }) {
  return (
    <div className="section-title">
      <div>
        <div className="eyebrow">
          <span className="eyebrow-line" />
          {eyebrow}
        </div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}

function Panel({ title, subtitle, tag, children, className = "" }) {
  return (
    <section className={`panel ${className}`}>
      <div className="panel-head">
        <div>
          <h3>{title}</h3>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {tag && <span className="panel-tag">{tag}</span>}
      </div>
      {children}
    </section>
  );
}

function Stat({ label, value, detail, icon: Icon }) {
  return (
    <article className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <span className="stat-icon"><Icon size={16} /></span>
      </div>
      <strong>{value}</strong>
      <p>{detail}</p>
    </article>
  );
}

function Loading() {
  return (
    <div className="loading-state">
      <span className="loading-orbit" />
      <p>Loading live project data…</p>
    </div>
  );
}

function ErrorBox({ message, retry }) {
  return (
    <div className="error-panel">
      <AlertCircle />
      <div>
        <b>Something couldn't load</b>
        <p>{message}</p>
        {retry && (
          <button className="button secondary" onClick={retry}>
            Try again
          </button>
        )}
      </div>
    </div>
  );
}

function Select({ label, value, onChange, options }) {
  return (
    <label className="field">
      <span>{label}</span>
      <select value={value} onChange={e => onChange(e.target.value)}>
        {options.map(o => (
          <option key={`${o.value}`} value={o.value}>{o.label}</option>
        ))}
      </select>
    </label>
  );
}

function Metric({ label, value, suffix = "" }) {
  return (
    <div className="insight-metric">
      <span>{label}</span>
      <strong>{value}{suffix}</strong>
    </div>
  );
}

function Overview({ data, onRefresh, health }) {
  if (data.loading) return <Loading />;
  if (data.error) return <ErrorBox message={data.error} retry={onRefresh} />;

  const { summary, hourly, weekdays, monthly } = data;

  const monthlyData = monthly.map(x => ({
    ...x,
    label: `${String(x.month).padStart(2, "0")}/${String(x.year).slice(-2)}`
  }));

  const dateStart = summary.date_coverage?.start;
  const dateEnd = summary.date_coverage?.end;

  return (
    <>
      <header className="masthead">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" />
            MOBILITY INTELLIGENCE / 01
          </div>
          <h1>Reading the rhythm<br /><em>of bicycle demand.</em></h1>
          <p>A closer look at when, how and under what conditions people ride.</p>
        </div>

        <div className="masthead-right">
          <span className="connection">
            <i className="status-dot" />
            {health ? "API CONNECTED" : "CHECKING API"}
          </span>
          <button className="button secondary" onClick={onRefresh}>
            <RefreshCw size={14} /> Refresh data
          </button>
        </div>

        <div className="masthead-mark">CC<div /></div>
      </header>

      <div className="section-kicker"><span>01</span> THE BIG PICTURE</div>

      <div className="stats-grid">
        <Stat label="Total rentals" value={fmt(summary.total_rentals)}
          detail="Recorded across the dataset" icon={Bike} />
        <Stat label="Average / hour" value={fmt2(summary.average_hourly_rentals)}
          detail="Typical hourly rental volume" icon={Activity} />
        <Stat label="Average / day" value={fmt2(summary.average_daily_rentals)}
          detail="Typical daily rental volume" icon={CalendarDays} />
        <Stat label="Peak hour" value={summary.peak_hour_label}
          detail="Highest average hourly demand" icon={Clock3} />
      </div>

      <Panel
        title="Dataset coverage"
        subtitle="The historical period represented in the analysed dataset."
        tag="DATE RANGE"
        className="date-coverage-panel"
      >
        <div className="date-coverage-content">
          <div className="date-coverage-item">
            <span>FIRST OBSERVATION</span>
            <strong>{formatDate(dateStart)}</strong>
          </div>

          <div className="date-coverage-divider" />

          <div className="date-coverage-item">
            <span>LAST OBSERVATION</span>
            <strong>{formatDate(dateEnd)}</strong>
          </div>
        </div>
      </Panel>

      <div className="overview-grid">
        <div className="overview-intro">
          <div className="section-kicker"><span>02</span> WHEN PEOPLE RIDE</div>
          <h2>Demand has<br /><em>a daily pulse.</em></h2>
          <p>
            Average rentals by hour reveal the shape of a typical day,
            from quiet hours to the busiest commute periods.
          </p>
          <div className="season-callout">
            <TrendingUp size={17} />
            <div>
              <small>HIGHEST-DEMAND SEASON</small>
              <b>{summary.highest_demand_season}</b>
            </div>
          </div>
        </div>

        <Panel title="The 24-hour demand curve"
          subtitle="Average bicycle rentals at each hour of the day"
          tag="HOURLY PROFILE" className="hero-panel">
          <Chart data={hourly} x="hour" y="count" type="area"
            xFormat={v => `${v}:00`} />
        </Panel>
      </div>

      <div className="two-col">
        <Panel title="The week, in motion"
          subtitle="Average rentals across days of the week" tag="WEEKLY PATTERN">
          <Chart data={weekdays} x="day" y="count" type="bar" />
        </Panel>

        <Panel title="The longer view"
          subtitle="Average hourly rentals by month" tag="MONTHLY TREND">
          <Chart data={monthlyData} x="label" y="count" type="line" interval={2} />
        </Panel>
      </div>
    </>
  );
}

function Chart({ data = [], x, y, type = "bar", xFormat, interval = 0, height = 260 }) {
  const common = (
    <>
      <CartesianGrid stroke={COLORS.grid} strokeDasharray="2 6" vertical={false} />
      <XAxis dataKey={x} axisLine={false} tickLine={false}
        tick={{ fill: COLORS.axis, fontSize: 10 }}
        tickFormatter={xFormat} interval={interval} dy={8} />
      <YAxis axisLine={false} tickLine={false}
        tick={{ fill: COLORS.axis, fontSize: 10 }} width={42} />
      <Tooltip contentStyle={TOOLTIP}
        formatter={v => [fmt2(v), "Average rentals"]} />
    </>
  );

  return (
    <div className="chart-wrap">
      <ResponsiveContainer width="100%" height={height}>
        {type === "bar" ? (
          <BarChart data={data} margin={{ top: 8, right: 8, left: -15, bottom: 0 }}>
            {common}
            <Bar dataKey={y} fill={COLORS.mid}
              radius={[4, 4, 0, 0]} maxBarSize={36} />
          </BarChart>
        ) : type === "line" ? (
          <LineChart data={data} margin={{ top: 8, right: 8, left: -15, bottom: 0 }}>
            {common}
            <Line dataKey={y} type="monotone" stroke={COLORS.warm}
              strokeWidth={2.2} dot={false}
              activeDot={{ r: 4, fill: COLORS.warm }} />
          </LineChart>
        ) : (
          <AreaChart data={data} margin={{ top: 8, right: 8, left: -15, bottom: 0 }}>
            <defs>
              <linearGradient id="blueFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={COLORS.blue} stopOpacity={0.34} />
                <stop offset="95%" stopColor={COLORS.blue} stopOpacity={0.01} />
              </linearGradient>
            </defs>
            {common}
            <Area dataKey={y} type="monotone" stroke={COLORS.blue}
              strokeWidth={2.5} fill="url(#blueFill)"
              activeDot={{ r: 5, fill: COLORS.warm }} />
          </AreaChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}

function Explore() {
  const [filters, setFilters] = useState({
    date_from: "",
    date_to: "",
    year: "",
    season: "",
    weather: "",
    workingday: "",
    search: "",
    sort_by: "datetime",
    sort_order: "desc",
    limit: 25,
    offset: 0
  });

  const [result, setResult] = useState({
    records: [],
    total: 0
  });

  const [dateCoverage, setDateCoverage] = useState({
    start: "",
    end: ""
  });

  const [years, setYears] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [dateError, setDateError] = useState("");

  const load = async (next = filters) => {
    setLoading(true);
    setError("");

    try {
      const params = Object.fromEntries(
        Object.entries(next).filter(
          ([key, value]) => value !== "" && value !== null
        )
      );

      delete params.year;

      if (next.year) {
        const yearStart = `${next.year}-01-01`;
        const yearEnd = `${next.year}-12-31`;

        params.date_from = next.date_from || yearStart;
        params.date_to = next.date_to || yearEnd;
      }

      const { data } = await getRecords(params);

      setResult({
        records: Array.isArray(data.records) ? data.records : [],
        total: Number(data.total) || 0
      });
    } catch (e) {
      setError(
        e.response?.data?.detail ||
        "Could not retrieve records."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initialize = async () => {
      try {
        const { data } = await getSummary();

        const start = data.date_coverage?.start || "";
        const end = data.date_coverage?.end || "";

        const startDate = start.slice(0, 10);
        const endDate = end.slice(0, 10);

        setDateCoverage({
          start: startDate,
          end: endDate
        });

        if (startDate && endDate) {
          const firstYear = Number(startDate.slice(0, 4));
          const lastYear = Number(endDate.slice(0, 4));

          const availableYears = [];

          for (let year = firstYear; year <= lastYear; year++) {
            availableYears.push(year);
          }

          setYears(availableYears);
        }
      } catch (e) {
        setError(
          e.response?.data?.detail ||
          "Could not retrieve dataset information."
        );
      }

      await load({
        date_from: "",
        date_to: "",
        year: "",
        season: "",
        weather: "",
        workingday: "",
        search: "",
        sort_by: "datetime",
        sort_order: "desc",
        limit: 25,
        offset: 0
      });
    };

    initialize();
  }, []);

  const update = (key, value) => {
    setFilters(previous => ({
      ...previous,
      [key]: value,
      offset: 0
    }));

    setDateError("");
  };

  const validateDates = () => {
    if (
      filters.date_from &&
      filters.date_to &&
      filters.date_from > filters.date_to
    ) {
      setDateError("The start date cannot be later than the end date.");
      return false;
    }

    if (
      filters.date_from &&
      dateCoverage.start &&
      filters.date_from < dateCoverage.start
    ) {
      setDateError("Start date is outside the dataset.");
      return false;
    }

    if (
      filters.date_to &&
      dateCoverage.end &&
      filters.date_to > dateCoverage.end
    ) {
      setDateError("End date is outside the dataset.");
      return false;
    }

    if (
      filters.year &&
      (
        (filters.date_from && filters.date_from.slice(0, 4) !== filters.year) ||
        (filters.date_to && filters.date_to.slice(0, 4) !== filters.year)
      )
    ) {
      setDateError("The selected dates must belong to the selected year.");
      return false;
    }

    return true;
  };

  const applyFilters = () => {
    if (!validateDates()) return;
    load(filters);
  };

  const sort = key => {
    const next = {
      ...filters,
      sort_by: key,
      sort_order:
        filters.sort_by === key && filters.sort_order === "asc"
          ? "desc"
          : "asc",
      offset: 0
    };

    setFilters(next);
    load(next);
  };

  const reset = () => {
    const clean = {
      date_from: "",
      date_to: "",
      year: "",
      season: "",
      weather: "",
      workingday: "",
      search: "",
      sort_by: "datetime",
      sort_order: "desc",
      limit: 25,
      offset: 0
    };

    setFilters(clean);
    setDateError("");
    load(clean);
  };

  const exportCsv = () => {
    if (!result.records.length) return;

    const columns = Object.keys(result.records[0]);

    const csv = [
      columns.join(","),
      ...result.records.map(row =>
        columns.map(column =>
          JSON.stringify(row[column] ?? "")
        ).join(",")
      )
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "campuscycle_filtered_records.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const pages = Math.max(1, Math.ceil(result.total / filters.limit));
  const page = Math.floor(filters.offset / filters.limit) + 1;

  const changePage = offset => {
    const next = { ...filters, offset };
    setFilters(next);
    load(next);
  };

  return (
    <>
      <SectionTitle
        eyebrow="DATA EXPLORER / 02"
        title="Explore the observations."
        description="Search, filter, sort and export historical bicycle rental records."
        action={
          <button
            className="button secondary"
            onClick={exportCsv}
            disabled={!result.records.length}
          >
            <Download size={15} />
            Export current page
          </button>
        }
      />

      <Panel
        title="Filter the dataset"
        subtitle={`Dataset coverage: ${formatDate(dateCoverage.start)} — ${formatDate(dateCoverage.end)}. Explore observations within this period.`}
        tag={`${fmt(result.total)} MATCHING RECORDS`}
      >
        <div className="filters-grid">
          <Select
            label="Year"
            value={filters.year}
            onChange={value => {
              setFilters(previous => ({
                ...previous,
                year: value,
                date_from: "",
                date_to: "",
                offset: 0
              }));
              setDateError("");
            }}
            options={[
              { value: "", label: "All years" },
              ...years.map(year => ({
                value: String(year),
                label: String(year)
              }))
            ]}
          />

          <label className="field">
            <span>From date</span>
            <input
              type="date"
              value={filters.date_from}
              min={dateCoverage.start || undefined}
              max={dateCoverage.end || undefined}
              onChange={e => update("date_from", e.target.value)}
            />
          </label>

          <label className="field">
            <span>To date</span>
            <input
              type="date"
              value={filters.date_to}
              min={dateCoverage.start || undefined}
              max={dateCoverage.end || undefined}
              onChange={e => update("date_to", e.target.value)}
            />
          </label>

          <Select
            label="Season"
            value={filters.season}
            onChange={value => update("season", value)}
            options={SEASONS}
          />

          <Select
            label="Weather"
            value={filters.weather}
            onChange={value => update("weather", value)}
            options={WEATHER}
          />

          <Select
            label="Day type"
            value={filters.workingday}
            onChange={value => update("workingday", value)}
            options={[
              { value: "", label: "All days" },
              { value: 1, label: "Working day" },
              { value: 0, label: "Non-working day" }
            ]}
          />

          <label className="field search-field">
            <span>Search timestamp</span>
            <div className="input-icon">
              <Search size={15} />
              <input
                placeholder="e.g. 2012-08"
                value={filters.search}
                onChange={e => update("search", e.target.value)}
              />
            </div>
          </label>
        </div>

        {dateError && (
          <div className="chat-error">{dateError}</div>
        )}

        <div className="filter-actions">
          <button
            className="button primary"
            onClick={applyFilters}
            disabled={loading}
          >
            Apply filters
          </button>

          <button
            className="button secondary"
            onClick={reset}
            disabled={loading}
          >
            <RefreshCw size={14} />
            Reset
          </button>
        </div>
      </Panel>

      <Panel
        title="Hourly rental records"
        subtitle="Select a column heading to change sorting."
        tag={`PAGE ${page} / ${pages}`}
      >
        {error && <ErrorBox message={error} />}

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                {[
                  ["datetime", "Timestamp"],
                  ["season", "Season"],
                  ["weather", "Weather"],
                  ["temp", "Temp °C"],
                  ["humidity", "Humidity"],
                  ["windspeed", "Wind speed"],
                  ["count", "Rentals"]
                ].map(([key, label]) => (
                  <th key={key}>
                    <button
                      className="sort-button"
                      onClick={() => sort(key)}
                    >
                      {label}
                      <ArrowUpDown size={12} />
                    </button>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="table-message">
                    Loading records…
                  </td>
                </tr>
              ) : result.records.length === 0 ? (
                <tr>
                  <td colSpan="7" className="table-message">
                    No records match the selected filters.
                    Try changing your filters or resetting them.
                  </td>
                </tr>
              ) : (
                result.records.map((record, index) => (
                  <tr key={`${record.datetime}-${index}`}>
                    <td>
                      {String(record.datetime).replace("T", " ").slice(0, 16)}
                    </td>
                    <td>
                      {SEASONS.find(
                        season => Number(season.value) === record.season
                      )?.label || record.season}
                    </td>
                    <td>
                      {WEATHER.find(
                        weather => Number(weather.value) === record.weather
                      )?.label || record.weather}
                    </td>
                    <td>{fmt2(record.temp)}</td>
                    <td>{record.humidity}%</td>
                    <td>{fmt2(record.windspeed)}</td>
                    <td className="table-number">{fmt(record.count)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="pagination">
          <span>
            Showing {result.records.length ? filters.offset + 1 : 0}–
            {filters.offset + result.records.length} of {fmt(result.total)}
          </span>

          <div>
            <button
              disabled={page <= 1 || loading}
              onClick={() =>
                changePage(Math.max(0, filters.offset - filters.limit))
              }
            >
              <ChevronLeft size={16} />
            </button>

            <b>{page}</b>

            <button
              disabled={page >= pages || loading}
              onClick={() =>
                changePage(filters.offset + filters.limit)
              }
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </Panel>
    </>
  );
}

function Heatmap({ data }) {
  if (!data?.values) {
    return <div className="empty-state">Heatmap data is unavailable.</div>;
  }

  const values = data.values.flat();
  const max = Math.max(...values, 1);
  const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return (
    <div className="heatmap-wrap">
      <div className="heatmap-grid">
        <div className="heatmap-days">
          {dayNames.map(d => <span key={d}>{d}</span>)}
        </div>

        <div className="heatmap-cells">
          {data.values.map((row, i) => (
            <div className="heatmap-row" key={i}>
              {row.map((v, j) => (
                <div key={j} className="heat-cell"
                  title={`${dayNames[i]} ${j}:00 · ${fmt2(v)} average rentals`}
                  style={{
                    background: `color-mix(in srgb, var(--chart-primary) ${Math.round((0.07 + 0.88 * (v / max)) * 100)}%, var(--panel2))`
                  }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="heatmap-hours">
        <span>00:00</span><span>06:00</span><span>12:00</span>
        <span>18:00</span><span>23:00</span>
      </div>

      <div className="heatmap-legend">
        <span>Lower demand</span><i /><i /><i /><i />
        <span>Higher demand</span>
      </div>
    </div>
  );
}

function Insights() {
  const [all, setAll] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    season: "", weather: "", workingday: "", month: ""
  });
  const [insight, setInsight] = useState(null);
  const [insightLoading, setInsightLoading] = useState(false);

  const set = (k, v) => setFilters(p => ({ ...p, [k]: v }));

  useEffect(() => {
    (async () => {
      try {
        const [
          hourly, weekdays, season, weather, working,
          heat, temp, humid, monthlySeason, corr
        ] = await Promise.all([
          getHourlyDemand(), getWeekdayDemand(), getSeasonDemand(),
          getWeatherDemand(), getWorkingdayDemand(), getHeatmap(),
          getTemperatureDemand(), getHumidityDemand(),
          getMonthlySeasonDemand(), getCorrelation()
        ]);

        setAll({
          hourly: hourly.data,
          weekdays: weekdays.data,
          season: season.data,
          weather: weather.data,
          working: working.data,
          heat: heat.data,
          temp: temp.data,
          humid: humid.data,
          monthlySeason: monthlySeason.data,
          corr: corr.data
        });
      } catch (e) {
        setError(e.response?.data?.detail || "Analytics could not be loaded.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const runInsight = async () => {
    setInsightLoading(true);

    try {
      const params = Object.fromEntries(
        Object.entries(filters).filter(([k, v]) => v !== "")
      );
      const { data } = await getInsights(params);
      setInsight(data);
    } catch (e) {
      setError(e.response?.data?.detail || "Could not calculate filtered insights.");
    } finally {
      setInsightLoading(false);
    }
  };

  if (loading) return <Loading />;
  if (error && !all) return <ErrorBox message={error} />;

  const corrRows = all.corr.labels.map((label, i) => ({
    label,
    ...Object.fromEntries(
      all.corr.labels.map((other, j) => [other, all.corr.values[i][j]])
    )
  }));

  const weekdayWeekendData = getWeekdayWeekendComparison(all.weekdays);

  return (
    <>
      <SectionTitle eyebrow="DEMAND INTELLIGENCE / 03"
        title="Find the patterns behind demand."
        description="Compare time, season, weather and environmental conditions. The heatmap reveals the weekly rhythm at a glance."
      />

      <Panel title="Demand scenario filters"
        subtitle="Generate live descriptive insights from a filtered subset of the dataset."
        tag="INTERACTIVE ANALYSIS">
        <div className="filters-grid compact">
          <Select label="Season" value={filters.season}
            onChange={v => set("season", v)} options={SEASONS} />

          <Select label="Weather" value={filters.weather}
            onChange={v => set("weather", v)} options={WEATHER} />

          <Select label="Day type" value={filters.workingday}
            onChange={v => set("workingday", v)}
            options={[
              { value: "", label: "All days" },
              { value: 1, label: "Working day" },
              { value: 0, label: "Non-working day" }
            ]}
          />

          <Select label="Month" value={filters.month}
            onChange={v => set("month", v)}
            options={[
              { value: "", label: "All months" },
              ...Array.from({ length: 12 }, (_, i) => ({
                value: i + 1,
                label: new Date(2000, i, 1).toLocaleString("en", { month: "long" })
              }))
            ]}
          />
        </div>

        <div className="filter-actions">
          <button className="button primary" onClick={runInsight}
            disabled={insightLoading}>
            {insightLoading ? "Calculating…" : "Calculate filtered insights"}
          </button>

          <button className="button secondary" onClick={() => {
            setFilters({ season: "", weather: "", workingday: "", month: "" });
            setInsight(null);
          }}>
            Clear
          </button>
        </div>

        {insight && (
          <div className="insight-results">
            {insight.records === 0 ? (
              <p>{insight.message}</p>
            ) : (
              <>
                <Metric label="Matching observations" value={fmt(insight.records)} />
                <Metric label="Mean rentals / hour" value={fmt2(insight.average_hourly_rentals)} />
                <Metric label="Median rentals / hour" value={fmt2(insight.median_hourly_rentals)} />
                <Metric label="Peak hour" value={`${String(insight.peak_hour).padStart(2, "0")}:00`} />
                <Metric label="Highest average weekday" value={insight.top_weekday} />
              </>
            )}
          </div>
        )}
      </Panel>

      <Panel title="The weekly demand fingerprint"
        subtitle="Mean hourly rentals by weekday and hour. Hover over a cell for its value."
        tag="HOUR × WEEKDAY HEATMAP">
        <Heatmap data={all.heat} />
      </Panel>

      <div className="two-col">
        <Panel
          title="Weekdays vs weekends"
          subtitle="Comparison of average hourly rentals across Monday-Friday and Saturday-Sunday."
          tag="WEEKEND COMPARISON"
        >
          {weekdayWeekendData.length > 0 ? (
            <Chart
              data={weekdayWeekendData}
              x="day_type"
              y="count"
              type="bar"
            />
          ) : (
            <div className="empty-state">
              Weekday and weekend comparison is unavailable. Check the format
              returned by the weekday analytics endpoint.
            </div>
          )}
        </Panel>

        <Panel title="Working and non-working days"
          subtitle="Average hourly rentals by day type" tag="DAY TYPE">
          <Chart data={all.working} x="day_type" y="count" type="bar" />
        </Panel>
      </div>

      <div className="two-col">
        <Panel title="Demand by season"
          subtitle="Mean hourly rentals by season" tag="SEASON">
          <Chart data={all.season} x="season_name" y="mean" type="bar" />
        </Panel>

        <Panel title="Weather and demand"
          subtitle="Mean hourly rentals by recorded weather category" tag="WEATHER">
          <Chart data={all.weather} x="weather_name" y="mean" type="bar" />
        </Panel>
      </div>

      <div className="two-col">
        <Panel title="Temperature relationship"
          subtitle="Average rentals across temperature bands" tag="TEMPERATURE">
          <Chart data={all.temp} x="temperature_group" y="count" type="bar" />
        </Panel>

        <Panel title="Humidity relationship"
          subtitle="Average rentals across humidity bands" tag="HUMIDITY">
          <Chart data={all.humid} x="humidity_group" y="count" type="bar" />
        </Panel>
      </div>

      <Panel title="Monthly seasonal trend"
        subtitle="Seasonal average demand over the observed months" tag="MONTH × SEASON">
        <Chart
          data={all.monthlySeason.map(x => ({
            ...x,
            label: `${String(x.month).padStart(2, "0")}/${String(x.year).slice(-2)} · S${x.season}`
          }))}
          x="label" y="count" type="line" interval={3}
        />
      </Panel>

      <Panel title="Correlation matrix"
        subtitle="Pearson correlation between numerical variables. Correlation does not imply causation."
        tag="RELATIONSHIPS">
        <div className="table-scroll">
          <table className="correlation-table">
            <thead>
              <tr>
                <th>Variable</th>
                {all.corr.labels.map(x => <th key={x}>{x}</th>)}
              </tr>
            </thead>

            <tbody>
              {corrRows.map(row => (
                <tr key={row.label}>
                  <th>{row.label}</th>
                  {all.corr.labels.map(x => (
                    <td key={x}
                      style={{
                        background: `color-mix(in srgb, var(${row[x] < 0 ? "--chart-highlight" : "--accent"}) ${Math.round(Math.abs(row[x]) * 60)}%, var(--panel2))`
                      }}>
                      {row[x].toFixed(2)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="note">
          Note: `casual` and `registered` are components of `count`;
          their high correlation is expected and they are excluded from
          the prediction model to prevent target leakage.
        </p>
      </Panel>
    </>
  );
}

function Prediction() {
  const [form, setForm] = useState({
    datetime: "2012-08-06T08:00",
    season: "3",
    holiday: "0",
    workingday: "1",
    weather: "1",
    temp: "25",
    atemp: "28",
    humidity: "60",
    windspeed: "10"
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const change = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const submit = async e => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const payload = {
        ...form,
        season: +form.season,
        holiday: +form.holiday,
        workingday: +form.workingday,
        weather: +form.weather,
        temp: +form.temp,
        atemp: +form.atemp,
        humidity: +form.humidity,
        windspeed: +form.windspeed
      };

      const { data } = await predictDemand(payload);
      setResult(data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Prediction request failed. Check the input values and API connection."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SectionTitle eyebrow="PREDICTIVE MODEL / 04"
        title="Estimate an hour of demand."
        description="Change the conditions and send them to the trained Linear Regression model. Results are estimates, not live availability."
      />

      <div className="prediction-layout">
        <Panel title="Build a scenario"
          subtitle="Provide the timestamp and conditions for the hour you want to estimate."
          tag="MODEL INPUT">
          <form onSubmit={submit} className="prediction-form">
            <label className="field full">
              <span>Observation date and time</span>
              <input type="datetime-local" value={form.datetime}
                onChange={e => change("datetime", e.target.value)} required />
            </label>

            <Select label="Season" value={form.season}
              onChange={v => change("season", v)}
              options={SEASONS.filter(x => x.value !== "")} />

            <Select label="Weather" value={form.weather}
              onChange={v => change("weather", v)}
              options={WEATHER.filter(x => x.value !== "")} />

            <Select label="Holiday" value={form.holiday}
              onChange={v => change("holiday", v)}
              options={[
                { value: 0, label: "No" },
                { value: 1, label: "Yes" }
              ]}
            />

            <Select label="Working day" value={form.workingday}
              onChange={v => change("workingday", v)}
              options={[
                { value: 1, label: "Yes" },
                { value: 0, label: "No" }
              ]}
            />

            <label className="field">
              <span>Temperature (°C)</span>
              <input type="number" min="0" max="50" step="0.1"
                value={form.temp} onChange={e => change("temp", e.target.value)} required />
            </label>

            <label className="field">
              <span>Feels-like (°C)</span>
              <input type="number" min="0" max="60" step="0.1"
                value={form.atemp} onChange={e => change("atemp", e.target.value)} required />
            </label>

            <label className="field">
              <span>Humidity (%)</span>
              <input type="number" min="0" max="100"
                value={form.humidity} onChange={e => change("humidity", e.target.value)} required />
            </label>

            <label className="field">
              <span>Wind speed</span>
              <input type="number" min="0" max="70" step="0.1"
                value={form.windspeed} onChange={e => change("windspeed", e.target.value)} required />
            </label>

            <button className="button primary full" type="submit" disabled={loading}>
              {loading ? "Running model…" : <><Sparkles size={15} /> Generate demand estimate</>}
            </button>
          </form>

          {error && <ErrorBox message={error} />}
        </Panel>

        <div className="prediction-side">
          <div className="prediction-result">
            <div className="eyebrow">
              <span className="eyebrow-line" />MODEL OUTPUT
            </div>

            {result ? (
              <>
                <span className="result-number">{fmt(result.predicted_rentals)}</span>
                <span className="result-unit">estimated bicycle rentals / hour</span>
                <div className="result-divider" />
                <div className="result-detail">
                  <span>Raw model output</span>
                  <b>{fmt2(result.raw_prediction)}</b>
                </div>
                <div className="result-detail">
                  <span>Model</span><b>{result.model}</b>
                </div>
                <div className="result-detail">
                  <span>Output type</span><b>{result.type}</b>
                </div>
              </>
            ) : (
              <div className="result-empty">
                <BrainCircuit size={35} />
                <p>Your prediction will appear here.</p>
                <span>Submit a scenario to run the trained model.</span>
              </div>
            )}
          </div>

          <div className="caution-card">
            <AlertCircle size={17} />
            <div>
              <b>Interpret with care</b>
              <p>
                The baseline model tends to overestimate quieter hours
                and underestimate high-demand peaks. Do not treat this
                estimate as guaranteed demand.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function Assistant() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const ask = async q => {
    const text = q.trim();
    if (text.length < 3 || loading) return;

    setMessages(p => [...p, { role: "user", content: text }]);
    setQuestion("");
    setLoading(true);
    setError("");

    try {
      const { data } = await askAssistant(text);

      setMessages(p => [
        ...p,
        {
          role: "assistant",
          content: data.answer,
          sources: data.sources || []
        }
      ]);
    } catch (e) {
      setError(
        e.response?.data?.detail ||
        "Assistant is unavailable. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SectionTitle
        eyebrow="KNOWLEDGE ASSISTANT / 05"
        title="Ask CampusCycle."
        description="Explore the project, dataset and findings."
      />

      <div className="assistant-layout">
        <div className="chat-panel">
          <div className="chat-top">
            <div className="assistant-avatar">
              <Bot size={20} />
            </div>

            <div>
              <b>CampusCycle Assistant</b>
              <span>
                <i className="status-dot" /> Ready to help
              </span>
            </div>

            <span className="rag-chip">RAG</span>
          </div>

          <div className="chat-body">
            {messages.length === 0 ? (
              <div className="chat-welcome">
                <div className="welcome-symbol">
                  <Sparkles size={22} />
                </div>

                <h2>What would you like to know?</h2>

                <p>
                  Ask me anything about CampusCycle.
                </p>

                <div className="suggested-questions">
                  {[
                    "What does the dataset contain?",
                    "How was the model evaluated?",
                    "What factors affect bicycle demand?",
                    "What are the project's main findings?"
                  ].map(q => (
                    <button key={q} onClick={() => ask(q)}>
                      {q}
                      <span>↗</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((m, i) => (
                <div
                  className={`chat-message ${m.role}`}
                  key={i}
                >
                  <div className="message-role">
                    {m.role === "user"
                      ? "YOU"
                      : "CAMPUSCYCLE ASSISTANT"}
                  </div>

                  <div className="message-content">
                    {m.role === "assistant" ? (
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {m.content || ""}
                      </ReactMarkdown>
                    ) : (
                      m.content
                    )}
                  </div>

                  {m.sources?.length > 0 && (
                    <div className="sources">
                      <b>
                        <FileText size={13} />
                        Sources
                      </b>

                      {m.sources.map((s, j) => (
                        <details key={j}>
                          <summary>{s.heading || `Source ${j + 1}`}<small>{s.source} · show details</small></summary>
                          <div className="source-excerpt">
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                              {s.detail || s.excerpt || ""}
                            </ReactMarkdown>
                          </div>
                        </details>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}

            {loading && (
              <div className="chat-message assistant">
                <div className="message-role">
                  CAMPUSCYCLE ASSISTANT
                </div>

                <div className="typing">
                  Thinking<span>…</span>
                </div>
              </div>
            )}
          </div>

          {error && (
            <div className="chat-error">{error}</div>
          )}

          <form
            className="chat-input"
            onSubmit={e => {
              e.preventDefault();
              ask(question);
            }}
          >
            <input
              value={question}
              onChange={e => setQuestion(e.target.value)}
              placeholder="Ask something about CampusCycle..."
              maxLength={1000}
            />

            <button
              type="submit"
              disabled={loading || question.trim().length < 3}
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      </div>
    </>
  );
}

export default function App() {
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem("campuscycle-theme");

    const allowedThemes = [
      "lunar-blue",
      "midnight-burgundy",
      "forest-green",
      "chocolate-brown"
    ];

    return allowedThemes.includes(savedTheme)
      ? savedTheme
      : "lunar-blue";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("campuscycle-theme", theme);
  }, [theme]);

  const [page, setPage] = useState("overview");
  const [showLanding, setShowLanding] = useState(true);
  const [health, setHealth] = useState(false);

  const [dashboard, setDashboard] = useState({
    loading: true,
    error: "",
    summary: null,
    hourly: [],
    weekdays: [],
    monthly: []
  });

  const load = async () => {
    setDashboard(p => ({ ...p, loading: true, error: "" }));

    try {
      const [h, s, hr, w, m] = await Promise.all([
        getHealth(),
        getSummary(),
        getHourlyDemand(),
        getWeekdayDemand(),
        getMonthlyDemand()
      ]);

      setHealth(h.data.status === "healthy");

      setDashboard({
        loading: false,
        error: "",
        summary: s.data,
        hourly: hr.data,
        weekdays: w.data,
        monthly: m.data
      });
    } catch (e) {
      setHealth(false);
      setDashboard(p => ({
        ...p,
        loading: false,
        error: e.response?.data?.detail ||
          "Could not connect to the CampusCycle API. Start the FastAPI backend and try again."
      }));
    }
  };

  useEffect(() => {
    load();
  }, []);

  const ActiveIcon = NAV.find(x => x.id === page)?.icon || LayoutDashboard;

  if (showLanding) {
    return <LandingPage theme={theme} setTheme={setTheme} onEnter={() => setShowLanding(false)} />;
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand" role="button" tabIndex={0} title="Back to home" style={{ cursor: "pointer" }} onClick={() => setShowLanding(true)} onKeyDown={e => e.key === "Enter" && setShowLanding(true)}>
          <div className="brand-icon"><Bike size={22} /></div>
          <div>
            <b>CampusCycle<span>.</span></b>
            <small>MOBILITY INTELLIGENCE</small>
          </div>
        </div>

        <div className="nav-label">YOUR WORKSPACE</div>

        <nav>
          {NAV.map(({ id, label, icon: Icon, tag }) => (
            <button key={id}
              className={`nav-item ${page === id ? "active" : ""}`}
              onClick={() => setPage(id)}>
              <Icon size={17} />
              <span>{label}</span>
              {tag && <i className="nav-tag">{tag}</i>}
              {page === id && <i className="nav-mark" />}
            </button>
          ))}
        </nav>

        <div className="theme-picker">
          <p className="theme-label">APPEARANCE</p>

          {[
            { id: "lunar-blue", name: "Lunar Blue", color: "#A9BBDD" },
            { id: "midnight-burgundy", name: "Burgundy", color: "#B88C96" },
            { id: "forest-green", name: "Forest Green", color: "#819B83" },
            { id: "chocolate-brown", name: "Chocolate Brown", color: "#A47C5D" }
          ].map((item) => (
            <button
              key={item.id}
              className={`theme-option ${theme === item.id ? "active" : ""}`}
              onClick={() => setTheme(item.id)}
            >
              <span
                className="theme-swatch"
                style={{ background: item.color }}
              />
              <span>{item.name}</span>
              {theme === item.id && <span className="theme-check">✓</span>}
            </button>
          ))}
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <span>✳</span>
            <p>Understanding patterns.<br /><b>Making better journeys.</b></p>
          </div>

          <div className="api-status">
            <i className={`status-dot ${health ? "" : "offline"}`} />
            <div>
              <b>API connection</b>
              <small>{health ? "Connected to local backend" : "Not connected"}</small>
            </div>
          </div>

          <small className="version-label">CAMPUSCYCLE / VERSION 1.1</small>
        </div>
      </aside>

      <main className="main-content">
        <div className="mobile-page-label">
          <ActiveIcon size={16} />
          {NAV.find(x => x.id === page)?.label}
        </div>

        {page === "overview" && (
          <Overview data={dashboard} onRefresh={load} health={health} />
        )}

        {page === "explore" && <Explore />}
        {page === "insights" && <Insights />}
        {page === "predict" && <Prediction />}
        {page === "assistant" && <Assistant />}

        <footer className="app-footer">
          <span>CAMPUSCYCLE <i>·</i> DATA, IN MOTION</span>
          <span>Historical bicycle rental analysis · Predictions are model estimates.</span>
        </footer>
      </main>
    </div>
  );
}