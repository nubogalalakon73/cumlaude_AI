import { Extension } from "@tiptap/core";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";

export interface GhostState {
  text: string;
  pos: number;
}

export const ghostKey = new PluginKey<GhostState | null>("cumlaudeGhost");

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    ghostText: {
      setGhost: (text: string, pos: number) => ReturnType;
      clearGhost: () => ReturnType;
      acceptGhost: () => ReturnType;
    };
  }
}

export function getGhost(state: import("@tiptap/pm/state").EditorState) {
  return ghostKey.getState(state) ?? null;
}

/**
 * Ghost-text: saran AI berwarna pudar yang tampil setelah kursor.
 * Tab menerima, Escape atau mengetik apa pun membatalkan.
 */
export const GhostText = Extension.create({
  name: "ghostText",

  addCommands() {
    return {
      setGhost:
        (text, pos) =>
        ({ tr, dispatch }) => {
          if (dispatch) tr.setMeta(ghostKey, { text, pos }).setMeta("addToHistory", false);
          return true;
        },
      clearGhost:
        () =>
        ({ tr, state, dispatch }) => {
          if (!getGhost(state)) return false;
          if (dispatch) tr.setMeta(ghostKey, null).setMeta("addToHistory", false);
          return true;
        },
      acceptGhost:
        () =>
        ({ tr, state, dispatch }) => {
          const ghost = getGhost(state);
          if (!ghost) return false;
          if (dispatch) {
            tr.insertText(ghost.text, ghost.pos);
            tr.setMeta(ghostKey, null);
          }
          return true;
        },
    };
  },

  addKeyboardShortcuts() {
    return {
      Tab: ({ editor }) => {
        if (!getGhost(editor.state)) return false;
        return editor.commands.acceptGhost();
      },
      Escape: ({ editor }) => editor.commands.clearGhost(),
    };
  },

  addProseMirrorPlugins() {
    return [
      new Plugin<GhostState | null>({
        key: ghostKey,
        state: {
          init: () => null,
          apply(tr, value) {
            const meta = tr.getMeta(ghostKey) as GhostState | null | undefined;
            if (meta !== undefined) return meta;
            // Dokumen berubah atau kursor pindah: saran batal.
            if (value && (tr.docChanged || tr.selectionSet)) return null;
            return value;
          },
        },
        props: {
          decorations(state) {
            const ghost = ghostKey.getState(state);
            if (!ghost || !ghost.text) return null;
            const widget = Decoration.widget(
              ghost.pos,
              () => {
                const span = document.createElement("span");
                span.className = "ghost-text";
                span.setAttribute("data-testid", "ghost-text");
                span.setAttribute("aria-hidden", "true");
                span.textContent = ghost.text;
                const hint = document.createElement("kbd");
                hint.className = "ghost-hint";
                hint.textContent = "Tab";
                span.appendChild(hint);
                return span;
              },
              { side: 1, ignoreSelection: true, key: `ghost-${ghost.pos}-${ghost.text.length}` },
            );
            return DecorationSet.create(state.doc, [widget]);
          },
        },
      }),
    ];
  },
});
