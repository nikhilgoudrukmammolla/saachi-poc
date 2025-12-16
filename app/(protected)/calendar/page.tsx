"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, Bell, Calendar as CalendarIcon, Clock, MapPin, Loader2, Trash2, Edit, Filter, SortAsc, SortDesc } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { calendarApi } from "@/lib/data";
import type { Database } from "@/integrations/supabase/types";
import { motion, AnimatePresence } from "framer-motion";
import { useNotifications } from "@/hooks/useNotifications";

type CalendarRow = Database["public"]["Tables"]["calendar_events"]["Row"];

const eventTypeColors = {
  meeting: "bg-blue-500",
  birthday: "bg-pink-500",
  appointment: "bg-green-500",
  other: "bg-purple-500"
};

const eventTypeLabels = {
  meeting: "Meeting",
  birthday: "Birthday",
  appointment: "Appointment",
  other: "Other"
};

export default function CalendarPage() {
  const { toast } = useToast();
  const { notify } = useNotifications();
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [events, setEvents] = useState<CalendarRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarRow | null>(null);
  const [filterType, setFilterType] = useState<string>("all");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [newEvent, setNewEvent] = useState({
    title: "",
    time: "",
    type: "meeting",
    location: "",
    reminder: true,
  });

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const data = await calendarApi.getAll();
      setEvents(data);
    } catch (error) {
      console.error("Error fetching events:", error);
      toast({
        title: "Error",
        description: "Failed to load events. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const addEvent = async () => {
    if (newEvent.title && date && !submitting) {
      try {
        setSubmitting(true);
        const event = await calendarApi.create({
          title: newEvent.title,
          date: date.toISOString().split('T')[0],
          time: newEvent.time || null,
          type: newEvent.type,
          description: newEvent.location || null,
          reminder: newEvent.reminder,
        });
        setEvents([...events, event]);
        setNewEvent({ title: "", time: "", type: "meeting", location: "", reminder: true });
        setIsDialogOpen(false);
        toast({
          title: "Event added",
          description: `${event.title} has been scheduled.`,
        });
        notify.event(event.title, event.time ? `at ${event.time}` : "today");
      } catch (error) {
        console.error("Error adding event:", error);
        toast({
          title: "Error",
          description: "Failed to add event. Please try again.",
          variant: "destructive",
        });
      } finally {
        setSubmitting(false);
      }
    }
  };

  const updateEvent = async () => {
    if (editingEvent && date && !submitting) {
      try {
        setSubmitting(true);
        const updatedEvent = await calendarApi.update(editingEvent.id, {
          title: newEvent.title,
          date: date.toISOString().split('T')[0],
          time: newEvent.time || null,
          type: newEvent.type,
          description: newEvent.location || null,
          reminder: newEvent.reminder,
        });
        setEvents(events.map(event => event.id === editingEvent.id ? updatedEvent : event));
        setEditingEvent(null);
        setNewEvent({ title: "", time: "", type: "meeting", location: "", reminder: true });
        setIsDialogOpen(false);
        toast({
          title: "Event updated",
          description: `${updatedEvent.title} has been updated.`,
        });
        notify.event(updatedEvent.title, updatedEvent.time ? `at ${updatedEvent.time}` : undefined);
      } catch (error) {
        console.error("Error updating event:", error);
        toast({
          title: "Error",
          description: "Failed to update event. Please try again.",
          variant: "destructive",
        });
      } finally {
        setSubmitting(false);
      }
    }
  };

  const deleteEvent = async (id: string) => {
    try {
      await calendarApi.delete(id);
      setEvents(events.filter(event => event.id !== id));
      toast({
        title: "Event deleted",
        description: "The event has been removed successfully.",
      });
    } catch (error) {
      console.error("Error deleting event:", error);
      toast({
        title: "Error",
        description: "Failed to delete event. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleEdit = (event: CalendarRow) => {
    setEditingEvent(event);
    setDate(new Date(event.date));
    setNewEvent({
      title: event.title,
      time: event.time || "",
      type: event.type || "meeting",
      location: event.description || "",
      reminder: event.reminder || false,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = editingEvent ? updateEvent : addEvent;

  // Filter and sort events
  const filteredEvents = events.filter(event => 
    filterType === "all" || event.type === filterType
  );

  const sortedEvents = [...filteredEvents].sort((a, b) => {
    const dateA = new Date(a.date).getTime();
    const dateB = new Date(b.date).getTime();
    return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
  });

  // Calendar dots for dates with events
  const calendarDots = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    const dayEvents = events.filter(event => event.date === dateStr);
    
    if (dayEvents.length === 0) return null;

    return (
      <div className="flex justify-center gap-1 mt-1">
        {dayEvents.slice(0, 3).map((event, index) => (
          <div
            key={index}
            className={`w-2 h-2 rounded-full ${eventTypeColors[event.type as keyof typeof eventTypeColors] || 'bg-gray-500'}`}
            title={`${event.title} (${eventTypeLabels[event.type as keyof typeof eventTypeLabels] || 'Other'})`}
          />
        ))}
        {dayEvents.length > 3 && (
          <div className="w-2 h-2 rounded-full bg-gray-400" title={`+${dayEvents.length - 3} more events`} />
        )}
      </div>
    );
  };

  const todayEvents = sortedEvents.filter(
    (event) => event.date === new Date().toISOString().split('T')[0]
  );

  const upcomingEvents = sortedEvents
    .filter((event) => new Date(event.date) > new Date())
    .slice(0, 5);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading calendar...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
          <CalendarIcon className="h-5 w-5 text-blue-600" />
          Calendar & Events
        </h2>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button
              onClick={() => {
                setEditingEvent(null);
                setNewEvent({
                  title: "",
                  time: "",
                  type: "meeting",
                  location: "",
                  reminder: true,
                });
              }}
              className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 flex items-center gap-2 shadow-sm"
            >
              <Plus className="h-4 w-4" />
              Add Event
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-base font-medium">
                {editingEvent ? "Edit Event" : "Schedule Event"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={newEvent.title}
                  onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                  placeholder="Enter event title"
                  disabled={submitting}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="time">Time</Label>
                  <Input
                    id="time"
                    type="time"
                    value={newEvent.time}
                    onChange={(e) => setNewEvent({ ...newEvent, time: e.target.value })}
                    disabled={submitting}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type">Type</Label>
                  <Select
                    value={newEvent.type}
                    onValueChange={(value) => setNewEvent({ ...newEvent, type: value })}
                    disabled={submitting}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="meeting">Meeting</SelectItem>
                      <SelectItem value="birthday">Birthday</SelectItem>
                      <SelectItem value="appointment">Appointment</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={newEvent.location}
                  onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                  placeholder="Optional"
                  disabled={submitting}
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="reminder"
                  checked={newEvent.reminder}
                  onChange={(e) => setNewEvent({ ...newEvent, reminder: e.target.checked })}
                  disabled={submitting}
                  className="rounded border border-blue-500"
                />
                <Label htmlFor="reminder">Enable reminder</Label>
              </div>
              <Button
                onClick={handleSubmit}
                className="w-full rounded-xl bg-blue-600 hover:bg-blue-700 text-white py-2"
                disabled={submitting || !newEvent.title.trim() || !date}
              >
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {editingEvent ? "Updating..." : "Adding..."}
                  </>
                ) : editingEvent ? (
                  "Update Event"
                ) : (
                  "Add Event"
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
  
      {/* Filters */}
      <div className="flex flex-wrap gap-4 items-center bg-muted/30 p-3 rounded-lg border border-border">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-primary" />
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="All events" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="meeting">Meetings</SelectItem>
              <SelectItem value="birthday">Birthdays</SelectItem>
              <SelectItem value="appointment">Appointments</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
  
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
          >
            {sortOrder === "asc" ? <SortAsc className="h-4 w-4" /> : <SortDesc className="h-4 w-4" />}
            {sortOrder === "asc" ? "Date ↑" : "Date ↓"}
          </Button>
        </div>
  
        <div className="flex items-center gap-3 ml-auto">
          {Object.entries(eventTypeColors).map(([type, color]) => (
            <div key={type} className="flex items-center gap-1 text-xs text-muted-foreground">
              <div className={`w-3 h-3 rounded-full ${color}`} />
              {eventTypeLabels[type as keyof typeof eventTypeLabels]}
            </div>
          ))}
        </div>
      </div>
  
      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <Card className="rounded-xl shadow-sm border border-border">
          <CardHeader className="p-3 border-b border-border">
            <CardTitle className="text-sm font-medium">Calendar</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <Calendar
              mode="single"
              selected={date}
              onSelect={setDate}
              components={{
                DayContent: ({ date: dayDate }) => (
                  <div className="relative">
                    <span>{dayDate.getDate()}</span>
                    {calendarDots(dayDate)}
                  </div>
                ),
              }}
            />
          </CardContent>
        </Card>
  
        {/* Events */}
        <div className="lg:col-span-2 space-y-6">
          {/* Today */}
          <Card className="rounded-xl border border-border shadow-sm">
            <CardHeader className="p-3 border-b border-border">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <CalendarIcon className="h-4 w-4 text-green-600" />
                Today ({todayEvents.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              {todayEvents.length > 0 ? (
                todayEvents.map((event) => (
                  <div
                    key={event.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-card border border-border"
                  >
                    <div className="flex items-center gap-3">
                      <Clock className="h-4 w-4 text-green-600" />
                      <div>
                        <p className="text-sm font-medium">{event.title}</p>
                        <p className="text-xs text-muted-foreground">{event.time || "All day"}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={`${eventTypeColors[event.type as keyof typeof eventTypeColors]} text-white`}>{eventTypeLabels[event.type as keyof typeof eventTypeLabels]}</Badge>
                      {event.reminder && <Bell className="h-4 w-4 text-green-500" />}
                      <Button size="icon" variant="ghost" onClick={() => handleEdit(event)}>
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => deleteEvent(event.id)}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">No events today</p>
              )}
            </CardContent>
          </Card>
  
          {/* Upcoming */}
          <Card className="rounded-xl border border-border shadow-sm">
            <CardHeader className="p-3 border-b border-border">
              <CardTitle className="text-sm font-medium">Upcoming ({upcomingEvents.length})</CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              {upcomingEvents.length > 0 ? (
                upcomingEvents.map((event) => (
                  <div key={event.id} className="p-3 rounded-lg bg-card border border-border hover:shadow-sm transition">
                    <p className="text-sm font-medium">{event.title}</p>
                    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground mt-1">
                      <span>{new Date(event.date).toLocaleDateString()} • {event.time || "All day"}</span>
                      {event.description && (
                        <span className="flex items-center">
                          <MapPin className="h-3 w-3 mr-1" />
                          {event.description}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge className={`${eventTypeColors[event.type as keyof typeof eventTypeColors]} text-white`}>{eventTypeLabels[event.type as keyof typeof eventTypeLabels]}</Badge>
                      <Button size="icon" variant="ghost" onClick={() => handleEdit(event)}>
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => deleteEvent(event.id)}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">No upcoming events</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </motion.div>
  );
  
  
}