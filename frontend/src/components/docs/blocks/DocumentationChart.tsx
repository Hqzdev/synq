'use client'

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { ChartBlockData } from './block-data'
import styles from './blocks.module.css'

const chartColors = [
  'var(--docs-chart-1)',
  'var(--docs-chart-2)',
  'var(--docs-chart-3)',
  'var(--docs-chart-4)',
]

const axis = {
  axisLine: false,
  tickLine: false,
  tick: { fill: 'var(--docs-text-tertiary)', fontSize: 12 },
}

const tooltipStyle = {
  background: 'var(--docs-canvas)',
  border: '1px solid var(--docs-border)',
  borderRadius: '8px',
  boxShadow: 'none',
  color: 'var(--docs-text)',
  fontSize: '13px',
}

function CartesianChart({ data }: { data: ChartBlockData }) {
  if (data.type === 'line') {
    return (
      <LineChart data={data.data} margin={{ top: 8, right: 10, bottom: 0, left: -18 }}>
        <CartesianGrid stroke="var(--docs-border)" vertical={false} />
        <XAxis dataKey={data.xKey} {...axis} />
        <YAxis {...axis} />
        <Tooltip contentStyle={tooltipStyle} />
        <Legend />
        {data.series.map((series, index) => <Line dataKey={series.key} dot={false} name={series.label} stroke={chartColors[index % chartColors.length]} strokeWidth={2} key={series.key} />)}
      </LineChart>
    )
  }

  if (data.type === 'area') {
    return (
      <AreaChart data={data.data} margin={{ top: 8, right: 10, bottom: 0, left: -18 }}>
        <CartesianGrid stroke="var(--docs-border)" vertical={false} />
        <XAxis dataKey={data.xKey} {...axis} />
        <YAxis {...axis} />
        <Tooltip contentStyle={tooltipStyle} />
        <Legend />
        {data.series.map((series, index) => <Area dataKey={series.key} fill={chartColors[index % chartColors.length]} fillOpacity={0.12} name={series.label} stroke={chartColors[index % chartColors.length]} strokeWidth={2} key={series.key} />)}
      </AreaChart>
    )
  }

  if (data.type === 'scatter') {
    const series = data.series[0]
    return (
      <ScatterChart margin={{ top: 8, right: 10, bottom: 0, left: -18 }}>
        <CartesianGrid stroke="var(--docs-border)" />
        <XAxis dataKey={data.xKey} name={data.xKey} type="number" {...axis} />
        <YAxis dataKey={series.key} name={series.label} type="number" {...axis} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: 'var(--docs-border)' }} />
        <Scatter data={data.data} fill={chartColors[0]} name={series.label} />
      </ScatterChart>
    )
  }

  return (
    <BarChart data={data.data} margin={{ top: 8, right: 10, bottom: 0, left: -18 }}>
      <CartesianGrid stroke="var(--docs-border)" vertical={false} />
      <XAxis dataKey={data.xKey} {...axis} />
      <YAxis {...axis} />
      <Tooltip contentStyle={tooltipStyle} />
      <Legend />
      {data.series.map((series, index) => <Bar dataKey={series.key} fill={chartColors[index % chartColors.length]} name={series.label} radius={[4, 4, 0, 0]} key={series.key} />)}
    </BarChart>
  )
}

function PolarChart({ data }: { data: ChartBlockData }) {
  if (data.type === 'radar') {
    return (
      <RadarChart data={data.data} margin={{ top: 8, right: 24, bottom: 8, left: 24 }}>
        <PolarGrid stroke="var(--docs-border)" />
        <PolarAngleAxis dataKey={data.xKey} tick={{ fill: 'var(--docs-text-tertiary)', fontSize: 12 }} />
        <PolarRadiusAxis tick={{ fill: 'var(--docs-text-tertiary)', fontSize: 11 }} />
        <Tooltip contentStyle={tooltipStyle} />
        <Legend />
        {data.series.map((series, index) => <Radar dataKey={series.key} fill={chartColors[index % chartColors.length]} fillOpacity={0.1} name={series.label} stroke={chartColors[index % chartColors.length]} strokeWidth={2} key={series.key} />)}
      </RadarChart>
    )
  }

  if (data.type === 'radial') {
    return (
      <RadialBarChart data={data.data} innerRadius="24%" outerRadius="92%" startAngle={90} endAngle={-270}>
        <RadialBar dataKey={data.valueKey ?? data.series[0].key} background fill={chartColors[0]} name={data.series[0].label} />
        <Tooltip contentStyle={tooltipStyle} />
        <Legend />
      </RadialBarChart>
    )
  }

  const valueKey = data.valueKey ?? data.series[0].key
  return (
    <PieChart>
      <Pie
        data={data.data}
        dataKey={valueKey}
        nameKey={data.nameKey ?? data.xKey}
        innerRadius={data.type === 'donut' ? '48%' : 0}
        outerRadius="78%"
        paddingAngle={2}
      >
        {data.data.map((_, index) => <Cell fill={chartColors[index % chartColors.length]} key={index} />)}
      </Pie>
      <Tooltip contentStyle={tooltipStyle} />
      <Legend />
    </PieChart>
  )
}

export function DocumentationChart({ data }: { data: ChartBlockData }) {
  const polar = ['pie', 'donut', 'radar', 'radial'].includes(data.type)

  return (
    <figure className={styles.chart} aria-label={data.title} role="img">
      <figcaption>
        <strong>{data.title}</strong>
        {data.description && <span>{data.description}</span>}
      </figcaption>
      <div className={styles.chartCanvas} style={{ height: data.height }}>
        <ResponsiveContainer width="100%" height="100%">
          {polar ? <PolarChart data={data} /> : <CartesianChart data={data} />}
        </ResponsiveContainer>
      </div>
    </figure>
  )
}
