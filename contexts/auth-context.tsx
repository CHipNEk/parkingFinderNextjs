"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { useRouter } from "next/navigation"

interface User {
  id: string
  name: string
  email: string
  phone: string
  avatar?: string
  memberSince: string
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<boolean>
  register: (userData: RegisterData) => Promise<boolean>
  logout: () => void
  updateProfile: (userData: Partial<User>) => void
  isAuthenticated: boolean
  isLoading: boolean
}

interface RegisterData {
  name: string
  email: string
  phone: string
  password: string
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    // Kiểm tra localStorage khi component mount
    const savedUser = localStorage.getItem("parkfinder_user")
    const savedToken = localStorage.getItem("parkfinder_token")

    if (savedUser && savedToken) {
      try {
        const userData = JSON.parse(savedUser)
        setUser(userData)
      } catch (error) {
        console.error("Error parsing saved user data:", error)
        localStorage.removeItem("parkfinder_user")
        localStorage.removeItem("parkfinder_token")
      }
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      // Lấy danh sách users từ localStorage
      const savedUsers = localStorage.getItem("parkfinder_users")
      const users = savedUsers ? JSON.parse(savedUsers) : []

      // Tìm user với email và password khớp
      const foundUser = users.find((u: any) => u.email === email && u.password === password)

      if (foundUser) {
        const { password: _, ...userWithoutPassword } = foundUser
        setUser(userWithoutPassword)

        // Lưu thông tin đăng nhập
        localStorage.setItem("parkfinder_user", JSON.stringify(userWithoutPassword))
        localStorage.setItem("parkfinder_token", "authenticated")

        return true
      }

      return false
    } catch (error) {
      console.error("Login error:", error)
      return false
    }
  }

  const register = async (userData: RegisterData): Promise<boolean> => {
    try {
      // Lấy danh sách users hiện tại
      const savedUsers = localStorage.getItem("parkfinder_users")
      const users = savedUsers ? JSON.parse(savedUsers) : []

      // Kiểm tra email đã tồn tại chưa
      const existingUser = users.find((u: any) => u.email === userData.email)
      if (existingUser) {
        return false // Email đã tồn tại
      }

      // Tạo user mới
      const newUser = {
        id: Date.now().toString(),
        name: userData.name,
        email: userData.email,
        phone: userData.phone,
        password: userData.password,
        memberSince: new Date().toISOString().split("T")[0],
        avatar: userData.name
          .split(" ")
          .map((n) => n[0])
          .join("")
          .toUpperCase(),
      }

      // Thêm user mới vào danh sách
      users.push(newUser)
      localStorage.setItem("parkfinder_users", JSON.stringify(users))

      // Tự động đăng nhập sau khi đăng ký
      const { password: _, ...userWithoutPassword } = newUser
      setUser(userWithoutPassword)
      localStorage.setItem("parkfinder_user", JSON.stringify(userWithoutPassword))
      localStorage.setItem("parkfinder_token", "authenticated")

      return true
    } catch (error) {
      console.error("Register error:", error)
      return false
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("parkfinder_user")
    localStorage.removeItem("parkfinder_token")
    router.push("/login") // Chuyển hướng về trang đăng nhập
  }

  const updateProfile = (userData: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...userData }
      setUser(updatedUser)
      localStorage.setItem("parkfinder_user", JSON.stringify(updatedUser))

      // Cập nhật trong danh sách users
      const savedUsers = localStorage.getItem("parkfinder_users")
      if (savedUsers) {
        const users = JSON.parse(savedUsers)
        const userIndex = users.findIndex((u: any) => u.id === user.id)
        if (userIndex !== -1) {
          users[userIndex] = { ...users[userIndex], ...userData }
          localStorage.setItem("parkfinder_users", JSON.stringify(users))
        }
      }
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        updateProfile,
        isAuthenticated: !!user,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
