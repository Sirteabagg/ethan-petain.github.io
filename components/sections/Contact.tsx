"use client";

import { motion } from "framer-motion";
import { Mail, Github, Linkedin, Send } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { portfolioConfig } from "@/config/portfolio";

export function Contact() {
    const { personal, socials } = portfolioConfig;

    return (
        <Section id="contact">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="space-y-12"
            >
                <div className="text-center space-y-4">
                    <h2 className="text-3xl md:text-4xl font-bold">Get In Touch</h2>
                    <p className="text-muted-foreground max-w-2xl mx-auto">
                        Interested in working together? Feel free to reach out for collaborations or just a friendly hello.
                    </p>
                </div>

                <div className="grid md:grid-cols-2 gap-12 max-w-4xl mx-auto">
                    <div className="space-y-6">
                        <h3 className="text-2xl font-semibold">Contact Information</h3>
                        <p className="text-muted-foreground">
                            I'm currently opening to new opportunities. Whether you have a question or just want to say hi, I'll try my best to get back to you!
                        </p>

                        <div className="space-y-4">
                            <a href={`mailto:${personal.email}`} className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors">
                                <Mail className="h-5 w-5" />
                                {personal.email}
                            </a>

                            <div className="flex gap-4 pt-4">
                                {socials.map((social) => {
                                    const Icon = social.platform === "GitHub" ? Github : social.platform === "LinkedIn" ? Linkedin : Mail;
                                    return (
                                        <Button
                                            key={social.platform}
                                            variant="outline"
                                            size="sm"
                                            className="h-10 w-10 p-0 rounded-full"
                                            onClick={() => window.open(social.url, "_blank")}
                                            title={social.platform}
                                        >
                                            <Icon className="h-5 w-5" />
                                        </Button>
                                    )
                                })}
                            </div>
                        </div>
                    </div>

                    <Card>
                        <CardContent className="p-6">
                            <form className="space-y-4" onSubmit={(e) => {
                                e.preventDefault();
                                const form = e.currentTarget;
                                const message = (form.elements.namedItem('message') as HTMLTextAreaElement).value;
                                const body = `${message}`;
                                window.location.href = `mailto:${personal.email}?subject=Contact from Portfolio&body=${encodeURIComponent(body)}`;
                            }}>
                                <div className="space-y-2">
                                    <label htmlFor="name" className="text-sm font-medium">Name</label>
                                    <input
                                        id="name"
                                        name="name"
                                        type="text"
                                        placeholder="Your Name"
                                        className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="email" className="text-sm font-medium">Email</label>
                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        placeholder="name@example.com"
                                        className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="message" className="text-sm font-medium">Message</label>
                                    <textarea
                                        id="message"
                                        name="message"
                                        placeholder="Your message..."
                                        className="flex min-h-[120px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                        required
                                    />
                                </div>
                                <Button type="submit" className="w-full">
                                    Send Message <Send className="ml-2 h-4 w-4" />
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </motion.div>
        </Section>
    );
}
