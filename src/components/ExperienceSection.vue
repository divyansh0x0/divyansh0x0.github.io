<script setup lang="ts">
import { Icon } from "@iconify/vue";
import { internships } from "@/data/portfolio";
</script>

<template>
    <section id="experience" class="section-block">
        <div class="container">
            <h2 class="section-title">Internships</h2>

            <div class="internship-grid">
                <article
                    v-for="item in internships"
                    :key="item.id"
                    class="internship-card"
                >
                    <div class="card-top">
                        <div>
                            <h3 class="company">{{ item.company }}</h3>
                            <p class="project-name">{{ item.project }}</p>
                        </div>
                        <span class="role-badge">{{ item.role }}</span>
                    </div>

                    <p v-if="item.period" class="period">{{ item.period }}</p>
                    <p class="summary">{{ item.summary }}</p>

                    <ul class="highlights">
                        <li v-for="point in item.highlights" :key="point">
                            {{ point }}
                        </li>
                    </ul>

                    <div class="card-footer">
                        <a
                            v-if="item.certificate"
                            :href="item.certificate"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="cert-link"
                        >
                            <Icon icon="mdi:file-certificate-outline" />
                            <span>View Certificate</span>
                        </a>
                        <span v-else class="cert-pending">
                            <Icon icon="mdi:file-certificate-outline" />
                            <span>Certificate available</span>
                        </span>
                    </div>
                </article>
            </div>
        </div>
    </section>
</template>

<style scoped lang="scss">
.internship-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.25rem;
}

.internship-card {
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
    padding: 1.5rem;
    border-radius: var(--radius);
    background-color: var(--bg-surface);
    transition: background-color var(--transition);
}

.card-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 0.75rem;
}

.company {
    font-size: 1.15rem;
    color: var(--text-primary);
}

.project-name {
    font-size: 0.9rem;
    color: var(--text-secondary);
    margin-top: 0.2rem;
}

.role-badge {
    flex-shrink: 0;
    padding: 0.25rem 0.6rem;
    border-radius: var(--radius);
    background-color: var(--bg-surface-alt);
    color: var(--text-primary);
    font-family: var(--font-mono);
    font-size: 0.75rem;
}

.period {
    font-family: var(--font-mono);
    font-size: 0.8rem;
    color: var(--text-muted);
}

.summary {
    font-size: 0.95rem;
    color: var(--text-secondary);
}

.highlights {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    flex: 1;

    li {
        padding: 0.4rem 0.65rem;
        border-radius: var(--radius);
        background-color: var(--bg-surface-alt);
        color: var(--text-secondary);
        font-size: 0.875rem;
    }
}

.card-footer {
    margin-top: 0.25rem;
}

.cert-link,
.cert-pending {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.4rem 0.75rem;
    border-radius: var(--radius);
    font-size: 0.85rem;
}

.cert-link {
    background-color: var(--accent-bg);
    color: var(--accent-text);
    font-weight: 500;
    transition: opacity var(--transition);

    &:hover {
        opacity: 0.88;
    }
}

.cert-pending {
    background-color: var(--bg-surface-alt);
    color: var(--text-muted);
}

@media (max-width: 768px) {
    .internship-grid {
        grid-template-columns: 1fr;
    }
}
</style>
