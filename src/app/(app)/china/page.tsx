import type { Metadata } from "next";
import { ComingSoonPage } from "@/components/shared/coming-soon";

export const metadata: Metadata = { title: "China Studio" };

export default function ChinaStudioPage() {
  return (
    <ComingSoonPage
      title="China Studio"
      description="WeChat, Douyin, Xiaohongshu, Weibo, Baidu, Alibaba, Alipay, and DingTalk — with capability-aware publishing per platform."
    />
  );
}
