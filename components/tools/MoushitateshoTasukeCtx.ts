"use client";
/* 書くときの助けの受け渡し(見本かどうかと、書きかけの答え)。本体が入れて、書く画面が読む */
import { createContext } from "react";

type Ctx = { mihon: boolean; memo: Record<string, string> };
export const TasukeCtx = createContext<Ctx>({ mihon: false, memo: {} });
