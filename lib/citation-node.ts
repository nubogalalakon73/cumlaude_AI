import { Node, mergeAttributes } from "@tiptap/core";
import type { Node as PMNode } from "@tiptap/pm/model";

/**
 * Sitasi in-text sebagai satu kesatuan (atom), misalnya "(Wijaya, 2024)".
 * Dibuat atom supaya tidak bisa terpotong sebagian dan mengetik tepat setelahnya aman.
 * Menyimpan id karya OpenAlex agar daftar pustaka bisa disusun otomatis.
 */
export const CitationNode = Node.create({
  name: "citation",
  group: "inline",
  inline: true,
  atom: true,
  selectable: true,
  draggable: false,

  addAttributes() {
    return {
      workId: {
        default: null,
        parseHTML: (el) => el.getAttribute("data-work-id"),
        renderHTML: (attrs) => ({ "data-work-id": attrs.workId }),
      },
      page: {
        default: null,
        parseHTML: (el) => Number(el.getAttribute("data-page")) || null,
        renderHTML: (attrs) => (attrs.page ? { "data-page": attrs.page } : {}),
      },
      label: {
        default: "",
        parseHTML: (el) => el.textContent ?? "",
        renderHTML: () => ({}),
      },
    };
  },

  parseHTML() {
    return [{ tag: "span[data-work-id]" }];
  },

  renderHTML({ node, HTMLAttributes }) {
    return ["span", mergeAttributes(HTMLAttributes, { class: "cite" }), node.attrs.label];
  },

  renderText({ node }) {
    return node.attrs.label;
  },
});

/** Teks polos untuk node daun, supaya sitasi ikut terbaca di textBetween. */
export function leafText(node: PMNode) {
  return node.type.name === "citation" ? (node.attrs.label as string) : "";
}

/** Teks polos rentang dokumen, termasuk label sitasi. */
export function docText(doc: PMNode, from: number, to: number, blockSeparator = "\n") {
  return doc.textBetween(from, to, blockSeparator, leafText);
}

/** Kumpulkan id karya yang masih disitasi di naskah, sesuai urutan kemunculan. */
export function collectCitedIds(doc: PMNode) {
  const ids: string[] = [];
  doc.descendants((node) => {
    if (node.type.name === "citation" && node.attrs.workId && !ids.includes(node.attrs.workId)) {
      ids.push(node.attrs.workId);
    }
  });
  return ids;
}
