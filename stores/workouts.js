import { defineStore } from "pinia";
import { useUser } from "./userStore";
import { useCourses } from "./courses";

export const useWorkoutsStore = defineStore("workouts", {
  state: () => ({
    currentWorkout: null,
    courseProgress: {}, 
    workoutProgress: {}, 
    isLoading: false,
    error: null,
    isInitialized: false,
  }),

  actions: {
    async initialize() {
      try {
        this.isInitialized = true;
      } catch (error) {
        this.isInitialized = false;
        this.error = this.handleError(error);
      }
    },

    async fetchWorkout(workoutId) {
      const userStore = useUser();
      try {
        this.isLoading = true;
        const response = await $fetch(
          `https://wedev-api.sky.pro/api/fitness/workouts/${workoutId}`,
          {
            headers: { Authorization: `Bearer ${userStore.token}` },
          }
        );
        this.currentWorkout = response;
        return response;
      } catch (error) {
        this.error = this.handleError(error);
        throw error;
      } finally {
        this.isLoading = false;
      }
    },

    async fetchCourseProgress(courseId) {
      const userStore = useUser();
      const coursesStore = useCourses();
      try {
        const response = await $fetch(
          "https://wedev-api.sky.pro/api/fitness/users/me/progress",
          {
            params: { courseId },
            headers: { Authorization: `Bearer ${userStore.token}` },
          }
        );

        const courseWorkouts = await coursesStore.fetchCourseWorkouts(courseId);
        const validWorkoutIds = new Set(
          courseWorkouts?.map((w) => w._id) || []
        );

        const updatedProgress = {
          workoutsProgress: (response.workoutsProgress || []).filter((wp) =>
            validWorkoutIds.has(wp.workoutId)
          ),
          totalWorkouts: courseWorkouts?.length || 0,
        };

        this.$patch((state) => {
          state.courseProgress[courseId] = updatedProgress;
        });

        updatedProgress.workoutsProgress.forEach((wp) => {
          this.workoutProgress[wp.workoutId] = wp;
        });
      } catch (error) {
        if (error.response?.status === 404) {
          this.$patch((state) => {
            state.courseProgress[courseId] = {
              workoutsProgress: [],
              totalWorkouts: 0,
            };
          });
        } else {
          this.error = this.handleError(error);
          throw error;
        }
      }
    },

    async fetchWorkoutProgress(courseId, workoutId) {
      const userStore = useUser();
      try {
        const response = await $fetch(
          "https://wedev-api.sky.pro/api/fitness/users/me/progress",
          {
            params: { courseId, workoutId },
            headers: { Authorization: `Bearer ${userStore.token}` },
          }
        );
        this.workoutProgress[workoutId] = response;
      } catch (error) {
        this.error = this.handleError(error);
        throw error;
      }
    },

    async saveWorkoutProgress(courseId, workoutId, progressData) {
      const userStore = useUser();
      try {
        const updatedProgress = await $fetch(
          `https://wedev-api.sky.pro/api/fitness/courses/${courseId}/workouts/${workoutId}`,
          {
            method: "PATCH",
            body: { progressData },
            headers: {
              Authorization: `Bearer ${userStore.token}`,
              "Content-Type": "", 
            },
          }
        );

        this.$patch((state) => {
          state.workoutProgress[workoutId] = {
            ...state.workoutProgress[workoutId],
            ...updatedProgress,
          };

          if (state.courseProgress[courseId]) {
            const workoutsProgress =
              state.courseProgress[courseId].workoutsProgress;
            const index = workoutsProgress.findIndex(
              (wp) => wp.workoutId === workoutId
            );
            if (index !== -1) {
              workoutsProgress[index] = {
                ...workoutsProgress[index],
                ...updatedProgress,
              };
            } else {
              workoutsProgress.push(updatedProgress);
            }
            state.courseProgress[courseId].completedCount =
              workoutsProgress.filter((wp) => wp.workoutCompleted).length;
          }
        });
      } catch (error) {
        this.error = this.handleError(error);
        throw error;
      }
    },

    async resetWorkoutProgress(courseId, workoutId) {
      const userStore = useUser();
      try {
        await $fetch(
          `https://wedev-api.sky.pro/api/fitness/courses/${courseId}/workouts/${workoutId}/reset`,
          {
            method: "PATCH",
            headers: { Authorization: `Bearer ${userStore.token}` },
          }
        );
        this.$patch((state) => {
          if (state.workoutProgress[workoutId]) {
            state.workoutProgress[workoutId].progressData =
              state.workoutProgress[workoutId].progressData.map(() => 0);
            state.workoutProgress[workoutId].workoutCompleted = false;
          }

          if (state.courseProgress[courseId]) {
            const workoutsProgress =
              state.courseProgress[courseId].workoutsProgress;
            const index = workoutsProgress.findIndex(
              (wp) => wp.workoutId === workoutId
            );
            if (index !== -1) {
              workoutsProgress[index].progressData = workoutsProgress[
                index
              ].progressData.map(() => 0);
              workoutsProgress[index].workoutCompleted = false;
            }
            state.courseProgress[courseId].completedCount =
              workoutsProgress.filter((wp) => wp.workoutCompleted).length;
          }
        });
      } catch (error) {
        this.error = this.handleError(error);
        throw error;
      }
    },

    handleError(error) {
      if (error.data?.message) return error.data.message;
      if (error.response?.status === 401) return "Требуется авторизация";
      return "Произошла ошибка при выполнении запроса";
    },

    isWorkoutCompleted(workoutId) {
      return this.workoutProgress[workoutId]?.workoutCompleted || false;
    },

    getExerciseProgress(workoutId, exerciseIndex) {
      return this.workoutProgress[workoutId]?.progressData[exerciseIndex] || 0;
    },
  },

  getters: {
    exercises: (state) => state.currentWorkout?.exercises || [],
    getCourseProgress: (state) => (courseId) =>
      state.courseProgress[courseId] || {
        workoutsProgress: [],
        totalWorkouts: 0,
      },
    isStoreInitialized: (state) => state.isInitialized,
  },
});
