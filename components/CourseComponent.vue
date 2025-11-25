<template>
  <div class="course-card">
    <div class="course-image-wrapper">
      <img :src="courseImage" :alt="course.nameRU" class="course-main-image" />
      <h2 class="visually-hidden">{{ course.nameRU }}</h2>
    </div>

    <div class="target-section">
      <h3 class="section-title">Подойдет для вас, если:</h3>

      <div class="target-list">
        <div
          v-for="(fit, index) in course.fitting"
          :key="index"
          class="target-item"
        >
          <span class="number">{{ index + 1 }}</span>
          <p class="fit-text">{{ fit }}</p>
        </div>
      </div>
    </div>

    <div class="directions-section">
      <h3 class="section-title">Направления:</h3>

      <div class="directions-wrapper">
        <ul class="directions-list">
          <li
            v-for="(direction, index) in course.directions"
            :key="index"
            class="direction-item"
          >
            <img src="../assets/img/icon/Star.svg" alt="" />
            {{ direction }}
          </li>
        </ul>
      </div>
    </div>

    <div class="mobile-image-container">
      <img src="../assets/img/course/Group-mobile.png" class="mobile-image" />
    </div>

    <div class="benefits-section">
      <div class="content-wrapper">
        <h3 class="section-title-benefit">Начните путь<br />к новому телу:</h3>

        <ul class="benefits-list">
          <li class="benefit-item">Проработка всех групп мышц</li>
          <li class="benefit-item">Тренировка суставов</li>
          <li class="benefit-item">Улучшение циркуляции крови</li>
          <li class="benefit-item">Упражнения заряжают бодростью</li>
          <li class="benefit-item">Помогают противостоять стрессам</li>
        </ul>

        <button
          v-if="!isAuthenticated"
          class="auth-button"
          @click="handleAuthRedirect"
        >
          Войдите, чтобы добавить курс
        </button>

        <div v-else>
          <button
            class="auth-button"
            :class="{ added: isCourseAdded }"
            :disabled="isProcessing"
            @click="handleCourseToggle"
          >
            {{ isCourseAdded ? "Удалить курс" : "Добавить курс" }}
            <span v-if="isProcessing" class="loading-indicator">⌛</span>
          </button>
        </div>
      </div>

      <div class="image-overlay">
        <img
          src="../assets/img/course/Mask-group.png"
          class="background-image"
        />
        <img
          src="../assets/img/course/Mask-group-1.png"
          class="foreground-image"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useUser } from "@/stores/userStore";
import { useCourses } from "@/stores/courses";

const props = defineProps({
  course: {
    type: Object,
    required: true,
    validator: (c) => ["nameRU", "directions", "fitting"].every((f) => f in c),
  },
});

const router = useRouter();
const route = useRoute();
const userStore = useUser();
const coursesStore = useCourses();

const isProcessing = ref(false);

const isMobile = ref(false);
const checkDeviceType = () => {
  isMobile.value = window.matchMedia("(max-width: 768px)").matches;
};

const courseImage = computed(() => {
  const basePath = "../assets/img/";
  const deviceFolder = isMobile.value ? "main/" : "course/";

  try {
    return new URL(
      `${basePath}${deviceFolder}${props.course.nameEN}.png`,
      import.meta.url
    ).href;
  } catch {
    return new URL(`${basePath}default.png`, import.meta.url).href;
  }
});

const isAuthenticated = computed(() => userStore.isAuthenticated);

const isCourseAdded = computed(() =>
  userStore.currentUser?.user?.selectedCourses?.includes(props.course._id)
);

const handleCourseToggle = async () => {
  isProcessing.value = true;

  try {
    if (isCourseAdded.value) {
      await coursesStore.removeCourse(props.course._id);
    } else {
      await coursesStore.addCourse(props.course._id);
    }
  } catch (error) {
    alert(error.message || "Ошибка");
  } finally {
    isProcessing.value = false;
  }
};

const handleAuthRedirect = () => {
  router.push({
    path: "/auth",
    query: { redirect: route.fullPath },
  });
};

onMounted(() => {
  checkDeviceType();
  window.addEventListener("resize", checkDeviceType);
});

onBeforeUnmount(() => {
  window.removeEventListener("resize", checkDeviceType);
});
</script>

<style scoped>
.course-card {
  background: #ffffff;
  border-radius: 16px;
  overflow: hidden;
  margin-bottom: 2rem;
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.course-image-wrapper {
  width: 100%;
  overflow: hidden;
  border-radius: 16px;

  .course-main-image {
    width: 100%;
    aspect-ratio: 16 / 9;
    object-fit: cover;
  }
}

.section-title {
  color: #374151;
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 1rem;
}

.target-section {
  padding: 0 1.5rem;
}

.target-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1rem;
}

.target-item {
  background: #222;
  color: #fff;
  padding: 1.2rem;
  border-radius: 10px;
  display: flex;
  gap: 1rem;

  .number {
    font-size: 2.5rem;
    color: #bcec30;
  }

  .fit-text {
    font-size: 1.1rem;
  }
}

.directions-section {
  padding: 0 1.5rem;
}

.directions-wrapper {
  background: #bcec30;
  padding: 1rem;
  border-radius: 12px;
}

.directions-list {
  list-style: none;
  padding: 0;
  display: grid;
  gap: 0.8rem;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
}

.direction-item {
  background: #fff;
  padding: 0.8rem 1rem;
  border-radius: 8px;
  display: flex;
  gap: 10px;
  align-items: center;
}

.mobile-image-container {
  display: none;
}

.mobile-image {
  width: 100%;
  display: block;
}

.benefits-section {
  position: relative;
  padding: 2rem 1.5rem;
  background: #f0f4ff;
  border-radius: 16px;
  overflow: hidden;
  display: flex;
  flex-direction: row;
  gap: 1rem;
}

.content-wrapper {
  flex: 1;
  position: relative;
  z-index: 2;

  .section-title-benefit {
    font-size: 2.5rem;
    font-weight: 700;
    margin-bottom: 1rem;
  }
}

.benefits-list {
  list-style: none;
  padding: 0;
  display: grid;
  gap: 0.8rem;
}

.benefit-item {
  font-size: 1.1rem;
}

.image-overlay {
  position: absolute;
  inset: 0;
  z-index: 1;
  overflow: hidden;
  pointer-events: none;

  .background-image {
    position: absolute;
    width: 140%;
    left: -10%;
    top: -10%;
    opacity: 0.7;
  }

  .foreground-image {
    position: absolute;
    width: 40%;
    right: 0;
    bottom: -5%;
  }
}

.auth-button {
  width: 100%;
  padding: 1rem;
  background: #bcec30;
  border: none;
  border-radius: 20px;
  font-size: 1.1rem;
  font-weight: 600;

  &:hover {
    background: #a3d22c;
  }

  &.added {
    background: #ff5555;
    color: #fff;
  }
}

@media (max-width: 768px) {
  .section-title {
    font-size: 1.5rem;
  }

  .section-title-benefit {
    font-size: 2rem !important;
  }

  .mobile-image-container {
    display: block;
  }

  .benefits-section {
    flex-direction: column;
  }

  .image-overlay .background-image,
  .image-overlay .foreground-image {
    opacity: 0.15;
    width: 160%;
  }
}
</style>
