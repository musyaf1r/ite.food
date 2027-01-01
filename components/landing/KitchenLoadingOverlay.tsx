import Image from "next/image";
import { AnimatePresence, motion, type Transition } from "framer-motion";

export default function KitchenLoadingOverlay({ ready, progress, reducedMotion, transition }: {
  ready: boolean;
  progress: number;
  reducedMotion: boolean;
  transition: Transition;
}) {
  return (
    <AnimatePresence>
      {!ready && (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4 bg-[#f7f8f5]"
          exit={{ opacity: 0 }}
          transition={transition}
          role="status"
        >
          <motion.div animate={reducedMotion ? undefined : { y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 1.4 }}>
            <Image src="/logo.webp" width={72} height={72} alt="" priority />
          </motion.div>
          <p className="text-sm font-semibold">Menyiapkan dapurmu… {Math.round(progress * 100)}%</p>
          <div className="h-1.5 w-56 overflow-hidden rounded-full bg-black/10">
            <div className="h-full bg-[#075a76] transition-[width]" style={{ width: `${progress * 100}%` }} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
