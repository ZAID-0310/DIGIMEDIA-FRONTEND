This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Image optimization (local, non-destructive)

This repo includes a small non-intrusive helper to generate optimized `avif` and `webp` images from existing assets placed under `public/`.

Run locally (installs `sharp` is required):

```bash
npm run optimize:images
```

Output will be written to `public/optimized_images/` preserving folders. The script is safe (read-only for original images) — after review you can reference the optimized files from your markup or add `picture`/`srcset` entries.


# Inicializar

1. Ejecutar 'npm install' en la consola para que se cree la carpeta node_modules

2. Crear archivo .env y rellenarlo con la plantilla. Sacarlo de la documentación de techno 2 en 'Variables de entorno', en 4. Digimedia frontend, copiar la versión local. Los de staging y producción están ya puestos en sus respectivas ramas

3. Ejecutar 'npm run dev' y entrar a [localhost:3000 ](http://localhost:3000/)