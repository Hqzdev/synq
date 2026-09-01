import { z } from 'zod'

const dataValueSchema = z.union([z.string(), z.number()])

const chartSeriesSchema = z.object({
  key: z.string().min(1),
  label: z.string().min(1),
})

export const chartBlockSchema = z.object({
  type: z.enum(['line', 'bar', 'area', 'pie', 'donut', 'radar', 'scatter', 'radial']),
  title: z.string().min(1),
  description: z.string().optional(),
  xKey: z.string().min(1).default('name'),
  valueKey: z.string().optional(),
  nameKey: z.string().optional(),
  series: z.array(chartSeriesSchema).min(1),
  data: z.array(z.record(z.string(), dataValueSchema)).min(1),
  height: z.number().int().min(240).max(520).default(320),
})

export const progressBlockSchema = z.object({
  title: z.string().optional(),
  items: z.array(z.object({
    label: z.string().min(1),
    value: z.number().min(0),
    max: z.number().positive().default(100),
    detail: z.string().optional(),
  })).min(1),
})

export const dataTableBlockSchema = z.object({
  title: z.string().optional(),
  columns: z.array(z.object({ key: z.string().min(1), label: z.string().min(1) })).min(1),
  rows: z.array(z.record(z.string(), dataValueSchema)).min(1),
})

export const statusBlockSchema = z.object({
  title: z.string().optional(),
  items: z.array(z.object({
    name: z.string().min(1),
    value: z.string().optional(),
    detail: z.string().optional(),
    status: z.enum(['ready', 'active', 'planned', 'warning', 'offline']).default('ready'),
  })).min(1),
})

export const timelineBlockSchema = z.object({
  title: z.string().optional(),
  items: z.array(z.object({
    label: z.string().min(1),
    title: z.string().min(1),
    body: z.string().min(1),
    status: z.enum(['complete', 'current', 'upcoming']).default('upcoming'),
  })).min(1),
})

const configuratorOptionSchema = z.object({
  label: z.string().min(1),
  value: z.string(),
})

export const configuratorBlockSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  fields: z.array(z.object({
    key: z.string().min(1),
    label: z.string().min(1),
    type: z.enum(['text', 'number', 'select', 'toggle']).default('text'),
    default: z.union([z.string(), z.number(), z.boolean()]),
    help: z.string().optional(),
    options: z.array(configuratorOptionSchema).optional(),
  })).min(1),
})

export type ChartBlockData = z.infer<typeof chartBlockSchema>
export type ProgressBlockData = z.infer<typeof progressBlockSchema>
export type DataTableBlockData = z.infer<typeof dataTableBlockSchema>
export type StatusBlockData = z.infer<typeof statusBlockSchema>
export type TimelineBlockData = z.infer<typeof timelineBlockSchema>
export type ConfiguratorBlockData = z.infer<typeof configuratorBlockSchema>

export class DocumentationBlockParser {
  parseChart(source: string): ChartBlockData | null {
    return this.parse(chartBlockSchema, source)
  }

  parseProgress(source: string): ProgressBlockData | null {
    return this.parse(progressBlockSchema, source)
  }

  parseDataTable(source: string): DataTableBlockData | null {
    return this.parse(dataTableBlockSchema, source)
  }

  parseStatus(source: string): StatusBlockData | null {
    return this.parse(statusBlockSchema, source)
  }

  parseTimeline(source: string): TimelineBlockData | null {
    return this.parse(timelineBlockSchema, source)
  }

  parseConfigurator(source: string): ConfiguratorBlockData | null {
    return this.parse(configuratorBlockSchema, source)
  }

  private parse<T>(schema: z.ZodType<T>, source: string): T | null {
    try {
      return schema.parse(JSON.parse(source.trim()))
    } catch {
      return null
    }
  }
}

export const documentationBlockParser = new DocumentationBlockParser()
