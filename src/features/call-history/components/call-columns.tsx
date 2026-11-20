import { useMemo } from "react"
import { createColumnHelper } from "@tanstack/react-table"
import { dataTableFeatures } from "@/components/data-table/features"
import { formatClock, formatDuration } from "@/utils/format"
import { handledByLabel, type CallRecord } from "../types"

const helper = createColumnHelper<typeof dataTableFeatures, CallRecord>()

/** Columns for the call table. Times are shown in the business timezone. */
export function useCallColumns(timeZone: string) {
  return useMemo(
    () =>
      helper.columns([
        helper.display({
          id: "caller",
          header: "Caller",
          cell: ({ row }) => (
            <div>
              <p className="text-xs font-semibold">{row.original.callerName}</p>
              <p className="mt-0.5 text-[10px] text-muted-foreground">{row.original.phone}</p>
            </div>
          ),
        }),
        helper.display({
          id: "time",
          header: "Time / duration",
          cell: ({ row }) => <span className="text-xs tabular-nums">{formatClock(row.original.startedAt, timeZone)} · {formatDuration(row.original.durationSeconds)}</span>,
        }),
        helper.display({
          id: "handledBy",
          header: "Handled by",
          cell: ({ row }) => (
            <span className={row.original.handledBy === "missed" ? "text-xs text-destructive" : "text-xs text-success"}>{handledByLabel[row.original.handledBy]}</span>
          ),
        }),
        helper.display({ id: "source", header: "Source", cell: ({ row }) => <span className="text-xs">{row.original.source}</span> }),
        helper.display({ id: "outcome", header: "Outcome", cell: ({ row }) => <span className="text-xs">{row.original.outcome}</span> }),
        helper.display({
          id: "recording",
          header: "Recording",
          cell: ({ row }) => <span className="text-xs">{row.original.recording === "available" ? "▶  Available" : "Not recorded"}</span>,
        }),
      ]),
    [timeZone],
  )
}
