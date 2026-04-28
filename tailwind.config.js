/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/renderer/**/*.{vue,ts,html}"],
  theme: {
    extend: {
      colors: {
        /* ── ダーク系（overlay 用） ─────────────────────── */
        "cb-bg": "var(--color-bg)",
        "cb-bg-deep": "var(--color-bg-deep)",
        "cb-surface": "var(--color-surface)",
        "cb-surface-2": "var(--color-surface-2)",
        "cb-surface-dark": "var(--color-surface-dark)",
        "cb-border": "var(--color-border)",
        "cb-border-strong": "var(--color-border-strong)",
        "cb-text": "var(--color-text)",
        "cb-text-secondary": "var(--color-text-secondary)",
        "cb-text-muted": "var(--color-text-muted)",
        "cb-text-dim": "var(--color-text-dim)",
        "cb-text-bright": "var(--color-text-bright)",
        "cb-primary": "var(--color-primary)",
        "cb-accent": "var(--color-accent)",
        "cb-highlight": "var(--color-highlight)",
        "cb-warning": "var(--color-warning)",
        /* ── ライト系（admin 用） ────────────────────────── */
        "cb-admin-bg": "var(--color-admin-bg)",
        "cb-admin-surface": "var(--color-admin-surface)",
        "cb-admin-surface-2": "var(--color-admin-surface-2)",
        "cb-admin-border": "var(--color-admin-border)",
        "cb-admin-border-strong": "var(--color-admin-border-strong)",
        "cb-admin-text": "var(--color-admin-text)",
        "cb-admin-text-secondary": "var(--color-admin-text-secondary)",
        "cb-admin-text-muted": "var(--color-admin-text-muted)",
        "cb-admin-primary": "var(--color-admin-primary)",
        "cb-admin-success": "var(--color-admin-success)",
        "cb-admin-danger": "var(--color-admin-danger)",
        "cb-admin-danger-bg": "var(--color-admin-danger-bg)",
        "cb-admin-danger-border": "var(--color-admin-danger-border)",
        "cb-admin-danger-strong": "var(--color-admin-danger-strong)",
        "cb-admin-warning": "var(--color-admin-warning)",
      },
    },
  },
  plugins: [],
};
