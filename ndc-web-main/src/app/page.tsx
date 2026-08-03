import { Metadata } from "next";
import Image from "next/image";
import Landing from "./_landing/page";

export const metadata: Metadata = {
  title: "Home",
  description: "Welcome to Nagarjuna Degree College (NDC). We offer world-class undergraduate programs in Science, Commerce, and Management with state-of-the-art infrastructure.",
};

export default function Home() {
  return (
    <Landing/>
  );
}
