import { Panel, SectionLabel } from "@/components/ui/card";
import { Table, TableBox, Td, Th } from "@/components/ui/table";
import type { Storyboard } from "@/lib/types";

/** The read-only storyboard, as a reviewer sees it. */
export function StoryboardView({ storyboard }: { storyboard: Storyboard }) {
  return (
    <div className="flex flex-col gap-3">
      <TableBox>
        <Table>
          <thead>
            <tr>
              <Th>#</Th>
              <Th>Frame</Th>
              <Th>Shot</Th>
              <Th>Text or voice-over</Th>
              <Th>Sec</Th>
            </tr>
          </thead>
          <tbody>
            {storyboard.scenes.map((scene) => (
              <tr key={scene.n}>
                <Td>{scene.n}</Td>
                <Td>{scene.sketch || "—"}</Td>
                <Td>{scene.shot}</Td>
                <Td>{scene.text || "—"}</Td>
                <Td>{scene.seconds}</Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </TableBox>
      <div className="grid gap-3 sm:grid-cols-2">
        <Panel>
          <SectionLabel>Hook</SectionLabel>
          <p className="text-[15px]">{storyboard.hook}</p>
        </Panel>
        <Panel>
          <SectionLabel>Call to action</SectionLabel>
          <p className="text-[15px]">{storyboard.cta || "—"}</p>
        </Panel>
        <Panel>
          <SectionLabel>Hashtags</SectionLabel>
          <p className="text-[15px]">{storyboard.hashtags || "—"}</p>
        </Panel>
        <Panel>
          <SectionLabel>Ad disclosure</SectionLabel>
          <p className="text-[15px]">{storyboard.disclosure || "—"}</p>
        </Panel>
      </div>
    </div>
  );
}
