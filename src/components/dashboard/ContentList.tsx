"use client";

import { useState } from "react";
import { GeneratedContent, Platform } from "@/types";
import { ContentCard } from "./ContentCard";
import { ContentEditor } from "./ContentEditor";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

interface ContentListProps {
  contents: GeneratedContent[];
  onEdit: (id: string, newContent: string) => void;
  onCopy: (text: string) => void;
  onDelete: (id: string) => void;
}

const TAB_FILTERS: { value: Platform | "all"; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "twitter", label: "X (Twitter)" },
  { value: "blog", label: "Blog" },
];

export function ContentList({
  contents,
  onEdit,
  onCopy,
  onDelete,
}: ContentListProps) {
  const [editingContent, setEditingContent] = useState<GeneratedContent | null>(
    null
  );

  const filterContents = (platform: Platform | "all") => {
    if (platform === "all") return contents;
    return contents.filter((c) => c.platform === platform);
  };

  if (contents.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center">
        <p className="text-gray-500">
          아직 생성된 콘텐츠가 없습니다. 위의 콘텐츠 생성 버튼을 눌러
          시작하세요.
        </p>
      </div>
    );
  }

  return (
    <>
      <Tabs defaultValue="all">
        <TabsList>
          {TAB_FILTERS.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
              <span className="ml-1 text-xs text-gray-400">
                ({filterContents(tab.value).length})
              </span>
            </TabsTrigger>
          ))}
        </TabsList>

        {TAB_FILTERS.map((tab) => (
          <TabsContent key={tab.value} value={tab.value}>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filterContents(tab.value).map((content) => (
                <ContentCard
                  key={content.id}
                  content={content}
                  onEdit={setEditingContent}
                  onCopy={onCopy}
                  onDelete={onDelete}
                />
              ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>

      <ContentEditor
        content={editingContent}
        isOpen={!!editingContent}
        onClose={() => setEditingContent(null)}
        onSave={onEdit}
      />
    </>
  );
}
