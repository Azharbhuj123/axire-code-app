import { rowPaginationFeature, rowSelectionFeature, rowSortingFeature, tableFeatures } from "@tanstack/react-table"

export const dataTableFeatures = tableFeatures({ rowPaginationFeature, rowSortingFeature, rowSelectionFeature })
