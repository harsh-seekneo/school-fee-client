import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { AuthState, LoginCredentials, LoginResponse } from './authTypes'
import {
  getCurrentUser,
  loginRequest,
  logoutRequest,
  refreshTokenRequest,
} from '../../services/schoolApi'


// ─── Thunks ────────────────────────────────────────────────────────────────

export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async (credentials: { email: string; password: string }, thunkAPI) => {
    try {
      const res = await loginRequest(credentials);

      const token = res?.accessToken;

      // ==========================
      // 🔥 SAVE TOKEN HERE (CRITICAL FIX)
      // ==========================
      if (token) {
        localStorage.setItem("accessToken", token);
      }

      return res;
    } catch (err: any) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.message || "Login failed"
      );
    }
  }
);

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  await logoutRequest()
  return undefined
})

export const refreshAccessToken = createAsyncThunk<
  string,
  void,
  { rejectValue: string }
>('auth/refresh', async (_, { rejectWithValue }) => {
  try {
const payload = await refreshTokenRequest()
    if (!payload.accessToken) {
      return rejectWithValue('Session expired')
    }

    return payload.accessToken
  } catch (error: unknown) {
    return rejectWithValue(
      error instanceof Error ? error.message : 'Session expired'
    )
  }
})

export const fetchCurrentUser = createAsyncThunk<
  NonNullable<AuthState['user']>,
  void,
  { rejectValue: string }
>('auth/me', async (_, { rejectWithValue }) => {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return rejectWithValue('Invalid email or password')
    }

    return user
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Invalid email or password.'
    return rejectWithValue(message)
  }
})

export const initializeAuth = createAsyncThunk<
  { accessToken: string; user: NonNullable<AuthState['user']> },
  void,
  { rejectValue: string }
>('auth/initialize', async (_, { dispatch, rejectWithValue }) => {
  const refreshResult = await dispatch(refreshAccessToken())

  if (!refreshAccessToken.fulfilled.match(refreshResult)) {
    return rejectWithValue('Session expired')
  }

  const userResult = await dispatch(fetchCurrentUser())

  if (!fetchCurrentUser.fulfilled.match(userResult)) {
    return rejectWithValue('Unable to restore session')
  }

  return {
    accessToken: refreshResult.payload,
    user: userResult.payload,
  }
})

// ─── Initial State ──────────────────────────────────────────────────────────

const initialState: AuthState = {
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
}

// ─── Slice ──────────────────────────────────────────────────────────────────

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError(state) {
      state.error = null
    },
    setAccessToken(state, action: PayloadAction<string>) {
      state.accessToken = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false
        state.user = action.payload.user
        state.accessToken = action.payload.accessToken
        state.isAuthenticated = Boolean(
        action.payload.user && action.payload.accessToken,
        )
      })
      .addCase(loginUser.rejected, (state, action) => {
        console.log("ERROR PAYLOAD:", action.payload)
        console.log("ERROR FULL:", action)
        
        state.isLoading = false
        state.error = action.payload as string
      })
      .addCase(refreshAccessToken.fulfilled, (state, action) => {
        state.accessToken = action.payload
        state.isAuthenticated = true
      })
      .addCase(refreshAccessToken.rejected, (state, action) => {
        state.user = null
        state.accessToken = null
        state.isAuthenticated = false
        state.error = action.payload ?? 'Session expired'
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.user = action.payload
        state.isAuthenticated = true
      })
      .addCase(fetchCurrentUser.rejected, (state, action) => {
        state.user = null
        state.isAuthenticated = false
        state.error = action.payload ?? state.error
      })
      .addCase(initializeAuth.pending, (state) => {
        state.isLoading = true
      })
      .addCase(initializeAuth.fulfilled, (state, action) => {
        state.isLoading = false
        state.user = action.payload.user
        state.accessToken = action.payload.accessToken
        state.isAuthenticated = true
        state.error = null
      })
      .addCase(initializeAuth.rejected, (state, action) => {
        state.isLoading = false
        state.user = null
        state.accessToken = null
        state.isAuthenticated = false
        state.error =
          action.payload === 'No refresh token found.' ? null : action.payload ?? null
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null
        state.accessToken = null
        state.isAuthenticated = false
        state.isLoading = false
        state.error = null
      })
  },
})

export default authSlice.reducer
