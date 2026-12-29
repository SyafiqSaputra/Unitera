import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(CustomEase, ScrollTrigger, useGSAP);

const curves = {
  engage: ".18,.72,.30,1",
  standard: ".22,.70,.25,1",
  reveal: ".16,1,.30,1",
  exit: ".45,0,.80,.30",
  travel: ".65,0,.35,1",
  settle: ".20,.80,.26,1.08",
  precise: ".33,0,.20,1",
  calm: ".25,.10,.25,1",
};

for (const [name, curve] of Object.entries(curves)) CustomEase.create("unitera." + name, curve);

export { gsap, ScrollTrigger, useGSAP };
