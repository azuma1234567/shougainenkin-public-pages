import type { Metadata } from "next";
import { hubForRoute, hubMetadata, hubStaticParams, renderHubPage } from "@/lib/hub-pages";
/* /jukyuugo/hataraku は専用のページ(app/jukyuugo/hataraku/page.tsx)。ここでは作らない */
export const generateStaticParams = () => hubStaticParams("jukyuugo").filter((p) => p.slug !== "hataraku");
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> { return hubMetadata(hubForRoute("jukyuugo", (await params).slug)); }
export default async function Page({ params }: { params: Promise<{ slug: string }> }) { return renderHubPage("jukyuugo", (await params).slug); }
