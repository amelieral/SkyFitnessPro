import { defineStore } from "pinia";
import { useUser } from "../stores/userStore";

const API = "https://wedev-api.sky.pro/api/fitness";

export const useCourses = defineStore("courses", {
  state: () => ({
    courses: [],
    userCourses: [], 
    loading: false,
    error: null,
    _cache: new Map(),
  }),

  actions: {
    _addToCache(course) {
      this._cache.set(course._id, course);

      if (!this.courses.some((c) => c._id === course._id)) {
        this.courses.push(course);
      }
    },

    async fetchCourses() {
      this.loading = true;
      this.error = null;

      try {
        const response = await $fetch(`${API}/courses`);
        response.forEach((course) => this._addToCache(course));
      } catch (error) {
        this.error = error.message;
        console.error("Fetch courses error:", error);
      } finally {
        this.loading = false;
      }
    },

    async getCourseById(courseId) {
      if (this._cache.has(courseId)) return this._cache.get(courseId);

      try {
        const course = await $fetch(`${API}/courses/${courseId}`);
        this._addToCache(course);
        return course;
      } catch (error) {
        console.error("Get course error:", error);
        throw error;
      }
    },

    async fetchUserCourses(courseIds) {
      this.loading = true;
      this.error = null;

      try {
        const uniqueIds = [...new Set(courseIds)];
        const userCourses = [];

        for (const id of uniqueIds) {
          const course = await this.getCourseById(id);
          userCourses.push(course);
        }

        this.userCourses = userCourses;
      } catch (error) {
        this.error = error.message;
      } finally {
        this.loading = false;
      }
    },

    async addCourse(courseId) {
      const userStore = useUser();
      const initial = [...this.userCourses];

      try {
        if (!userStore.token) throw new Error("Требуется авторизация");

        const course = await this.getCourseById(courseId);
        this.userCourses.push(course);
        userStore.addCourseLocally(courseId);

        const response = await $fetch(`${API}/users/me/courses`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${userStore.token}`,
          },
          body: JSON.stringify({ courseId }),
        });

        return response;
      } catch (error) {
        console.error(error);
        this.userCourses = initial;
        userStore.removeCourseLocally(courseId);
        throw new Error(error.message || "Ошибка добавления курса");
      }
    },

    async removeCourse(courseId) {
      const userStore = useUser();
      const initial = [...this.userCourses];

      try {
        if (!userStore.token) throw new Error("Требуется авторизация");

        this.userCourses = this.userCourses.filter((c) => c._id !== courseId);
        userStore.removeCourseLocally(courseId);

        await $fetch(`${API}/users/me/courses/${courseId}`, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${userStore.token}`,
          },
        });
      } catch (error) {
        console.error(error);
        this.userCourses = initial;
        userStore.addCourseLocally(courseId);
        throw new Error(error.message || "Ошибка удаления курса");
      }
    },

    async updateUserCourses() {
      const userStore = useUser();
      const ids = userStore.currentUser?.selectedCourses || [];

      const result = [];
      for (const id of ids) {
        const course = await this.getCourseById(id);
        result.push(course);
      }

      this.userCourses = result;
    },

    async fetchCourseWorkouts(courseId) {
      const userStore = useUser();

      try {
        const workouts = await $fetch(`${API}/courses/${courseId}/workouts`, {
          headers: {
            Authorization: `Bearer ${userStore.token}`,
          },
        });

        const course = this._cache.get(courseId);
        if (course) {
          course.workouts = workouts;
          this._addToCache(course);
        }

        return workouts;
      } catch (error) {
        console.error("Fetch workouts error:", error);
        throw error;
      }
    },
  },

  getters: {
    getAllCourses: (state) => state.courses,
    getUserCourses: (state) => state.userCourses,
    isLoading: (state) => state.loading,
    hasError: (state) => state.error,
  },
});
