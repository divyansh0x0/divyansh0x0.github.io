<script setup lang="ts">
import { ref } from "vue";
import { Icon } from "@iconify/vue";
import type { ProjectItem } from "@/data/portfolio";

defineProps<{
    project: ProjectItem;
}>();

const videoLoaded = ref(false);
</script>

<template>
    <article class="project-card">
        <div class="media-slot">
            <template v-if="project.video">
                <video
                    :src="project.video"
                    muted
                    autoplay
                    loop
                    playsinline
                    class="media-element"
                    :class="{ visible: videoLoaded }"
                    @canplay="videoLoaded = true"
                />
            </template>
            <template v-else-if="project.image">
                <img
                    :src="project.image"
                    :alt="project.name"
                    class="media-element visible"
                    loading="lazy"
                />
            </template>
            <template v-else>
                <span class="media-placeholder">Photo / Video</span>
            </template>
        </div>

        <div class="card-body">
            <div class="card-header">
                <h3 class="project-title">{{ project.name }}</h3>
                <span v-if="project.date || project.status" class="meta-tag">
                    {{ project.date || project.status }}
                </span>
            </div>

            <p class="project-summary">{{ project.summary }}</p>

            <ul class="specs-list">
                <li v-for="spec in project.specs" :key="spec" class="spec-chip">
                    {{ spec }}
                </li>
            </ul>

            <div v-if="project.github || project.demo" class="card-links">
                <a
                    v-if="project.github"
                    :href="project.github"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="link-pill"
                >
                    <Icon icon="mdi:github" />
                    <span>GitHub</span>
                </a>
                <a
                    v-if="project.demo"
                    :href="project.demo"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="link-pill"
                >
                    <Icon icon="mdi:open-in-new" />
                    <span>Live</span>
                </a>
            </div>
        </div>
    </article>
</template>

<style scoped lang="scss">
.project-card {
    display: flex;
    flex-direction: column;
    border-radius: var(--radius);
    background-color: var(--bg-surface);
    overflow: hidden;
    transition: background-color var(--transition);
}

.media-slot {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 9;
    background-color: var(--bg-surface-alt);
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
}

.media-element {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    opacity: 0;
    transition: opacity 0.3s ease;

    &.visible {
        opacity: 1;
    }
}

.media-placeholder {
    font-family: var(--font-mono);
    font-size: 0.8rem;
    color: var(--text-muted);
}

.card-body {
    display: flex;
    flex-direction: column;
    flex: 1;
    gap: 0.75rem;
    padding: 1.25rem;
}

.card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 0.75rem;
}

.project-title {
    font-size: 1.1rem;
    color: var(--text-primary);
}

.meta-tag {
    flex-shrink: 0;
    padding: 0.2rem 0.5rem;
    border-radius: var(--radius);
    background-color: var(--bg-surface-alt);
    color: var(--text-secondary);
    font-family: var(--font-mono);
    font-size: 0.75rem;
    text-transform: capitalize;
}

.project-summary {
    font-size: 0.925rem;
    color: var(--text-secondary);
    flex: 1;
}

.specs-list {
    list-style: none;
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
}

.spec-chip {
    padding: 0.25rem 0.55rem;
    border-radius: var(--radius);
    background-color: var(--bg-surface-alt);
    color: var(--text-primary);
    font-family: var(--font-mono);
    font-size: 0.75rem;
}

.card-links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-top: 0.25rem;
}

.link-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.35rem 0.7rem;
    border-radius: var(--radius);
    background-color: var(--bg-surface-alt);
    color: var(--text-primary);
    font-size: 0.85rem;
    transition: background-color var(--transition);

    &:hover {
        background-color: var(--bg-surface-hover);
    }
}
</style>
