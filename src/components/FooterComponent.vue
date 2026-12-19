<script setup lang="ts">
import { Icon } from "@iconify/vue";
import { profile } from "@/data/portfolio";

const links = [
    { label: "GitHub", href: profile.github, icon: "mdi:github" },
    { label: "LinkedIn", href: profile.linkedin, icon: "mdi:linkedin" },
];
</script>

<template>
    <footer id="contact" class="site-footer">
        <div class="container">
            <div class="footer-surface">
                <div class="footer-info">
                    <h2>Contact</h2>
                    <p>{{ profile.name }} · {{ profile.tagline }}</p>
                </div>

                <div class="footer-links">
                    <a
                        v-for="link in links"
                        :key="link.label"
                        :href="link.href"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="footer-link"
                    >
                        <Icon :icon="link.icon" />
                        <span>{{ link.label }}</span>
                    </a>
                </div>
            </div>
        </div>
    </footer>
</template>

<style scoped lang="scss">
.site-footer {
    padding: 2rem 0 3.5rem;
}

.footer-surface {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 1.5rem;
    padding: 1.75rem;
    border-radius: var(--radius);
    background-color: var(--bg-surface);
}

.footer-info {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;

    h2 {
        font-size: 1.25rem;
    }

    p {
        font-size: 0.9rem;
        color: var(--text-secondary);
    }
}

.footer-links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
}

.footer-link {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.5rem 0.9rem;
    border-radius: var(--radius);
    background-color: var(--bg-surface-alt);
    color: var(--text-primary);
    font-size: 0.9rem;
    font-weight: 500;
    transition: background-color var(--transition);

    &:hover {
        background-color: var(--bg-surface-hover);
    }
}
</style>
