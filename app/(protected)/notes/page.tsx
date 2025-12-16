"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Image, FileText, Calendar as CalendarIcon, Search, Loader2, Trash2, NotebookPen, Eye, X, File as FileIcon, Video } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { notesApi } from "@/lib/data";
import type { Database } from "@/integrations/supabase/types";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button as UIButton } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

// type from Supabase

type NotesRow = Database["public"]["Tables"]["notes"]["Row"];

export default function Notes() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [notes, setNotes] = useState<NotesRow[]>([]);
  const [newNote, setNewNote] = useState({ title: "", content: "", category: "general", image_urls: [] as string[] });
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [diaryLocked, setDiaryLocked] = useState(true);
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [diaryPasswordInput, setDiaryPasswordInput] = useState("");
  const [selectedNote, setSelectedNote] = useState<NotesRow | null>(null);
  const [noteDetailOpen, setNoteDetailOpen] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [mediaPreviewOpen, setMediaPreviewOpen] = useState(false);
  const [mediaPreviewUrl, setMediaPreviewUrl] = useState<string | null>(null);
  const [mediaPreviewType, setMediaPreviewType] = useState<'image' | 'video' | 'pdf' | 'other'>('other');

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      setLoading(true);
      const data = await notesApi.getAll();
      setNotes(data);
    } catch (error) {
      console.error("Error fetching notes:", error);
      toast({
        title: "Error",
        description: "Failed to load notes. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Diary is locked by default, user needs to enter their Supabase password to unlock
    setDiaryLocked(true);
  }, []);

  const handleDiaryTabSelect = (value: string) => {
    if (value === "diary" && diaryLocked) {
      setPasswordDialogOpen(true);
      return; // don't switch yet
    }
    setActiveTab(value);
  };

  const verifyDiaryPassword = async () => {
    if (!user?.email) {
      toast({ title: "Error", description: "User not authenticated", variant: "destructive" });
      return;
    }

    try {
      // Verify password by attempting to sign in with current email and provided password
      const { error } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: diaryPasswordInput,
      });

      if (error) {
        toast({ title: "Incorrect password", description: "Please try again", variant: "destructive" });
        return;
      }

      // Password is correct, unlock diary
      setDiaryLocked(false);
      setActiveTab("diary");
      setPasswordDialogOpen(false);
      setDiaryPasswordInput("");
      toast({ title: "Diary unlocked", description: "You can now view your diary entries" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to verify password", variant: "destructive" });
    }
  };

  const lockDiary = () => {
    setDiaryLocked(true);
    if (activeTab === "diary") setActiveTab("all");
    toast({ title: "Diary locked" });
  };

  const handleNoteClick = (note: NotesRow) => {
    if (note.category === "diary" && diaryLocked) {
      setPasswordDialogOpen(true);
      return;
    }
    setSelectedNote(note);
    setNoteDetailOpen(true);
  };

  const uploadImage = async (file: File) => {
    if (!user) return null;
    
    try {
      setUploadingImage(true);
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${Date.now()}.${fileExt}`;
      // Path is within the bucket. Do NOT prefix with the bucket name again.
      const filePath = `${user.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('notes')
        .upload(filePath, file, { upsert: false, contentType: file.type || undefined });

      if (uploadError) throw uploadError;

      // Try public URL
      const { data: publicData } = supabase.storage
        .from('notes')
        .getPublicUrl(filePath);

      if (publicData?.publicUrl) {
        return publicData.publicUrl;
      }

      // Fallback to a signed URL if bucket isn't public
      const { data: signedData, error: signedError } = await supabase.storage
        .from('notes')
        .createSignedUrl(filePath, 60 * 60 * 24 * 7); // 7 days

      if (signedError || !signedData?.signedUrl) {
        throw signedError || new Error('Unable to generate image URL');
      }

      return signedData.signedUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      toast({ title: "Upload failed", description: "Failed to upload image", variant: "destructive" });
      return null;
    } finally {
      setUploadingImage(false);
    }
  };

  const handleImageUpload = async () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const allowed = files.filter((f) => f.type.startsWith('image/') || f.type.startsWith('video/') || f.type === 'application/pdf');
    if (allowed.length === 0) {
      toast({ title: "Invalid file", description: "Select images, videos, or PDFs", variant: "destructive" });
      return;
    }

    const urls: string[] = [];
    for (const file of allowed) {
      const url = await uploadImage(file);
      if (url) urls.push(url);
    }

    if (urls.length > 0) {
      setNewNote(prev => ({
        ...prev,
        image_urls: [...(prev.image_urls || []), ...urls]
      }));
      toast({ title: "Image(s) uploaded", description: `${urls.length} image${urls.length > 1 ? 's' : ''} added to note` });
    }
    // reset input so same files can be selected again later
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const getFileType = (url: string) => {
    const lower = url.split('?')[0].toLowerCase();
    if (lower.match(/\.(png|jpe?g|gif|webp|bmp|svg)$/)) return 'image';
    if (lower.match(/\.(mp4|webm|ogg|mov|m4v)$/)) return 'video';
    if (lower.match(/\.(pdf)$/)) return 'pdf';
    return 'other';
  };

  const openPreview = (url: string) => {
    const t = getFileType(url);
    setMediaPreviewType(t as any);
    setMediaPreviewUrl(url);
    setMediaPreviewOpen(true);
  };

  const addNote = async () => {
    if (newNote.title && newNote.content && !submitting) {
      try {
        setSubmitting(true);
        const note = await notesApi.create({
          title: newNote.title,
          content: newNote.content,
          category: newNote.category,
          tags: null,
          image_urls: newNote.image_urls || null,
        });
        setNotes([note, ...notes]);
        setNewNote({ title: "", content: "", category: "general", image_urls: [] });
        setActiveTab("all");
        toast({
          title: "Note added",
          description: "Your note has been saved successfully.",
        });
      } catch (error) {
        console.error("Error adding note:", error);
        toast({
          title: "Error",
          description: "Failed to save note. Please try again.",
          variant: "destructive",
        });
      } finally {
        setSubmitting(false);
      }
    }
  };

  const deleteNote = async (id: string) => {
    try {
      await notesApi.delete(id);
      setNotes(notes.filter((note) => note.id !== id));
      toast({
        title: "Note deleted",
        description: "The note has been removed successfully.",
      });
    } catch (error) {
      console.error("Error deleting note:", error);
      toast({
        title: "Error",
        description: "Failed to delete note. Please try again.",
        variant: "destructive",
      });
    }
  };

  const filteredNotes = notes.filter(
    (note) =>
      note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (note.content && note.content.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const generalNotes = filteredNotes.filter((note) => note.category === "general");
  const diaryNotes = filteredNotes.filter((note) => note.category === "diary");

  // --- Loading skeletons ---
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i} className="glass-card h-40" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-display font-bold gradient-text flex items-center gap-2">
          <NotebookPen className="h-7 w-7 text-primary" /> Notes
        </h1>
        <div className="relative w-64">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search notes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={handleDiaryTabSelect} className="space-y-4">
        <TabsList className="glass-card">
          <TabsTrigger value="all">All ({filteredNotes.length})</TabsTrigger>
          <TabsTrigger value="general">General ({generalNotes.length})</TabsTrigger>
          <TabsTrigger value="diary">Diary ({diaryNotes.length})</TabsTrigger>
          <TabsTrigger value="new">New</TabsTrigger>
        </TabsList>

        {/* <div className="flex items-center justify-end -mt-2">
          <Button variant="outline" size="sm" onClick={lockDiary}>
            {diaryLocked ? "Set/Unlock Diary" : "Lock Diary"}
          </Button>
        </div> */}

        {/* Notes Grid */}
        {(["all", "general", "diary"] as const).map((tab) => {
          const currentNotes =
            tab === "all" ? filteredNotes : tab === "general" ? generalNotes : diaryNotes;

          return (
            <TabsContent value={tab} key={tab} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <AnimatePresence>
                  {currentNotes.length > 0 ? (
                    currentNotes.map((note) => (
                      <motion.div
                        key={note.id}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                      >
                        <Card 
                          className="glass-card hover:shadow-lg transition duration-300 group cursor-pointer"
                          onClick={() => handleNoteClick(note)}
                        >
                          <CardHeader>
                            <div className="flex justify-between items-start">
                              <CardTitle className="text-lg font-display truncate">
                                {note.category === "diary" && diaryLocked ? "••••••" : note.title}
                              </CardTitle>
                              <div className="flex items-center gap-2">
                                <span
                                  className={`text-xs px-2 py-1 rounded-full ${
                                    note.category === "general"
                                      ? "bg-blue-500/20 text-blue-400"
                                      : "bg-pink-500/20 text-pink-400"
                                  }`}
                                >
                                  {note.category || "general"}
                                </span>
                                <Eye className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <p className="text-sm text-muted-foreground line-clamp-3 min-h-[60px]">
                              {note.category === "diary" && diaryLocked ? "••••••••••" : (note.content || "No content")}
                            </p>
                            {note.image_urls && note.image_urls.length > 0 && !(note.category === "diary" && diaryLocked) && (
                              <div className="mt-2 flex gap-1 items-center">
                                {note.image_urls.slice(0, 3).map((url, idx) => {
                                  const t = getFileType(url);
                                  if (t === 'image') {
                                    return (
                                      <img 
                                        key={idx} 
                                        src={url} 
                                        alt={`Note media ${idx + 1}`} 
                                        className="w-8 h-8 rounded object-cover cursor-pointer"
                                        onClick={(e) => { e.stopPropagation(); openPreview(url); }}
                                      />
                                    );
                                  }
                                  if (t === 'video') {
                                    return (
                                      <div 
                                        key={idx} 
                                        className="w-8 h-8 rounded bg-black/60 flex items-center justify-center cursor-pointer"
                                        onClick={(e) => { e.stopPropagation(); openPreview(url); }}
                                      >
                                        <Video className="w-4 h-4 text-white" />
                                      </div>
                                    );
                                  }
                                  if (t === 'pdf') {
                                    return (
                                      <div 
                                        key={idx} 
                                        className="w-8 h-8 rounded bg-muted flex items-center justify-center cursor-pointer"
                                        onClick={(e) => { e.stopPropagation(); openPreview(url); }}
                                      >
                                        <FileIcon className="w-4 h-4" />
                                      </div>
                                    );
                                  }
                                  return (
                                    <div key={idx} className="w-8 h-8 rounded bg-muted flex items-center justify-center cursor-pointer" onClick={(e) => { e.stopPropagation(); openPreview(url); }}>
                                      <FileIcon className="w-4 h-4" />
                                    </div>
                                  );
                                })}
                                {note.image_urls.length > 3 && (
                                  <div className="w-8 h-8 rounded bg-muted flex items-center justify-center text-xs">
                                    +{note.image_urls.length - 3}
                                  </div>
                                )}
                              </div>
                            )}
                            <div className="flex items-center justify-between mt-4">
                              <div className="flex items-center text-xs text-muted-foreground">
                                <CalendarIcon className="mr-1 h-3 w-3" />
                                {new Date(note.created_at).toLocaleDateString()}
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteNote(note.id);
                                }}
                                className="h-6 w-6 opacity-70 hover:opacity-100"
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))
                  ) : (
                    <div className="col-span-full text-center py-10 text-muted-foreground">
                      <NotebookPen className="h-8 w-8 mx-auto mb-2 opacity-60" />
                      <p>No {tab} notes found</p>
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </TabsContent>
          );
        })}

        {/* New Note Form */}
        <TabsContent value="new" className="space-y-4">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="font-display">Create New Note</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                placeholder="Note title..."
                value={newNote.title}
                onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
                disabled={submitting}
              />
              <Textarea
                placeholder="Write your note here..."
                value={newNote.content}
                onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
                rows={6}
                disabled={submitting}
              />
              <div className="flex items-center gap-3">
                <select
                  value={newNote.category}
                  onChange={(e) => setNewNote({ ...newNote, category: e.target.value })}
                  className="px-3 py-2 rounded-md bg-background border border-input"
                  disabled={submitting}
                >
                  <option value="general">General</option>
                  <option value="diary">Diary</option>
                </select>
                <Button 
                  variant="outline" 
                  size="icon" 
                  disabled={submitting || uploadingImage}
                  onClick={handleImageUpload}
                >
                  {uploadingImage ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Image className="h-4 w-4" />
                  )}
                </Button>
                {/* <Button variant="outline" size="icon" disabled={submitting}>
                  <FileText className="h-4 w-4" />
                </Button> */}
                <Button
                  onClick={addNote}
                  className="ml-auto"
                  disabled={submitting || !newNote.title.trim() || !newNote.content.trim()}
                >
                  {submitting ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Plus className="mr-2 h-4 w-4" />
                  )}
                  Add Note
                </Button>
              </div>
              {newNote.image_urls && newNote.image_urls.length > 0 && (
                <div className="flex gap-2 flex-wrap">
                  {newNote.image_urls.map((url, idx) => (
                    <div key={idx} className="relative">
                      <img 
                        src={url} 
                        alt={`Upload ${idx + 1}`}
                        className="w-16 h-16 rounded object-cover"
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        onClick={() => setNewNote(prev => ({
                          ...prev,
                          image_urls: prev.image_urls.filter((_, i) => i !== idx)
                        }))}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={passwordDialogOpen} onOpenChange={setPasswordDialogOpen}>
        <DialogContent className="rounded-xl">
          <DialogHeader>
            <DialogTitle>Unlock Diary</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <Input
              type="password"
              placeholder="Enter your account password"
              value={diaryPasswordInput}
              onChange={(e) => setDiaryPasswordInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && verifyDiaryPassword()}
            />
            <div className="flex justify-end gap-2">
              <UIButton variant="ghost" onClick={() => setPasswordDialogOpen(false)}>Cancel</UIButton>
              <UIButton onClick={verifyDiaryPassword}>Unlock</UIButton>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={noteDetailOpen} onOpenChange={setNoteDetailOpen}>
        <DialogContent className="max-w-2xl rounded-xl overflow-y-auto h-[60vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <NotebookPen className="h-5 w-5" />
              {selectedNote?.title}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {selectedNote && (
              <>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CalendarIcon className="h-4 w-4" />
                  <span>Created: {new Date(selectedNote.created_at).toLocaleDateString()}</span>
                  <span>•</span>
                  <span>Updated: {new Date(selectedNote.updated_at).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">Category:</span>
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${
                      selectedNote.category === "general"
                        ? "bg-blue-500/20 text-blue-400"
                        : "bg-pink-500/20 text-pink-400"
                    }`}
                  >
                    {selectedNote.category || "general"}
                  </span>
                </div>
                <div className="prose max-w-none">
                  <p className="whitespace-pre-wrap">{selectedNote.content || "No content"}</p>
                </div>
                {selectedNote.image_urls && selectedNote.image_urls.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-sm font-medium">Attachments:</span>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {selectedNote.image_urls.map((url, idx) => {
                        const t = getFileType(url);
                        if (t === 'image') {
                          return (
                            <img key={idx} src={url} alt={`Note media ${idx + 1}`} className="w-full h-32 rounded object-cover cursor-pointer" onClick={() => openPreview(url)} />
                          );
                        }
                        if (t === 'video') {
                          return (
                            <video key={idx} src={url} className="w-full h-32 rounded object-cover cursor-pointer" onClick={() => openPreview(url)} />
                          );
                        }
                        if (t === 'pdf') {
                          return (
                            <a key={idx} href={url} target="_blank" rel="noreferrer" className="w-full h-32 rounded bg-muted flex items-center justify-center" onClick={(e) => { e.preventDefault(); openPreview(url); }}>
                              <FileIcon className="w-6 h-6" />
                            </a>
                          );
                        }
                        return (
                          <a key={idx} href={url} target="_blank" rel="noreferrer" className="w-full h-32 rounded bg-muted flex items-center justify-center" onClick={(e) => { e.preventDefault(); openPreview(url); }}>
                            <FileIcon className="w-6 h-6" />
                          </a>
                        );
                      })}
                    </div>
                  </div>
                )}
                {selectedNote.tags && selectedNote.tags.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-sm font-medium">Tags:</span>
                    <div className="flex flex-wrap gap-1">
                      {selectedNote.tags.map((tag, idx) => (
                        <span 
                          key={idx}
                          className="px-2 py-1 bg-muted rounded text-xs"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={mediaPreviewOpen} onOpenChange={setMediaPreviewOpen}>
        <DialogContent className="max-w-3xl rounded-xl">
          <DialogHeader>
            <DialogTitle>Preview</DialogTitle>
          </DialogHeader>
          <div className="w-full h-[70vh] overflow-y-auto">
            {mediaPreviewUrl && mediaPreviewType === 'image' && (
              <img src={mediaPreviewUrl} alt="Preview" className="w-full h-auto rounded" />
            )}
            {mediaPreviewUrl && mediaPreviewType === 'video' && (
              <video src={mediaPreviewUrl} className="w-full h-auto rounded" controls autoPlay />
            )}
            {mediaPreviewUrl && mediaPreviewType === 'pdf' && (
              <iframe src={mediaPreviewUrl} title="PDF Preview" className="w-full h-[70vh] rounded" />
            )}
            {mediaPreviewUrl && mediaPreviewType === 'other' && (
              <a href={mediaPreviewUrl} target="_blank" rel="noreferrer" className="underline">Open file</a>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}