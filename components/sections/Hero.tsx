"use client";

import { motion } from "framer-motion";
import { ArrowRight, Download, Mail } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { portfolioConfig } from "@/config/portfolio";

export function Hero() {
    const { personal } = portfolioConfig;

    return (
        <Section className="flex flex-col items-center justify-center min-h-[90vh] text-center">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="space-y-6 max-w-3xl"
            >
                <div className="space-y-2">
                    <span className="text-sm md:text-base font-semibold text-accent tracking-wider uppercase">
                        Portfolio
                    </span>
                    <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-foreground">
                        Hi, I'm <span className="text-primary">{personal.name}</span>
                    </h1>
                    <h2 className="text-2xl md:text-4xl font-semibold text-muted-foreground">
                        {personal.title}
                    </h2>
                </div>

                <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                    {personal.bio}
                </p>

                <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
                    <Button size="lg" onClick={() => document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" })}>
                        View Projects <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="lg" onClick={() => window.open("/cv.pdf", "_blank")}>
                        Resume <Download className="ml-2 h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="lg" onClick={() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })}>
                        Contact Me <Mail className="ml-2 h-4 w-4" />
                    </Button>
                </div>
            </motion.div>
        </Section>
    );
}
