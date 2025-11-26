"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { CalendarDays, Clock, MapPin, DollarSign, Star, CreditCard } from "lucide-react"

type BookingModalProps = {
  isOpen: boolean
  onClose: () => void
  lot: {
    id: string
    name: string
    address: string
    price: number
    amenities: string[]
    rating: number
    availability: number
  } | null
}

export function BookingModal({ isOpen, onClose, lot }: BookingModalProps) {
  const [selectedDate, setSelectedDate] = useState("")
  const [startTime, setStartTime] = useState("")
  const [duration, setDuration] = useState("2")
  const [vehicleInfo, setVehicleInfo] = useState("")

  if (!lot) return null

  const totalCost = Number.parseFloat(duration) * lot.price
  const serviceFee = totalCost * 0.1
  const finalTotal = totalCost + serviceFee

  const handleBooking = () => {
    // Kiểm tra thông tin đặt chỗ
    const booking = {
        id: Date.now(),
        lotId: lot.id,
        name: lot.name,
        address: lot.address,
        price: finalTotal, // tổng tiền đã tính
        lotPrice: lot.price, // giá gốc theo giờ
        duration,
        date: selectedDate,
        startTime,
        vehicleInfo,
        amenities: lot.amenities,
        rating: lot.rating,
        status: "Completed",
        createdAt: new Date().toISOString(),
      }    
    const saved = JSON.parse(localStorage.getItem("bookingHistory") || "[]")
      saved.push(booking)
      localStorage.setItem("bookingHistory", JSON.stringify(saved))
    

    onClose()

  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Đặt chỗ đỗ xe</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Thông tin bãi đỗ */}
          <Card>
            <CardContent className="p-4">
              <div className="space-y-2">
                <h3 className="font-semibold">{lot.name}</h3>
                <div className="flex items-center text-sm text-muted-foreground">
                  <MapPin className="h-3 w-3 mr-1" />
                  {lot.address}
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center text-sm">
                      <DollarSign className="h-3 w-3 mr-1" />{lot.price}.000₫/giờ
                    </div>
                    <div className="flex items-center text-sm">
                      <Star className="h-3 w-3 fill-yellow-400 text-yellow-400 mr-1" />
                      {lot.rating}
                    </div>
                  </div>
                  <Badge variant={lot.availability > 10 ? "default" : "destructive"}>{lot.availability} Chỗ trống</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Thông tin đặt chỗ */}
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="date" className="flex items-center">
                  <CalendarDays className="h-4 w-4 mr-1" />
                  Ngày
                </Label>
                <Input
                  id="date"
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="time" className="flex items-center">
                  <Clock className="h-4 w-4 mr-1" />
                  Giờ
                </Label>
                <Input id="time" type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="duration">Thời gian đỗ (giờ)</Label>
              <Input
                id="duration"
                type="number"
                min="1"
                max="24"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="vehicle">Thông tin xe (Tùy chọn)</Label>
              <Textarea
                id="vehicle"
                placeholder="e.g., Blue Honda Civic, License: ABC123"
                value={vehicleInfo}
                onChange={(e) => setVehicleInfo(e.target.value)}
              />
            </div>
          </div>

          {/* Giá */}
          <Card>
            <CardContent className="p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span>Đỗ xe ({duration} giờ)</span>
                <span>{Number(totalCost).toLocaleString("vi-VN")}.000₫</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Phí dịch vụ</span>
                <span>{Math.round(serviceFee * 1000).toLocaleString("vi-VN")}₫</span>
              </div>
              <Separator />
              <div className="flex justify-between font-semibold">
                <span>Tổng</span>
              <span>{Math.round(finalTotal * 1000).toLocaleString("vi-VN")}₫</span>
              </div>
            </CardContent>
          </Card>

          {/* Phương thức thanh toán */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <CreditCard className="h-5 w-5" />
                  <div>
                    <p className="font-medium">•••• •••• •••• 1234</p>
                    <p className="text-sm text-muted-foreground">Visa ending in 1234</p>
                  </div>
                </div>
                <Button variant="outline" size="sm">
                  Thay đổi
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Logic nút bấm */}
          <div className="flex space-x-2">
            <Button variant="outline" onClick={onClose} className="flex-1 bg-transparent">
              Hủy
            </Button>
            <Button onClick={handleBooking} className="flex-1">
              Đặt chỗ
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
