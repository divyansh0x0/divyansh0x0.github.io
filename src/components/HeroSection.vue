<script setup lang="ts">
import { Icon } from "@iconify/vue";
import { profile } from "@/data/portfolio";
</script>

<template>
    <section id="top" class="hero">
        <div class="container hero-inner">
            <p class="tagline">{{ profile.tagline }}</p>
            <h1 class="hero-name">{{ profile.name }}</h1>
            <p class="hero-summary">{{ profile.summary }}</p>

            <div class="hero-actions">
                <a href="#projects" class="btn btn-primary">Projects</a>
                <a
                    :href="profile.github"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="btn btn-secondary btn-icon"
                    aria-label="GitHub"
                    title="GitHub"
                >
                    <Icon icon="mdi:github" />
                </a>
                <a
                    :href="profile.linkedin"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="btn btn-secondary btn-icon"
                    aria-label="LinkedIn"
                    title="LinkedIn"
                >
                    <Icon icon="mdi:linkedin" />
                </a>
                <a
                    :href="`mailto:${profile.email}`"
                    class="btn btn-secondary btn-icon"
                    aria-label="Email"
                    :title="profile.email"
                >
                    <Icon icon="mdi:email-outline" />
                </a>
            </div>
        </div>
    </section>
</template>

<style scoped lang="scss">
.hero {
    position: relative;
    overflow: hidden;
    padding: 4.5rem 0 3.5rem;
}

.hero-inner {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
}

.tagline {
    font-family: var(--font-mono);
    font-size: 0.85rem;
    color: var(--text-muted);
}

.hero-name {
    font-size: clamp(2.25rem, 6vw, 3.75rem);
    font-weight: 700;
}

.hero-summary {
    font-size: 1.1rem;
    max-width: 52ch;
    color: var(--text-secondary);
}

.hero-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
    margin-top: 0.75rem;
}

.btn {
    display: inline-flex;
    align-items: center;
    padding: 0.55rem 1rem;
    border-radius: var(--radius);
    font-size: 0.9rem;
    font-weight: 500;
    transition: background-color var(--transition), opacity var(--transition);
}

.btn-primary {
    background-color: var(--accent-bg);
    color: var(--accent-text);

    &:hover {
        opacity: 0.88;
    }
}

.btn-secondary {
    background-color: var(--bg-surface);
    color: var(--text-primary);

    &:hover {
        background-color: var(--bg-surface-alt);
    }
}

.btn-icon {
    padding: 0.55rem 0.7rem;
    font-size: 1.2rem;
    justify-content: center;
}
</style>
