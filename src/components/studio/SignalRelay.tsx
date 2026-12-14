"use client";

import { useState, type KeyboardEvent } from "react";
import { ArrowRight, Radio, RotateCcw, Undo2, Zap } from "lucide-react";

const boards = [
  { start: 0, receiver: 24, relays: [6, 13, 18], barriers: [2, 5, 10, 12, 14, 16, 21, 22] },
  { start: 20, receiver: 4, relays: [16, 12, 8], barriers: [0, 2, 5, 7, 9, 10, 15, 19, 23] },
  { start: 4, receiver: 20, relays: [8, 16, 22], barriers: [0, 1, 6, 10, 13, 14, 18, 24] },
];
const size = 5;
const adjacent = (a: number, b: number) => Math.abs(a % size - b % size) + Math.abs(Math.floor(a / size) - Math.floor(b / size)) === 1;

export function SignalRelay() {
  const [level, setLevel] = useState(0);
  const [trail, setTrail] = useState<number[]>([boards[0].start]);
  const [status, setStatus] = useState("");
  const board = boards[level];
  const head = trail[trail.length - 1];
  const passed = board.relays.filter((relay) => trail.includes(relay)).length;
  const complete = head === board.receiver;

  function reset(next = level) {
    setLevel(next);
    setTrail([boards[next].start]);
    setStatus("");
  }

  function move(cell: number) {
    if (complete) return;
    const previous = trail.indexOf(cell);
    if (previous >= 0) {
      setTrail(trail.slice(0, previous + 1));
      setStatus("");
      return;
    }
    if (!adjacent(head, cell)) {
      setStatus("Choose a tile next to the end of the signal.");
      return;
    }
    const relay = board.relays.indexOf(cell);
    if (relay !== -1 && relay !== passed) {
      setStatus(`Connect relay ${passed + 1} first.`);
      return;
    }
    if (cell === board.receiver && passed !== board.relays.length) {
      setStatus("Power every relay before connecting the receiver.");
      return;
    }
    setTrail([...trail, cell]);
    setStatus(cell === board.receiver ? "Signal connected." : relay >= 0 ? `Relay ${relay + 1} powered.` : "");
  }

  function moveFocus(event: KeyboardEvent<HTMLButtonElement>, cell: number) {
    const deltas: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -size, ArrowDown: size };
    if (!(event.key in deltas)) return;
    event.preventDefault();
    const target = cell + deltas[event.key];
    if (!adjacent(cell, target) || target < 0 || target >= size * size) return;
    event.currentTarget.parentElement?.querySelector<HTMLButtonElement>(`[data-tile="${target}"]:not(:disabled)`)?.focus();
  }

  return (
    <div className="relay">
      <div className="relay-intro">
        <p className="studio-kicker">Circuit {level + 1} of {boards.length}</p>
        <h3>Signal Relay</h3>
        <p>Start at the bolt. Connect adjacent tiles through relays 1, 2 and 3, then reach the receiver. Select a tile on your path to rewind.</p>
        <div className="relay-actions">
          <button type="button" onClick={() => reset()}><RotateCcw size={14} aria-hidden="true" /> Reset</button>
          <button type="button" disabled={trail.length === 1 || complete} onClick={() => move(trail[trail.length - 2])}><Undo2 size={14} aria-hidden="true" /> Undo</button>
        </div>
        <p className="relay-status" role="status">{status || `${passed} of ${board.relays.length} relays powered`}</p>
        {complete && <button type="button" className="portfolio-button primary" onClick={() => reset((level + 1) % boards.length)}>
          {level === boards.length - 1 ? "Play again" : "Next circuit"}<ArrowRight size={16} aria-hidden="true" />
        </button>}
      </div>
      <div className="relay-board" role="group" aria-label="Circuit board">
        {Array.from({ length: size * size }, (_, cell) => {
          const relay = board.relays.indexOf(cell);
          const powered = trail.includes(cell);
          const blocked = board.barriers.includes(cell);
          const name = cell === board.start ? "Source" : cell === board.receiver ? "Receiver" : relay >= 0 ? `Relay ${relay + 1}` : blocked ? "Blocked" : "Tile";
          return (
            <button
              key={cell}
              type="button"
              data-tile={cell}
              data-powered={powered}
              data-head={cell === head}
              disabled={blocked}
              aria-label={`${name}, row ${Math.floor(cell / size) + 1}, column ${cell % size + 1}${powered ? ", powered" : ""}`}
              onClick={() => move(cell)}
              onKeyDown={(event) => moveFocus(event, cell)}
            >
              {cell === board.start ? <Zap size={21} aria-hidden="true" /> : cell === board.receiver ? <Radio size={21} aria-hidden="true" /> : relay >= 0 ? relay + 1 : <i aria-hidden="true" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
