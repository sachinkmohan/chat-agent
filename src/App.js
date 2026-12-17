import { useEffect, useState } from 'react';

const features = [
  {
    title: 'Conversational',
    body: 'Ask questions in plain language and get clear, helpful answers.',
  },
  {
    title: 'Agentic',
    body: 'The agent can plan steps and use tools to get real work done.',
  },
  {
    title: 'Built on Node',
    body: 'A lightweight Node.js server serves the site and its API.',
  },
];

function App() {
  const [serverStatus, setServerStatus] = useState('checking');

  useEffect(() => {
    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((data) => setServerStatus(data.status === 'ok' ? 'online' : 'offline'))
      .catch(() => setServerStatus('offline'));
  }, []);

  const statusColor =
    serverStatus === 'online'
      ? 'bg-green-500'
      : serverStatus === 'offline'
        ? 'bg-red-500'
        : 'bg-yellow-400';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6">
        <span className="text-xl font-semibold">Chat Agent</span>
        <span className="flex items-center gap-2 text-sm text-slate-400">
          <span className={`h-2 w-2 rounded-full ${statusColor}`} />
          Server {serverStatus}
        </span>
      </header>

      <main className="mx-auto max-w-5xl px-6">
        <section className="py-20 text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
            Your AI chat agent
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-400">
            A simple, fast chat assistant that helps you get things done.
          </p>
          <a
            href="#features"
            className="mt-10 inline-block rounded-lg bg-indigo-500 px-6 py-3 font-medium text-white hover:bg-indigo-400"
          >
            Get started
          </a>
        </section>

        <section id="features" className="grid gap-6 pb-24 sm:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="rounded-xl border border-slate-800 bg-slate-900 p-6">
              <h2 className="text-lg font-semibold">{f.title}</h2>
              <p className="mt-2 text-slate-400">{f.body}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="border-t border-slate-800 py-6 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} Chat Agent
      </footer>
    </div>
  );
}

export default App;
