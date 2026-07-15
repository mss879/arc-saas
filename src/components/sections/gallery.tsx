"use client";

import { motion } from "framer-motion";
import type { z } from "zod";
import type { gallerySchema } from "@/lib/site-schema";
import { SectionShell, SectionHeading } from "./section-ui";
import { scaleIn, stagger, VIEWPORT } from "./anim";

type Props = z.infer<typeof gallerySchema>["data"];

export function GallerySection({ id, data }: { id?: string; data: Props }) {
  return (
    <SectionShell id={id}>
      {data.title && <SectionHeading title={data.title} />}
      <motion.div
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={VIEWPORT}
        className="grid grid-cols-2 gap-4 md:grid-cols-3"
      >
        {data.images.map((image, i) => (
          <motion.div
            key={i}
            variants={scaleIn}
            className={`group overflow-hidden border ${
              i % 5 === 0 ? "row-span-2" : ""
            }`}
            style={{
              borderColor: "var(--s-border)",
              borderRadius: "var(--s-radius-card)",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image.src}
              alt={image.alt}
              loading="lazy"
              className={`w-full object-cover transition-transform duration-500 group-hover:scale-[1.06] ${
                i % 5 === 0 ? "h-full min-h-64" : "aspect-[4/3]"
              }`}
            />
          </motion.div>
        ))}
      </motion.div>
    </SectionShell>
  );
}
