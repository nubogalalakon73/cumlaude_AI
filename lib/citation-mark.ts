import { Mark, mergeAttributes } from "@tiptap/core";

/** Tanda untuk sitasi in-text. Menyimpan id karya OpenAlex agar daftar pustaka bisa disusun otomatis. */
export const CitationMark = Mark.create({
  name: "citation",
  inclusive: false,
  excludes: "_",

  addAttributes() {
    return {
      workId: {
        default: null,
        parseHTML: (el) => el.getAttribute("data-work-id"),
        renderHTML: (attrs) => ({ "data-work-id": attrs.workId }),
      },
    };
  },

  parseHTML() {
    return [{ tag: "span[data-work-id]" }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["span", mergeAttributes(HTMLAttributes, { class: "cite" }), 0];
  },
});

/** Kumpulkan id karya yang masih disitasi di naskah, sesuai urutan kemunculan. */
export function collectCitedIds(doc: import("@tiptap/pm/model").Node) {
  const ids: string[] = [];
  doc.descendants((node) => {
    for (const mark of node.marks) {
      if (mark.type.name === "citation" && mark.attrs.workId && !ids.includes(mark.attrs.workId)) {
        ids.push(mark.attrs.workId);
      }
    }
  });
  return ids;
}
