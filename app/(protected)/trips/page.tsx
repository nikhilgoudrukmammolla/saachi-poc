"use client";

import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  CalendarIcon,
  Loader2,
  Trash2,
  Edit,
  Globe,
  CheckCircle2,
  Compass,
  Route,
  IndianRupee,
  MapPinCheck,
  MapPin,
  MapPinOff,
  MapPinned
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { tripsApi } from "@/lib/data";
import type { Database } from "@/integrations/supabase/types";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format, parseISO, isValid } from "date-fns";
import { renderToStaticMarkup } from "react-dom/server";
import { useNotifications } from "@/hooks/useNotifications";

type TripsRow = Database["public"]["Tables"]["trips"]["Row"] & {
  coordinates: { lat: number; lng: number } | null;
};

const statusColors = {
  planned: "bg-blue-100 text-blue-800 border-blue-300",
  "in-progress": "bg-yellow-100 text-yellow-800 border-yellow-300",
  completed: "bg-green-100 text-green-800 border-green-300",
  cancelled: "bg-red-100 text-red-800 border-red-300"
};

const statusLabels = {
  planned: "Planned",
  "in-progress": "In Progress",
  completed: "Completed",
  cancelled: "Cancelled"
};
// Geocode helper using OpenStreetMap Nominatim
const geocodeLocation = async (place: string) => {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(place)}`
    );
    const data = await res.json();
    if (data.length > 0) {
      return {
        lat: parseFloat(data[0].lat),
        lng: parseFloat(data[0].lon),
      };
    }
  } catch (error) {
    console.error("Geocoding error:", error);
  }
  return null;
};

const destinationCoordinates: { [key: string]: { lat: number; lng: number; name: string } } = {
  "Paris, France": { lat: 48.8566, lng: 2.3522, name: "Paris" },
  "London, UK": { lat: 51.5074, lng: -0.1278, name: "London" },
  "New York, USA": { lat: 40.7128, lng: -74.0060, name: "New York" },
  "Tokyo, Japan": { lat: 35.6762, lng: 139.6503, name: "Tokyo" },
  "Sydney, Australia": { lat: -33.8688, lng: 151.2093, name: "Sydney" },
  "Mumbai, India": { lat: 19.0760, lng: 72.8777, name: "Mumbai" },
  "Delhi, India": { lat: 28.7041, lng: 77.1025, name: "Delhi" },
  "Bangalore, India": { lat: 12.9716, lng: 77.5946, name: "Bangalore" },
  "Chennai, India": { lat: 13.0827, lng: 80.2707, name: "Chennai" },
  "Kolkata, India": { lat: 22.5726, lng: 88.3639, name: "Kolkata" },
  "Dubai, UAE": { lat: 25.2048, lng: 55.2708, name: "Dubai" },
  "Singapore": { lat: 1.3521, lng: 103.8198, name: "Singapore" },
  "Bangkok, Thailand": { lat: 13.7563, lng: 100.5018, name: "Bangkok" },
  "Hong Kong": { lat: 22.3193, lng: 114.1694, name: "Hong Kong" },
};

const createCustomIcon = (status: "planned" | "in-progress" | "completed" | "cancelled") => {
  const iconMap = {
    planned: <MapPin color="#1f81b2" strokeWidth={1.75} />,
    "in-progress": <MapPinned color="#e2b618" strokeWidth={2.25} />,
    completed: <MapPinCheck color="#21d21e" strokeWidth={1.75} />,
    cancelled: <MapPinOff color="#e30d0d" strokeWidth={1.75} />
  };
  const iconSvg = renderToStaticMarkup(iconMap[status] || <MapPin color="#1f81b2" strokeWidth={1.75} size={25} />);

  return L.divIcon({
    html: iconSvg,
    iconSize: [25, 25],
    iconAnchor: [12, 25],
    popupAnchor: [0, -25],
    className: 'custom-leaflet-icon'
  });
};

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const formatCurrency = (amount: number, currency: string = "INR") => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
  }).format(amount);
};

export default function Trips() {
  const { toast } = useToast();
  const { notify } = useNotifications();
  const [trips, setTrips] = useState<TripsRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTrip, setEditingTrip] = useState<TripsRow | null>(null);
  const [activeTab, setActiveTab] = useState("planned");
  const [newTrip, setNewTrip] = useState<{
    destination: string;
    startDate: string;
    endDate: string;
    budget: string;
    notes: string;
    status: string;
    coordinates: { lat: number; lng: number } | null;
  }>({
    destination: "",
    startDate: "",
    endDate: "",
    budget: "",
    notes: "",
    status: "planned",
    coordinates: null
  });

  useEffect(() => {
    fetchTrips();
  }, []);

  const fetchTrips = async () => {
    try {
      setLoading(true);
      const data = await tripsApi.getAll();
      const transformedData = data.map(trip => ({
        ...trip,
        coordinates: trip.coordinates ?
          (trip.coordinates as { lat: number; lng: number; }) :
          (destinationCoordinates[trip.destination || ""] ?
            { lat: destinationCoordinates[trip.destination || ""].lat, lng: destinationCoordinates[trip.destination || ""].lng }
            : null)
      }));
      setTrips(transformedData);
    } catch (error: any) {
      console.error("Error fetching trips:", error);
      toast({
        title: "Error",
        description: error.message.includes("network")
          ? "Network error. Please check your connection."
          : "Failed to load trips. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const addTrip = async () => {
    if (!newTrip.destination || !newTrip.startDate || !newTrip.endDate || !newTrip.coordinates) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields (Destination, Start Date, End Date, Coordinates).",
        variant: "destructive",
      });
      return;
    }

    try {
      setSubmitting(true);
      const startDate = parseISO(newTrip.startDate);
      const endDate = parseISO(newTrip.endDate);
      if (!isValid(startDate) || !isValid(endDate)) {
        toast({
          title: "Validation Error",
          description: "Please select valid start and end dates.",
          variant: "destructive",
        });
        return;
      }
      if (endDate < startDate) {
        toast({
          title: "Validation Error",
          description: "End date cannot be before start date.",
          variant: "destructive",
        });
        return;
      }

      const trip = await tripsApi.create({
        destination: newTrip.destination,
        start_date: newTrip.startDate,
        end_date: newTrip.endDate,
        budget: newTrip.budget ? parseFloat(newTrip.budget) : null,
        notes: newTrip.notes || null,
        status: newTrip.status,
        coordinates: newTrip.coordinates
      });
      const transformedTrip = {
        ...trip,
        coordinates: trip.coordinates ?
          (trip.coordinates as { lat: number; lng: number; }) :
          (destinationCoordinates[trip.destination || ""] ?
            { lat: destinationCoordinates[trip.destination || ""].lat, lng: destinationCoordinates[trip.destination || ""].lng }
            : null)
      };
      setTrips([transformedTrip, ...trips]);
      setNewTrip({
        destination: "",
        startDate: "",
        endDate: "",
        budget: "",
        notes: "",
        status: "planned",
        coordinates: null
      });
      setIsDialogOpen(false);
      toast({
        title: "Trip Added",
        description: `${trip.destination} has been added to your trips.`,
      });
      notify.trip(trip.destination, trip.start_date);
    } catch (error: any) {
      console.error("Error adding trip:", error);
      toast({
        title: "Error",
        description: error.message.includes("network")
          ? "Network error. Please check your connection."
          : "Failed to add trip. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const updateTrip = async () => {
    if (!editingTrip || !newTrip.coordinates) return;

    try {
      setSubmitting(true);
      const startDate = parseISO(newTrip.startDate);
      const endDate = parseISO(newTrip.endDate);
      if (!isValid(startDate) || !isValid(endDate)) {
        toast({
          title: "Validation Error",
          description: "Please select valid start and end dates.",
          variant: "destructive",
        });
        return;
      }
      if (endDate < startDate) {
        toast({
          title: "Validation Error",
          description: "End date cannot be before start date.",
          variant: "destructive",
        });
        return;
      }

      const updatedTrip = await tripsApi.update(editingTrip.id, {
        destination: newTrip.destination,
        start_date: newTrip.startDate,
        end_date: newTrip.endDate,
        budget: newTrip.budget ? parseFloat(newTrip.budget) : null,
        notes: newTrip.notes || null,
        status: newTrip.status,
        coordinates: newTrip.coordinates
      });
      const transformedUpdatedTrip = {
        ...updatedTrip,
        coordinates: updatedTrip.coordinates ?
          (updatedTrip.coordinates as { lat: number; lng: number; }) :
          (destinationCoordinates[updatedTrip.destination || ""] ?
            { lat: destinationCoordinates[updatedTrip.destination || ""].lat, lng: destinationCoordinates[updatedTrip.destination || ""].lng }
            : null)
      };
      setTrips(trips.map(trip => trip.id === editingTrip.id ? transformedUpdatedTrip : trip));
      setEditingTrip(null);
      setNewTrip({
        destination: "",
        startDate: "",
        endDate: "",
        budget: "",
        notes: "",
        status: "planned",
        coordinates: null
      });
      setIsDialogOpen(false);
      toast({
        title: "Trip Updated",
        description: `${updatedTrip.destination} has been updated.`,
      });
      notify.trip(updatedTrip.destination, updatedTrip.start_date);
    } catch (error: any) {
      console.error("Error updating trip:", error);
      toast({
        title: "Error",
        description: error.message.includes("network")
          ? "Network error. Please check your connection."
          : "Failed to update trip. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const updateTripStatus = async (tripId: string, newStatus: string) => {
    try {
      setSubmitting(true);
      const tripToUpdate = trips.find(trip => trip.id === tripId);
      if (!tripToUpdate) {
        throw new Error("Trip not found");
      }
      const updatedTrip = await tripsApi.update(tripId, {
        status: newStatus,
        coordinates: tripToUpdate.coordinates || destinationCoordinates[tripToUpdate.destination || ""]
      });
      const transformedUpdatedTrip = {
        ...updatedTrip,
        coordinates: updatedTrip.coordinates ?
          (updatedTrip.coordinates as { lat: number; lng: number; }) :
          (destinationCoordinates[updatedTrip.destination || ""] ?
            { lat: destinationCoordinates[updatedTrip.destination || ""].lat, lng: destinationCoordinates[updatedTrip.destination || ""].lng }
            : null)
      };
      setTrips(trips.map(trip => trip.id === tripId ? transformedUpdatedTrip : trip));
      toast({
        title: "Status Updated",
        description: `Trip to ${updatedTrip.destination} status changed to ${statusLabels[newStatus as keyof typeof statusLabels]}.`,
      });
    } catch (error: any) {
      console.error("Error updating trip status:", error);
      toast({
        title: "Error",
        description: error.message.includes("network")
          ? "Network error. Please check your connection."
          : "Failed to update trip status. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const deleteTrip = async (id: string) => {
    try {
      await tripsApi.delete(id);
      setTrips(trips.filter(trip => trip.id !== id));
      toast({
        title: "Trip Deleted",
        description: "The trip has been removed successfully.",
      });
    } catch (error: any) {
      console.error("Error deleting trip:", error);
      toast({
        title: "Error",
        description: error.message.includes("network")
          ? "Network error. Please check your connection."
          : "Failed to delete trip. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleEdit = (trip: TripsRow) => {
    setEditingTrip(trip);
    setNewTrip({
      destination: trip.destination,
      startDate: trip.start_date,
      endDate: trip.end_date,
      budget: trip.budget?.toString() || "",
      notes: trip.notes || "",
      status: trip.status || "planned",
      coordinates: trip.coordinates
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = editingTrip ? updateTrip : addTrip;

  const plannedTrips = useMemo(() => trips.filter(trip => trip.status === "planned"), [trips]);
  const inProgressTrips = useMemo(() => trips.filter(trip => trip.status === "in-progress"), [trips]);
  const completedTrips = useMemo(() => trips.filter(trip => trip.status === "completed"), [trips]);
  const cancelledTrips = useMemo(() => trips.filter(trip => trip.status === "cancelled"), [trips]);

  const totalTrips = trips.length;
  const totalBudget = trips.reduce((sum, trip) => sum + (trip.budget || 0), 0);
  const upcomingTrips = trips.filter(trip =>
    new Date(trip.start_date) > new Date() && trip.status === "planned"
  ).length;

  const tripsWithCoordinates = useMemo(() =>
    trips
      .filter(trip => trip.coordinates || destinationCoordinates[trip.destination || ""])
      .map(trip => ({
        ...trip,
        coordinates: trip.coordinates || destinationCoordinates[trip.destination || ""]
      }))
      .sort((a, b) => new Date(a.start_date).getTime() - new Date(b.start_date).getTime())
    , [trips]);

  const routeCoordinates = useMemo(() =>
    tripsWithCoordinates.map(trip => [trip.coordinates.lat, trip.coordinates.lng])
    , [tripsWithCoordinates]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading trips...</p>
        </div>
      </div>
    );
  }

  const LocationSelector = ({ onSelect }: { onSelect: (lat: number, lng: number) => void }) => {
    useMapEvents({
      click(e) {
        onSelect(e.latlng.lat, e.latlng.lng);
      },
    });
    return null;
  };

  return (
    <div className="space-y-8 animate-fade-in">

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border shadow-sm">
          <CardContent className="p-4 text-center">
            <Globe className="h-6 w-6 text-primary mx-auto mb-1" />
            <div className="text-lg font-bold text-primary">{totalTrips}</div>
            <p className="text-xs text-muted-foreground">Total Trips</p>
          </CardContent>
        </Card>
        <Card className="border shadow-sm">
          <CardContent className="p-4 text-center">
            <CalendarIcon className="h-6 w-6 text-blue-600 mx-auto mb-1" />
            <div className="text-lg font-bold text-blue-600">{upcomingTrips}</div>
            <p className="text-xs text-muted-foreground">Upcoming</p>
          </CardContent>
        </Card>
        <Card className="border shadow-sm">
          <CardContent className="p-4 text-center">
            <CheckCircle2 className="h-6 w-6 text-green-600 mx-auto mb-1" />
            <div className="text-lg font-bold text-green-600">{completedTrips.length}</div>
            <p className="text-xs text-muted-foreground">Completed</p>
          </CardContent>
        </Card>
        <Card className="border shadow-sm">
          <CardContent className="p-4 text-center">
            <IndianRupee className="h-6 w-6 text-orange-600 mx-auto mb-1" />
            <div className="text-lg font-bold text-orange-600">{formatCurrency(totalBudget)}</div>
            <p className="text-xs text-muted-foreground">Total Budget</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="border shadow-sm">
          <CardHeader className="flex items-center justify-between">
            <CardTitle className="flex items-center text-base font-medium">
              <Compass className="mr-2 h-4 w-4" />
              Trip Route Map
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="relative rounded-lg overflow-hidden border z-0" style={{ height: "450px" }} aria-label="Trip locations map">
              <MapContainer
                {...(tripsWithCoordinates.length > 0
                  ? {
                    bounds: L.latLngBounds(tripsWithCoordinates.map(trip => [trip.coordinates.lat, trip.coordinates.lng])),
                    boundsOptions: { padding: [100, 100], maxZoom: 15 },
                  }
                  : {
                    center: [20.5937, 78.9629],
                    zoom: 4,
                  })}
                style={{ height: "100%", width: "100%" }}
                zoomControl
                scrollWheelZoom
                doubleClickZoom
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                />
                {tripsWithCoordinates.map((trip) => (
                  <Marker
                    key={trip.id}
                    position={[trip.coordinates.lat, trip.coordinates.lng]}
                    icon={createCustomIcon(trip.status as "planned" | "in-progress" | "completed" | "cancelled")}
                  >
                    <Popup>
                      <div className="space-y-1 text-sm">
                        <h3 className="font-semibold">{trip.destination}</h3>
                        <p className="text-muted-foreground">
                          {new Date(trip.start_date).toLocaleDateString()} –{" "}
                          {new Date(trip.end_date).toLocaleDateString()}
                        </p>
                        <div className="text-muted-foreground">info: {trip?.notes || "not mentioned"}</div>
                        <Badge
                          className={`mt-1 text-xs ${statusColors[trip.status as keyof typeof statusColors]}`}
                        >
                          {statusLabels[trip.status as keyof typeof statusLabels]}
                        </Badge>
                      </div>
                    </Popup>
                  </Marker>
                ))}
                {routeCoordinates.length > 1 && (
                  <Polyline
                    positions={routeCoordinates.map(coord => [coord[0], coord[1]])}
                    color="hsl(var(--primary))"
                    weight={3}
                    opacity={0.8}
                    dashArray="6,6"
                  />
                )}
              </MapContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border shadow-sm">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="flex items-center text-base font-medium">
                <Route className="mr-2 h-4 w-4" />
                Trip Management
              </CardTitle>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button
                    onClick={() => {
                      setEditingTrip(null);
                      setNewTrip({
                        destination: "",
                        startDate: "",
                        endDate: "",
                        budget: "",
                        notes: "",
                        status: "planned",
                        coordinates: null,
                      });
                    }}
                    aria-label="Plan a new trip"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Plan New Trip
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl h-[85vh] overflow-y-auto rounded-xl shadow-lg">
                  <DialogHeader>
                    <DialogTitle className="text-lg font-semibold flex items-center gap-2">
                      {editingTrip ? "Edit Trip ✏️" : "Plan New Trip 🗺️"}
                    </DialogTitle>
                  </DialogHeader>

                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="destination">Destination *</Label>
                        <Input
                          id="destination"
                          value={newTrip.destination}
                          onChange={async (e) => {
                            const destination = e.target.value;
                            setNewTrip({ ...newTrip, destination });

                            if (destination.length > 2) {
                              const coords = await geocodeLocation(destination);
                              if (coords) {
                                setNewTrip({ ...newTrip, destination, coordinates: coords });
                              }
                            }
                          }}
                          placeholder="e.g., Eiffel Tower, Paris"
                          disabled={submitting}
                          className="rounded-md"
                        />

                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Start Date *</Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className="w-full justify-start text-left font-normal"
                              disabled={submitting}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {newTrip.startDate
                                ? format(parseISO(newTrip.startDate), "PPP")
                                : "Pick a start date"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={newTrip.startDate ? parseISO(newTrip.startDate) : undefined}
                              onSelect={(date) => {
                                if (date && isValid(date)) {
                                  const formattedDate = format(date, "yyyy-MM-dd");
                                  setNewTrip({
                                    ...newTrip,
                                    startDate: formattedDate,
                                    endDate: newTrip.endDate && parseISO(newTrip.endDate) < parseISO(formattedDate)
                                      ? ""
                                      : newTrip.endDate,
                                  });
                                }
                              }}
                              // disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                      </div>

                      <div className="space-y-2">
                        <Label>End Date *</Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className="w-full justify-start text-left font-normal"
                              disabled={submitting || !newTrip.startDate}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {newTrip.endDate
                                ? format(parseISO(newTrip.endDate), "PPP")
                                : "Pick an end date"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={newTrip.endDate ? parseISO(newTrip.endDate) : undefined}
                              onSelect={(date) => {
                                if (date && isValid(date)) {
                                  setNewTrip({
                                    ...newTrip,
                                    endDate: format(date, "yyyy-MM-dd"),
                                  });
                                }
                              }}
                              disabled={(date) =>
                                date < parseISO(newTrip.startDate)
                                // || 
                                // date < new Date(new Date().setHours(0, 0, 0, 0))
                              }
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="budget">Budget (₹)</Label>
                        <Input
                          id="budget"
                          type="number"
                          value={newTrip.budget}
                          onChange={(e) => setNewTrip({ ...newTrip, budget: e.target.value })}
                          placeholder="50000"
                          disabled={submitting}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="status">Status</Label>
                        <select
                          id="status"
                          value={newTrip.status}
                          onChange={(e) => setNewTrip({ ...newTrip, status: e.target.value })}
                          className="w-full px-3 py-2 rounded-md border bg-background"
                          disabled={submitting}
                        >
                          <option value="planned">Planned</option>
                          <option value="in-progress">In Progress</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="notes">Notes & Itinerary</Label>
                      <Textarea
                        id="notes"
                        value={newTrip.notes}
                        onChange={(e) => setNewTrip({ ...newTrip, notes: e.target.value })}
                        placeholder="Add your travel plans, must-see places, accommodation details..."
                        rows={4}
                        disabled={submitting}
                        className="rounded-md"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Select Location on Map *</Label>
                      <div className="h-64 w-full rounded-md border overflow-hidden">
                        <MapContainer center={[20.5937, 78.9629]} zoom={5} style={{ height: "100%", width: "100%" }}>
                          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                          <LocationSelector
                            onSelect={(lat, lng) => setNewTrip({ ...newTrip, coordinates: { lat, lng } })}
                          />
                          {newTrip.coordinates && (
                            <Marker
                              position={[newTrip.coordinates.lat, newTrip.coordinates.lng]}
                              icon={createCustomIcon(newTrip.status as "planned" | "in-progress" | "completed" | "cancelled")}
                            />
                          )}
                        </MapContainer>
                      </div>
                      {newTrip.coordinates && (
                        <p className="text-xs text-muted-foreground">
                          Selected: {newTrip.coordinates.lat.toFixed(4)}, {newTrip.coordinates.lng.toFixed(4)}
                        </p>
                      )}
                    </div>

                    <Button
                      onClick={handleSubmit}
                      className="w-full rounded-md"
                      disabled={
                        submitting ||
                        !newTrip.destination ||
                        !newTrip.startDate ||
                        !newTrip.endDate ||
                        !newTrip.coordinates
                      }
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          {editingTrip ? "Updating..." : "Planning..."}
                        </>
                      ) : editingTrip ? "Update Trip" : "Plan Trip"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-4">
              <TabsList>
                <TabsTrigger value="planned">Planned</TabsTrigger>
                <TabsTrigger value="in-progress">In Progress</TabsTrigger>
                <TabsTrigger value="completed">Completed</TabsTrigger>
                <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
              </TabsList>
              <TabsContent value="planned">
                <div className="flex flex-col gap-4">
                  {plannedTrips.length > 0 ? (
                    plannedTrips.map((trip) => (
                      <TripCard
                        key={trip.id}
                        trip={trip}
                        onEdit={handleEdit}
                        onDelete={deleteTrip}
                        onStatusChange={updateTripStatus}
                      />
                    ))
                  ) : (
                    <p className="text-muted-foreground">No planned trips yet.</p>
                  )}
                </div>
              </TabsContent>
              <TabsContent value="in-progress">
                <div className="flex flex-col gap-4">
                  {inProgressTrips.length > 0 ? (
                    inProgressTrips.map((trip) => (
                      <TripCard
                        key={trip.id}
                        trip={trip}
                        onEdit={handleEdit}
                        onDelete={deleteTrip}
                        onStatusChange={updateTripStatus}
                      />
                    ))
                  ) : (
                    <p className="text-muted-foreground">No in-progress trips.</p>
                  )}
                </div>
              </TabsContent>
              <TabsContent value="completed">
                <div className="flex flex-col gap-4">
                  {completedTrips.length > 0 ? (
                    completedTrips.map((trip) => (
                      <TripCard
                        key={trip.id}
                        trip={trip}
                        onEdit={handleEdit}
                        onDelete={deleteTrip}
                        onStatusChange={updateTripStatus}
                      />
                    ))
                  ) : (
                    <p className="text-muted-foreground">No completed trips.</p>
                  )}
                </div>
              </TabsContent>
              <TabsContent value="cancelled">
                <div className="flex flex-col gap-4">
                  {cancelledTrips.length > 0 ? (
                    cancelledTrips.map((trip) => (
                      <TripCard
                        key={trip.id}
                        trip={trip}
                        onEdit={handleEdit}
                        onDelete={deleteTrip}
                        onStatusChange={updateTripStatus}
                      />
                    ))
                  ) : (
                    <p className="text-muted-foreground">No cancelled trips.</p>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function TripCard({
  trip,
  onEdit,
  onDelete,
  onStatusChange
}: {
  trip: TripsRow;
  onEdit: (trip: TripsRow) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: string) => void;
}) {
  const startDate = new Date(trip.start_date);
  const endDate = new Date(trip.end_date);
  const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));

  return (
    <Card className="border rounded-xl shadow-sm hover:shadow-md transition-all duration-200">
      <CardHeader className="flex flex-row items-center justify-between p-4 border-b">
        <CardTitle className="text-base font-medium text-foreground">
          {trip.destination}
        </CardTitle>
        <Badge
          variant="outline"
          className={statusColors[trip.status as keyof typeof statusColors]}
        >
          {statusLabels[trip.status as keyof typeof statusLabels]}
        </Badge>
      </CardHeader>
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center text-sm text-muted-foreground">
          <CalendarIcon className="h-4 w-4 mr-2" />
          <span>
            {startDate.toLocaleDateString()} - {endDate.toLocaleDateString()}
          </span>
          <Badge variant="secondary" className="ml-auto">
            {days} day{days !== 1 ? "s" : ""}
          </Badge>
        </div>
        {trip.budget && (
          <div className="flex items-center text-sm text-muted-foreground">
            <IndianRupee className="h-4 w-4 mr-2" />
            <span>{formatCurrency(trip.budget)}</span>
          </div>
        )}
        {trip.notes && (
          <div className="text-sm text-muted-foreground bg-muted/40 p-2 rounded-md">
            {trip.notes.length > 100
              ? `${trip.notes.substring(0, 100)}...`
              : trip.notes}
          </div>
        )}
        <div className="flex items-center justify-between pt-2 gap-2">
          <select
            value={trip.status}
            onChange={(e) => onStatusChange(trip.id, e.target.value)}
            className="px-2 py-1 rounded-md border bg-background text-sm"
            aria-label={`Update status for ${trip.destination}`}
          >
            <option value="planned">Planned</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => onEdit(trip)}
              className="flex items-center"
              aria-label={`Edit trip to ${trip.destination}`}
            >
              <Edit className="mr-1 h-3 w-3" />
              Edit
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => onDelete(trip.id)}
              className="text-destructive hover:bg-destructive/10"
              aria-label={`Delete trip to ${trip.destination}`}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}