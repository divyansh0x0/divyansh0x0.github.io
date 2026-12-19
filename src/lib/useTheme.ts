import { ref } from "vue";

export type Theme = "light" | "dark";

const STORAGE_KEY = "portfolio-theme";

function getInitialTheme(): Theme {
    if (typeof window === "undefined") return "dark";
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
    return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

const theme = ref<Theme>(getInitialTheme());

function applyTheme(value: Theme) {
    if (typeof document !== "undefined") {
        document.documentElement.setAttribute("data-theme", value);
    }
}

applyTheme(theme.value);

export function useTheme() {
    const toggleTheme = () => {
        theme.value = theme.value === "dark" ? "light" : "dark";
        applyTheme(theme.value);
        localStorage.setItem(STORAGE_KEY, theme.value);
    };

    return { theme, toggleTheme };
}
