"use client";
import Hero from "@/components/home/Hero";
import Intro from "@/components/home/Intro";
import Partners from "@/components/home/Partners";
import Popular from "@/components/home/Popular";
import Plan from "@/components/home/Plan";
import Recommend from "@/components/home/Recommend";
import Faq from "@/components/home/Faq";
import Discount from "@/components/home/Discount";
import Stats from "@/components/home/Stats";

export default function Home() {
  return (
    <main className="home">
      <Hero />
      <Intro />
      <Partners />
      <div className="container">
        <Popular />
        <Plan />
        <Recommend />
        <Faq />
        <Discount />
        <Stats />
      </div>
    </main>
  );
}
