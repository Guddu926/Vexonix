
import { Button } from '@mui/material';

export default function Home() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-20">
      <div className="rounded-3xl bg-white p-10 shadow-lg">
        <p className="mb-4 font-semibold text-amber-500">
          MERN STACK APPLICATION
        </p>

        <h1 className="mb-6 text-5xl font-bold">
          Welcome to Vexonix
        </h1>

        <p className="mb-8 max-w-2xl text-lg text-slate-600">
          A modern application built with React, TypeScript,
          Tailwind CSS and Material UI.
        </p>

        <Button variant="contained" color="warning">
          Explore Project
        </Button>
      </div>
    </main>
  );
}
