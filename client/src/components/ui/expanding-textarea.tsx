import * as React from "react";
import { cn } from "@/lib/utils";
import { Maximize2, X } from "lucide-react";
import { Dialog, DialogContent, DialogClose, DialogTitle } from "@/components/ui/dialog";

interface ExpandingTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
}

export function ExpandingTextarea({
  label,
  className,
  value,
  onChange,
  placeholder,
  ...props
}: ExpandingTextareaProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <>
      <div
        className="group relative cursor-text"
        onClick={() => setIsOpen(true)}
      >
        <label className="block text-sm font-bold text-ink mb-1 font-heading uppercase tracking-wide opacity-80 group-hover:text-leather transition-colors">
          {label}
        </label>
        <div
          className={cn(
            "min-h-[80px] w-full rounded-md border border-input bg-paper-dark px-3 py-2 text-base shadow-sm transition-colors group-hover:border-leather group-hover:bg-paper/50 notebook-lines font-body",
            className
          )}
        >
          {value || <span className="text-muted-foreground italic">{placeholder}</span>}
        </div>
        <div className="absolute top-8 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <Maximize2 className="h-4 w-4 text-leather/50" />
        </div>
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-3xl h-[80vh] flex flex-col bg-paper p-0 gap-0 overflow-hidden border-none shadow-2xl">
          <div className="p-6 pb-2 border-b border-leather/10 flex justify-between items-center bg-paper-dark">
            <DialogTitle className="text-2xl font-heading text-leather font-bold">
              {label}
            </DialogTitle>
            <DialogClose className="rounded-full hover:bg-black/5 p-2 transition-colors">
              <X className="h-6 w-6 text-ink/60" />
            </DialogClose>
          </div>

          <div className="flex-1 p-6 bg-white relative m-4 rounded-lg shadow-inner overflow-hidden">
            <div className="absolute inset-0 notebook-lines opacity-40 pointer-events-none mt-6" />
            <textarea
              className="w-full h-full resize-none bg-transparent border-none focus:ring-0 text-xl leading-[1.75rem] font-body text-ink placeholder:text-muted-foreground/50 p-0 relative z-10"
              value={value}
              onChange={onChange}
              placeholder={placeholder}
              autoFocus
              {...props}
            />
          </div>

          <div className="p-4 bg-paper-dark border-t border-leather/10 text-right">
            <button
              onClick={() => setIsOpen(false)}
              className="px-6 py-2 bg-leather text-paper font-heading font-bold rounded-md hover:bg-leather-light transition-colors shadow-sm"
            >
              Done Writing
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
