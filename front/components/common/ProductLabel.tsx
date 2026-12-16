import { cn } from "@/lib/utils";

interface ProductLabelProps {
  shortTitle?: string | null;
  className?: string;
}

export default function ProductLabel({ shortTitle, className }: ProductLabelProps) {
  const title = shortTitle?.trim();
  if (!title) return null;

  const [firstWord, ...words] = title.split(/\s+/u);
  const lines: string[] = [];
  let line = firstWord;

  for (const word of words) {
    const nextLine = `${line} ${word}`;
    if ([...nextLine].length > 20) {
      lines.push(line);
      line = word;
    } else {
      line = nextLine;
    }
  }
  lines.push(line);

  return (
    <span className={cn("block text-xs font-semibold uppercase tracking-[0.08em] whitespace-pre-line [overflow-wrap:anywhere]", className)}>
      {lines.join("\n")}
    </span>
  );
}
