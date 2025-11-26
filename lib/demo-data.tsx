// Tạo tài khoản demo mặc định
export const createDemoAccount = () => {
  const existingUsers = localStorage.getItem("parkfinder_users")
  if (!existingUsers) {
    const demoUsers = [
      {
        id: "demo-1",
        name: "Người dùng Demo",
        email: "demo@parkfinder.com",
        phone: "0123456789",
        password: "demo123",
        memberSince: "2024-01-01",
        avatar: "ND",
      },
    ]
    localStorage.setItem("parkfinder_users", JSON.stringify(demoUsers))
  }
}

// Gọi hàm này khi app khởi động
if (typeof window !== "undefined") {
  createDemoAccount()
}
