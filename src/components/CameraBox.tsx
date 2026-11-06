import { forwardRef } from "react";
import { Camera } from "lucide-react";

/** Webcam preview with an optional face box overlay (coordinates in video pixels). */
export const CameraBox = forwardRef<HTMLVideoElement, { active: boolean; box?: { x: number; y: number; width: number; height: number } | null; label?: string | undefined; known?: boolean }>(
  ({ active, box, label, known }, ref) => (
    <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-primary">
      <video ref={ref} muted playsInline className="absolute inset-0 w-full h-full object-cover -scale-x-100" />
      {!active && <div className="absolute inset-0 flex flex-col items-center justify-center text-primary-foreground/70 gap-2"><Camera size={40} /><span className="text-sm">Camera is off</span></div>}
      {active && box && (
        <div className={`absolute border-4 rounded-lg ${known ? "border-success" : "border-warning"}`}
          style={{ right: `${(box.x / 640) * 100}%`, top: `${(box.y / 480) * 100}%`, width: `${(box.width / 640) * 100}%`, height: `${(box.height / 480) * 100}%` }}>
          {label && <span className={`absolute -top-7 left-0 whitespace-nowrap rounded px-2 py-0.5 text-xs font-semibold ${known ? "bg-success text-success-foreground" : "bg-warning text-foreground"}`}>{label}</span>}
        </div>
      )}
    </div>
  ),
);
CameraBox.displayName = "CameraBox";
