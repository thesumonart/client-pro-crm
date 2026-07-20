"use client";

import {
  Download,
  FileArchive,
  FileImage,
  FileSpreadsheet,
  FileText,
  FileType,
  Folder,
  FolderOpen,
  LayoutGrid,
  MoreHorizontal,
  Pencil,
  Presentation,
  Search,
  Share2,
  Star,
  Table as TableIcon,
  Trash2,
  Upload,
} from "lucide-react";
import * as React from "react";
import { PageContainer, PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  ConfirmDialog,
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Dropdown,
  DropdownItem,
  DropdownSeparator,
} from "@/components/ui/dropdown";
import { EmptyState, NoResults } from "@/components/ui/empty-state";
import { FileUpload } from "@/components/ui/file-upload";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs } from "@/components/ui/tabs";
import { toast } from "@/components/ui/toast";
import { useCollection } from "@/hooks/use-storage";
import { useDebounce } from "@/hooks/use-debounce";
import { KEYS } from "@/lib/storage";
import type {
  CrmDocument,
  DocumentType,
  Folder as FolderType,
} from "@/lib/types";
import { cn, formatDate, timeAgo, uid } from "@/lib/utils";

const TYPE_ICON: Record<
  DocumentType,
  { icon: React.ElementType; color: string }
> = {
  pdf: { icon: FileText, color: "text-rose-500 bg-rose-500/10" },
  doc: { icon: FileType, color: "text-blue-500 bg-blue-500/10" },
  sheet: { icon: FileSpreadsheet, color: "text-emerald-500 bg-emerald-500/10" },
  image: { icon: FileImage, color: "text-violet-500 bg-violet-500/10" },
  slide: { icon: Presentation, color: "text-amber-500 bg-amber-500/10" },
  archive: { icon: FileArchive, color: "text-slate-500 bg-slate-500/10" },
  other: { icon: FileText, color: "text-slate-500 bg-slate-500/10" },
};

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}

function extToType(name: string): DocumentType {
  const ext = name.split(".").pop()?.toLowerCase();
  if (ext === "pdf") return "pdf";
  if (ext === "doc" || ext === "docx") return "doc";
  if (ext === "xls" || ext === "xlsx" || ext === "csv") return "sheet";
  if (ext === "png" || ext === "jpg" || ext === "jpeg" || ext === "gif")
    return "image";
  if (ext === "ppt" || ext === "pptx") return "slide";
  if (ext === "zip" || ext === "rar") return "archive";
  return "other";
}

export default function DocumentsPage() {
  const {
    data: documents,
    hydrated,
    create,
    update,
    remove,
  } = useCollection<CrmDocument>(KEYS.documents);
  const { data: folders } = useCollection<FolderType>(KEYS.folders);

  const [view, setView] = React.useState<"grid" | "table">("grid");
  const [searchInput, setSearchInput] = React.useState("");
  const [query, setQuery] = React.useState("");
  const debouncedSearch = useDebounce(searchInput, 300);
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional
  React.useEffect(() => { setQuery(debouncedSearch); }, [debouncedSearch]);
  const [activeFolder, setActiveFolder] = React.useState<
    string | "all" | "starred"
  >("all");
  const [typeFilter, setTypeFilter] = React.useState<DocumentType | "all">(
    "all",
  );
  const [uploadOpen, setUploadOpen] = React.useState(false);
  const [renaming, setRenaming] = React.useState<CrmDocument | null>(null);
  const [moving, setMoving] = React.useState<CrmDocument | null>(null);
  const [deleting, setDeleting] = React.useState<CrmDocument | null>(null);

  const filtered = documents.filter((d) => {
    if (activeFolder === "starred" && !d.starred) return false;
    if (
      activeFolder !== "all" &&
      activeFolder !== "starred" &&
      d.folderId !== activeFolder
    )
      return false;
    if (typeFilter !== "all" && d.type !== typeFilter) return false;
    if (query && !d.name.toLowerCase().includes(query.toLowerCase()))
      return false;
    return true;
  });

  const folderCount = (fid: string) =>
    documents.filter((d) => d.folderId === fid).length;

  const actions = (d: CrmDocument) => (
    <Dropdown
      align="end"
      trigger={
        <Button variant="ghost" size="icon-sm" aria-label="Document actions">
          <MoreHorizontal className="size-4" />
        </Button>
      }
    >
      <DropdownItem
        icon={<Download />}
        onSelect={() => toast.success("Downloading", d.name)}
      >
        Download
      </DropdownItem>
      <DropdownItem icon={<Pencil />} onSelect={() => setRenaming(d)}>
        Rename
      </DropdownItem>
      <DropdownItem icon={<FolderOpen />} onSelect={() => setMoving(d)}>
        Move to folder
      </DropdownItem>
      <DropdownItem
        icon={<Share2 />}
        onSelect={() =>
          toast.success("Share link copied", "Anyone with the link can view.")
        }
      >
        Share
      </DropdownItem>
      <DropdownItem
        icon={<Star />}
        onSelect={() => update(d.id, { starred: !d.starred })}
      >
        {d.starred ? "Unstar" : "Star"}
      </DropdownItem>
      <DropdownSeparator />
      <DropdownItem
        icon={<Trash2 />}
        destructive
        onSelect={() => setDeleting(d)}
      >
        Delete
      </DropdownItem>
    </Dropdown>
  );

  return (
    <PageContainer>
      <PageHeader
        title="Documents"
        description="Store and organize your files and folders."
        breadcrumbs={[
          { label: "Home", href: "/dashboard" },
          { label: "Documents" },
        ]}
        actions={
          <Button onClick={() => setUploadOpen(true)}>
            <Upload /> Upload
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[220px_1fr]">
        {/* Folder sidebar */}
        <div className="space-y-1">
          <FolderButton
            active={activeFolder === "all"}
            onClick={() => setActiveFolder("all")}
            icon={<Folder />}
            label="All files"
            count={documents.length}
          />
          <FolderButton
            active={activeFolder === "starred"}
            onClick={() => setActiveFolder("starred")}
            icon={<Star />}
            label="Starred"
            count={documents.filter((d) => d.starred).length}
          />
          <div className="px-2 pb-1 pt-4 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Folders
          </div>
          {folders.map((f) => (
            <FolderButton
              key={f.id}
              active={activeFolder === f.id}
              onClick={() => setActiveFolder(f.id)}
              icon={<Folder />}
              label={f.name}
              count={folderCount(f.id)}
            />
          ))}
        </div>

        {/* Main */}
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 items-center gap-2">
              <Input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search files…"
                startIcon={<Search />}
                className="sm:max-w-xs"
              />
              <Select
                value={typeFilter}
                onValueChange={(v) =>
                  setTypeFilter(v as DocumentType | "all")
                }
              >
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All types</SelectItem>
                  <SelectItem value="pdf">PDF</SelectItem>
                  <SelectItem value="doc">Docs</SelectItem>
                  <SelectItem value="sheet">Sheets</SelectItem>
                  <SelectItem value="image">Images</SelectItem>
                  <SelectItem value="slide">Slides</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Tabs
              variant="pill"
              value={view}
              onValueChange={(v) => setView(v as typeof view)}
              tabs={[
                { value: "grid", label: "Grid", icon: <LayoutGrid /> },
                { value: "table", label: "List", icon: <TableIcon /> },
              ]}
            />
          </div>

          {!hydrated ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-36" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <Card className="p-6">
              {query || typeFilter !== "all" ? (
                <NoResults
                  onClear={() => {
                    setQuery("");
                    setTypeFilter("all");
                  }}
                />
              ) : (
                <EmptyState
                  icon={Folder}
                  title="No files here"
                  description="Upload files to this folder to get started."
                  action={
                    <Button onClick={() => setUploadOpen(true)}>
                      <Upload /> Upload
                    </Button>
                  }
                />
              )}
            </Card>
          ) : view === "grid" ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {filtered.map((d) => {
                const { icon: Icon, color } = TYPE_ICON[d.type];
                return (
                  <Card
                    key={d.id}
                    className="group relative p-4 transition-shadow hover:shadow-sm"
                  >
                    <div className="absolute right-2 top-2 flex items-center gap-1">
                      {d.starred && (
                        <Star className="size-3.5 fill-amber-400 text-amber-400" />
                      )}
                      <div className="opacity-0 transition-opacity group-hover:opacity-100">
                        {actions(d)}
                      </div>
                    </div>
                    <div
                      className={cn(
                        "flex size-11 items-center justify-center rounded-lg",
                        color,
                      )}
                    >
                      <Icon className="size-5" />
                    </div>
                    <p
                      className="mt-3 truncate text-sm font-medium"
                      title={d.name}
                    >
                      {d.name}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {formatSize(d.size)} · {timeAgo(d.updatedAt)}
                    </p>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Size</TableHead>
                    <TableHead>Modified</TableHead>
                    <TableHead className="w-10" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((d) => {
                    const { icon: Icon, color } = TYPE_ICON[d.type];
                    return (
                      <TableRow key={d.id}>
                        <TableCell>
                          <div className="flex items-center gap-2.5">
                            <span
                              className={cn(
                                "flex size-8 items-center justify-center rounded-md",
                                color,
                              )}
                            >
                              <Icon className="size-4" />
                            </span>
                            <span className="font-medium">{d.name}</span>
                            {d.starred && (
                              <Star className="size-3.5 fill-amber-400 text-amber-400" />
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="uppercase text-muted-foreground">
                          {d.type}
                        </TableCell>
                        <TableCell className="text-right text-muted-foreground">
                          {formatSize(d.size)}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-muted-foreground">
                          {formatDate(d.updatedAt)}
                        </TableCell>
                        <TableCell>{actions(d)}</TableCell>
                      </TableRow>
                    );
                  })}
                  {filtered.length === 0 && (
                    <TableEmpty colSpan={5}>
                      <NoResults />
                    </TableEmpty>
                  )}
                </TableBody>
              </Table>
            </Card>
          )}
        </div>
      </div>

      {/* Upload */}
      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload files</DialogTitle>
          </DialogHeader>
          <DialogBody>
            <FileUpload
              onFiles={(files) => {
                const now = new Date().toISOString();
                for (const f of files) {
                  create({
                    id: uid("doc"),
                    name: f.name,
                    type: extToType(f.name),
                    folderId:
                      activeFolder !== "all" && activeFolder !== "starred"
                        ? activeFolder
                        : null,
                    size: f.size || 120000,
                    ownerId: null,
                    sharedWith: [],
                    updatedAt: now,
                    createdAt: now,
                  });
                }
                toast.success(
                  "Upload complete",
                  `${files.length} file(s) added.`,
                );
                setUploadOpen(false);
              }}
            />
          </DialogBody>
        </DialogContent>
      </Dialog>

      {/* Rename */}
      <RenameDialog
        doc={renaming}
        onOpenChange={(o) => !o && setRenaming(null)}
        onSave={(name) => {
          if (renaming) {
            update(renaming.id, { name, updatedAt: new Date().toISOString() });
            toast.success("Renamed");
            setRenaming(null);
          }
        }}
      />

      {/* Move */}
      <MoveDialog
        doc={moving}
        folders={folders}
        onOpenChange={(o) => !o && setMoving(null)}
        onSave={(fid) => {
          if (moving) {
            update(moving.id, { folderId: fid });
            toast.success("Moved");
            setMoving(null);
          }
        }}
      />

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete file?"
        description={
          deleting ? `"${deleting.name}" will be permanently deleted.` : ""
        }
        confirmLabel="Delete"
        onConfirm={() => {
          if (deleting) {
            remove(deleting.id);
            toast.success("File deleted");
            setDeleting(null);
          }
        }}
      />
    </PageContainer>
  );
}

function FolderButton({
  active,
  onClick,
  icon,
  label,
  count,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  count: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors [&_svg]:size-4",
        active
          ? "bg-accent text-foreground [&_svg]:text-primary"
          : "text-muted-foreground hover:bg-accent hover:text-foreground",
      )}
    >
      {icon}
      <span className="flex-1 truncate text-left">{label}</span>
      <span className="text-xs text-muted-foreground">{count}</span>
    </button>
  );
}

function RenameDialog({
  doc,
  onOpenChange,
  onSave,
}: {
  doc: CrmDocument | null;
  onOpenChange: (o: boolean) => void;
  onSave: (name: string) => void;
}) {
  const [name, setName] = React.useState("");
  React.useEffect(() => {
    if (doc) setName(doc.name);
  }, [doc]);
  return (
    <Dialog open={!!doc} onOpenChange={onOpenChange}>
      <DialogContent size="sm">
        <DialogHeader>
          <DialogTitle>Rename file</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <Field label="File name">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
            />
          </Field>
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={() => onSave(name)} disabled={!name.trim()}>
            Rename
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function MoveDialog({
  doc,
  folders,
  onOpenChange,
  onSave,
}: {
  doc: CrmDocument | null;
  folders: FolderType[];
  onOpenChange: (o: boolean) => void;
  onSave: (fid: string | null) => void;
}) {
  const [fid, setFid] = React.useState<string>("");
  React.useEffect(() => {
    if (doc) setFid(doc.folderId ?? "");
  }, [doc]);
  return (
    <Dialog open={!!doc} onOpenChange={onOpenChange}>
      <DialogContent size="sm">
        <DialogHeader>
          <DialogTitle>Move to folder</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <Field label="Destination folder">
            <Select value={fid} onValueChange={(v) => setFid(v)}>
              <SelectTrigger>
                <SelectValue placeholder="No folder" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">No folder</SelectItem>
                {folders.map((f) => (
                  <SelectItem key={f.id} value={f.id}>
                    {f.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={() => onSave(fid || null)}>Move</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
