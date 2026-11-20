import { useState } from "react"
import type { PaginationState, RowSelectionState, SortingState } from "@tanstack/react-table"
import { useDebouncedValue } from "@/hooks/use-debounced-value"

/**
 * Owns the server-driven table state. Feed `params` into your query key
 * and request, and spread `tableState` into <DataTable />.
 */
export function useDataTableState(initial: { pageSize?: number } = {}) {
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: initial.pageSize ?? 20 })
  const [sorting, setSorting] = useState<SortingState>([])
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebouncedValue(search)

  const resetPage = () => setPagination((p) => ({ ...p, pageIndex: 0 }))

  return {
    params: {
      page: pagination.pageIndex + 1,
      pageSize: pagination.pageSize,
      sort: sorting[0]?.id,
      order: sorting[0] ? (sorting[0].desc ? "desc" : "asc") : undefined,
      search: debouncedSearch || undefined,
    },
    search,
    setSearch: (v: string) => {
      setSearch(v)
      resetPage()
    },
    tableState: {
      pagination,
      sorting,
      rowSelection,
      onPaginationChange: setPagination,
      onSortingChange: (u: SortingState | ((o: SortingState) => SortingState)) => {
        setSorting(u)
        resetPage()
      },
      onRowSelectionChange: setRowSelection,
    },
  }
}
