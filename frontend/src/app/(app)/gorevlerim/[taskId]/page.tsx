"use client";

import { useParams } from "next/navigation";
import { TaskDetailView } from "@/components/tasks/task-detail-view";

export default function GorevimDetayPage() {
  const params = useParams<{ taskId: string }>();
  return <TaskDetailView taskId={params.taskId} basePath="/gorevlerim" />;
}
