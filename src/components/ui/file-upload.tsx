"use client";

import { UploadCloud } from "lucide-react";
import * as React from "react";
import { cn } from "@/lib/utils";

export function FileUpload({
  onFiles,
  accept,
  multiple = true,
  hint = "PDF, DOCX, XLSX, PNG up to 20MB",
  className,
}: {
  onFiles: (files: { name: string; size: number; type: string }[]) => void;
  accept?: string;
  multiple?: boolean;
  hint?: string;
  className?: string;
}) {
  const [drag, setDrag] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handle = (fileList: FileList | null) => {
    if (!fileList) return;
    const files = Array.from(fileList).map((f) => ({
      name: f.name,
      size: f.size,
      type: f.type,
    }));
    if (files.length) onFiles(files);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDrag(true);
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        handle(e.dataTransfer.files);
      }}
      className={cn(
        "flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-8 text-center transition-colors",
        drag
          ? "border-primary bg-primary/5"
          : "border-border hover:border-primary/40",
        className,
      )}
    >
      <div className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <UploadCloud className="size-5" />
      </div>
      <div>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="text-sm font-medium text-primary hover:underline"
        >
          Click to upload
        </button>
        <span className="text-sm text-muted-foreground"> or drag and drop</span>
      </div>
      <p className="text-xs text-muted-foreground">{hint}</p>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => handle(e.target.files)}
      />
    </div>
  );
}
