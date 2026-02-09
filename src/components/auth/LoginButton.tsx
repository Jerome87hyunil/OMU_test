"use client";

import { useSession, signIn, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Github, LogOut } from "lucide-react";

interface LoginButtonProps {
  className?: string;
  size?: "default" | "sm" | "lg";
}

export function LoginButton({ className, size = "default" }: LoginButtonProps) {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <Button variant="outline" size={size} disabled className={className}>
        로딩 중...
      </Button>
    );
  }

  if (session) {
    return (
      <Button
        variant="outline"
        size={size}
        onClick={() => signOut({ callbackUrl: "/" })}
        className={className}
      >
        <LogOut className="mr-2 h-4 w-4" />
        로그아웃
      </Button>
    );
  }

  return (
    <Button
      size={size}
      onClick={() => signIn("github", { callbackUrl: "/dashboard" })}
      className={className}
    >
      <Github className="mr-2 h-4 w-4" />
      GitHub로 로그인
    </Button>
  );
}
