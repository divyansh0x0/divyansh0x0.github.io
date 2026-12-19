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

type SlideDirection = "next" | "prev";

const activeIndex = ref(0);
const slideDirection = ref<SlideDirection>("next");
const isHovered = ref(false);
const userInteracted = ref(false);
const loadedVideos = ref<Record<string, boolean>>({});
const mediaSlotRef = ref<HTMLElement | null>(null);

const activeSlide = computed(() => slides.value[activeIndex.value]);
const hasCarousel = computed(() => slides.value.length > 1);
const slideTransitionName = computed(() => `slide-${slideDirection.value}`);

const goTo = (index: number, manual = true, direction?: SlideDirection) => {
    if (!slides.value.length) return;
    if (manual) {
        userInteracted.value = true;
        stopAutoplay();
    }
    const nextIndex = ((index % slides.value.length) + slides.value.length) % slides.value.length;
    if (nextIndex === activeIndex.value) return;
    slideDirection.value = direction ?? (index > activeIndex.value ? "next" : "prev");
    activeIndex.value = nextIndex;
};

const prev = () => goTo(activeIndex.value - 1, true, "prev");
const next = () => goTo(activeIndex.value + 1, true, "next");

let touchStartX = 0;
let touchStartY = 0;
let swipeSuppressUntil = 0;

const onTouchStart = (event: TouchEvent) => {
    if (!hasCarousel.value || event.touches.length !== 1) return;
    const touch = event.touches[0];
    if (!touch) return;
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
};

const onTouchEnd = (event: TouchEvent) => {
    if (!hasCarousel.value || event.changedTouches.length !== 1) return;
    const touch = event.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - touchStartX;
    const dy = touch.clientY - touchStartY;
    if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        swipeSuppressUntil = performance.now() + 350;
        if (dx < 0) next();
        else prev();
    }
};

const onSlotClickCapture = (event: MouseEvent) => {
    if (performance.now() < swipeSuppressUntil) {
        swipeSuppressUntil = 0;
        event.stopPropagation();
        event.preventDefault();
    }
};

watch(
    () => props.project.id,
    () => {
        activeIndex.value = 0;
        slideDirection.value = "next";
        userInteracted.value = false;
        loadedVideos.value = {};
        startAutoplay();
    },
);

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
            goTo(activeIndex.value + 1, false, "next");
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
        @touchstart.passive="onTouchStart"
        @touchend.passive="onTouchEnd"
        @click.capture="onSlotClickCapture"
        @keydown.left.stop.prevent="hasCarousel && prev()"
        @keydown.right.stop.prevent="hasCarousel && next()"
    >
        <Transition :name="slideTransitionName">
            <div
                v-if="activeSlide?.type === 'video' || activeSlide?.type === 'image'"
                :key="activeIndex"
                class="media-slide"
            >
                <template v-if="activeSlide.type === 'video'">
                    <video
                        :src="activeSlide.src"
                        :poster="activeSlide.poster"
                        muted
                        autoplay
                        loop
                        playsinline
                        aria-hidden="true"
                        class="media-backdrop"
                        :class="{ visible: loadedVideos[activeSlide.src] || Boolean(activeSlide.poster) }"
                    />
                    <video
                        :src="activeSlide.src"
                        :poster="activeSlide.poster"
                        muted
                        autoplay
                        loop
                        playsinline
                        class="media-element"
                        :class="{ visible: loadedVideos[activeSlide.src] || Boolean(activeSlide.poster) }"
                        @canplay="loadedVideos[activeSlide.src] = true"
                    />
                </template>

                <template v-else>
                    <img
                        :src="activeSlide.src"
                        alt=""
                        aria-hidden="true"
                        class="media-backdrop visible"
                        loading="lazy"
                    />
                    <img
                        :src="activeSlide.src"
                        :alt="activeSlide.alt || project.name"
                        class="media-element visible"
                        loading="lazy"
                    />
                </template>
            </div>
        </Transition>

        <Transition v-if="modelConfig" :name="slideTransitionName">
            <div v-show="activeSlide?.type === 'model'" class="media-slide">
                <CadViewer
                    :stl-url="modelConfig.url"
                    :up-axis="modelConfig.upAxis ?? 'y'"
                    :active-view-index="activeSlide?.type === 'model' ? (activeSlide.viewIndex ?? 0) : 0"
                    :visible="activeSlide?.type === 'model'"
                />
            </div>
        </Transition>

        <span v-if="!slides.length" class="media-placeholder">Photo / Video</span>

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

.media-slide {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    will-change: transform;
}

.slide-next-enter-active,
.slide-next-leave-active,
.slide-prev-enter-active,
.slide-prev-leave-active {
    transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1);
}

.slide-next-enter-from {
    transform: translate3d(100%, 0, 0);
}

.slide-next-leave-to {
    transform: translate3d(-100%, 0, 0);
}

.slide-prev-enter-from {
    transform: translate3d(-100%, 0, 0);
}

.slide-prev-leave-to {
    transform: translate3d(100%, 0, 0);
}

@media (prefers-reduced-motion: reduce) {
    .slide-next-enter-active,
    .slide-next-leave-active,
    .slide-prev-enter-active,
    .slide-prev-leave-active {
        transition: none;
    }
}

.media-backdrop {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transform: scale(1.15);
    filter: blur(24px);
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.3s ease;

    &.visible {
        opacity: 0.65;
    }
}

.media-element {
    position: relative;
    z-index: 1;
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
