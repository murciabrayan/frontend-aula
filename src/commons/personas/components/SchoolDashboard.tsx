import { useEffect, useLayoutEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { CalendarCheck, ChartNoAxesColumnIncreasing, ChevronRight } from "lucide-react";
import api from "@/api/axios";
import "../styles/schoolDashboard.css";

const attendanceTypes = [
  { id: "PRESENT", label: "Presencias", color: "#568773" },
  { id: "LATE", label: "Llegadas tarde", color: "#d5a447" },
  { id: "ABSENT", label: "Ausencias", color: "#cd8b7e" },
] as const;

const alertTypes = [
  { id: "LOW_GRADE", label: "Bajo rendimiento" },
  { id: "ABSENCE_RISK", label: "Riesgo por inasistencia" },
  { id: "MISSING_ASSIGNMENTS", label: "Tareas pendientes" },
] as const;

type Metric = "average" | "attendance";
type Grouping = "period" | "course";
type Option = { id: string | number; label: string };

interface PeriodMetrics {
  number: number;
  average: number | null;
  graded_students: number;
  attendance: Record<(typeof attendanceTypes)[number]["id"], number>;
}

interface Period extends PeriodMetrics {
  label: string;
  alerts: Record<(typeof alertTypes)[number]["id"], number>;
  admin_review: number;
}

interface DashboardData {
  totals: { students: number; active_students: number; active_teachers: number };
  periods: Period[];
  courses: { id: number; nombre: string; students: number }[];
  filters?: { grades: Option[]; courses: Option[] };
  comparison?: { id: number; label: string; periods: PeriodMetrics[] }[];
}

interface ChartRow { id: number; label: string; period: PeriodMetrics }

const noPeriods: Period[] = [];

const count = new Intl.NumberFormat("es-CO");
const score = new Intl.NumberFormat("es-CO", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const percent = new Intl.NumberFormat("es-CO", { style: "percent", maximumFractionDigits: 1 });
const total = (values: Record<string, number>) => Object.values(values).reduce((sum, value) => sum + value, 0);

const fadeOutMs = 260;

function attendanceShare(attendance: PeriodMetrics["attendance"]) {
  const records = total(attendance);
  return {
    records,
    onTime: records ? attendance.PRESENT / records : 0,
    late: records ? attendance.LATE / records : 0,
    rate: records ? (attendance.PRESENT + attendance.LATE) / records : null,
  };
}

function displayMetric(metrics: PeriodMetrics | undefined, metric: Metric) {
  if (!metrics) return "—";
  if (metric === "average") return metrics.average === null ? "—" : score.format(metrics.average);
  const { rate } = attendanceShare(metrics.attendance);
  return rate === null ? "—" : percent.format(rate);
}

interface ChartColumn {
  key: string;
  row: ChartRow;
  index: number;
  length: number;
  leaving: boolean;
}

function chartColumns(rows: ChartRow[], grouping: Grouping): ChartColumn[] {
  return rows.map((row, index) => ({ key: `${grouping}-${row.id}`, row, index, length: rows.length, leaving: false }));
}

function ResultsChart({ rows, metric, grouping, selected, context, onSelect }: {
  rows: ChartRow[];
  metric: Metric;
  grouping: Grouping;
  selected: number;
  context: Period | undefined;
  onSelect: (id: number) => void;
}) {
  const [columns, setColumns] = useState(() => chartColumns(rows, grouping));

  useLayoutEffect(() => {
    const next = chartColumns(rows, grouping);
    const keys = new Set(next.map(column => column.key));
    setColumns(previous => [
      ...next,
      ...previous.filter(column => !keys.has(column.key)).map(column => ({ ...column, leaving: true })),
    ]);
  }, [rows, grouping]);

  useEffect(() => {
    if (!columns.some(column => column.leaving)) return;
    const timeout = window.setTimeout(() => setColumns(current => current.filter(column => !column.leaving)), fadeOutMs);
    return () => window.clearTimeout(timeout);
  }, [columns]);

  const average = metric === "average";
  const axis = average ? ["5", "4", "3", "2", "1", "0"] : ["100 %", "80 %", "60 %", "40 %", "20 %", "0 %"];
  const title = average ? "Promedio académico" : "Asistencia";
  const Icon = average ? ChartNoAxesColumnIncreasing : CalendarCheck;
  const summary = displayMetric(context, metric);
  const hasResults = rows.some(({ period }) => average ? period.average !== null : total(period.attendance) > 0);

  return (
    <section className="school-report" data-metric={metric} aria-labelledby={`school-report-${metric}`}>
      <header className="school-report__header">
        <div className="school-report__identity">
          <span className="school-report__icon"><Icon size={19} aria-hidden="true" /></span>
          <div>
            <h4 id={`school-report-${metric}`}>{title}</h4>
            <p>{context?.label ?? "Periodo académico"}</p>
          </div>
        </div>
        <div className="school-report__summary">
          <strong aria-label={summary === "—" ? "Sin datos" : undefined}>{summary}</strong>
          {average && summary !== "—" && <span> / 5</span>}
        </div>
      </header>

      <div className="school-chart" data-grouping={grouping}>
        <ol className="school-chart__axis" aria-hidden="true">
          {axis.map(tick => <li key={tick}>{tick}</li>)}
        </ol>
        <div className="school-chart__viewport">
          <ul className="school-chart__series" style={{ "--columns": Math.max(1, rows.length) } as CSSProperties}
            aria-label={grouping === "period" ? `${title} por periodo` : `${title} por curso`}>
            {columns.map(({ key, row, index, length, leaving }) => {
              const { id, label, period } = row;
              const { records, onTime, late, rate } = attendanceShare(period.attendance);
              const ratio = average ? (period.average ?? 0) / 5 : rate ?? 0;
              const value = displayMetric(period, metric);
              const description = average
                ? `${count.format(period.graded_students)} estudiantes con notas`
                : `${count.format(period.attendance.PRESENT)} presencias, ${count.format(period.attendance.LATE)} llegadas tarde, ${count.format(period.attendance.ABSENT)} ausencias`;
              const accessibleValue = value === "—" ? "sin datos" : value + (average ? " sobre 5" : "");

              return (
                <li key={key} data-leaving={leaving} aria-hidden={leaving || undefined}
                  style={{ "--column-index": index, "--column-count": length } as CSSProperties}>
                  <button type="button" className="school-chart__column" onClick={() => onSelect(id)}
                    disabled={leaving} aria-pressed={selected === id} aria-label={`${label}, ${accessibleValue}, ${description}`}>
                    <span className="school-chart__plot" data-empty={value === "—"} aria-hidden="true"
                      style={{
                        "--ratio": ratio,
                        "--on-time": onTime,
                        "--late": late,
                        "--late-offset": `${-onTime * 100}%`,
                        "--data-opacity": average || records > 0 ? 1 : 0,
                      } as CSSProperties}>
                      <span className="school-chart__track">
                        {!average && <span className="school-chart__segment school-chart__segment--absence" />}
                        <span className="school-chart__segment school-chart__segment--main" />
                        {!average && <span className="school-chart__segment school-chart__segment--late" />}
                      </span>
                      <span className="school-chart__marker"><span>{value}</span></span>
                    </span>
                    <span className="school-chart__label">{label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      {hasResults ? (
        average ? <p className="school-report__note">Escala de 0 a 5</p> : (
          <ul className="school-report__legend" aria-label="Tipos de registro de asistencia">
            <li>Presencias</li><li>Llegadas tarde</li><li>Ausencias</li>
          </ul>
        )
      ) : <p className="school-report__note">Sin registros para esta selección.</p>}
    </section>
  );
}

export default function SchoolDashboard({ onModuleChange, landingAction }: {
  onModuleChange: (module: string) => void;
  landingAction: ReactNode;
}) {
  const [result, setResult] = useState<{ data: DashboardData; key: string; grade: string } | null>(null);
  const [failed, setFailed] = useState("");
  const [revision, setRevision] = useState(0);
  const [selected, setSelected] = useState<number>();
  const [grade, setGrade] = useState("");
  const [course, setCourse] = useState("");
  const [grouping, setGrouping] = useState<Grouping>("period");
  const requestKey = `${grade}/${course}/${revision}`;

  useEffect(() => {
    const controller = new AbortController();
    api.get<DashboardData>("/api/admin/dashboard/", {
      signal: controller.signal,
      params: { grado: grade || undefined, curso: course || undefined, comparar: 1 },
    }).then(({ data }) => {
      if (!controller.signal.aborted) {
        setResult({ data, key: requestKey, grade });
        setFailed("");
      }
    }).catch(() => { if (!controller.signal.aborted) setFailed(requestKey); });
    return () => controller.abort();
  }, [grade, course, requestKey]);

  const data = result?.data;
  const error = failed === requestKey;
  const refreshing = result?.key !== requestKey && !error;
  const retry = () => setRevision(value => value + 1);
  const errorFeedback = (
    <div className="school-overview__state">
      <p role="alert">No pudimos cargar las estadísticas{data ? " de la selección" : ""}.</p>
      <button type="button" onClick={retry}>Reintentar</button>
    </div>
  );
  const currentPeriods = data?.periods ?? noPeriods;
  const lastRecorded = [...currentPeriods].reverse().find(period => (
    period.average !== null || total(period.attendance) || total(period.alerts)
  ));
  const period = currentPeriods.find(option => option.number === selected) ?? lastRecorded ?? currentPeriods[0];
  const periodNumber = period?.number ?? 1;
  const attendanceTotal = period ? total(period.attendance) : 0;
  const alertTotal = period ? total(period.alerts) : 0;
  const comparison = data?.comparison;
  const rows = useMemo(() => {
    if (grouping === "period") {
      return currentPeriods.map(item => ({ id: item.number, label: item.label, period: item }));
    }
    return (comparison ?? []).flatMap(item => {
      const metrics = item.periods.find(entry => entry.number === periodNumber);
      return metrics ? [{ id: item.id, label: item.label, period: metrics }] : [];
    });
  }, [comparison, currentPeriods, grouping, periodNumber]);

  const selectColumn = (id: number) => {
    if (grouping === "period") setSelected(id);
    else if (!refreshing && !error) setCourse(String(id) === course ? "" : String(id));
  };
  const selectedColumn = grouping === "period" ? periodNumber : Number(course);
  const link = (module: string, label: string) => (
    <button className="school-overview__link" type="button" onClick={() => onModuleChange(module)}>
      {label}<ChevronRight size={16} aria-hidden="true" />
    </button>
  );

  return (
    <section className="school-overview" aria-labelledby="school-overview-title">
      <header className="school-overview__heading">
        <h2 id="school-overview-title">Resumen del colegio</h2>
        {landingAction}
      </header>

      {data ? <>
        <dl className="school-overview__stats">
          <div>
            <dt>Estudiantes activos</dt>
            <dd>{count.format(data.totals.active_students)}</dd>
            <dd className="school-overview__caption">{count.format(data.totals.students)} registrados</dd>
          </div>
          <div>
            <dt>Docentes activos</dt>
            <dd>{count.format(data.totals.active_teachers)}</dd>
          </div>
        </dl>

        <section className="school-overview__panel school-analysis" aria-labelledby="school-analysis-title">
          <div className="school-analysis__heading">
            <h3 id="school-analysis-title">Rendimiento y asistencia</h3>
          </div>

          <div className="school-analysis__filters">
            <label><span id="school-filter-grade">Grado</span>
              <select aria-labelledby="school-filter-grade" value={grade} onChange={event => { setGrade(event.target.value); setCourse(""); }}>
                <option value="">Todos los grados</option>
                {data.filters?.grades.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
              </select>
            </label>
            <label><span id="school-filter-course">Curso</span>
              <select aria-labelledby="school-filter-course" value={course} disabled={result?.grade !== grade} onChange={event => setCourse(event.target.value)}>
                <option value="">Todos los cursos</option>
                {data.filters?.courses.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
              </select>
            </label>
            <label><span id="school-filter-grouping">Comparar</span>
              <select aria-labelledby="school-filter-grouping" value={grouping} onChange={event => setGrouping(event.target.value as Grouping)}>
                <option value="period">Por periodo</option><option value="course">Por curso</option>
              </select>
            </label>
            <label><span id="school-filter-period">Periodo académico</span>
              <select aria-labelledby="school-filter-period" value={periodNumber} onChange={event => setSelected(Number(event.target.value))}>
                {data.periods.map(option => <option key={option.number} value={option.number}>{option.label}</option>)}
              </select>
            </label>
          </div>
          <p className="school-analysis__status" role="status">
            {refreshing ? "Consultando resultados para los filtros seleccionados." : ""}
          </p>
          <div className="school-analysis__charts" aria-busy={refreshing}>
            <ResultsChart rows={rows} metric="average" grouping={grouping} selected={selectedColumn} context={period} onSelect={selectColumn} />
            <ResultsChart rows={rows} metric="attendance" grouping={grouping} selected={selectedColumn} context={period} onSelect={selectColumn} />
          </div>
          {error && errorFeedback}
        </section>

        {period && <div className="school-overview__grid">
          <section className="school-overview__panel">
            <h3>Asistencia registrada</h3>
            <p>{period.label}. {attendanceTotal ? `${count.format(attendanceTotal)} registros en la selección.` : "Sin registros en la selección."}</p>
            {attendanceTotal > 0 && <>
              <div className="school-overview__attendance-bar" aria-hidden="true">
                {attendanceTypes.map(({ id, color }) => <span key={id} style={{ flexGrow: period.attendance[id], backgroundColor: color }} />)}
              </div>
              <dl className="school-overview__legend">
                {attendanceTypes.map(({ id, label, color }) => (
                  <div key={id}><dt><span style={{ backgroundColor: color }} aria-hidden="true" />{label}</dt><dd>{count.format(period.attendance[id])}</dd></div>
                ))}
              </dl>
            </>}
            {link("asistencia", "Ver asistencia")}
          </section>

          <section className="school-overview__panel school-overview__alerts">
            <h3>Alertas tempranas</h3>
            <p>{period.label}. {count.format(alertTotal)} abiertas y {count.format(period.admin_review)} pendientes de revisión.</p>
            <dl>
              {alertTypes.map(({ id, label }) => (
                <div key={id}><dt>{label}</dt><dd>{count.format(period.alerts[id])}</dd></div>
              ))}
            </dl>
            {link("alertasAcademicas", "Ver alertas tempranas")}
          </section>

          <section className="school-overview__panel school-overview__enrollment">
            <h3>Estudiantes activos por curso</h3>
            {data.courses.length ? <ul className="school-overview__courses">
              {data.courses.map(item => (
                <li key={item.id}><span>{item.nombre}</span><strong>{count.format(item.students)}</strong></li>
              ))}
            </ul> : <p>Aún no hay cursos creados.</p>}
            {link("cursos", "Ver cursos y equipo")}
          </section>
        </div>}
      </> : error ? errorFeedback : (
        <p className="school-overview__state" role="status">Cargando las estadísticas del colegio…</p>
      )}
    </section>
  );
}
