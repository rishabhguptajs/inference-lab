import { ALL_TOPICS } from "@/data/curriculum";
import TopicView from "./TopicView";

export const dynamicParams = false;

export function generateStaticParams() {
  return ALL_TOPICS.map((t) => ({ topicId: t.id }));
}

export default function TopicPage() {
  return <TopicView />;
}
