export type GitHubRepo = {
    id: number;
    name: string;
    description: string | null;
    html_url: string;
    homepage: string | null;
    topics: string[];
    stargazers_count: number;
    language: string;
};

export async function getGithubProjects(username: string): Promise<GitHubRepo[]> {
    try {
        const res = await fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=6`);

        if (!res.ok) {
            throw new Error(`Failed to fetch projects: ${res.statusText}`);
        }

        const repos = await res.json();
        return repos;
    } catch (error) {
        console.error("Error fetching GitHub projects:", error);
        return [];
    }
}
