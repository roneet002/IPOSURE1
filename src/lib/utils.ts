/** Tiny markdown subset used by long tool copy: ##, **bold**, lists, tables, links. */
export function renderMarkdown(input: string | null | undefined): string {
  if (!input) return "";
  const escape = (text: string) =>
    text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      // Quotes are escaped too: the link builder below drops the URL into href="…", and an
      // unescaped `"` there would end the attribute and let the rest become an event handler.
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const blocks = escape(input).split(/\n{2,}/);
  return blocks
    .map((block) => {
      const trimmed = block.trim();
      if (!trimmed) return "";
      const heading = trimmed.match(/^(#{1,4})\s+(.*)$/);
      if (heading) {
        const level = Math.min(2 + heading[1].length - 1, 5);
        return `<h${level}>${inline(heading[2])}</h${level}>`;
      }
      if (/^[-*]\s+/m.test(trimmed) && trimmed.split("\n").every((line) => /^\s*[-*]\s+/.test(line))) {
        const items = trimmed
          .split("\n")
          .map((line) => `<li>${inline(line.replace(/^\s*[-*]\s+/, ""))}</li>`)
          .join("");
        return `<ul>${items}</ul>`;
      }
      if (/^\|.*\|$/m.test(trimmed) && trimmed.split("\n").length > 1) {
        const rows = trimmed.split("\n").map((line) =>
          line
            .split("|")
            .slice(1, -1)
            .map((cell) => cell.trim())
        );
        const [head, ...body] = rows;
        const isDivider = (cells: string[]) => cells.every((cell) => /^:?-{2,}:?$/.test(cell));
        const headRow = isDivider(head) ? null : head;
        const bodyRows = headRow ? body : rows;
        const thead = headRow ? `<thead><tr>${headRow.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead>` : "";
        const tbody = `<tbody>${bodyRows
          .filter((cells) => !isDivider(cells))
          .map((cells) => `<tr>${cells.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`)
          .join("")}</tbody>`;
        return `<table>${thead}${tbody}</table>`;
      }
      return `<p>${inline(trimmed).replace(/\n/g, "<br />")}</p>`;
    })
    .join("\n");
}

function inline(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*]+?)\*/g, "$1<em>$2</em>")
    .replace(/`([^`]+?)`/g, "<code>$1</code>")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="nofollow noopener">$1</a>');
}
