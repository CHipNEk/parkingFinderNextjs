"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  ArrowLeft,
  MapPin,
  Clock,
  DollarSign,
  Star,
  Heart,
  Bell,
  Shield,
  CreditCard,
  Save,
  CheckCircle,
  X,
} from "lucide-react"
import Link from "next/link"
import { ThemeToggle } from "@/components/theme-toggle"
import { useAuth } from "@/contexts/auth-context"
import { ProtectedRoute } from "../../components/protected-router"

// Mock data
interface BookingLot {
  id: number
  lotId: number
  name: string
  address: string
  price: number
  lotPrice?: number
  duration: string
  date: string
  startTime?: string
  vehicleInfo?: any
  rating: number
  amenities: string[]
  availability: number
  coordinates: [number, number]
  distance: number
  totalSpots: number
  status?: string

}

export default function ProfilePage() {
  const { user, logout, updateProfile } = useAuth()
  const [notifications, setNotifications] = useState(true)
  const [locationSharing, setLocationSharing] = useState(true)
  const [autoBook, setAutoBook] = useState(false)
  const [bookingHistory, setBookingHistory] = useState<BookingLot[]>([])
  const [favoriteLots, setFavoriteLots] = useState<BookingLot[]>([])


  // State cho form account settings
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
  })
  const [hasChanges, setHasChanges] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [saveError, setSaveError] = useState("")

  useEffect(() => {
    const history = JSON.parse(localStorage.getItem("bookingHistory") || "[]")
    setBookingHistory(history)
    const favorites = JSON.parse(localStorage.getItem("favorites") || "[]")
    setFavoriteLots(favorites)
  }, [])

  // Khởi tạo form data khi user thay đổi
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
      })
    }
  }, [user])

  // Kiểm tra thay đổi
  useEffect(() => {
    if (user) {
      const hasChanged = formData.name !== user.name || formData.email !== user.email || formData.phone !== user.phone
      setHasChanges(hasChanged)
    }
  }, [formData, user])

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
    setSaveSuccess(false)
    setSaveError("")
  }

  const validateForm = () => {
    if (!formData.name.trim()) {
      return "Tên không được để trống"
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      return "Email không hợp lệ"
    }

    const phoneRegex = /^[0-9]{10,11}$/
    if (!phoneRegex.test(formData.phone.replace(/\s/g, ""))) {
      return "Số điện thoại không hợp lệ (10-11 số)"
    }

    return null
  }

  const handleSaveChanges = async () => {
    setSaveError("")
    setIsSaving(true)

    const validationError = validateForm()
    if (validationError) {
      setSaveError(validationError)
      setIsSaving(false)
      return
    }

    try {
      // Kiểm tra email trùng lặp (nếu email thay đổi)
      if (formData.email !== user?.email) {
        const savedUsers = localStorage.getItem("parkfinder_users")
        if (savedUsers) {
          const users = JSON.parse(savedUsers)
          const existingUser = users.find((u: any) => u.email === formData.email && u.id !== user?.id)
          if (existingUser) {
            setSaveError("Email này đã được sử dụng bởi tài khoản khác")
            setIsSaving(false)
            return
          }
        }
      }

      // Cập nhật thông tin
      updateProfile({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
      })

      setSaveSuccess(true)
      setHasChanges(false)

      // Ẩn thông báo thành công sau 3 giây
      setTimeout(() => {
        setSaveSuccess(false)
      }, 3000)
    } catch (error) {
      setSaveError("Có lỗi xảy ra khi lưu thông tin")
    }

    setIsSaving(false)
  }

  const handleCancelChanges = () => {
    if (user) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
      })
    }
    setSaveError("")
    setSaveSuccess(false)
  }

  const handleLogout = () => {
    logout()
  }

  const deleteFavoriteLot = (lot: BookingLot) => {
    setFavoriteLots((prev) => prev.filter((l) => l.id !== lot.id))
    setSaveSuccess(true)
    localStorage.removeItem("favorites")
    setTimeout(() => {
      setSaveSuccess(false)
    }, 3000)
  }

  if (!user) return null

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background">
        {/* Header */}
        <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="flex h-16 items-center px-4">
            <div className="flex items-center space-x-4">
              <Link href="/">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </Link>
              <h1 className="text-xl font-bold">Thông tin</h1>
            </div>
            <div className="ml-auto">
              <ThemeToggle />
            </div>
          </div>
        </header>

        {/* Profile Content */}
        <div className="container max-w-4xl mx-auto p-4">
          {/* User Info */}
          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center text-primary-foreground text-xl font-bold">
                    {
                      user.name
                        .split(" ")
                        .map((w: string) => w[0])
                        .join("")
                        .toUpperCase()
                    }
                  </div>
                  <div>
                    <CardTitle>{user.name}</CardTitle>
                    <p className="text-muted-foreground">{user.email}</p>
                    <p className="text-sm text-muted-foreground">Thành viên từ {new Date(user.memberSince).toLocaleDateString("vi-VN")}</p>
                  </div>
                </div>
                <Button variant="outline" onClick={handleLogout}>
                  Đăng xuất
                </Button>
              </div>
            </CardHeader>
          </Card>

          {/* Tabs */}
          <Tabs defaultValue="history" className="space-y-4">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="history">Lịch sử đỗ xe</TabsTrigger>
              <TabsTrigger value="favorites">Bãi đỗ yêu thích</TabsTrigger>
              <TabsTrigger value="settings">Cài đặt</TabsTrigger>
            </TabsList>

            {/* History Tab */}
            <TabsContent value="history" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Clock className="h-5 w-5 mr-2" />
                    Lịch sử đỗ xe
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4 max-h-[380px] overflow-y-auto">
                  {bookingHistory.length === 0 ? (
                    <div className="text-center text-muted-foreground">Chưa có lịch sử nào.</div>
                  ) : (
                    [...bookingHistory].reverse().map((booking, id) => (
                      <div key={booking.lotId || id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <h3 className="font-medium">{booking.name}</h3>
                          <div className="flex items-center text-sm text-muted-foreground mt-1">
                            <MapPin className="h-3 w-3 mr-1" />
                            {booking.address}
                          </div>
                          <div className="flex items-center space-x-4 mt-2 text-sm">
                            <div className="flex items-center space-x-1">
                              <span>Ngày:</span>
                              <span>{new Date(booking.date).toLocaleDateString("vi-VN")}</span>
                            </div>                            
                            <Badge variant="secondary">
                              {
                                booking.status === "Completed"
                                ? "Hoàn thành"
                                : booking.status === "Pending"
                                ? "Đang chờ"
                                : booking.status === "Cancelled"
                                ? "Đã hủy"
                                : booking.status || "Không rõ"
                              }
                            </Badge>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium">{Math.round(booking.price * 1000).toLocaleString("vi-VN")}₫</div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Favorites Tab */}
            <TabsContent value="favorites" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Heart className="h-5 w-5 mr-2" />
                    Bãi đỗ yêu thích
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4 max-h-[380px] overflow-y-auto">
                    {favoriteLots.length === 0 ? (
                      <div className="text-center text-muted-foreground">Chưa có bãi đỗ yêu thích nào.</div>
                    ) : (
                      favoriteLots.map((lot) => (
                        <div key={lot.id} className="flex items-center justify-between p-4 border rounded-lg ">
                          <div className="flex-1">
                            <h3 className="font-medium">{lot.name}</h3>
                            <div className="flex items-center text-sm text-muted-foreground mt-1">
                              <MapPin className="h-3 w-3 mr-1" />
                              {lot.address}
                            </div>
                            <div className="flex items-center space-x-4 mt-2 text-sm">
                              <div className="flex items-center">
                                <DollarSign className="h-3 w-3 mr-1" />{lot.price}.000₫/giờ
                              </div>
                              <div className="flex items-center">
                                <Star className="h-3 w-3 fill-yellow-400 text-yellow-400 mr-1" />
                                {lot.rating}
                              </div>
                            </div>
                          </div>
                           <Button variant="destructive" size="sm" onClick={() => {deleteFavoriteLot(lot)}}>
                            <span className="sr-only">Xóa khỏi yêu thích</span>
                            <X className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            Đặt chỗ
                          </Button>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Settings Tab */}
            <TabsContent value="settings" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Cài đặt</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Success Alert */}
                  {saveSuccess && (
                    <Alert className="border-green-200 bg-green-50 text-green-800">
                      <CheckCircle className="h-4 w-4" />
                      <AlertDescription>Thông tin đã được cập nhật thành công!</AlertDescription>
                    </Alert>
                  )}

                  {/* Error Alert */}
                  {saveError && (
                    <Alert variant="destructive">
                      <AlertDescription>{saveError}</AlertDescription>
                    </Alert>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="name">Họ và tên</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => handleInputChange("name", e.target.value)}
                      placeholder="Nhập họ và tên"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange("email", e.target.value)}
                      placeholder="Nhập email"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Số điện thoại</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => handleInputChange("phone", e.target.value)}
                      placeholder="Nhập số điện thoại"
                    />
                  </div>

                  {/* Save Changes Button - chỉ hiện khi có thay đổi */}
                  {hasChanges && (
                    <div className="flex space-x-3 pt-4 border-t">
                      <Button onClick={handleSaveChanges} disabled={isSaving} className="flex items-center space-x-2">
                        <Save className="h-4 w-4" />
                        <span>{isSaving ? "Đang lưu..." : "Lưu thay đổi"}</span>
                      </Button>
                      <Button
                        variant="outline"
                        onClick={handleCancelChanges}
                        disabled={isSaving}
                        className="bg-transparent"
                      >
                        Hủy
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Bell className="h-5 w-5 mr-2" />
                    Thông báo
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="notifications">Thông báo đẩy</Label>
                      <p className="text-sm text-muted-foreground">Nhận xác nhận và nhắc nhở đặt chỗ</p>
                    </div>
                    <Switch id="notifications" checked={notifications} onCheckedChange={setNotifications} />
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="location">Chia sẻ vị trí</Label>
                      <p className="text-sm text-muted-foreground">
                        Cho phép ứng dụng truy cập vị trí để gợi ý tốt hơn
                      </p>
                    </div>
                    <Switch id="location" checked={locationSharing} onCheckedChange={setLocationSharing} />
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="auto-book">Tự động đặt chỗ</Label>
                      <p className="text-sm text-muted-foreground">
                        Tự động đặt bãi đỗ yêu thích khi có sẵn
                      </p>
                    </div>
                    <Switch id="auto-book" checked={autoBook} onCheckedChange={setAutoBook} />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <CreditCard className="h-5 w-5 mr-2" />
                    Phương thức thanh toán
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center text-white text-xs font-bold">
                          VISA
                        </div>
                        <div>
                          <p className="font-medium">•••• •••• •••• 1234</p>
                          <p className="text-sm text-muted-foreground">Hết hạn vào 26/12</p>
                        </div>
                      </div>
                      <Badge>Mặc định</Badge>
                    </div>
                    <Button variant="outline" className="w-full bg-transparent">
                      Thêm phương thức thanh toán
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Shield className="h-5 w-5 mr-2" />
                    Quyền riêng tư & bảo mật
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button variant="outline" className="w-full justify-start bg-transparent">
                    Đổi mật khẩu
                  </Button>
                  <Button variant="outline" className="w-full justify-start bg-transparent">
                    Xác thực hai yếu tố
                  </Button>
                  <Button variant="outline" className="w-full justify-start bg-transparent">
                    Tải xuống dữ liệu cá nhân
                  </Button>
                  <Separator />
                  <Button variant="destructive" className="w-full">
                    Xóa tài khoản
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </ProtectedRoute>
  )
}
