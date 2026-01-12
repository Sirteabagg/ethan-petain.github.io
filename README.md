# Student Portfolio - AI Engineer

A modern, responsive portfolio website built with Next.js, Tailwind CSS, and Framer Motion. Designed for an AI Engineering student to showcase projects and skills.

## Features

- **Modern Stack**: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS.
- **Dynamic Content**: Easy to update via `config/portfolio.ts`.
- **Responsive**: Fully optimized for mobile, tablet, and desktop.
- **Animations**: Smooth transitions with Framer Motion.
- **Icons**: Uses Lucide React for consistent iconography.

## Getting Started

### Prerequisites

- Node.js 18.17+ or later
- npm or yarn

### Installation

1.  Clone the repository:
    ```bash
    git clone https://github.com/yourusername/portfolio.git
    cd portfolio
    ```

2.  Install dependencies:
    ```bash
    npm install
    # or
    yarn install
    ```

3.  Run the development server:
    ```bash
    npm run dev
    # or
    yarn dev
    ```

4.  Open [http://localhost:3000](http://localhost:3000) with your browser.

## Customization

### 1. Personal Information & Projects
Edit `config/portfolio.ts` to update:
- Name, Title, Bio
- Social Links
- Skills List
- Projects

### 2. Styling
- **Colors**: Update CSS variables in `app/globals.css`.
- **Font**: Change fonts in `app/layout.tsx`.

## Deployment

The easiest way to deploy is to use [Vercel](https://vercel.com).

1.  Push your code to GitHub.
2.  Import the project in Vercel.
3.  Deploy!

## License

MIT
