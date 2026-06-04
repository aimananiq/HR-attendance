"use client";

import { useState } from "react";
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowUpDown, Download, Edit } from "lucide-react";
import { toast } from "sonner";
import { updateAttendanceAction } from "@/actions/users";
import Papa from "papaparse";

interface AttendanceRecord {
  id: string;
  date: Date;
  clockInTime: Date;
  clockOutTime: Date | null;
  totalHours: number | null;
  notes: string | null;
  user: {
    id: string;
    name: string;
    email: string;
  };
}

interface AttendanceTableProps {
  data: AttendanceRecord[];
}

export function AttendanceTable({ data }: AttendanceTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [editRecord, setEditRecord] = useState<AttendanceRecord | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const columns: ColumnDef<AttendanceRecord>[] = [
    {
      accessorKey: "user.name",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Employee
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
    },
    {
      accessorKey: "date",
      header: "Date",
      cell: ({ row }) => new Date(row.getValue("date")).toLocaleDateString(),
    },
    {
      accessorKey: "clockInTime",
      header: "Clock In",
      cell: ({ row }) =>
        new Date(row.getValue("clockInTime")).toLocaleTimeString(),
    },
    {
      accessorKey: "clockOutTime",
      header: "Clock Out",
      cell: ({ row }) => {
        const val = row.getValue("clockOutTime") as Date | null;
        return val ? new Date(val).toLocaleTimeString() : "-";
      },
    },
    {
      accessorKey: "totalHours",
      header: "Total Hours",
      cell: ({ row }) => {
        const val = row.getValue("totalHours") as number | null;
        return val ? `${val.toFixed(2)} hrs` : "-";
      },
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const record = row.original;
        return (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setEditRecord(record);
              setIsEditOpen(true);
            }}
          >
            <Edit className="h-4 w-4" />
          </Button>
        );
      },
    },
  ];

  const table = useReactTable({
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    state: { sorting, columnFilters },
  });

  function handleExportCSV() {
    const csvData = data.map((record) => ({
      Employee: record.user.name,
      Email: record.user.email,
      Date: new Date(record.date).toLocaleDateString(),
      "Clock In": new Date(record.clockInTime).toLocaleTimeString(),
      "Clock Out": record.clockOutTime
        ? new Date(record.clockOutTime).toLocaleTimeString()
        : "",
      "Total Hours": record.totalHours?.toFixed(2) || "",
    }));

    const csv = Papa.unparse(csvData);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `attendance-${new Date().toISOString().split("T")[0]}.csv`);
    link.click();
    URL.revokeObjectURL(url);

    toast.success("CSV exported successfully");
  }

  async function handleSaveEdit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editRecord) return;
    setIsSaving(true);

    const formData = new FormData(e.currentTarget);
    const result = await updateAttendanceAction(editRecord.id, formData);

    if (result.success) {
      toast.success("Attendance updated");
      setIsEditOpen(false);
      setEditRecord(null);
    } else {
      toast.error(result.error);
    }
    setIsSaving(false);
  }

  return (
    <div>
      <div className="flex items-center justify-between py-4">
        <Input
          placeholder="Filter by employee name..."
          value={(table.getColumn("user.name")?.getFilterValue() as string) ?? ""}
          onChange={(e) =>
            table.getColumn("user.name")?.setFilterValue(e.target.value)
          }
          className="max-w-sm"
        />
        <Button onClick={handleExportCSV} variant="outline">
          <Download className="mr-2 h-4 w-4" />
          Export CSV
        </Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No attendance records found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-end space-x-2 py-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          Next
        </Button>
      </div>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Attendance Record</DialogTitle>
            <DialogDescription>
              Correct the clock in/out times for {editRecord?.user.name}
            </DialogDescription>
          </DialogHeader>
          {editRecord && (
            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="clockInTime">Clock In Time</Label>
                  <Input
                    id="clockInTime"
                    name="clockInTime"
                    type="datetime-local"
                    defaultValue={
                      new Date(editRecord.clockInTime)
                        .toISOString()
                        .slice(0, 16)
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="clockOutTime">Clock Out Time</Label>
                  <Input
                    id="clockOutTime"
                    name="clockOutTime"
                    type="datetime-local"
                    defaultValue={
                      editRecord.clockOutTime
                        ? new Date(editRecord.clockOutTime)
                            .toISOString()
                            .slice(0, 16)
                        : ""
                    }
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  name="notes"
                  defaultValue={editRecord.notes || ""}
                  placeholder="Reason for correction..."
                />
              </div>
              <DialogFooter>
                <Button type="submit" disabled={isSaving}>
                  {isSaving ? "Saving..." : "Save Changes"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}