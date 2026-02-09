"use client";

import { GeneratedContent } from "@/types";
import { PLATFORM_CONFIG } from "@/constants";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Copy, Pencil, Trash2 } from "lucide-react";

interface ContentCardProps {
  content: GeneratedContent;
  onEdit: (content: GeneratedContent) => void;
  onCopy: (text: string) => void;
  onDelete: (id: string) => void;
}

export function ContentCard({
  content,
  onEdit,
  onCopy,
  onDelete,
}: ContentCardProps) {
  const config = PLATFORM_CONFIG[content.platform];

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <Badge className={`${config.bgColor} ${config.color} border-0`}>
          {config.label}
        </Badge>
        <div className="flex items-center gap-1 text-xs text-gray-400">
          <span>{content.characterCount}자</span>
          {content.isEdited && <span>· 편집됨</span>}
        </div>
      </CardHeader>
      <CardContent className="flex-1">
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-gray-700">
          {content.content.length > 300
            ? `${content.content.slice(0, 300)}...`
            : content.content}
        </p>
      </CardContent>
      <CardFooter className="flex justify-end gap-2 border-t pt-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onCopy(content.content)}
        >
          <Copy className="mr-1 h-4 w-4" />
          복사
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onEdit(content)}
        >
          <Pencil className="mr-1 h-4 w-4" />
          편집
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDelete(content.id)}
          className="text-red-500 hover:text-red-700"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
}
