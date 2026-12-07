"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import ExportedImage from "next-image-export-optimizer";
import { BudouxText } from './ui/BudouxText';

const backgroundSlides = [
  "/images/slideshow/slide1.JPG",
  "/images/slideshow/slide2.JPG",
  "/images/slideshow/slide3.JPG",
  "/images/slideshow/slide4.jpg",
];

export function Hero({ latestWeekly }: {
  latestWeekly: { slug: string; title: string; date: string } | null;
}) {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % backgroundSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative overflow-hidden lg:min-h-[600px] flex flex-col lg:flex-row items-center max-w-screen-2xl mx-auto w-full">
      
      {/* Background Decor (Left Side only) */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[100px] -z-10 pointer-events-none opacity-50 -translate-x-1/2 -translate-y-1/2" />
      
      {/* Container for Text Content */}
      <div className="w-full min-w-0 lg:min-w-auto px-lk-lg lg:h-full relative z-10 flex flex-1 items-center py-4 lg:py-0 order-2 lg:order-1">
        <div className="w-full min-w-0 lg:min-w-auto lg:w-[45%]">
            
            {/* Left Column: Text */}
            <div className="space-y-3 lg:space-y-lk-xl max-w-2xl">
                <div>
                    <h1 className="text-[clamp(2.5rem,8vw,6rem)] font-bold font-outfit tracking-tighter text-foreground text-balance leading-none py-1">
                    {/* "Handwriting" Reveal Animation */}
                        <span
                            className="hero-heading-reveal inline-block relative overflow-hidden pb-1"
                            style={{ whiteSpace: "nowrap" }}
                        >
                            Smart Tech,
                        </span>
                    <br />
                        <span
                            className="hero-heading-reveal hero-heading-reveal-delayed text-primary bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-400 inline-block relative overflow-hidden pb-1"
                            style={{ whiteSpace: "nowrap" }}
                        >
                            Richer Life.
                        </span>
                    </h1>
                </div>
                
                <p
                    className="text-[clamp(0.9rem,3vw,1.25rem)] text-muted-foreground max-w-lg leading-relaxed text-pretty font-medium"
                >
                    <BudouxText>スマートな技術で、人生をより豊かに。</BudouxText><br />
                    <BudouxText>最新デバイスの実機レビューと、生活を変えるデジタルの活用術をお届けします。</BudouxText>
                </p>
                
                <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-lk-sm sm:gap-lk-md">
                        {latestWeekly && (
                            <Link href={`/blog/${latestWeekly.slug}`} aria-label={`最新号を読む: ${latestWeekly.title}`} className="group inline-flex min-h-11 items-center gap-2 px-lk-md sm:px-lk-lg py-lk-md text-sm sm:text-base rounded-full bg-primary text-primary-foreground font-bold shadow-xl shadow-primary/20 hover:bg-primary/90 transition-all relative overflow-hidden whitespace-nowrap">
                                <span className="relative z-10">最新号を読む</span>
                                <time className="relative z-10 font-outfit text-xs font-semibold rounded-full bg-black/10 px-2 py-0.5" dateTime={latestWeekly.date}>{latestWeekly.date.slice(5).replace(/-/g, '.')}</time>
                                <span className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                            </Link>
                        )}
                        <Link href={`/tags/${encodeURIComponent('レビュー')}`} className="inline-flex min-h-11 items-center px-lk-md sm:px-lk-lg py-lk-md text-sm sm:text-base rounded-full bg-secondary text-secondary-foreground font-bold border border-border/50 hover:bg-secondary/80 transition-all whitespace-nowrap">
                            実機レビュー
                        </Link>
                    </div>
                    <Link href="/reviews" className="text-primary font-bold hover:underline inline-flex items-center gap-1 group text-sm">
                        すべての記事 <span className="group-hover:translate-x-1 transition-transform">→</span>
                    </Link>
                </div>
            </div>

            {/* Right Column: Empty here because image is absolute */}
        </div>
      </div>

      {/* Full Height/Width Slideshow (Right Side) */}
      <div className="relative w-full h-[32vh] min-h-[200px] lg:absolute lg:inset-y-0 lg:right-0 lg:w-[55%] lg:h-full z-0 order-1 lg:order-2">
            <AnimatePresence initial={false} mode="popLayout">
            <motion.div
                key={currentSlide}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.2 }}
                className="absolute inset-0"
            >
                <ExportedImage 
                src={backgroundSlides[currentSlide]} 
                alt="Hero Slideshow" 
                fill
                priority={true}
                className="w-full h-full object-cover"
                />
                {/* Overlay for text contrast if needed, mostly for mobile where text might stack or just aesthetic */}
                <div className="absolute inset-0 bg-black/10 lg:bg-transparent" />
                {/* Gradient fade to left (desktop only) to blend with background if desired, or keep hard edge */}
                <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-background to-transparent hidden lg:block" />
            </motion.div>
            </AnimatePresence>
      </div>

    </section>
  );
}
