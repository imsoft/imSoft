'use client'

import * as React from 'react'
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type PaginationState,
} from '@tanstack/react-table'
import { ChevronDown, SearchX } from 'lucide-react'
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from '@/components/ui/empty'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { PLATFORM_LABEL, PLATFORMS } from '@/lib/contact-socials'
import { canReceiveEmail, type DailyQuota } from '@/lib/batch-send'
import { BatchEmails } from '@/components/crm/batch-emails'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  lang: string
  /** Daily email cap and how much is left today, for the batch-send bar. */
  quota?: DailyQuota
}

export function DataTable<TData, TValue>({
  columns,
  data,
  lang,
  quota,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({ contact_type: false, ideal_client: false })
  const [rowSelection, setRowSelection] = React.useState({})
  // pageIndex lives in state: with the index fixed at 0, "Siguiente" did not move forward.
  const [pagination, setPagination] = React.useState<PaginationState>({ pageIndex: 0, pageSize: 10 })
  const pageSize = pagination.pageSize
  const setPageSize = (size: number) => setPagination({ pageIndex: 0, pageSize: size })

  // Readable, localized labels for the "Columnas" menu.
  const columnLabels: Record<string, { en: string; es: string }> = {
    name: { en: 'Name', es: 'Nombre' },
    email: { en: 'Email', es: 'Correo' },
    company: { en: 'Company', es: 'Empresa' },
    notes: { en: 'Notes', es: 'Notas' },
    socials: { en: 'Social media', es: 'Redes sociales' },
    status: { en: 'Status', es: 'Estado' },
    actions: { en: 'Actions', es: 'Acciones' },
  }
  const getColumnLabel = (id: string) =>
    columnLabels[id]?.[lang === 'en' ? 'en' : 'es'] ?? id

  const table = useReactTable({
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    // Selection is keyed by contact id so it survives filters and pages.
    getRowId: (row) => (row as { id: string }).id,
    enableRowSelection: (row) => canReceiveEmail(row.original as { email?: string | null; tags?: string[] | null; invalid_emails?: string[] | null; emailStatus?: { type: string } | null }),
    onPaginationChange: setPagination,
    autoResetPageIndex: false,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
      pagination,
    },
  })

  // When filtering or searching, go back to the first page so we don't land on an empty one.
  React.useEffect(() => {
    setPagination((p) => (p.pageIndex === 0 ? p : { ...p, pageIndex: 0 }))
  }, [columnFilters])

  return (
    <div className="w-full min-w-0 max-w-full">
      {/* Filters */}
      <div className="space-y-4 py-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Name filter */}
          <div className="space-y-2">
            <Label htmlFor="name-filter">{lang === 'en' ? 'Name' : 'Nombre'}</Label>
            <Input
              id="name-filter"
              value={(table.getColumn('name')?.getFilterValue() as string) ?? ''}
              onChange={(event) =>
                table.getColumn('name')?.setFilterValue(event.target.value)
              }
              className="w-full"
            />
          </div>

          {/* Email filter */}
          <div className="space-y-2">
            <Label htmlFor="email-filter">{lang === 'en' ? 'Email' : 'Correo'}</Label>
            <Input
              id="email-filter"
              value={(table.getColumn('email')?.getFilterValue() as string) ?? ''}
              onChange={(event) =>
                table.getColumn('email')?.setFilterValue(event.target.value)
              }
              className="w-full"
            />
          </div>

          {/* Company filter */}
          <div className="space-y-2">
            <Label htmlFor="company-filter">{lang === 'en' ? 'Company' : 'Empresa'}</Label>
            <Input
              id="company-filter"
              value={(table.getColumn('company')?.getFilterValue() as string) ?? ''}
              onChange={(event) =>
                table.getColumn('company')?.setFilterValue(event.target.value)
              }
              className="w-full"
            />
          </div>

          {/* Status filter */}
          <div className="space-y-2">
            <Label htmlFor="status-filter">{lang === 'en' ? 'Status' : 'Estado'}</Label>
            <Select
              value={(table.getColumn('status')?.getFilterValue() as string) ?? 'all'}
              onValueChange={(value) =>
                table.getColumn('status')?.setFilterValue(value === 'all' ? '' : value)
              }
            >
              <SelectTrigger id="status-filter" className="w-full">
                <SelectValue placeholder={lang === 'en' ? 'All statuses' : 'Todos los estados'} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{lang === 'en' ? 'All statuses' : 'Todos los estados'}</SelectItem>
                <SelectItem value="no_contact">{lang === 'en' ? 'No Contact' : 'Sin Contacto'}</SelectItem>
                <SelectItem value="qualification">{lang === 'en' ? 'Prospecting' : 'Prospección'}</SelectItem>
                <SelectItem value="negotiation">{lang === 'en' ? 'Negotiation' : 'Negociación'}</SelectItem>
                <SelectItem value="closed_won">{lang === 'en' ? 'Won' : 'Ganado'}</SelectItem>
                <SelectItem value="closed_lost">{lang === 'en' ? 'Lost' : 'Perdido'}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Type filter */}
          <div className="space-y-2">
            <Label htmlFor="type-filter">{lang === 'en' ? 'Type' : 'Tipo'}</Label>
            <Select
              value={(table.getColumn('contact_type')?.getFilterValue() as string) ?? 'all'}
              onValueChange={(value) =>
                table.getColumn('contact_type')?.setFilterValue(value === 'all' ? '' : value)
              }
            >
              <SelectTrigger id="type-filter" className="w-full">
                <SelectValue placeholder={lang === 'en' ? 'All types' : 'Todos los tipos'} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{lang === 'en' ? 'All types' : 'Todos los tipos'}</SelectItem>
                <SelectItem value="lead">{lang === 'en' ? 'Lead' : 'Lead'}</SelectItem>
                <SelectItem value="prospect">{lang === 'en' ? 'Prospect' : 'Prospecto'}</SelectItem>
                <SelectItem value="customer">{lang === 'en' ? 'Customer' : 'Cliente'}</SelectItem>
                <SelectItem value="partner">{lang === 'en' ? 'Partner' : 'Socio'}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Social media filter: any, none, or a specific platform */}
          <div className="space-y-2">
            <Label htmlFor="socials-filter">{lang === 'en' ? 'Social media' : 'Redes sociales'}</Label>
            <Select
              value={(table.getColumn('socials')?.getFilterValue() as string) ?? 'all'}
              onValueChange={(value) =>
                table.getColumn('socials')?.setFilterValue(value === 'all' ? '' : value)
              }
            >
              <SelectTrigger id="socials-filter" className="w-full">
                <SelectValue placeholder={lang === 'en' ? 'All contacts' : 'Todos'} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{lang === 'en' ? 'All contacts' : 'Todos'}</SelectItem>
                <SelectItem value="any">{lang === 'en' ? 'With any social media' : 'Con alguna red'}</SelectItem>
                <SelectItem value="none">{lang === 'en' ? 'Without social media' : 'Sin redes'}</SelectItem>
                {PLATFORMS.map((p) => (
                  <SelectItem key={p} value={p}>{p === 'website' && lang === 'en' ? 'Website' : PLATFORM_LABEL[p]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Ideal client filter */}
          <div className="space-y-2">
            <Label htmlFor="ideal-client-filter">{lang === 'en' ? 'Ideal client' : 'Cliente ideal'}</Label>
            <Select
              value={(table.getColumn('ideal_client')?.getFilterValue() as string) ?? 'all'}
              onValueChange={(value) =>
                table.getColumn('ideal_client')?.setFilterValue(value === 'all' ? '' : value)
              }
            >
              <SelectTrigger id="ideal-client-filter" className="w-full">
                <SelectValue placeholder={lang === 'en' ? 'All contacts' : 'Todos'} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{lang === 'en' ? 'All contacts' : 'Todos'}</SelectItem>
                <SelectItem value="ideal">{lang === 'en' ? 'Ideal clients only' : 'Solo clientes ideales'}</SelectItem>
                <SelectItem value="ideal-with-owner">{lang === 'en' ? 'Ideal, owner known' : 'Ideales con nombre de quien decide'}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Columns button */}
          <div className="flex items-end justify-end">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  {lang === 'en' ? 'Columns' : 'Columnas'} <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {table
                  .getAllColumns()
                  .filter((column) => column.getCanHide())
                  .map((column) => {
                    return (
                      <DropdownMenuCheckboxItem
                        key={column.id}
                        checked={column.getIsVisible()}
                        onCheckedChange={(value) =>
                          column.toggleVisibility(!!value)
                        }
                      >
                        {getColumnLabel(column.id)}
                      </DropdownMenuCheckboxItem>
                    )
                  })}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
      <BatchEmails
        lang={lang}
        quota={quota}
        selected={Object.keys(rowSelection).filter((id) => (rowSelection as Record<string, boolean>)[id]).map((id) => {
          const c = (data as Array<{ id: string; company?: string | null; email?: string | null }>).find((x) => x.id === id)
          return { id, name: c?.company || c?.email || id }
        })}
        clear={() => setRowSelection({})}
      />
      <div className="max-w-full overflow-x-auto rounded-md border">
        <Table className="min-w-max w-full">
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && 'selected'}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="p-0">
                  <Empty className="py-8">
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <SearchX className="size-10" />
                      </EmptyMedia>
                      <EmptyTitle>{lang === 'en' ? 'No results' : 'Sin resultados'}</EmptyTitle>
                      <EmptyDescription>
                        {lang === 'en'
                          ? 'No contacts match your search or filters.'
                          : 'Ningún contacto coincide con tu búsqueda o filtros.'}
                      </EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex min-w-0 flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="flex min-w-0 shrink-0 items-center gap-2">
          <span className="text-sm text-muted-foreground">
            {lang === 'en' ? 'Rows per page:' : 'Filas por página:'}
          </span>
          <Select
            value={pageSize.toString()}
            onValueChange={(value) => setPageSize(Number(value))}
          >
            <SelectTrigger className="h-8 w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="20">20</SelectItem>
              <SelectItem value="30">30</SelectItem>
              <SelectItem value="50">50</SelectItem>
              <SelectItem value="100">100</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-2 sm:gap-4">
          <div className="text-sm text-muted-foreground whitespace-nowrap">
            {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1} -{' '}
            {Math.min(
              (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
              table.getFilteredRowModel().rows.length
            )}{' '}
            {lang === 'en' ? 'of' : 'de'} {table.getFilteredRowModel().rows.length}
            {table.getPageCount() > 1 && <span className="ml-3 tabular-nums">· {lang === 'en' ? 'Page' : 'Página'} {table.getState().pagination.pageIndex + 1} {lang === 'en' ? 'of' : 'de'} {table.getPageCount()}</span>}
          </div>
          <div className="space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              {lang === 'en' ? 'Previous' : 'Anterior'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              {lang === 'en' ? 'Next' : 'Siguiente'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
