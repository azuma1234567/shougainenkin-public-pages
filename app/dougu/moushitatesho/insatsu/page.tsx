import type { Metadata } from "next";
import MoushitateshoPrint from "@/components/tools/MoushitateshoPrint";
import { LEAVE_WITHOUT_DRAFT } from "@/lib/moushitatesho-early";
export const metadata:Metadata={title:"申立書の印刷プレビュー",robots:{index:false,follow:false}};
export default function Page(){return <div className="platform mt-print-page"><script dangerouslySetInnerHTML={{ __html: LEAVE_WITHOUT_DRAFT }} /><MoushitateshoPrint/></div>}
