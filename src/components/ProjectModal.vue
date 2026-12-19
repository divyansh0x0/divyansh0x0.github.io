<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import { Icon } from "@iconify/vue";
import ProjectMedia from "@/components/ProjectMedia.vue";
import type { ProjectItem } from "@/data/portfolio";

const props = defineProps<{
    project: ProjectItem | null;
    sourceEl: HTMLElement | null;
}>();

const emit = defineEmits<{
    close: [];
}>();

const activeProject = ref<ProjectItem | null>(null);
const backdropVisible = ref(false);
const isClosing = ref(false);
const panelRef = ref<HTMLElement | null>(null);

let closeTimer: number | undefined;

const clearCloseTimer = () => {
    if (closeTimer !== undefined) {
        window.clearTimeout(closeTimer);
        closeTimer = undefined;
    }
};

const prefersReducedMotion = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const resetPanelStyles = (panel: HTMLElement) => {
    panel.style.transition = "";
    panel.style.transform = "";
    panel.style.transformOrigin = "";
    panel.style.opacity = "";
};

const animateOpen = async () => {
    clearCloseTimer();
    isClosing.value = false;
    backdropVisible.value = false;
    await nextTick();

    const panel = panelRef.value;
    if (!panel) return;

    const sourceRect = props.sourceEl?.getBoundingClientRect();
    const targetRect = panel.getBoundingClientRect();

    if (!sourceRect || prefersReducedMotion() || targetRect.width === 0 || targetRect.height === 0) {
        resetPanelStyles(panel);
        backdropVisible.value = true;
        return;
    }

    const dx = sourceRect.left - targetRect.left;
    const dy = sourceRect.top - targetRect.top;
    const sx = sourceRect.width / targetRect.width;
    const sy = sourceRect.height / targetRect.height;

    panel.style.transformOrigin = "top left";
    panel.style.transition = "none";
    panel.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`;
    panel.style.opacity = "0.75";
    panel.getBoundingClientRect();

    requestAnimationFrame(() => {
        if (!panelRef.value || isClosing.value) return;
        backdropVisible.value = true;
        panel.style.transition =
            "transform 340ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease";
        panel.style.transform = "translate3d(0, 0, 0) scale(1, 1)";
        panel.style.opacity = "1";

        window.setTimeout(() => {
            if (panelRef.value && !isClosing.value) {
                resetPanelStyles(panelRef.value);
            }
        }, 350);
    });
};

const requestClose = () => {
    if (!activeProject.value || isClosing.value) return;
    isClosing.value = true;
    backdropVisible.value = false;

    const panel = panelRef.value;
    const sourceRect = props.sourceEl?.getBoundingClientRect();
    const targetRect = panel?.getBoundingClientRect();

    if (
        !panel ||
        !sourceRect ||
        !targetRect ||
        prefersReducedMotion() ||
        targetRect.width === 0 ||
        targetRect.height === 0
    ) {
        activeProject.value = null;
        isClosing.value = false;
        emit("close");
        return;
    }

    const dx = sourceRect.left - targetRect.left;
    const dy = sourceRect.top - targetRect.top;
    const sx = sourceRect.width / targetRect.width;
    const sy = sourceRect.height / targetRect.height;

    panel.style.transformOrigin = "top left";
    panel.style.transition = "none";
    panel.style.transform = "translate3d(0, 0, 0) scale(1, 1)";
    panel.style.opacity = "1";
    panel.getBoundingClientRect();

    requestAnimationFrame(() => {
        if (!panelRef.value) return;
        panel.style.transition =
            "transform 280ms cubic-bezier(0.4, 0, 0.2, 1), opacity 220ms ease";
        panel.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`;
        panel.style.opacity = "0";
    });

    clearCloseTimer();
    closeTimer = window.setTimeout(() => {
        activeProject.value = null;
        isClosing.value = false;
        emit("close");
    }, 280);
};

const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape" && activeProject.value) {
        requestClose();
    }
};

watch(
    () => props.project,
    (next) => {
        if (next) {
            activeProject.value = next;
            animateOpen();
        } else if (activeProject.value && !isClosing.value) {
            requestClose();
        }
    },
    { immediate: true },
);

watch(
    activeProject,
    (value) => {
        if (typeof document !== "undefined") {
            document.body.style.overflow = value ? "hidden" : "";
        }
    },
    { immediate: true },
);

onMounted(() => {
    window.addEventListener("keydown", handleKeyDown);
});

onUnmounted(() => {
    clearCloseTimer();
    window.removeEventListener("keydown", handleKeyDown);
    if (typeof document !== "undefined") {
        document.body.style.overflow = "";
    }
});
</script>

<template>
    <Teleport to="body">
        <div
            v-if="activeProject"
            class="modal-backdrop"
            :class="{ visible: backdropVisible }"
            role="dialog"
            aria-modal="true"
            :aria-labelledby="`modal-title-${activeProject.id}`"
            @click.self="requestClose"
        >
            <div ref="panelRef" class="modal-panel">
                <div class="modal-top">
                    <div class="modal-title-group">
                        <div class="modal-tags">
                            <span class="tag">{{ activeProject.category }}</span>
                            <span v-if="activeProject.date" class="tag">{{ activeProject.date }}</span>
                            <span v-if="activeProject.status" class="tag">{{ activeProject.status }}</span>
                        </div>
                        <h2 :id="`modal-title-${activeProject.id}`" class="modal-title">
                            {{ activeProject.name }}
                        </h2>
                    </div>

                    <button
                        type="button"
                        class="close-btn"
                        aria-label="Close project details"
                        @click="requestClose"
                    >
                        <Icon icon="mdi:close" />
                    </button>
                </div>

                <div class="modal-scroll">
                    <div class="modal-media">
                        <ProjectMedia :project="activeProject" :autoplay="false" />
                    </div>

                    <div v-if="activeProject.details?.keyFacts?.length" class="facts-grid">
                        <div
                            v-for="fact in activeProject.details.keyFacts"
                            :key="fact.label"
                            class="fact-tile"
                        >
                            <span class="fact-label">{{ fact.label }}</span>
                            <span class="fact-value">{{ fact.value }}</span>
                        </div>
                    </div>

                    <div class="modal-section">
                        <h3 class="section-heading">Overview</h3>
                        <p class="section-text">
                            {{ activeProject.details?.overview || activeProject.summary }}
                        </p>
                    </div>

                    <div v-if="activeProject.details?.architecture" class="modal-section">
                        <h3 class="section-heading">Architecture</h3>
                        <p class="section-text">{{ activeProject.details.architecture }}</p>
                    </div>

                    <div v-if="activeProject.details?.highlights?.length" class="modal-section">
                        <h3 class="section-heading">Key Details</h3>
                        <ul class="highlights-list">
                            <li v-for="item in activeProject.details.highlights" :key="item">
                                {{ item }}
                            </li>
                        </ul>
                    </div>

                    <div class="modal-section">
                        <h3 class="section-heading">Stack</h3>
                        <ul class="stack-list">
                            <li
                                v-for="item in activeProject.details?.stack?.length ? activeProject.details.stack : activeProject.specs"
                                :key="item"
                                class="stack-pill"
                            >
                                {{ item }}
                            </li>
                        </ul>
                    </div>

                    <div v-if="activeProject.github || activeProject.demo" class="modal-links">
                        <a
                            v-if="activeProject.github"
                            :href="activeProject.github"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="action-link"
                        >
                            <Icon icon="mdi:github" />
                            <span>GitHub</span>
                        </a>
                        <a
                            v-if="activeProject.demo"
                            :href="activeProject.demo"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="action-link"
                        >
                            <Icon icon="mdi:open-in-new" />
                            <span>Live Demo</span>
                        </a>
                    </div>
                </div>
            </div>
        </div>
    </Teleport>
</template>

<style scoped lang="scss">
.modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 200;
    background-color: rgba(0, 0, 0, 0);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1.5rem;
    transition: background-color 240ms ease;

    &.visible {
        background-color: rgba(0, 0, 0, 0.72);
    }
}

.modal-panel {
    width: 100%;
    max-width: 780px;
    max-height: 90vh;
    display: flex;
    flex-direction: column;
    border-radius: var(--radius);
    background-color: var(--bg-page);
    overflow: hidden;
    will-change: transform, opacity;
}

.modal-top {
    flex-shrink: 0;
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 1rem;
    padding: 1.25rem 1.5rem;
    background-color: var(--bg-surface);
}

.modal-title-group {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
}

.modal-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
}

.tag {
    padding: 0.15rem 0.5rem;
    border-radius: var(--radius);
    background-color: var(--bg-surface-alt);
    color: var(--text-secondary);
    font-family: var(--font-mono);
    font-size: 0.72rem;
    text-transform: capitalize;
}

.modal-title {
    font-size: 1.4rem;
    color: var(--text-primary);
}

.close-btn {
    flex-shrink: 0;
    width: 2.25rem;
    height: 2.25rem;
    border-radius: var(--radius);
    background-color: var(--bg-surface-alt);
    color: var(--text-primary);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.25rem;
    transition: background-color var(--transition);

    &:hover {
        background-color: var(--bg-surface-hover);
    }
}

.modal-scroll {
    padding: 1.5rem;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 1.25rem;

    > * {
        flex-shrink: 0;
    }
}

.modal-media {
    flex-shrink: 0;
    border-radius: var(--radius);
    overflow: hidden;
}

.facts-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 0.65rem;
}

.fact-tile {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
    padding: 0.75rem 0.9rem;
    border-radius: var(--radius);
    background-color: var(--bg-surface);
}

.fact-label {
    font-family: var(--font-mono);
    font-size: 0.72rem;
    color: var(--text-muted);
}

.fact-value {
    font-size: 0.9rem;
    font-weight: 500;
    color: var(--text-primary);
}

.modal-section {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
}

.section-heading {
    font-family: var(--font-mono);
    font-size: 0.8rem;
    color: var(--text-muted);
    text-transform: uppercase;
    letter-spacing: 0.04em;
}

.section-text {
    font-size: 0.95rem;
    color: var(--text-secondary);
}

.highlights-list {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 0.4rem;

    li {
        padding: 0.5rem 0.75rem;
        border-radius: var(--radius);
        background-color: var(--bg-surface);
        color: var(--text-secondary);
        font-size: 0.9rem;
    }
}

.stack-list {
    list-style: none;
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
}

.stack-pill {
    padding: 0.25rem 0.6rem;
    border-radius: var(--radius);
    background-color: var(--bg-surface);
    color: var(--text-primary);
    font-family: var(--font-mono);
    font-size: 0.78rem;
}

.modal-links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
    padding-top: 0.25rem;
}

.action-link {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.5rem 0.95rem;
    border-radius: var(--radius);
    background-color: var(--accent-bg);
    color: var(--accent-text);
    font-size: 0.9rem;
    font-weight: 500;
    transition: opacity var(--transition);

    &:hover {
        opacity: 0.88;
    }
}

@media (max-width: 640px) {
    .modal-backdrop {
        padding: 0.75rem;
    }

    .modal-top,
    .modal-scroll {
        padding: 1rem;
    }
}
</style>
