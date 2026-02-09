"use client";

import { useState, useRef } from "react";
import { GeneratedContent } from "@/types";
import { PLATFORM_CONFIG } from "@/constants";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

interface ContentEditorProps {
  content: GeneratedContent | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (id: string, newContent: string) => void;
}

export function ContentEditor({
  content,
  isOpen,
  onClose,
  onSave,
}: ContentEditorProps) {
  const [editedContent, setEditedContent] = useState("");
  const prevContentRef = useRef<string | null>(null);

  const contentId = content?.id ?? null;
  if (contentId !== prevContentRef.current) {
    prevContentRef.current = contentId;
    if (content) {
      setEditedContent(content.content);
    }
  }

  if (!content) return null;

  const config = PLATFORM_CONFIG[content.platform];
  const charCount = editedContent.length;
  const isOverLimit = charCount > config.maxLength;

  const handleSave = () => {
    onSave(content.id, editedContent);
    onClose();
  };

  const handleCancel = () => {
    setEditedContent(content.content);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleCancel()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{config.label} 콘텐츠 편집</DialogTitle>
        </DialogHeader>
        <div className="space-y-2">
          <Textarea
            value={editedContent}
            onChange={(e) => setEditedContent(e.target.value)}
            rows={12}
            className="resize-none"
          />
          <div
            className={`text-right text-sm ${isOverLimit ? "text-red-500" : "text-gray-400"}`}
          >
            {charCount} / {config.maxLength}자
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleCancel}>
            취소
          </Button>
          <Button onClick={handleSave} disabled={isOverLimit}>
            저장
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
