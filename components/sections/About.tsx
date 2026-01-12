"use client";

import { motion } from "framer-motion";
import { Section } from "@/components/ui/Section";
import { Card, CardContent } from "@/components/ui/Card";
import { portfolioConfig } from "@/config/portfolio";

export function About() {
    return (
        <Section id="about" className="bg-muted/30">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="space-y-12"
            >
                <div className="text-center space-y-4">
                    <h2 className="text-3xl md:text-4xl font-bold">About Me</h2>
                    <p className="text-muted-foreground max-w-2xl mx-auto">
                        My journey into the world of Artificial Intelligence and Software Engineering.
                    </p>
                </div>

                <div className="grid md:grid-cols-2 gap-8 items-center">
                    <div className="space-y-6">
                        <p className="text-lg leading-relaxed text-muted-foreground">
                            I am an engineering student passionate about solving complex problems through data and algorithms.
                            Specializing in <strong className="text-foreground">Machine Learning</strong> and <strong className="text-foreground">Backend Development</strong>,
                            I strive to build intelligent systems that bridge the gap between theory and production.
                        </p>
                        <p className="text-lg leading-relaxed text-muted-foreground">
                            Currently, I am looking for opportunities to apply my skills in a dynamic environment, contributing to innovative projects
                            while continuing to learn and grow as a developer.
                        </p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <Card>
                            <CardContent className="flex flex-col items-center justify-center p-6 text-center space-y-2">
                                <span className="text-4xl font-bold text-primary">5+</span>
                                <span className="text-sm text-muted-foreground">Years Coding</span>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="flex flex-col items-center justify-center p-6 text-center space-y-2">
                                <span className="text-4xl font-bold text-primary">10+</span>
                                <span className="text-sm text-muted-foreground">Projects</span>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="flex flex-col items-center justify-center p-6 text-center space-y-2">
                                <span className="text-4xl font-bold text-primary">5+</span>
                                <span className="text-sm text-muted-foreground">Hackathons</span>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="flex flex-col items-center justify-center p-6 text-center space-y-2">
                                <span className="text-4xl font-bold text-primary">100%</span>
                                <span className="text-sm text-muted-foreground">Dedication</span>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </motion.div>
        </Section>
    );
}
