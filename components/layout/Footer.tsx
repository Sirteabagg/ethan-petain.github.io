import { portfolioConfig } from "@/config/portfolio";

export function Footer() {
    const { personal } = portfolioConfig;

    return (
        <footer className="border-t py-8 mt-12 bg-muted/20">
            <div className="container mx-auto px-6 text-center text-sm text-muted-foreground">
                <p>
                    &copy; {new Date().getFullYear()} {personal.name}. All rights reserved.
                </p>
                <p className="mt-2">
                    Built with Next.js, Tailwind CSS & Framer Motion.
                </p>
            </div>
        </footer>
    );
}
