import type { ApplicationDetail } from "@/types/admin";
import { content } from "@/lib/content";
import { Card, FileListItem, StatusBadge, Timeline, TimelineItem } from "@/components/ui";
import type { ApplicationFile } from "@/app/_components/application/files";
import { buildTimeline } from "../../../../_lib/timeline";

const text = content.cms.applications.detail;

/** การ์ด "สถานะ": StatusBadge มุมขวาบน + Timeline */
export function StatusCard({ app }: { app: ApplicationDetail }) {
  return (
    <Card title={text.status} actions={<StatusBadge status={app.status} />}>
      <Timeline className="p-5">
        {buildTimeline(app).map((event) => (
          <TimelineItem key={event.key} state={event.state} title={event.title} meta={event.meta} note={event.note} />
        ))}
      </Timeline>
    </Card>
  );
}

/** การ์ด "ไฟล์แนบ" ด้านขวา (แท็บอื่นนอกจากแท็บไฟล์แนบ): ชื่อไฟล์ + ปุ่มดู */
export function FilesCard({ files }: { files: ApplicationFile[] }) {
  return (
    <Card title={text.files}>
      {files.length === 0 ? (
        <p className="px-5 py-4 text-secondary text-text-muted">{text.filesTab.empty}</p>
      ) : (
        <ul className="px-5 py-1">
          {files.map(({ file, label }) => (
            <FileListItem key={file.id} name={file.name} meta={label} url={file.url} viewLabel={text.filesTab.view} />
          ))}
        </ul>
      )}
    </Card>
  );
}
