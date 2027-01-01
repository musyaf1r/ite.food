"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DoneCard({ onReview, onSearch }: { onReview: () => void; onSearch: () => void }) {
  const reducedMotion = useReducedMotion();

  return (
    <motion.section
      className="budget-layer max-[760px]:!items-end max-[760px]:!justify-items-center max-[760px]:!p-0"
      aria-labelledby="done-title"
      initial={reducedMotion ? false : { opacity: 0, y: 24, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: reducedMotion ? 0 : -16, transition: { duration: 0.25 } }}
      transition={{ duration: reducedMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="w-full max-w-md rounded-[28px] bg-white/95 p-8 text-center shadow-2xl ring-1 ring-black/5 backdrop-blur-md max-[760px]:!max-w-none max-[760px]:!rounded-b-none">
        <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-[#075a76] text-white">
          <Check size={28} aria-hidden="true" />
        </span>
        <h2 id="done-title" className="m-0 text-3xl font-extrabold tracking-tight">Pilihanmu sudah lengkap</h2>
        <p className="mb-6 mt-2 text-sm text-black/55">Cek lagi pilihanmu, atau langsung cari resepnya.</p>
        <div className="flex flex-col gap-2">
          <Button type="button" className="w-full" onClick={onSearch}>
            Cari resep <ArrowRight size={17} aria-hidden="true" />
          </Button>
          <Button type="button" variant="outline" className="w-full" onClick={onReview}>Cek kembali</Button>
        </div>
      </div>
    </motion.section>
  );
}