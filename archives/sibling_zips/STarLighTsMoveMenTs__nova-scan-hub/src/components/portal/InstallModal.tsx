import { useQuery } from "@tanstack/react-query";
import { getToolRecipes } from "@/lib/portal.functions";
import {
  CheckCircle,
  Copy,
  Download,
  X,
  ShieldCheck,
  Warning,
  ArrowClockwise,
} from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useI18n } from "@/lib/i18n";

type Recipe = Awaited<ReturnType<typeof getToolRecipes>>[number];

const LABELS: Record<string, string> = {
  docker: "docker",
  docker_compose: "compose",
  kubernetes: "kubernetes",
  helm: "helm",
  git: "git",
  npm: "npm",
  pip: "pip",
  shell: "bash",
};

export function InstallModal({
  toolId,
  toolName,
  onClose,
}: {
  toolId: string;
  toolName: string;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const { data: recipes, isLoading } = useQuery({
    queryKey: ["recipes", toolId],
    queryFn: () => getToolRecipes({ data: { toolId } }),
  });
  const [active, setActive] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  useEffect(() => {
    if (recipes && recipes.length && !active) setActive(recipes[0].id);
  }, [recipes, active]);

  const current: Recipe | undefined = recipes?.find((r) => r.id === active);

  async function copy(text: string, key: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      toast.success(t("copied"));
      setTimeout(() => setCopied(null), 1600);
    } catch {
      toast.error("Clipboard blocked");
    }
  }

  return (
    <div
      className="fixed inset-0 z-[110] bg-black/80 backdrop-blur-sm flex items-start justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        data-testid="tool-modal"
        className="w-full max-w-4xl bg-[#0A0A0A] border border-white/10 mt-10 mb-10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 p-6 border-b border-white/10">
          <div>
            <div className="label-caps text-[#00E5FF]">// install path</div>
            <h2
              className="font-display font-black text-2xl tracking-tight text-white mt-1"
              data-testid="tool-modal-title"
            >
              {toolName}
            </h2>
          </div>
          <button
            onClick={onClose}
            data-testid="close-modal-btn"
            className="p-1.5 border border-white/10 text-white/60 hover:bg-white hover:text-black transition-colors"
          >
            <X size={14} />
          </button>
        </div>

        {isLoading && (
          <div className="p-12 flex items-center justify-center text-white/50 text-xs uppercase tracking-widest">
            <ArrowClockwise size={16} className="animate-spin mr-2" /> loading recipes
          </div>
        )}

        {!isLoading && recipes && recipes.length === 0 && (
          <div className="p-8 text-center text-white/50 text-sm">
            // keine automatischen Install-Skripte hinterlegt — Repository prüfen
          </div>
        )}

        {!isLoading && current && (
          <div className="p-6 space-y-6">
            <div>
              <div className="label-caps mb-3">{t("install_scripts")}</div>
              <div className="flex flex-wrap gap-1 bg-black border border-white/10 p-1">
                {recipes!.map((r) => (
                  <button
                    key={r.id}
                    data-testid={`tab-${r.install_type}`}
                    onClick={() => setActive(r.id)}
                    className={`px-3 py-1.5 text-xs uppercase tracking-widest transition-colors ${
                      active === r.id
                        ? "bg-[#00E5FF]/10 text-[#00E5FF]"
                        : "text-white/50 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    {LABELS[r.install_type] ?? r.install_type}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs">
              {current.validated ? (
                <span className="tag badge-success">
                  <ShieldCheck size={12} /> {t("validated")}
                </span>
              ) : (
                <span className="tag badge-yellow">
                  <Warning size={12} /> {t("unvalidated")}
                </span>
              )}
              {current.notes && <span className="text-white/40 italic">// {current.notes}</span>}
            </div>

            {current.command && (
              <div>
                <div className="terminal-header">
                  <span className="terminal-dot bg-[#DC2626]" />
                  <span className="terminal-dot bg-[#EAB308]" />
                  <span className="terminal-dot bg-[#22C55E]" />
                  <span className="ml-2 text-white/40 text-[10px] uppercase tracking-widest">
                    {LABELS[current.install_type] ?? current.install_type} · command
                  </span>
                </div>
                <pre className="terminal" data-testid={`install-terminal-${current.install_type}`}>
                  {current.command}
                </pre>
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={() => copy(current.command!, "cmd")}
                    data-testid="copy-install-command-btn"
                    className="inline-flex items-center gap-2 px-3 py-2 border border-white/20 text-white hover:bg-white hover:text-black text-xs uppercase tracking-widest transition-colors"
                  >
                    {copied === "cmd" ? (
                      <CheckCircle size={14} weight="fill" className="text-[#22C55E]" />
                    ) : (
                      <Copy size={14} />
                    )}
                    {copied === "cmd" ? t("copied") : t("copy")}
                  </button>
                </div>
              </div>
            )}

            {current.script && (
              <div>
                <div className="terminal-header">
                  <span className="terminal-dot bg-[#DC2626]" />
                  <span className="terminal-dot bg-[#EAB308]" />
                  <span className="terminal-dot bg-[#22C55E]" />
                  <span className="ml-2 text-white/40 text-[10px] uppercase tracking-widest">
                    script{current.file_extension ? ` · ${current.file_extension}` : ""}
                  </span>
                </div>
                <pre className="terminal max-h-[350px] overflow-auto" data-testid="install-script">
                  {current.script}
                </pre>
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={() => copy(current.script!, "script")}
                    data-testid="copy-install-script-btn"
                    className="inline-flex items-center gap-2 px-3 py-2 border border-white/20 text-white hover:bg-white hover:text-black text-xs uppercase tracking-widest transition-colors"
                  >
                    {copied === "script" ? (
                      <CheckCircle size={14} weight="fill" className="text-[#22C55E]" />
                    ) : (
                      <Copy size={14} />
                    )}
                    {copied === "script" ? t("copied") : t("copy")}
                  </button>
                  <a
                    href={`/api/public/download/${toolId}/${current.id}`}
                    download
                    data-testid="download-install-btn"
                    className="inline-flex items-center gap-2 px-3 py-2 border border-[#00E5FF]/40 text-[#00E5FF] hover:bg-[#00E5FF] hover:text-black text-xs uppercase tracking-widest transition-colors"
                  >
                    <Download size={14} /> {t("download")}
                  </a>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
