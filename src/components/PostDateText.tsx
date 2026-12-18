"use client";

import { useEffect, useState } from "react";
import { getStoredAdminAuth } from "@/lib/gas-client";

interface PostDateTextProps {
  date: string;
  hideYearForPublic?: boolean;
}

export default function PostDateText({
  date,
  hideYearForPublic = false,
}: PostDateTextProps) {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    setIsAdmin(Boolean(getStoredAdminAuth()));
  }, []);

  const ymd = String(date || "").slice(0, 10);
  if (!hideYearForPublic || isAdmin) {
    return <>{ymd}</>;
  }
  return <>{ymd.slice(5, 10)}</>;
}

