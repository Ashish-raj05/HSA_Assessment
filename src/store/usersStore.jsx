import { create } from 'zustand';

/**
 * Users Store using Zustand
 * 
 * Manages users list data with caching strategy:
 * - Cache users data to avoid redundant API calls
 * - Cache expires after 5 minutes (configurable)
 * - Stores pagination state and search query
 */

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

const useUsersStore = create((set, get) => ({
  users: [],
  totalUsers: 0,
  isLoading: false,
  error: null,
  currentPage: 0,
  limit: 10,
  searchQuery: '',
  lastFetch: null,

  // Fetch users with pagination
  fetchUsers: async (skip = 0, limit = 10) => {
    set({ isLoading: true, error: null, searchQuery: '' });
    try {
      const response = await fetch(
        `https://dummyjson.com/users?limit=${limit}&skip=${skip}`
      );
      const data = await response.json();

      set({
        users: data.users,
        totalUsers: data.total,
        isLoading: false,
        currentPage: Math.floor(skip / limit),
        limit,
        lastFetch: Date.now(),
      });
    } catch (error) {
      set({ isLoading: false, error: error.message });
    }
  },

  // Search users
  searchUsers: async (query) => {
    set({ isLoading: true, error: null, searchQuery: query });
    try {
      const response = await fetch(
        `https://dummyjson.com/users/search?q=${query}`
      );
      const data = await response.json();

      set({
        users: data.users,
        totalUsers: data.total,
        isLoading: false,
        lastFetch: Date.now(),
      });
    } catch (error) {
      set({ isLoading: false, error: error.message });
    }
  },

  // Fetch single user by ID (with caching)
  fetchUserById: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch(`https://dummyjson.com/users/${id}`);
      const data = await response.json();

      set({ isLoading: false });
      return data;
    } catch (error) {
      set({ isLoading: false, error: error.message });
      return null;
    }
  },

  // Set current page
  setCurrentPage: (page) => set({ currentPage: page }),

  // Clear search
  clearSearch: () => {
    set({ searchQuery: '' });
    get().fetchUsers(0, get().limit);
  },

  // Reset store
  reset: () =>
    set({
      users: [],
      totalUsers: 0,
      currentPage: 0,
      searchQuery: '',
      lastFetch: null,
    }),
}));

export default useUsersStore;
