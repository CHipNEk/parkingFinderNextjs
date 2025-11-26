"use client"

import { useEffect, useRef, useState } from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MapPin, DollarSign, Star } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import type { ParkingLot } from "@/services/parking.service" // add shared type
import {
  Clock,
  Navigation,
  Bookmark,
  Phone,
  Share2,
  Car,
  Shield,
  Zap,
  Wifi,
  Camera,
  Users,
  CheckCircle,
  X,
} from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import { Textarea } from "./ui/textarea"

interface MapComponentProps {
  parkingLots: ParkingLot[]
  selectedLot: ParkingLot | null
  onLotSelect: (lot: ParkingLot) => void
  onDetailClose: () => void
  onBooking: (lot: ParkingLot) => void
  detailLot?: ParkingLot | null // add optional prop
}

export function MapComponent({
  parkingLots,
  selectedLot,
  onLotSelect,
  onDetailClose,
  onBooking,
  detailLot,
}: MapComponentProps) {
  const mapRef = useRef<HTMLDivElement | null>(null)
  const mapInstanceRef = useRef<import("leaflet").Map | null>(null)
  const markersRef = useRef<{ marker: import("leaflet").Marker, lot: ParkingLot }[]>([])
  const routingControlRef = useRef<any>(null)
  const [showFavoriteAlert, setShowFavoriteAlert] = useState(false)
  const [saveError, setSaveError] = useState("")
  const [showReviewForm, setShowReviewForm] = useState(false)
  const [newReview, setNewReview] = useState({ rating: 5, comment: "" })
  const [userReviews, setUserReviews] = useState<Review[]>([]) 
  const [activeTab, setActiveTab] = useState("overview")

  // Icon URLs
  const defaultIconUrl = "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png"
  const redIconUrl = "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png"
  const shadowUrl = "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png"

  type Review = {
    id: number;
    author: string;
    rating: number;
    date: string; // thời gian đã được xử lý "vừa xong", "1 ngày trước"
    comment: string;
    avatar: string;
  };

  const reviews = [
    {
      id: 1,
      author: "Nguyễn Văn A",
      rating: 5,
      date: "2025-07-10T02:03:47.328Z",
      comment: "Bãi đỗ xe rất rộng rãi và an toàn. Nhân viên thân thiện, giá cả hợp lý.",
      avatar: "NA",
    },
    {
      id: 2,
      author: "Trần Thị B",
      rating: 4,
      date: "2025-07-10T01:03:47.328Z",
      comment: "Vị trí thuận tiện, gần trung tâm. Có mái che nên xe không bị nắng mưa.",
      avatar: "TB",
    },
    {
      id: 3,  
      author: "Lê Minh C",
      rating: 5,
      date: "2025-07-10T00:03:47.328Z",
      comment: "Hệ thống bảo mật tốt, có camera giám sát 24/7. Rất yên tâm khi gửi xe.",
      avatar: "LC",
    },
  ]

  const allReviews = [...userReviews, ...reviews]

  const features = [
    { icon: Shield, label: "Bảo mật 24/7", available: true },
    { icon: Camera, label: "Camera giám sát", available: true },
    { icon: Zap, label: "Sạc xe điện", available: true },
    { icon: Wifi, label: "WiFi miễn phí", available: false },
    { icon: Car, label: "Rửa xe", available: true },
    { icon: Users, label: "Nhân viên trực", available: true },
  ]

  // Khởi tạo map và marker
  useEffect(() => {
    if (typeof window !== "undefined" && mapRef.current) {
      import("leaflet").then((L) => {
        if (!mapInstanceRef.current) {
          mapInstanceRef.current = L.map(mapRef.current!).setView([21.028333, 105.853333], 15)
          L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: "© OpenStreetMap contributors",
          }).addTo(mapInstanceRef.current)
        }
        markersRef.current.forEach(({ marker }) => marker.remove())
        markersRef.current = []

        const defaultIcon = L.icon({  
          iconUrl: defaultIconUrl,
          shadowUrl: shadowUrl,
          iconSize: [25, 41],
          iconAnchor: [12, 41],
          popupAnchor: [1, -34],
          shadowSize: [41, 41],
        })
        const redIcon = L.icon({
          iconUrl: redIconUrl,
          shadowUrl: shadowUrl,
          iconSize: [25, 41],
          iconAnchor: [12, 41],
          popupAnchor: [1, -34],
          shadowSize: [41, 41],
        })

        parkingLots.forEach((lot) => {
          const icon = selectedLot && lot.id === selectedLot.id ? redIcon : defaultIcon
          const marker = L.marker(lot.coordinates, { icon })
            .addTo(mapInstanceRef.current!)
            .on("click", () => onLotSelect(lot))
          markersRef.current.push({ marker, lot })
        })
      })
    }
    return () => {
      markersRef.current.forEach(({ marker }) => marker.remove())
      markersRef.current = []
    }
  }, [parkingLots])

  // Cập nhật icon marker khi selectedLot thay đổi
  useEffect(() => {
    if (mapInstanceRef.current && markersRef.current.length) {
      import("leaflet").then((L) => {
        const defaultIcon = L.icon({
          iconUrl: defaultIconUrl,
          shadowUrl: shadowUrl,
          iconSize: [25, 41],
          iconAnchor: [12, 41],
          popupAnchor: [1, -34],
          shadowSize: [41, 41],
        })
        const redIcon = L.icon({
          iconUrl: redIconUrl,
          shadowUrl: shadowUrl,
          iconSize: [25, 41],
          iconAnchor: [12, 41],
          popupAnchor: [1, -34],
          shadowSize: [41, 41],
        })
        markersRef.current.forEach(({ marker, lot }) => {
          marker.setIcon(selectedLot && lot.id === selectedLot.id ? redIcon : defaultIcon)
        })
      })
    }
    // Cập nhật vị trí bản đồ khi có lot được chọn
    if (selectedLot && mapInstanceRef.current) {
      mapInstanceRef.current.setView(selectedLot.coordinates, 17)
      setTimeout(() => {
        mapInstanceRef.current?.panBy([-200, 0], { animate: true })
      }, 0)
      const selectedMarker = markersRef.current.find((m) => m.lot.id === selectedLot.id)
      if (selectedMarker) {
        selectedMarker.marker.openPopup()
      }
    }
  }, [selectedLot])

  // Mở chi tiết bãi đỗ xe khi detailLot thay đổi
  useEffect(() => {
    if (detailLot) {
      onLotSelect(detailLot)
    }
  }, [detailLot, onLotSelect])

  // Hàm lấy vị trí hiện tại (fake)
  const getCurrentPosition = async (): Promise<[number, number]> => {
  return new Promise((resolve) => {
    if (!("geolocation" in navigator)) {
      resolve([21.028333, 105.853333]) // fallback Hà Nội
      return
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords
        resolve([latitude, longitude])
      },
      () => {
        resolve([21.028333, 105.853333]) // fallback
      },
      { enableHighAccuracy: true, timeout: 5000 },
    )
  })
}

  // Hàm vẽ route từ vị trí hiện tại đến bãi đỗ xe
  const handleShowRoute = async () => {
    if (!selectedLot || !mapInstanceRef.current) return
    const from = await getCurrentPosition()
    const to = selectedLot.coordinates

    // Import động leaflet-routing-machine và vẽ đường
    try {
      const leafletMod = await import("leaflet")
      await import("leaflet-routing-machine") // chờ load module
      const L = leafletMod.default

      // Xóa route cũ nếu có
      if (routingControlRef.current) {
        routingControlRef.current.remove()
        routingControlRef.current = null
      }

      routingControlRef.current = (L as any).Routing.control({
        waypoints: [L.latLng(from[0], from[1]), L.latLng(to[0], to[1])],
        routeWhileDragging: false,
        show: false,
        addWaypoints: false,
        fitSelectedRoutes: true,
        lineOptions: { addWaypoints: false, extendToWaypoints: true, missingRouteTolerance: 0 },
        createMarker: () => null,
      }).addTo(mapInstanceRef.current)
    } catch (err) {
      console.error("Lỗi vẽ đường chỉ đường:", err)
    }
  }

  // Lấy lot chi tiết để hiển thị
  const lot: ParkingLot = selectedLot || {
    id: 0,
    name: "",
    address: "",
    price: 0,
    rating: 0,
    amenities: [],
    availability: 0,
    coordinates: [0, 0],
    distance: 0,
    totalSlots: 0,
    image: "",
  }

  // Hàm tính thời gian đã trôi qua
  const timeAgo= (dateString: string): string => {
    const now = new Date();
    const date = new Date(dateString);
    const diff = (now.getTime() - date.getTime()) / 1000; // seconds

    if (diff < 60) return "vừa xong";
    if (diff < 3600) return `${Math.floor(diff / 60)} phút trước`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} giờ trước`;
    if (diff < 2592000) return `${Math.floor(diff / 86400)} ngày trước`;
    if (diff < 31536000) return `${Math.floor(diff / 2592000)} tháng trước`;
    if (diff >= 31536000) return `${Math.floor(diff / 31536000)} năm trước`;
    return date.toLocaleDateString("vi-VN"); // fallback: 10/07/2025
  }

  const TimeAgo: React.FC<{ date: string }> = ({ date }) => {
    const [displayTime, setDisplayTime] = useState(() => timeAgo(date));
    useEffect(() => {
      const interval = setInterval(() => {
        setDisplayTime(timeAgo(date));
      }, 60000); // Cập nhật mỗi 60s
      return () => clearInterval(interval);
    }, [date]);
    return <span className="text-xs text-muted-foreground">{displayTime}</span>;
  };

  // Viết đánh giá
  useEffect(() => {
    if (lot?.id && typeof window !== "undefined") {
      const saved = localStorage.getItem(`reviews-${lot.id}`)
      if (saved) {
        setUserReviews(JSON.parse(saved))
      } else {
        setUserReviews([])
      }
    }
  }, [lot?.id])

  if (!lot) return null

  const handleSubmitReview = () => {
    const currentUser = JSON.parse(localStorage.getItem("parkfinder_user") || "{}");
    console.log("Submitting review:", currentUser)

    const review: Review = {
      id: Date.now(),
      author: currentUser.name, 
      rating: newReview.rating,
      date:  new Date().toISOString(),
      comment: newReview.comment,
      avatar: currentUser.name
        .split(" ")
        .map((w: string) => w[0])
        .join("")
        .toUpperCase(), 
    }
    const updatedReviews = [review, ...userReviews]
    setUserReviews(updatedReviews)
    localStorage.setItem(`reviews-${lot.id}`, JSON.stringify(updatedReviews))

    setNewReview({ rating: 5, comment: "" })
    setShowReviewForm(false)
  }

  // Hàm thêm bãi đỗ xe vào yêu thích
  const addToFavorites = (lot: ParkingLot) => {
    // lấy danh sách yêu thích hiện tại từ localStorage (nếu có)
    const favorites = JSON.parse(localStorage.getItem("favorites") || "[]")
    // Kiểm tra đã có chưa
    const exists = favorites.some((item: ParkingLot) => item.id === lot.id)
    if (!exists) {
      favorites.push(lot)
      localStorage.setItem("favorites", JSON.stringify(favorites))
      setShowFavoriteAlert(true)
      setTimeout(() => { setShowFavoriteAlert(false) }, 2000)
    } else {
      setSaveError("Bãi đỗ này đã có trong danh sách yêu thích.")
      setTimeout(() => { setSaveError("") }, 2000)
    }
  }

  return (
    <div className="relative w-full h-full .leaflet-routing-container {
      display: none !important;
    }">
      <div ref={mapRef} className="w-full h-full" />

      {/* Sheet chi tiết bãi đỗ xe bên phải */}
      {selectedLot && (
      <Card className="absolute top-0 left-0 w-96 z-[1000] shadow-lg overflow-y-auto h-full scrollbar-hide">
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-2 right-2"
          onClick={onDetailClose}
        >
          <X className="h-5 w-5" />
        </Button>
        <CardContent className="p-4">
          {lot.image && (
            <img
              src={lot.image}
              alt={lot.name}
              className="w-full h-[13rem] object-cover rounded mb-4"
            />
          )}
          <CardHeader className="space-y-0 pb-4">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <h2 className="text-xl font-bold">{lot.name}</h2>
                <div className="flex items-center space-x-4 mt-1">
                  <div className="flex items-center">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400 mr-1" />
                    <span className="font-medium">{lot.rating}</span>
                    <span className="text-muted-foreground ml-1">({Math.floor(lot.rating * 300)} đánh giá)</span>
                  </div>
                  <span className="text-muted-foreground">•</span>
                  <span className="text-muted-foreground">
                    {lot.price * 1000}-{lot.price * 2000} VNĐ
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  Bãi đỗ xe • <span className="text-blue-600">Đang mở cửa</span>
                </p>
              </div>
            </div>
          </CardHeader>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Tổng quan</TabsTrigger>
              <TabsTrigger value="pricing">Bảng giá</TabsTrigger>
              <TabsTrigger value="reviews">Đánh giá</TabsTrigger>
              <TabsTrigger value="about">Giới thiệu</TabsTrigger>
            </TabsList>
            <div>
              {showFavoriteAlert && (
              <Alert className="border-green-200 bg-green-50 text-green-800 fixed top-4 left-1/2 -translate-x-1/2 z-[2000] w-fit">
                <CheckCircle className="h-4 w-4" />
                <AlertDescription>Đã thêm vào yêu thích!</AlertDescription>
              </Alert>
            )}
            {saveError && (
              <Alert className="border-red-200 bg-red-50 text-red-800 fixed top-4 left-1/2 -translate-x-1/2 z-[2000] w-fit">
                <X className="h-4 w-4" />
                <AlertDescription>{saveError}</AlertDescription>
              </Alert>
            )}
            </div>
            <div className="mt-4">
              {/* Action Buttons */}
              <div className="grid grid-cols-5 gap-4 mb-6">
                <div className="flex flex-col items-center space-y-2">
                  <Button size="icon" className="rounded-full h-12 w-12" onClick={handleShowRoute}>
                    <Navigation className="h-5 w-5" />
                  </Button>
                  <span className="text-xs text-center">Chỉ đường</span>
                </div>
                <div className="flex flex-col items-center space-y-2">
                  <Button variant="outline" size="icon" className="rounded-full h-12 w-12 bg-transparent" onClick={() => addToFavorites(lot)}>
                    <Bookmark className="h-5 w-5" />
                  </Button>
                  <span className="text-xs text-center">Thêm vào yêu thích</span>
                </div>
                <div className="flex flex-col items-center space-y-2">
                  <Button variant="outline" size="icon" className="rounded-full h-12 w-12 bg-transparent">
                    <MapPin className="h-5 w-5" />
                  </Button>
                  <span className="text-xs text-center">Gần đó</span>
                </div>
                <div className="flex flex-col items-center space-y-2">
                  <Button variant="outline" size="icon" className="rounded-full h-12 w-12 bg-transparent">
                    <Phone className="h-5 w-5" />
                  </Button>
                  <span className="text-xs text-center">Gọi điện</span>
                </div>
                <div className="flex flex-col items-center space-y-2">
                  <Button variant="outline" size="icon" className="rounded-full h-12 w-12 bg-transparent">
                    <Share2 className="h-5 w-5" />
                  </Button>
                  <span className="text-xs text-center">Chia sẻ</span>
                </div>
              </div>

              <TabsContent value="overview" className="space-y-4">
                {/* Features */}
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    {features.slice(0, 4).map((feature, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        {feature.available ? (
                          <CheckCircle className="h-4 w-4 text-green-500" />
                        ) : (
                          <X className="h-4 w-4 text-gray-400" />
                        )}
                        <span className={`text-sm ${feature.available ? "text-foreground" : "text-muted-foreground"}`}>
                          {feature.label}
                        </span>
                      </div>
                    ))}
                  </div>
                  <Button variant="ghost" className="text-blue-600 p-0 h-auto">
                    Xem thêm tiện ích →
                  </Button>
                </div>

                <Separator />

                {/* Location Info */}
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <MapPin className="h-5 w-5 text-blue-600 mt-0.5" />
                    <div>
                      <p className="font-medium">{lot.address}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <Clock className="h-5 w-5 text-green-600" />
                    <div>
                      <p className="font-medium text-green-600">Đang mở cửa</p>
                      <p className="text-sm text-muted-foreground">Đóng cửa lúc 23:00</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <DollarSign className="h-5 w-5 text-blue-600" />
                    <div>
                      <p className="font-medium">
                        {lot.price * 1000}-{lot.price * 2000} VNĐ/giờ
                      </p>
                      <p className="text-sm text-muted-foreground">{Math.floor(lot.rating * 50)} người đã báo cáo giá</p>
                    </div>
                  </div>
                </div>

                <Button className="w-full" size="lg" onClick={() => onBooking(lot)}>
                  Đặt chỗ ngay
                </Button>
              </TabsContent>

              <TabsContent value="pricing" className="space-y-4">
                <Card>
                  <CardContent className="p-4">
                    <h3 className="font-semibold mb-3">Bảng giá theo giờ</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>1-2 giờ đầu</span>
                        <span className="font-medium">{lot.price * 1000} VNĐ/giờ</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Từ giờ thứ 3</span>
                        <span className="font-medium">{lot.price * 800} VNĐ/giờ</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Gửi qua đêm (22h-6h)</span>
                        <span className="font-medium">{lot.price * 5000} VNĐ</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Gửi cả ngày (24h)</span>
                        <span className="font-medium">{lot.price * 15000} VNĐ</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <h3 className="font-semibold mb-3">Ưu đãi đặc biệt</h3>
                    <div className="space-y-2">
                      <Badge variant="secondary" className="w-full justify-start p-2">
                        Giảm 20% cho lần đầu sử dụng
                      </Badge>
                      <Badge variant="secondary" className="w-full justify-start p-2">
                        Miễn phí 30 phút đầu cho khách VIP
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="reviews" className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center space-x-2">
                      <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                      <span className="text-2xl font-bold">{lot.rating}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{Math.floor(lot.rating * 300)} đánh giá</p>
                  </div>
                  <Button variant="outline" onClick={() => setShowReviewForm(!showReviewForm)}>
                    {showReviewForm ? "Hủy" : "Viết đánh giá"}
                  </Button>
                </div>

                {showReviewForm && (
                <Card className="p-4 space-y-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground text-sm font-medium">
                      {JSON.parse(localStorage.getItem("parkfinder_user") || "{}")?.name
                        .split(" ")
                        .map((w: string) => w[0])
                        .join("")
                        .toUpperCase() || "ND"}
                    </div>
                    <span className="font-medium">
                      {JSON.parse(localStorage.getItem("parkfinder_user") || "{}")?.name || "Người dùng"}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Đánh giá sao</label>
                    <div className="flex space-x-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onClick={() => setNewReview({ ...newReview, rating: star })}
                          className="focus:outline-none"
                        >
                          <Star
                            className={`h-6 w-6 ${
                              star <= newReview.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Nhận xét</label>
                    <Textarea
                      placeholder="Chia sẻ trải nghiệm của bạn..."
                      value={newReview.comment}
                      onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                      rows={3}
                    />
                  </div>

                  <Button onClick={handleSubmitReview} disabled={!newReview.comment.trim()}>
                    Gửi đánh giá
                  </Button>
                </Card>
              )}

                <div className="space-y-4">
                  {allReviews.map((review) => (
                    <div key={review.id} className="space-y-2">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground text-sm font-medium">
                          {review.avatar}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <span className="font-medium">{review.author}</span>
                            <div className="flex">
                              {[...Array(review.rating)].map((_, i) => (
                                <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                              ))}
                            </div>
                          </div>
                          {/* <p className="text-xs text-muted-foreground">{review.date}</p> */}
                          <TimeAgo  date={review.date} />
                        </div>
                      </div>
                      <p className="text-sm ml-11">{review.comment}</p>
                      <Separator />
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="about" className="space-y-4">
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold mb-2">Về bãi đỗ xe</h3>
                    <p className="text-sm text-muted-foreground">
                      {lot.name} là một trong những bãi đỗ xe hiện đại và an toàn nhất trong khu vực. Với hệ thống bảo mật
                      24/7, camera giám sát và đội ngũ nhân viên chuyên nghiệp, chúng tôi cam kết mang đến trải nghiệm đỗ
                      xe tốt nhất cho khách hàng.
                    </p>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Tiện ích</h3>
                    <div className="grid grid-cols-2 gap-3">
                      {features.map((feature, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <feature.icon className={`h-4 w-4 ${feature.available ? "text-green-500" : "text-gray-400"}`} />
                          <span className={`text-sm ${feature.available ? "text-foreground" : "text-muted-foreground"}`}>
                            {feature.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Thông tin liên hệ</h3>
                    <div className="space-y-2 text-sm">
                      <p>
                        <strong>Điện thoại:</strong> 0123 456 789
                      </p>
                      <p>
                        <strong>Email:</strong> info@{lot.name?.toLowerCase().replace(/\s+/g, "")}.com
                      </p>
                      <p>
                        <strong>Website:</strong> www.{lot.name?.toLowerCase().replace(/\s+/g, "")}.com
                      </p>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </div>
          </Tabs>
        </CardContent>
      </Card>
  )}
    </div>
  )
}