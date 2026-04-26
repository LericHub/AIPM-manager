import { useEffect, useRef, useState } from "react";
import { Tldraw, type Editor, type TLStoreSnapshot } from "@tldraw/tldraw";
import "@tldraw/tldraw/tldraw.css";
import { normalizeWireframeSnapshot } from "../utils/wireframePrompts";

type WireframeEditorProps = {
  snapshot: TLStoreSnapshot | null;
  onChange?: (snapshot: TLStoreSnapshot) => void;
  onLoadError?: (error: Error) => void;
};

export function WireframeEditor({ snapshot, onChange, onLoadError }: WireframeEditorProps) {
  const editorRef = useRef<Editor | null>(null);
  const unsubscribeRef = useRef<(() => void) | null>(null);
  const lastAppliedSnapshotRef = useRef<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  const applySnapshot = (editor: Editor, nextSnapshot: TLStoreSnapshot) => {
    try {
      const normalizedSnapshot = normalizeWireframeSnapshot(
        nextSnapshot,
        editor.store.getStoreSnapshot() as {
          schema: Record<string, unknown>;
          store: Record<string, unknown>;
        },
      ) as TLStoreSnapshot;
      editor.store.loadStoreSnapshot(normalizedSnapshot);
      lastAppliedSnapshotRef.current = JSON.stringify(nextSnapshot);
    } catch (error) {
      const normalizedError = error instanceof Error ? error : new Error("线框图加载失败");
      console.error("Failed to load wireframe snapshot:", normalizedError);
      onLoadError?.(normalizedError);
    }
  };

  useEffect(() => {
    return () => {
      unsubscribeRef.current?.();
      unsubscribeRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!snapshot || !editorRef.current || !isReady) {
      return;
    }

    const serializedSnapshot = JSON.stringify(snapshot);
    if (lastAppliedSnapshotRef.current === serializedSnapshot) {
      return;
    }

    applySnapshot(editorRef.current, snapshot);
  }, [isReady, onLoadError, snapshot]);

  const handleMount = (editor: Editor) => {
    editorRef.current = editor;
    setIsReady(true);

    if (snapshot) {
      applySnapshot(editor, snapshot);
    } else {
      lastAppliedSnapshotRef.current = JSON.stringify(editor.store.getStoreSnapshot());
    }

    unsubscribeRef.current?.();
    unsubscribeRef.current = editor.store.listen(
      () => {
        const nextSnapshot = editor.store.getStoreSnapshot();
        lastAppliedSnapshotRef.current = JSON.stringify(nextSnapshot);
        onChange?.(nextSnapshot);
      },
      { scope: "document", source: "user" },
    );
  };

  return (
    <div style={{ width: "100%", height: "100%", background: "#fff" }}>
      <Tldraw onMount={handleMount} />
    </div>
  );
}
