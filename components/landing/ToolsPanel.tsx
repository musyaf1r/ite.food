import Image from "next/image";
import { useRef, useState } from "react";
import { AnimatePresence, motion, type HTMLMotionProps } from "framer-motion";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { COOKING_TOOLS, getVisibleCookingTools } from "@/data/cooking-tools";

export default function ToolsPanel({ selectedTools, onToggle, onBack, onContinue, screenMotion, reducedMotion }: {
  selectedTools: string[];
  onToggle: (id: string) => void;
  onBack: () => void;
  onContinue: () => void;
  screenMotion: HTMLMotionProps<"section">;
  reducedMotion: boolean;
}) {
  const [activeTool, setActiveTool] = useState(0);
  const [carouselDirection, setCarouselDirection] = useState(1);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const moveTool = (direction: -1 | 1) => {
    setCarouselDirection(direction);
    setActiveTool((current) => (current + direction + COOKING_TOOLS.length) % COOKING_TOOLS.length);
  };
  const visibleTools = getVisibleCookingTools(activeTool);

  return (
    <motion.section
      className="tools-layer max-[760px]:!items-end max-[760px]:!p-0"
      aria-labelledby="tools-title"
      {...screenMotion}
      onAnimationComplete={() => titleRef.current?.focus()}
    >
      <button className="budget-back tools-back" type="button" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> Kembali ke budget
      </button>
      <div className="equipment-section max-[760px]:!h-[50svh] max-[760px]:!max-h-[50svh] max-[760px]:!w-full max-[760px]:!rounded-b-none max-[760px]:!px-3 max-[760px]:!py-3 max-h-full overflow-y-auto rounded-[32px] bg-white/70 px-6 py-6 shadow-xl ring-1 ring-black/5 backdrop-blur-md">
        <p className="equipment-eyebrow max-[760px]:!hidden">Peralatan dapur</p>
        <h2 id="tools-title" ref={titleRef} tabIndex={-1}>Pilih alat masakmu</h2>
        <p className="equipment-description max-[760px]:!hidden">Klik kartu untuk memilih alat, klik lagi untuk membatalkan.</p>
        <div className="equipment-carousel" role="region" aria-label="Koleksi alat dapur" aria-roledescription="carousel">
          <button className="carousel-arrow" type="button" aria-label="Alat sebelumnya" onClick={() => moveTool(-1)}>
            <ArrowLeft size={20} aria-hidden="true" />
          </button>
          <div className="equipment-track">
            <AnimatePresence initial={false} mode="popLayout">
              {visibleTools.map(({ position, index, tool }) => (
                <motion.div
                  key={tool.id}
                  layout="position"
                  className={`equipment-slide ${position === 0 ? "is-current" : "is-neighbor"}`}
                  initial={reducedMotion ? false : { opacity: 0, x: carouselDirection * 24 }}
                  animate={{ opacity: 1, scale: position === 0 ? 1 : 0.9, x: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: carouselDirection * -24 }}
                  transition={{ duration: reducedMotion ? 0 : 0.36, ease: [0.22, 1, 0.36, 1] }}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${tool.name}, ${index + 1} dari ${COOKING_TOOLS.length}`}
                >
                  <motion.button
                    type="button"
                    whileHover={reducedMotion ? undefined : { y: -6 }}
                    whileTap={{ scale: 0.97 }}
                    aria-pressed={selectedTools.includes(tool.id)}
                    onClick={() => {
                      if (position !== 0) moveTool(position < 0 ? -1 : 1);
                      if (position === 0 || !selectedTools.includes(tool.id)) onToggle(tool.id);
                    }}
                    className={`max-[760px]:!w-[min(100%,190px)] equipment-card ${position === 0 ? "is-current" : "is-neighbor"} ${selectedTools.includes(tool.id) ? "is-selected" : ""}`}
                  >
                    {selectedTools.includes(tool.id) && (
                      <span className="absolute right-4 top-4 z-10 grid h-8 w-8 place-items-center rounded-full bg-[#075a76] text-white shadow-md">
                        <Check size={18} aria-hidden="true" />
                      </span>
                    )}
                    <span className="equipment-image-wrap">
                      <Image src={tool.image} width={640} height={640} sizes="(max-width: 760px) 78vw, 28vw" alt="" />
                    </span>
                    <span className="equipment-name">{tool.name}</span>
                  </motion.button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          <button className="carousel-arrow" type="button" aria-label="Alat berikutnya" onClick={() => moveTool(1)}>
            <ArrowRight size={20} aria-hidden="true" />
          </button>
        </div>
        <div className="mt-5 max-[760px]:!mt-2 flex flex-wrap items-center justify-center gap-3">
          <Button type="button" className="min-w-44" disabled={selectedTools.length === 0} onClick={onContinue}>
            Lanjut ({selectedTools.length}) <ArrowRight size={17} aria-hidden="true" />
          </Button>
        </div>
        <p className="equipment-count" aria-live="polite">{activeTool + 1} / {COOKING_TOOLS.length}</p>
      </div>
    </motion.section>
  );
}
