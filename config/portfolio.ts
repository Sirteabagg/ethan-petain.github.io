import { LucideIcon, Brain, Cpu, Database, Globe, Layers, Server } from "lucide-react";

type SocialLink = {
    platform: string;
    url: string;
    icon: string | LucideIcon;
};

type Project = {
    title: string;
    description: string;
    techStack: string[];
    repoUrl: string;
    demoUrl?: string;
    image?: string;
};

type SkillCategory = {
    title: string;
    skills: string[];
    icon: LucideIcon;
};

export const portfolioConfig = {
    personal: {
        name: "Ethan Petain",
        title: "AI Engineering Student & Backend Developer",
        bio: "Passionate about Artificial Intelligence, Machine Learning, and building scalable backend systems. Currently looking for an internship opportunity.",
        email: "ethan.petain@gmail.com",
        location: "Paris, France",
    },
    socials: [
        {
            platform: "GitHub",
            url: "https://github.com/Sirteabagg",
            icon: "github",
        },
        {
            platform: "LinkedIn",
            url: "https://linkedin.com/in/ethanpetain",
            icon: "linkedin",
        },
    ] as SocialLink[],
    skills: [
        {
            title: "AI / Machine Learning",
            skills: ["Python", "TensorFlow", "Scikit-learn", "OpenCV"],
            icon: Brain,
        },
        {
            title: "Backend",
            skills: ["Node.js", "Python (FastAPI, SpringBoot)", "MongoDB"],
            icon: Server,
        },
        {
            title: "Data Engineering",
            skills: ["SQL", "Apache Spark", "Kafka", "Docker", "ETL Pipelines"],
            icon: Database,
        },
        {
            title: "Tools & DevOps",
            skills: ["Git", "Docker", "Linux"],
            icon: Layers,
        },
    ] as SkillCategory[],
    projects: [] as Project[],
};
