import { useEffect, useRef, useState } from "react";
import type { Screen } from "./shared";

const RAK_PIRING = { target: "375m 50m -220m", orbit: "0deg 80deg 0m" };
const WASTAFEL = { target: "150m -2m 16m", orbit: "100deg 75deg -10m" };
const POLA_MAKAN = { target: "375m 40m -220m", orbit: "0deg 80deg 0m" };
const KULKAS = { target: "500m 25m -15m", orbit: "-65deg 80deg 50m" };

const kitchenCamera: Record<Screen, { target: string; orbit: string }> = {
  landing: { target: "342m 33m auto", orbit: "0deg 75deg 10m" },
  budget: { target: "342m 35m -55m", orbit: "0deg 75deg 100m" },
  tools: { target: "333m -5m -220m", orbit: "0deg 75deg 18m" },
  meals: RAK_PIRING,
  diet: POLA_MAKAN,
  fridge: KULKAS,
  allergy: WASTAFEL,
  done: { target: "342m 35m -55m", orbit: "0deg 75deg 100m" },
};

function setKitchenCamera(viewer: Element, screen: Screen) {
  const camera = kitchenCamera[screen];
  viewer.setAttribute("camera-target", camera.target);
  viewer.setAttribute("camera-orbit", camera.orbit);
}

export default function KitchenModel({ screen, onProgress, onReady }: { screen: Screen; onProgress: (value: number) => void; onReady: () => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef(screen);
  const [status, setStatus] = useState("Menyiapkan dapur 3D…");

  useEffect(() => {
    screenRef.current = screen;
  }, [screen]);

  useEffect(() => {
    const viewerContainer = containerRef.current;
    if (!viewerContainer) return;

    let disposed = false;
    let viewer: HTMLElement | null = null;
    const handleLoad = () => { setStatus(""); onReady(); };
    const handleError = () => { setStatus("Model dapur belum bisa dimuat. Coba muat ulang halaman."); onReady(); };
    const handleProgress = (event: Event) => onProgress((event as CustomEvent<{ totalProgress: number }>).detail.totalProgress);
    const timeout = window.setTimeout(onReady, 20000);

    const mountViewer = async () => {
      try {
        await import("@google/model-viewer");
        if (disposed) return;

        viewer = document.createElement("model-viewer");
        setKitchenCamera(viewer, screenRef.current);
        viewer.setAttribute("src", "/dapur.glb");
        viewer.setAttribute("alt", "Dapur modern dengan peralatan masak");
        viewer.setAttribute("loading", "eager");
        viewer.setAttribute("shadow-intensity", "0.6");
        viewer.setAttribute("interpolation-decay", "120");
        viewer.style.display = "block";
        viewer.style.width = "100%";
        viewer.style.height = "100%";
        viewer.addEventListener("load", handleLoad);
        viewer.addEventListener("error", handleError);
        viewer.addEventListener("progress", handleProgress);
        viewerContainer.replaceChildren(viewer);
      } catch (error) {
        console.error("Gagal memuat viewer dapur 3D:", error);
        setStatus("Tampilan dapur 3D tidak dapat dimuat saat ini.");
        onReady();
      }
    };

    void mountViewer();
    return () => {
      disposed = true;
      viewer?.removeEventListener("load", handleLoad);
      viewer?.removeEventListener("error", handleError);
      viewer?.removeEventListener("progress", handleProgress);
      window.clearTimeout(timeout);
      viewerContainer.replaceChildren();
    };
  }, [onProgress, onReady]);

  useEffect(() => {
    const viewer = containerRef.current?.querySelector("model-viewer");
    if (viewer) setKitchenCamera(viewer, screen);
  }, [screen]);

  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;
    const logPoint = (event: MouseEvent) => {
      const viewer = containerRef.current?.querySelector("model-viewer") as
        | (Element & { positionAndNormalFromPoint(x: number, y: number): { position: object } | null })
        | null;
      const hit = viewer?.positionAndNormalFromPoint(event.clientX, event.clientY);
      if (hit) console.log("target:", String(hit.position));
    };
    window.addEventListener("dblclick", logPoint);
    return () => window.removeEventListener("dblclick", logPoint);
  }, []);

  return (
    <div className="kitchen-model">
      <div className="model-viewer-slot" ref={containerRef} />
      {status && <p className="model-status" role="status">{status}</p>}
    </div>
  );
}
