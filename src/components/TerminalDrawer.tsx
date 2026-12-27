import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  SKILLS_DATA,
  PROJECTS_DATA,
  EXPERIENCE_DATA,
  USER_BIO
} from '../data/portfolioData';

interface TerminalDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenResume: () => void;
  onScrollToContact: () => void;
}

interface CommandLog {
  command: string;
  output: string | React.ReactNode;
}

export const TerminalDrawer: React.FC<TerminalDrawerProps> = ({
  isOpen,
  onClose,
  onOpenResume,
  onScrollToContact
}) => {
  const [inputVal, setInputVal] = useState('');
  const [logs, setLogs] = useState<CommandLog[]>([
    {
      command: 'manor.boot',
      output:
        'Kanishka Gupta · Digital Manor Ledger CLI\nType "help" to inspect available commands.'
    }
  ]);

  const inputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [isOpen]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const handleCommand = (cmd: string) => {
    const trimmed = cmd.trim().toLowerCase();
    if (!trimmed) return;

    if (trimmed === 'clear') {
      setLogs([]);
      setInputVal('');
      return;
    }

    let output: React.ReactNode = '';

    switch (trimmed) {
      case 'help':
        output = (
          <div className="space-y-1 text-xs font-mono-code text-[var(--manor-muted)]">
            <div>
              <span className="text-[var(--manor-brass-bright)] font-semibold">whoami</span> — Read resident bio & summary
            </div>
            <div>
              <span className="text-[var(--manor-brass-bright)] font-semibold">skills</span> — List study instruments & proficiency
            </div>
            <div>
              <span className="text-[var(--manor-brass-bright)] font-semibold">projects</span> — View gallery plates
            </div>
            <div>
              <span className="text-[var(--manor-brass-bright)] font-semibold">experience</span> — View chronicle ledger
            </div>
            <div>
              <span className="text-[var(--manor-brass-bright)] font-semibold">contact</span> — Go to the sealed dispatch letter
            </div>
            <div>
              <span className="text-[var(--manor-brass-bright)] font-semibold">resume</span> — Open the dossier
            </div>
            <div>
              <span className="text-[var(--manor-brass-bright)] font-semibold">clear</span> — Clear ledger output
            </div>
          </div>
        );
        break;
      case 'whoami':
        output = `${USER_BIO.headline}\n${USER_BIO.bio}`;
        break;
      case 'skills':
        output = SKILLS_DATA.map((s) => `◆ ${s.name} [${s.category}] — ${s.level}`).join('\n');
        break;
      case 'projects':
        output = PROJECTS_DATA.map((p) => `◆ ${p.title} (${p.category}) — ${p.tags.join(', ')}`).join('\n');
        break;
      case 'experience':
        output = EXPERIENCE_DATA.map((e) => `◆ ${e.title} (${e.role}) @ ${e.company} [${e.duration}]`).join('\n');
        break;
      case 'contact':
        onClose();
        onScrollToContact();
        output = 'Turning toward the Dispatch Room...';
        break;
      case 'resume':
        onOpenResume();
        output = 'Opening the dossier...';
        break;
      default:
        output = `Unknown entry: "${trimmed}". Type "help" for available commands.`;
    }

    setLogs((prev) => [...prev, { command: cmd, output }]);
    setInputVal('');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="manor-plate max-w-2xl w-full h-[490px] flex flex-col overflow-hidden"
          >
            {/* Title Bar */}
            <div className="px-5 py-3.5 bg-[var(--manor-bg)]/95 border-b border-[var(--manor-border)] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rotate-45 bg-[var(--manor-brass-bright)]" />
                <span className="font-engraved text-[10px] tracking-[0.26em] uppercase text-[var(--manor-brass-bright)]">
                  Manor Ledger · Terminal
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close terminal"
                className="text-[var(--manor-muted)] hover:text-[var(--manor-brass-bright)] p-1 cursor-pointer"
              >
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>

            {/* Output */}
            <div className="p-5 overflow-y-auto flex-grow font-mono-code text-xs space-y-4 bg-[#070a10]/95">
              {logs.map((log, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="flex items-center gap-2 text-[var(--manor-brass-bright)]">
                    <span>ledger$</span>
                    <span className="text-[#f0e6d2] font-semibold">{log.command}</span>
                  </div>
                  <div className="text-[#b5ac9d] whitespace-pre-wrap leading-relaxed pl-4 border-l border-[var(--manor-brass)]/35">
                    {log.output}
                  </div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div className="p-3.5 bg-[var(--manor-bg-elevated)] border-t border-[var(--manor-border)] flex items-center gap-2.5 font-mono-code text-xs">
              <span className="text-[var(--manor-brass-bright)]">›</span>
              <input
                ref={inputRef}
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCommand(inputVal);
                }}
                placeholder="Type command (help, skills, projects, contact, resume)..."
                className="w-full bg-transparent text-[var(--manor-ink)] focus:outline-none placeholder-[var(--manor-subtle)]"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
