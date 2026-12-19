<script setup lang="ts">
import { computed, ref } from "vue";
import ProjectCard from "@/components/ProjectCard.vue";
import ProjectModal from "@/components/ProjectModal.vue";
import { projects, type ProjectCategory, type ProjectItem } from "@/data/portfolio";

type FilterValue = "all" | ProjectCategory;

const filters: { label: string; value: FilterValue }[] = [
    { label: "All", value: "all" },
    { label: "Robotics", value: "robotics" },
    { label: "Mechanical", value: "mechanical" },
    { label: "Software", value: "software" },
];

const activeFilter = ref<FilterValue>("all");
const selectedState = ref<{ project: ProjectItem; sourceEl: HTMLElement | null } | null>(null);

const filteredProjects = computed(() => {
    if (activeFilter.value === "all") return projects;
    return projects.filter((item) => item.category === activeFilter.value);
});
</script>

<template>
    <section id="projects" class="section-block">
        <div class="container">
            <div class="section-header">
                <h2 class="section-title">Projects</h2>

                <div class="filter-bar" role="tablist" aria-label="Project categories">
                    <button
                        v-for="filter in filters"
                        :key="filter.value"
                        type="button"
                        role="tab"
                        :aria-selected="activeFilter === filter.value"
                        class="filter-tab"
                        :class="{ active: activeFilter === filter.value }"
                        @click="activeFilter = filter.value"
                    >
                        {{ filter.label }}
                    </button>
                </div>
            </div>

            <div class="projects-grid">
                <ProjectCard
                    v-for="project in filteredProjects"
                    :key="project.id"
                    :project="project"
                    @select="selectedState = $event"
                />
            </div>
        </div>

        <ProjectModal
            :project="selectedState?.project ?? null"
            :source-el="selectedState?.sourceEl ?? null"
            @close="selectedState = null"
        />
    </section>
</template>

<style scoped lang="scss">
.section-header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 1.5rem;

    .section-title {
        margin-bottom: 0;
    }
}

.filter-bar {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
}

.filter-tab {
    padding: 0.4rem 0.85rem;
    border-radius: var(--radius);
    background-color: var(--bg-surface);
    color: var(--text-secondary);
    font-size: 0.875rem;
    font-weight: 500;
    transition: background-color var(--transition), color var(--transition);

    &:hover {
        background-color: var(--bg-surface-alt);
        color: var(--text-primary);
    }

    &.active {
        background-color: var(--accent-bg);
        color: var(--accent-text);
    }
}

.projects-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.25rem;
}

@media (max-width: 768px) {
    .projects-grid {
        grid-template-columns: 1fr;
    }
}
</style>
