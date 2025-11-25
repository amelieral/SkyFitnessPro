import { defineStore } from "pinia";

const getInitialToken = () => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("fitnessToken");
  }
  return null;
};

const getInitialUserData = () => {
  if (typeof window !== "undefined") {
    const data = localStorage.getItem("fitnessUser");
    return data ? JSON.parse(data) : null;
  }
  return null;
};

export const useUser = defineStore("user", {
  state: () => ({
    userData: getInitialUserData(),
    token: getInitialToken(),
    isLoading: false,
    error: null,
  }),

  actions: {
    async register(email, password) {
      this.isLoading = true;
      this.error = null;

      try {
        const response = await fetch(
          "https://wedev-api.sky.pro/api/fitness/auth/register",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ email, password }),
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message);
        }

        return { message: data.message };
      } catch (error) {
        this.error = this.mapErrorMessage(error.message);
        throw error;
      } finally {
        this.isLoading = false;
      }
    },

    async login(email, password) {
      this.isLoading = true;
      this.error = null;

      try {
        const response = await fetch(
          "https://wedev-api.sky.pro/api/fitness/auth/login",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ email, password }),
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message);
        }

        this.setToken(data.token);

        await this.fetchUserData();
      } catch (error) {
        this.error = this.mapErrorMessage(error.message);
        throw error;
      } finally {
        this.isLoading = false;
      }
    },

    async fetchUserData() {
      if (!this.token) return;

      try {
        const response = await fetch(
          "https://wedev-api.sky.pro/api/fitness/users/me",
          {
            headers: {
              Authorization: `Bearer ${this.token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message);
        }

        this.userData = data;
        localStorage.setItem("fitnessUser", JSON.stringify(data));
      } catch (error) {
        console.error("Ошибка fetchUserData:", error.message);
        throw error;
      }
    },

    setToken(token) {
      this.token = token;
      if (typeof window !== "undefined") {
        localStorage.setItem("fitnessToken", token);
      }
    },

    logout() {
      this.token = null;
      this.userData = null;

      if (typeof window !== "undefined") {
        localStorage.removeItem("fitnessToken");
        localStorage.removeItem("fitnessUser");
      }
    },

    mapErrorMessage(message) {
      const messages = {
        "Введите корректный Email": "invalid-email",
        "Пользователь с таким email уже существует": "email-exists",
        "Пароль должен содержать не менее 6 символов": "password-length",
        "Пароль должен содержать не менее 2 спецсимволов":
          "password-special-chars",
        "Пароль должен содержать как минимум одну заглавную букву":
          "password-uppercase",
        "Пользователь с таким email не найден": "user-not-found",
        "Неверный пароль": "wrong-password",
      };

      return messages[message] || "unknown-error";
    },

    addCourseLocally(courseId) {
      if (!this.userData) return;

      if (!this.userData.selectedCourses.includes(courseId)) {
        this.userData.selectedCourses.push(courseId);
        localStorage.setItem("fitnessUser", JSON.stringify(this.userData));
      }
    },

    removeCourseLocally(courseId) {
      if (!this.userData) return;

      this.userData.selectedCourses = this.userData.selectedCourses.filter(
        (id) => id !== courseId
      );

      localStorage.setItem("fitnessUser", JSON.stringify(this.userData));
    },
  },

  getters: {
    isAuthenticated: (state) => !!state.token,
    currentUser: (state) => state.userData,
  },
});
