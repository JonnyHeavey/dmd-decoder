"use client";

import { LazyMotion, domMax } from "framer-motion";
import { ReactNode } from "react";

export const AnimationProvider = ({ children }: { children: ReactNode }) => {
  return (
    <LazyMotion features={domMax} strict>
      {children}
    </LazyMotion>
  );
};
