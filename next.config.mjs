/** @type {import('next').NextConfig} */
const nextConfig = {
    output: 'export',
    // Base path for GitHub Pages
    basePath: '/ethan-petain',
    // Disable image optimization (incompatible with static export)
    images: {
        unoptimized: true,
    },
};

export default nextConfig;
