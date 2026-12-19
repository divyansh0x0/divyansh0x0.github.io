<script setup lang="ts">
import { Icon } from "@iconify/vue";
import { useTheme } from "@/lib/useTheme";

const { theme, toggleTheme } = useTheme();

const navLinks = [
    { label: "Experience", href: "#experience" },
    { label: "Projects", href: "#projects" },
    { label: "Contact", href: "#contact" },
];
</script>

<template>
    <header class="site-header">
        <div class="container header-inner">
            <a href="#top" class="brand">Divyansh</a>

            <nav class="nav-links" aria-label="Primary">
                <a
                    v-for="link in navLinks"
                    :key="link.href"
                    :href="link.href"
                    class="nav-item"
                >
                    {{ link.label }}
                </a>
            </nav>

            <button
                type="button"
                class="theme-toggle"
                :aria-label="`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`"
                @click="toggleTheme"
            >
                <Icon :icon="theme === 'dark' ? 'mdi:weather-sunny' : 'mdi:weather-night'" />
                <span>{{ theme === "dark" ? "Light" : "Dark" }}</span>
            </button>
        </div>
    </header>
</template>

<style scoped lang="scss">
.site-header {
    position: sticky;
    top: 0;
    z-index: 50;
    background-color: var(--bg-page);
    transition: background-color var(--transition);
}

.header-inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    height: 4rem;
}

.brand {
    font-weight: 600;
    font-size: 1rem;
    color: var(--text-primary);
}

.nav-links {
    display: flex;
    align-items: center;
    gap: 0.25rem;
}

.nav-item {
    padding: 0.4rem 0.75rem;
    border-radius: var(--radius);
    font-size: 0.9rem;
    color: var(--text-secondary);
    transition: background-color var(--transition), color var(--transition);

    &:hover {
        background-color: var(--bg-surface);
        color: var(--text-primary);
    }
}

.theme-toggle {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.4rem 0.75rem;
    border-radius: var(--radius);
    background-color: var(--bg-surface);
    color: var(--text-primary);
    font-size: 0.85rem;
    font-weight: 500;
    transition: background-color var(--transition);

    &:hover {
        background-color: var(--bg-surface-alt);
    }
}

@media (max-width: 640px) {
    .nav-item {
        padding: 0.35rem 0.5rem;
        font-size: 0.85rem;
    }
}
</style>
