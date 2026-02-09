"use client";

import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { LoginButton } from "@/components/auth/LoginButton";
import { APP_NAME } from "@/constants";

export function Header() {
  const { data: session } = useSession();

  return (
    <header className="border-b bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="text-lg font-bold text-gray-900">
          {APP_NAME.split(" ").slice(0, 2).join(" ")}
        </Link>

        <div className="flex items-center gap-4">
          {session?.user && (
            <div className="flex items-center gap-2">
              {session.user.image && (
                <Image
                  src={session.user.image}
                  alt={session.user.name ?? "User"}
                  width={32}
                  height={32}
                  className="rounded-full"
                />
              )}
              <span className="hidden text-sm font-medium text-gray-700 sm:inline">
                {session.user.name}
              </span>
            </div>
          )}
          <LoginButton size="sm" />
        </div>
      </div>
    </header>
  );
}
