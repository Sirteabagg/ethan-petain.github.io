"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ExternalLink, Github, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/Card";
import { Section } from "@/components/ui/Section";
import { portfolioConfig } from "@/config/portfolio";
import { getGithubProjects, type GitHubRepo } from "@/lib/github";

type Project = {
    title: string;
    description: string;
    techStack: string[];
    repoUrl: string;
    demoUrl?: string;
};

export function Projects() {
    const { projects: configProjects, socials } = portfolioConfig;
    const [githubProjects, setGithubProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const githubUrl = socials.find(s => s.platform === "GitHub")?.url;
                const username = githubUrl ? githubUrl.split("/").pop() : "Sirteabagg";

                if (username) {
                    const repos = await getGithubProjects(username);
                    // Filter out forks and transform to Project type
                    const formattedRepos = repos
                        .map((repo) => ({
                            title: repo.name.replace(/-/g, " ").replace(/_/g, " "), // Clean up title
                            description: repo.description || "No description provided.",
                            techStack: [repo.language, ...(repo.topics || [])].filter(Boolean) as string[],
                            repoUrl: repo.html_url,
                            demoUrl: repo.homepage || undefined,
                        }))
                        .slice(0, 6); // Limit to 6 latest

                    setGithubProjects(formattedRepos);
                }
            } catch (error) {
                console.error("Failed to load GitHub projects", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProjects();
    }, [socials]);

    // Combine config projects (pinned) with fetched projects, avoiding duplicates by URL
    const allProjects = [
        ...configProjects,
        ...githubProjects.filter(gp => !configProjects.some(cp => cp.repoUrl === gp.repoUrl))
    ];

    return (
        <Section id="projects" className="bg-muted/30">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="space-y-12"
            >
                <div className="text-center space-y-4">
                    <h2 className="text-3xl md:text-4xl font-bold">Featured Projects</h2>
                    <p className="text-muted-foreground max-w-2xl mx-auto">
                        A selection of my recent work in AI, Backend, and Web Development.
                    </p>
                </div>

                {loading && configProjects.length === 0 ? (
                    <div className="flex justify-center p-12">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {allProjects.map((project, index) => (
                            <motion.div
                                key={project.repoUrl}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                            >
                                <Card className="h-full flex flex-col hover:shadow-lg transition-shadow">
                                    <CardHeader>
                                        <CardTitle className="capitalize">{project.title}</CardTitle>
                                        <div className="flex flex-wrap gap-2 pt-2">
                                            {project.techStack.slice(0, 4).map((tech) => (
                                                <Badge key={tech} variant="secondary" className="text-xs">
                                                    {tech}
                                                </Badge>
                                            ))}
                                        </div>
                                    </CardHeader>
                                    <CardContent className="flex-1">
                                        <CardDescription className="text-sm leading-relaxed line-clamp-4">
                                            {project.description}
                                        </CardDescription>
                                    </CardContent>
                                    <CardFooter className="flex gap-4 pt-4">
                                        <Button variant="outline" size="sm" className="w-full" onClick={() => window.open(project.repoUrl, "_blank")}>
                                            <Github className="mr-2 h-4 w-4" /> Code
                                        </Button>
                                        {project.demoUrl && (
                                            <Button size="sm" className="w-full" onClick={() => window.open(project.demoUrl, "_blank")}>
                                                <ExternalLink className="mr-2 h-4 w-4" /> Demo
                                            </Button>
                                        )}
                                    </CardFooter>
                                </Card>
                            </motion.div>
                        ))}
                    </div>
                )}
            </motion.div>
        </Section>
    );
}
