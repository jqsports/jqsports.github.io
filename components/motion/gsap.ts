"use client";

// The one place GSAP plugins are registered (spec 0001, M5). Import gsap, ScrollTrigger and
// useGSAP from here, never straight from the packages, so registration happens exactly once.
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export { gsap, ScrollTrigger, useGSAP };
