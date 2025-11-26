"use client"

import { SetStateAction, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { MapPin, Clock, DollarSign, Star, Search, User, Menu } from "lucide-react"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import Link from "next/link"
import { MapComponent } from "@/components/map-component"
import { BookingModal } from "@/components/booking-modal"
import { ThemeToggle } from "@/components/theme-toggle"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { parkingLots, ParkingLot } from "@/services/parking.service"
import { ProtectedRoute } from "../components/protected-router"

export default function HomePage() {
  const [selectedLot, setSelectedLot] = useState<ParkingLot | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [showBookingModal, setShowBookingModal] = useState(false)
  const [bookingLot, setBookingLot] = useState<ParkingLot | null>(null)
  const [detailLot, setDetailLot] = useState<ParkingLot | null>(null)

  const filteredLots = parkingLots
    .map((lot) => ({
      ...lot,
      coordinates: Array.isArray(lot.coordinates) && lot.coordinates.length === 2
        ? [lot.coordinates[0], lot.coordinates[1]] as [number, number]
        : [0, 0] as [number, number], // fallback or handle as needed
    }))
    .filter(
      (lot) =>
        lot.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lot.address.toLowerCase().includes(searchQuery.toLowerCase()),
    )

  const handleBooking = (lot: ParkingLot) => {
    setBookingLot(lot)
    setShowBookingModal(true)
  }

  const handleLotClick = (lot: ParkingLot) => {
    setDetailLot(lot)
    setSelectedLot(lot)
  }

  return (
    <ProtectedRoute>
    <div className="flex flex-col h-screen bg-background">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex h-16 items-center px-4">
          <div className="flex items-center space-x-4">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-80">
                <div className="flex flex-col space-y-4 mt-4">
                  <Link href="/profile" className="flex items-center space-x-2 p-2 rounded-lg hover:bg-accent">
                    <User className="h-5 w-5" />
                    <span>Profile</span>
                  </Link>
                </div>
              </SheetContent>
            </Sheet>
            <h1 className="text-xl font-bold">ParkFinder</h1>
          </div>
          <div className="ml-auto flex items-center space-x-4">
            <Link href="/profile" className="hidden md:flex">
              <Button variant="ghost" size="icon">
                <User className="h-5 w-5" />
              </Button>
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Danh sách bãi đậu xe */}
        <div className="w-full md:w-96 border-r bg-background">
          <div className="p-4 space-y-4">
            {/* Thanh tìm kiếm */}
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Tìm kiếm bãi đỗ xe..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div>Tìm kiếm theo:</div>
            <Tabs defaultValue="closest" className="">
              <TabsList>
                <TabsTrigger value="closest" className="flex-1">
                  Gần nhất
                </TabsTrigger>
                <TabsTrigger value="cheapest" className="flex-1">
                  Rẻ nhất
                </TabsTrigger>
                <TabsTrigger value="favorites" className="flex-1">
                  Đánh giá tốt nhất
                </TabsTrigger>
              </TabsList>
              <div className=" max-h-[550px] overflow-y-auto">
                <TabsContent value="closest">
                  <div className="space-y-3">
                    {filteredLots
                      .slice()
                      .sort((a, b) => a.distance - b.distance)
                      .map((lot) => (
                      <Card
                        key={lot.id}
                        className={`cursor-pointer transition-colors hover:bg-accent/50 ${
                          selectedLot?.id === lot.id ? "ring-2 ring-primary" : ""
                        }`}
                        onClick={() => handleLotClick(lot)}
                      >
                        <CardHeader className="pb-2">
                          <div className="flex items-start justify-between">
                            <div>
                              <CardTitle className="text-base">{lot.name}</CardTitle>
                              <div className="flex items-center text-sm text-muted-foreground mt-1">
                                <MapPin className="h-3 w-3 mr-1" />
                                {lot.address}
                              </div>
                            </div>
                            <div className="flex items-center">
                              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400 mr-1" />
                              <span className="text-sm">{lot.rating}</span>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="pt-0">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-4">
                              <div className="flex items-center text-sm">
                                <DollarSign className="h-3 w-3 mr-1" />{lot.price}.000₫/giờ
                              </div>
                              <div className="flex items-center text-sm">
                                <Clock className="h-3 w-3 mr-1" />
                                {lot.distance} km
                              </div>
                            </div>
                            <Badge variant={lot.availability > 10 ? "default" : "destructive"}>
                              {lot.availability} Chỗ trống
                            </Badge>
                          </div>

                          <div className="flex flex-wrap gap-1 mb-3">
                            {lot.amenities.slice(0, 2).map((amenity) => (
                              <Badge key={amenity} variant="secondary" className="text-xs">
                                {amenity}
                              </Badge>
                            ))}
                            {lot.amenities.length > 2 && (
                              <Badge variant="secondary" className="text-xs">
                                +{lot.amenities.length - 2}
                              </Badge>
                            )}
                          </div>

                          <Button
                            className="w-full"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleBooking(lot)
                            }}
                          >
                            Đặt chỗ
                          </Button>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </TabsContent>
                <TabsContent value="cheapest">
                  <div className="space-y-3">
                    {filteredLots
                      .slice()
                      .sort((a, b) => a.price - b.price)
                      .map((lot) => (
                      <Card
                        key={lot.id}
                        className={`cursor-pointer transition-colors hover:bg-accent/50 ${
                          selectedLot?.id === lot.id ? "ring-2 ring-primary" : ""
                        }`}
                        onClick={() => setSelectedLot(lot)}
                      >
                        <CardHeader className="pb-2">
                          <div className="flex items-start justify-between">
                            <div>
                              <CardTitle className="text-base">{lot.name}</CardTitle>
                              <div className="flex items-center text-sm text-muted-foreground mt-1">
                                <MapPin className="h-3 w-3 mr-1" />
                                {lot.address}
                              </div>
                            </div>
                            <div className="flex items-center">
                              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400 mr-1" />
                              <span className="text-sm">{lot.rating}</span>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="pt-0">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-4">
                              <div className="flex items-center text-sm">
                                <DollarSign className="h-3 w-3 mr-1" />{lot.price}.000₫/giờ
                              </div>
                              <div className="flex items-center text-sm">
                                <Clock className="h-3 w-3 mr-1" />
                                {lot.distance} km
                              </div>
                            </div>
                            <Badge variant={lot.availability > 10 ? "default" : "destructive"}>
                              {lot.availability} Chỗ trống
                            </Badge>
                          </div>

                          <div className="flex flex-wrap gap-1 mb-3">
                            {lot.amenities.slice(0, 2).map((amenity) => (
                              <Badge key={amenity} variant="secondary" className="text-xs">
                                {amenity}
                              </Badge>
                            ))}
                            {lot.amenities.length > 2 && (
                              <Badge variant="secondary" className="text-xs">
                                +{lot.amenities.length - 2}
                              </Badge>
                            )}
                          </div>

                          <Button
                            className="w-full"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleBooking(lot)
                            }}
                          >
                            Đặt chỗ
                          </Button>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </TabsContent>
                <TabsContent value="favorites">
                  <div className="space-y-3">
                    {filteredLots
                      .slice()
                      .sort((a, b) => b.rating - a.rating)
                      .map((lot) => (
                      <Card
                        key={lot.id}
                        className={`cursor-pointer transition-colors hover:bg-accent/50 ${
                          selectedLot?.id === lot.id ? "ring-2 ring-primary" : ""
                        }`}
                        onClick={() => setSelectedLot(lot)}
                      >
                        <CardHeader className="pb-2">
                          <div className="flex items-start justify-between">
                            <div>
                              <CardTitle className="text-base">{lot.name}</CardTitle>
                              <div className="flex items-center text-sm text-muted-foreground mt-1">
                                <MapPin className="h-3 w-3 mr-1" />
                                {lot.address}
                              </div>
                            </div>
                            <div className="flex items-center">
                              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400 mr-1" />
                              <span className="text-sm">{lot.rating}</span>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="pt-0">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-4">
                              <div className="flex items-center text-sm">
                                <DollarSign className="h-3 w-3 mr-1" />{lot.price}.000₫/giờ
                              </div>
                              <div className="flex items-center text-sm">
                                <Clock className="h-3 w-3 mr-1" />
                                {lot.distance} km
                              </div>
                            </div>
                            <Badge variant={lot.availability > 10 ? "default" : "destructive"}>
                              {lot.availability} Chỗ trống
                            </Badge>
                          </div>

                          <div className="flex flex-wrap gap-1 mb-3">
                            {lot.amenities.slice(0, 2).map((amenity) => (
                              <Badge key={amenity} variant="secondary" className="text-xs">
                                {amenity}
                              </Badge>
                            ))}
                            {lot.amenities.length > 2 && (
                              <Badge variant="secondary" className="text-xs">
                                +{lot.amenities.length - 2}
                              </Badge>
                            )}
                          </div>

                          <Button
                            className="w-full"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleBooking(lot)
                            }}
                          >
                            Đặt chỗ
                          </Button>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </TabsContent>
              </div>
            </Tabs>
          </div>
        </div>
        {/* Bản đồ */}
        <div className="hidden md:flex flex-1 relative z-0">
          <MapComponent
              parkingLots={filteredLots}
              selectedLot={selectedLot}
              onLotSelect={setSelectedLot}
              onDetailClose={() => {
                setDetailLot(null)
                setSelectedLot(null)
              }}
              detailLot={detailLot}
              onBooking={handleBooking}
            />        
        </div>
      </div>

      {/* Booking Modal */}
      <BookingModal isOpen={showBookingModal} onClose={() => setShowBookingModal(false)} lot={bookingLot} />
    </div>
    </ProtectedRoute>
  )
}
