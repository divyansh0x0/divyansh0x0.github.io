<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import { Icon } from "@iconify/vue";
import CadViewer from "@/components/CadViewer.vue";
import type { ProjectItem, ProjectMediaSlide } from "@/data/portfolio";

const props = withDefaults(
    defineProps<{
        project: ProjectItem;
        autoplay?: boolean;
    }>(),
    {
        autoplay: true,
    },
);

const slides = computed<ProjectMediaSlide[]>(() => {
    if (props.project.media?.length) return props.project.media;
    if (props.project.video) return [{ type: "video", src: props.project.video }];
    if (props.project.image) return [{ type: "image", src: props.project.image, alt: props.project.name }];
    return [];
});

const modelConfig = computed(() =>
    slides.value.find((s): s is Extract<ProjectMediaSlide, { type: "model" }> => s.type === "model"),
);

const activeIndex = ref(0);
const isHovered = ref(false);
const userInteracted = ref(false);
const videoLoaded = ref(false);
const mediaSlotRef = ref<HTMLElement | null>(null);

const activeSlide = computed(() => slides.value[activeIndex.value]);
const hasCarousel = computed(() => slides.value.length > 1);

const goTo = (index: number, manual = true) => {
    if (!slides.value.length) return;
    if (manual) userInteracted.value = true;
    activeIndex.value = ((index % slides.value.length) + slides.value.length) % slides.value.length;
};

const prev = () => goTo(activeIndex.value - 1, true);
const next = () => goTo(activeIndex.value + 1, true);

watch(
    () => props.project.id,
    () => {
        activeIndex.value = 0;
        userInteracted.value = false;
        videoLoaded.value = false;
    },
);

watch(activeSlide, (slide) => {
    if (slide?.type === "video") videoLoaded.value = false;
});

let timerId: number | undefined;
let inViewport = true;
let observer: IntersectionObserver | null = null;

const stopAutoplay = () => {
    if (timerId !== undefined) {
        window.clearInterval(timerId);
        timerId = undefined;
    }
};

const startAutoplay = () => {
    stopAutoplay();
    if (!props.autoplay || !hasCarousel.value || userInteracted.value || isHovered.value || !inViewport) {
        return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    timerId = window.setInterval(() => {
        if (!document.hidden && !isHovered.value && inViewport) {
            goTo(activeIndex.value + 1, false);
        }
    }, 3200);
};

onMounted(() => {
    if (mediaSlotRef.value && hasCarousel.value) {
        observer = new IntersectionObserver(
            (entries) => {
                inViewport = entries[0]?.isIntersecting ?? true;
                if (inViewport) startAutoplay();
                else stopAutoplay();
            },
            { threshold: 0.2 },
        );
        observer.observe(mediaSlotRef.value);
    }
    startAutoplay();
});

onUnmounted(() => {
    stopAutoplay();
    observer?.disconnect();
});
</script>

<template>
    <div
        ref="mediaSlotRef"
        class="media-slot"
        @mouseenter="isHovered = true; stopAutoplay()"
        @mouseleave="isHovered = false; startAutoplay()"
    >
        <CadViewer
            v-if="modelConfig"
            :stl-url="modelConfig.url"
            :up-axis="modelConfig.upAxis ?? 'y'"
            :active-view-index="activeSlide?.type === 'model' ? (activeSlide.viewIndex ?? 0) : 0"
            :visible="activeSlide?.type === 'model'"
        />

        <video
            v-if="activeSlide?.type === 'video'"
            :key="activeSlide.src"
            :src="activeSlide.src"
            :poster="activeSlide.poster"
            muted
            autoplay
            loop
            playsinline
            class="media-element"
            :class="{ visible: videoLoaded || Boolean(activeSlide.poster) }"
            @canplay="videoLoaded = true"
        />

        <img
            v-else-if="activeSlide?.type === 'image'"
            :key="activeSlide.src"
            :src="activeSlide.src"
            :alt="activeSlide.alt || project.name"
            class="media-element visible"
            loading="lazy"
        />

        <span v-else-if="!slides.length" class="media-placeholder">Photo / Video</span>

        <template v-if="hasCarousel">
            <button
                type="button"
                class="carousel-btn carousel-prev"
                aria-label="Previous slide"
                @click.stop="prev"
            >
                <Icon icon="mdi:chevron-left" />
            </button>
            <button
                type="button"
                class="carousel-btn carousel-next"
                aria-label="Next slide"
                @click.stop="next"
            >
                <Icon icon="mdi:chevron-right" />
            </button>

            <div class="carousel-footer" @click.stop>
                <span v-if="activeSlide?.label" class="slide-label">
                    {{ activeSlide.label }}
                </span>
                <div class="carousel-dots" role="tablist" aria-label="Media slides">
                    <button
                        v-for="(slide, idx) in slides"
                        :key="idx"
                        type="button"
                        role="tab"
                        :aria-selected="idx === activeIndex"
                        :aria-label="slide.label || `Slide ${idx + 1}`"
                        class="carousel-dot"
                        :class="{ active: idx === activeIndex }"
                        @click.stop="goTo(idx, true)"
                    />
                </div>
            </div>
        </template>
    </div>
</template>

<style scoped lang="scss">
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
    object-fit: contain;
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

.carousel-btn {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    z-index: 2;
    width: 2rem;
    height: 2rem;
    border-radius: var(--radius);
    background-color: var(--bg-surface);
    color: var(--text-primary);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.25rem;
    opacity: 0.85;
    transition: background-color var(--transition), opacity var(--transition);

    &:hover {
        background-color: var(--bg-surface-hover);
        opacity: 1;
    }
}

.carousel-prev {
    left: 0.6rem;
}

.carousel-next {
    right: 0.6rem;
}

.carousel-footer {
    position: absolute;
    left: 0.65rem;
    right: 0.65rem;
    bottom: 0.6rem;
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: space-between;
    pointer-events: none;
}

.slide-label {
    padding: 0.15rem 0.45rem;
    border-radius: var(--radius);
    background-color: var(--bg-surface);
    color: var(--text-secondary);
    font-family: var(--font-mono);
    font-size: 0.7rem;
}

.carousel-dots {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    margin-left: auto;
    padding: 0.25rem 0.45rem;
    border-radius: var(--radius);
    background-color: var(--bg-surface);
    pointer-events: auto;
}

.carousel-dot {
    width: 0.45rem;
    height: 0.45rem;
    border-radius: 999px;
    background-color: var(--text-muted);
    transition: background-color var(--transition), transform var(--transition);

    &.active {
        background-color: var(--text-primary);
        transform: scale(1.2);
    }
}
</style>
