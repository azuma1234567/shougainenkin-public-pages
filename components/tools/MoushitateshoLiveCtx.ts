"use client";
/* 用紙のライブプレビューの受け渡し。本体(MoushitateshoTool.tsx)が入れて、書く画面(MoushitateshoGamen.tsx)が読む */
import { createContext, type MouseEvent } from "react";
import type { MoushitateshoState } from "@/data/moushitatesho/types";

export type OpenPaper = (key: string | null, e: MouseEvent<HTMLElement>) => void;
export const LiveCtx = createContext<{ wide: boolean; state: MoushitateshoState; open: OpenPaper } | null>(null);
