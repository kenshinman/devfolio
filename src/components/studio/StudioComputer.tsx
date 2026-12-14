"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowUpRight, FolderOpen, Gamepad2, Monitor, Terminal, X } from "lucide-react";
import { profile, projects } from "@/content/data";
import { SignalRelay } from "./SignalRelay";

const apps = [
  { id: "projects", label: "Projects", icon: FolderOpen },
  { id: "terminal", label: "Terminal", icon: Terminal },
  { id: "game", label: "Signal Relay", icon: Gamepad2 },
] as const;

function StudioTerminal() {
  const [command, setCommand] = useState("");
  const [history, setHistory] = useState<Array<{ input: string; output: string }>>([]);

  function run(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = command.trim().toLowerCase();
    if (!input) return;
    setCommand("");
    if (input === "clear") {
      setHistory([]);
      return;
    }
    const outputs: Record<string, string> = {
      help: "Commands: about, work, résumé, contact, clear",
      about: `${profile.name} · ${profile.role}\n${profile.summary}`,
      work: projects.map((project) => `${project.name.padEnd(18)} ${project.tagline}`).join("\n"),
      resume: "Download the résumé from the link below.",
      résumé: "Download the résumé from the link below.",
      contact: profile.email,
    };
    const output = Object.hasOwn(outputs, input) ? outputs[input] : 'Command not found. Type "help".';
    setHistory((previous) => [...previous.slice(-29), { input, output }]);
  }

  return (
    <div className="studio-terminal">
      <p>Studio terminal. Type <strong>help</strong> to get started.</p>
      <div role="log" aria-label="Terminal output">
        {history.map(({ input, output }, index) => (
          <div key={index}>
            <p className="terminal-command">$ {input}</p>
            <pre>{output}</pre>
            {(input === "resume" || input === "résumé") && <a href={profile.resumeUrl} target="_blank" rel="noreferrer">Open résumé PDF</a>}
          </div>
        ))}
      </div>
      <form onSubmit={run}>
        <span aria-hidden="true">$</span>
        <input aria-label="Terminal command" value={command} onChange={(event) => setCommand(event.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={80} />
        <button type="submit">Run</button>
      </form>
    </div>
  );
}

export function StudioComputer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [app, setApp] = useState<(typeof apps)[number]["id"]>("projects");
  useEffect(() => {
    const window = dialog.current;
    if (!window) return;
    if (open && !window.open) window.showModal();
    if (!open && window.open) window.close();
  }, [open]);

  return (
    <dialog className="studio-computer" ref={dialog} onClose={onClose} aria-labelledby="computer-title">
      <div className="computer-heading">
        <h2 id="computer-title"><Monitor size={18} aria-hidden="true" /> Kehinde’s desk</h2>
        <button type="button" aria-label="Close computer" onClick={onClose}><X size={21} aria-hidden="true" /></button>
      </div>
      <div className="computer-apps" role="group" aria-label="Computer apps">
        {apps.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" aria-pressed={app === id} onClick={() => setApp(id)}>
            <Icon size={16} aria-hidden="true" />{label}
          </button>
        ))}
      </div>
      <div className="computer-body">
        <div hidden={app !== "projects"} className="computer-projects">
          {projects.map((project) => (
            <Link href={`/projects/${project.slug}`} key={project.slug} onClick={onClose}>
              <span><strong>{project.name}</strong><small>{project.tagline}</small></span>
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          ))}
        </div>
        <div hidden={app !== "terminal"}><StudioTerminal /></div>
        <div hidden={app !== "game"}><SignalRelay /></div>
      </div>
    </dialog>
  );
}
