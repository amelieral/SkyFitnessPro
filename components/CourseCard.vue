<template>
  <div class="card-wrapper">
    <div v-if="errorMessage" class="notification error">{{ errorMessage }}</div>
    <div v-if="successMessage" class="notification success">
      {{ successMessage }}
    </div>

    <div class="card">
      <div class="card-image-section">
        <NuxtLink :to="`/course/${course._id}`" class="image-link">
          <div class="card-image">
            <img
              :src="courseImage"
              :alt="course.nameRU"
              class="course-image"
              @error="handleImageError"
            />
          </div>
        </NuxtLink>
        <button
          class="add-button"
          :class="{ added: isLocalAdded || isAdded }"
          @click="handleAdd"
        >
          <img
            src="../assets/img/icon/Add-in-Circle.svg"
            class="add-icon"
            alt="Добавить"
            title="Добавить курс"
          />
        </button>
      </div>

      <div class="card-content">
        <NuxtLink :to="`/course/${course._id}`" class="title-link">
          <h3 class="card-title">{{ course.nameRU }}</h3>
        </NuxtLink>

        <div class="meta-container">
          <div class="meta-item">
            <img src="../assets/img/icon/Calendar.svg" class="icon" />
            <span class="meta-text"
              >{{ course.durationInDays }} {{ daysText }}</span
            >
          </div>

          <div class="meta-item">
            <img src="../assets/img/icon/Clock.svg" class="icon" />
            <span class="meta-text">
              {{ course.dailyDurationInMinutes.from }}-{{
                course.dailyDurationInMinutes.to
              }}
              мин
            </span>
          </div>

          <div class="meta-item difficulty">
            <img src="../assets/img/icon/Difficulty.svg" class="icon" />
            <span class="meta-text">{{ formattedDifficulty }}</span>
          </div>

          <div v-if="isProfilePage" class="progress-container">
            <span class="progress-text">
              <template v-if="isProgressLoading"
                >Загрузка прогресса...</template
              >
              <template v-else
                >Прогресс: {{ progressData.percentage }}%</template
              >
            </span>
            <div
              class="progress-bar"
              :style="{ width: `${progressData.percentage}%` }"
            ></div>
          </div>
        </div>

        <button
          v-if="showTrainingButton"
          class="train-button"
          @click="handleStartTraining"
        >
          {{ trainingButtonText }}
        </button>
      </div>
    </div>

    <WorkoutModal
      v-if="showWorkoutModal"
      :course-id="course._id"
      :sorted-workouts="sortedWorkouts"
      @close="closeWorkoutModal"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, nextTick } from "vue";
import { useCourses } from "../stores/courses";
import { useUser } from "../stores/userStore";
import { useWorkoutsStore } from "../stores/workouts";

const props = defineProps({
  course: { type: Object, required: true },
  isProfilePage: { type: Boolean, default: false },
});

const userStore = useUser();
const coursesStore = useCourses();
const workoutsStore = useWorkoutsStore();

const errorMessage = ref("");
const successMessage = ref("");
const showError = (msg) => {
  errorMessage.value = msg;
  setTimeout(() => (errorMessage.value = ""), 4000);
};
const showSuccess = (msg) => {
  successMessage.value = msg;
  setTimeout(() => (successMessage.value = ""), 4000);
};

const isLocalAdded = ref(false);
const userCourses = computed(
  () => userStore.currentUser?.selectedCourses || []
);
const isAdded = computed(() => userCourses.value.includes(props.course._id));

const handleAdd = async (e) => {
  e.stopPropagation();
  try {
    if (isLocalAdded.value || isAdded.value) {
      await coursesStore.removeCourse(props.course._id);
      isLocalAdded.value = false;
      showSuccess("Курс успешно удалён!");
    } else {
      await coursesStore.addCourse(props.course._id);
      isLocalAdded.value = true;
      showSuccess("Курс успешно добавлен!");
    }
  } catch (error) {
    console.error(error);
    showError(error.response?.data?.message || "Ошибка при изменении курса");
  }
};

watch(
  () => coursesStore.getUserCourses,
  () => {
    isLocalAdded.value = coursesStore.getUserCourses.includes(props.course._id);
  }
);

const defaultImage = computed(
  () => new URL("../assets/img/main/default-course.png", import.meta.url).href
);
const courseImage = computed(() => {
  try {
    return new URL(
      `../assets/img/main/${props.course.nameEN}.png`,
      import.meta.url
    ).href;
  } catch {
    return defaultImage.value;
  }
});
const handleImageError = (e) => {
  e.target.src = defaultImage.value;
  e.target.classList.add("image-error");
};

const progressData = ref({ completed: 0, total: 0, percentage: 0 });
const isProgressLoading = ref(false);
const showTrainingButton = computed(
  () => props.isProfilePage && props.course._id
);
const trainingButtonText = computed(() =>
  progressData.value.percentage === 0
    ? "Начать тренировку"
    : progressData.value.percentage < 100
    ? "Продолжить тренировку"
    : "Начать заново"
);
const courseId = computed(() => props.course._id);
const sortedWorkouts = ref([]);
const showWorkoutModal = ref(false);

const formattedDifficulty = computed(
  () =>
    props.course.difficulty.charAt(0).toUpperCase() +
    props.course.difficulty.slice(1)
);
const daysText = computed(() => {
  const d = props.course.durationInDays;
  if (d >= 11 && d <= 14) return "дней";
  const last = d % 10;
  if (last === 1) return "день";
  if (last >= 2 && last <= 4) return "дня";
  return "дней";
});

const updateProgress = async () => {
  try {
    const storeData = workoutsStore.courseProgress[courseId.value];
    if (!storeData || !storeData.workoutsProgress) {
      progressData.value = { completed: 0, total: 0, percentage: 0 };
      return;
    }
    const validCompleted = storeData.workoutsProgress.filter(
      (wp) =>
        wp.workoutCompleted ||
        (wp.progressData && wp.progressData.every((v) => v > 0))
    ).length;
    progressData.value = {
      completed: validCompleted,
      total: storeData.totalWorkouts || storeData.workoutsProgress.length,
      percentage:
        storeData.totalWorkouts > 0
          ? Math.min(
              100,
              Math.round((validCompleted / storeData.totalWorkouts) * 100)
            )
          : 0,
    };
  } catch (error) {
    console.error(error);
    showError("Не удалось обновить прогресс курса");
  }
};

const sortWorkouts = (workouts) =>
  [...workouts].sort((a, b) => {
    const getNum = (name) =>
      name.match(/(урок|день|lesson|day)\s*(\d+)/i)?.[2] || 0;
    return getNum(a.name) - getNum(b.name);
  });

const handleStartTraining = async (e) => {
  e.preventDefault();
  e.stopPropagation();
  try {
    const rawWorkouts = await coursesStore.fetchCourseWorkouts(courseId.value);
    sortedWorkouts.value = sortWorkouts(rawWorkouts);
    showWorkoutModal.value = true;

    if (!workoutsStore.courseProgress[courseId.value]) {
      await workoutsStore.fetchCourseProgress(courseId.value);
    }
    await updateProgress();
  } catch (error) {
    console.error(error);
    showError(
      error.response?.data?.message || "Не удалось загрузить тренировки"
    );
  }
};

const closeWorkoutModal = () => {
  showWorkoutModal.value = false;
};


onMounted(async () => {
  try {
    await workoutsStore.initialize();
    if (props.isProfilePage && courseId.value) {
      await workoutsStore.fetchCourseProgress(courseId.value);
      await updateProgress();
    }
  } catch (error) {
    console.error(error);
    showError("Не удалось загрузить данные курса");
  }
});
</script>

<style scoped>
.card-wrapper {
  position: relative;
}

.card {
  max-width: 360px;
  max-height: 649px;
  display: flex;
  flex-direction: column;
  background: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease;
  position: relative;
}

.card-image-section {
  position: relative;
}

.image-link {
  text-decoration: none;
  display: block;
}

.card-image {
  position: relative;
  height: 320px;
  flex-shrink: 0;
  border-radius: 16px;
  overflow: hidden;
}

.card-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 16px;
}

.add-button {
  position: absolute;
  top: 12px;
  right: 12px;
  background: none;
  border: none;
  border-radius: 0; 
  width: 36px;
  height: 36px;
  cursor: pointer;
  backdrop-filter: none; 
  transition: all 0.2s ease;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  cursor: pointer;
}


.add-icon {
  width: 36px; 
  height: 36px;
  object-fit: contain;
  transition: all 0.2s ease;
}

.card-content {
  max-width: 300px;
  padding: 16px;
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  margin: 0 8px 8px;
}

.title-link {
  text-decoration: none;
  color: inherit;
}

.card-title {
  font-weight: 500; 
  font-size: 32px;
  line-height: 110%; 
  letter-spacing: 0px;
  margin: 0 0 12px 0;
  color: #1a2938;

  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  padding-bottom: 20px;
}

.meta-container {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-top: auto;
}

.meta-container .progress-container {
  grid-column: span 3;
  padding: 8px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 6px;
  background: #f7f7f7;
  border-radius: 24px;
  padding: 8px 12px;
  font-size: 16px;
  max-width: 100%;
}

.meta-item.difficulty {
  grid-column: span 3;
  justify-content: center;
  padding: 8px;
}

.meta-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex-grow: 1;
  font-size: 16px;
}

.icon {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  object-fit: contain;
}

@media (max-width: 400px) {
  .card-image {
    height: 300px;
  }

  .card-title {
    font-size: 18px;
    -webkit-line-clamp: 3;
  }
}

.train-button {
  width: 100%;
  padding: 12px;
  border-radius: 16px;
  font-size: 16px;
  transition: all 0.3s ease;
  background-color: #bcec30;
  margin-top: auto;
  border: none;
  cursor: pointer;
}

.train-button:hover {
  background-color: #000000;
  color: #ffffff;
}

.progress-container {
  margin-top: 16px;
  width: 100%;
  margin-bottom: 32px;
}

.progress-bar {
  height: 8px;
  background: #00c1ff;
  border-radius: 8px;
  width: 0;
  max-width: 100%;
}

.progress-text {
  font-size: 16px;
  color: #333;
  margin-bottom: 10px;
}

a {
  text-decoration: none;
  color: inherit;
}

.image-link:hover .course-image {
  opacity: 0.9;
}
</style>
