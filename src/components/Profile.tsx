"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { IconButton } from "./ui/Button";
import ThemePicker from "./theme/ThemePicker";
import { twMerge } from "tailwind-merge";
import { IoColorPaletteOutline, IoSettingsOutline, IoLogOutOutline } from "react-icons/io5";
import { CgProfile } from "react-icons/cg";
import { useSession, signOut } from "@/auth/client";
import type { AuthSessionClient } from "@/auth/types";
import { ECOSYSTEM_URLS } from "@/lib/ecosystem";
import { isAllowedImageUrl } from "@/lib/image-url";

function ProfilePopups({ user }: { user: AuthSessionClient["user"] }) {
  const [profilePop, setProfilePop] = useState(false);
  const [themePop, setThemePop] = useState(false);

  return (
    <>
      <IconButton
        onClick={() => setProfilePop(!profilePop)}
        aria-label="Profile"
        svg={<CgProfile />}
      />
      {profilePop && (
        <div
          className="fixed top-16 right-2 bg-theme-100 dark:bg-neutral-800 z-20 shadow dark:shadow-neutral-600 p-4 rounded-md w-56 sm:w-xs max-w-screen"
          style={{ position: "fixed" }}
        >
          <ul className="flex flex-col gap-2 *:flex *:items-center *:gap-2">
            <li>
              <Image
                src={user.image && isAllowedImageUrl(user.image) ? user.image : "/assets/logo.png"}
                width={30}
                height={30}
                className="rounded-full"
                alt={user.name ?? "Profile Pic"}
              />
              <div className="flex flex-col">
                <span className="font-bold">
                  {user.name}
                  {user?.role && user.role !== "user"
                    ? ` (${user.role.charAt(0).toUpperCase() + user.role.slice(1)})`
                    : ""}
                </span>
                <span className="text-xs text-gray-500">{user?.email}</span>
              </div>
            </li>
            <li className="border-b"></li>
            <li>
              <Link
                href={ECOSYSTEM_URLS.account}
                target="_blank"
                rel="noopener noreferrer"
                className="text-inherit hover:text-theme-450 flex gap-2"
              >
                <IoSettingsOutline /> Manage Account
              </Link>
            </li>
            <li>
              <button
                type="button"
                aria-expanded={themePop}
                aria-controls="profile-theme-picker"
                onClick={() => setThemePop((open) => !open)}
                className="text-inherit hover:text-theme-450 flex gap-2 w-full text-left cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-theme-450"
              >
                <IoColorPaletteOutline /> Change Theme
              </button>
            </li>
            <li
              id="profile-theme-picker"
              className={twMerge(
                "flex-col space-y-2 text-center max-h-0 overflow-hidden transition-all",
                themePop && "max-h-screen",
              )}
            >
              <ThemePicker />
            </li>
            <li className="border-b"></li>
            <li>
              <button
                type="button"
                onClick={() => signOut()}
                className="text-inherit hover:text-red-500 flex gap-2 w-full text-left cursor-pointer"
              >
                <IoLogOutOutline /> Log out
              </button>
            </li>
          </ul>
          <button
            type="button"
            aria-label="Close profile menu"
            className="fixed -z-10 top-0 left-0 right-0 bottom-0 cursor-default"
            onClick={() => {
              setProfilePop(false);
              setThemePop(false);
            }}
          />
        </div>
      )}
    </>
  );
}

export default function Profile() {
  const { data: session } = useSession();
  const user = session?.user;
  const pathname = usePathname();

  if (!user) return null;

  return <ProfilePopups key={pathname} user={user} />;
}
