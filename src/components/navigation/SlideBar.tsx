"use client";

import SlideBarLayout from "@/components/navigation/slidebar/layout";
import type { MenuItem, QuickURL } from "@/components/navigation/slidebar/types";
import { ECOSYSTEM_URLS } from "@/lib/ecosystem";

import { RxImage } from "react-icons/rx";
import { PiResize } from "react-icons/pi";
import { IoQrCodeOutline, IoSettingsOutline } from "react-icons/io5";
import { RiHomeHeartLine, RiQuestionAnswerLine } from "react-icons/ri";
import { HiOutlineLink } from "react-icons/hi2";

const toolkit = ECOSYSTEM_URLS.toolkit.replace(/\/$/, "");

const menuItem: MenuItem[] = [
  {
    label: "Anix Lab Tools",
    icon: <IoSettingsOutline />,
    subMenu: [
      {
        label: "Tools Home",
        icon: <RiHomeHeartLine />,
        url: toolkit,
      },
      {
        label: "Url Shortener",
        icon: <HiOutlineLink />,
        url: `${toolkit}/url-shortener`,
      },
      {
        label: "QR Code Generator",
        icon: <IoQrCodeOutline />,
        url: `${toolkit}/qr-code-generator`,
      },
      {
        label: "Bulk Image Resizer",
        icon: <PiResize />,
        url: `${toolkit}/bulk-image-resizer`,
      },
      {
        label: "Image Upload Tools",
        icon: <RxImage />,
        url: `${toolkit}/image-uploading`,
      },
    ],
  },
  {
    label: "AniPic",
    icon: <RxImage />,
    url: ECOSYSTEM_URLS.pic,
    hr: true,
  },
  {
    label: "FAQs",
    icon: <RiQuestionAnswerLine />,
    url: "/page/faqs",
  },
];

export default function SlideBar({ quickURLs = [] }: { quickURLs?: QuickURL[] }) {
  return <SlideBarLayout menuItem={menuItem} quickURLs={quickURLs} />;
}
