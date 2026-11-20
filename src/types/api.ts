export interface ApiErrorBody {
  message?: string
  errors?: Record<string, string[]>
}

export interface Paginated<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
}
