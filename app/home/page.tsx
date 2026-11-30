"use client";

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Page, PageHeading } from "@/components/layout/app-shell";
import { CompanyHome } from "@/components/home/company-home";
import { CreatorHome } from "@/components/home/creator-home";
import { KolabHome } from "@/components/home/kolab-home";
import { useMe } from "@/lib/hooks";

export default function HomePage() {
  const me = useMe();

  if (me.role === "company") return <CompanyHome />;
  if (me.role === "creator") return <CreatorHome />;
  if (me.role === "kolab") return <KolabHome />;

  return (
    <Page narrow="sm">
      <PageHeading kicker="Demo" title="Pick an" emphasis="account" />
      <Card>
        <p className="text-[15px]">
          Choose a demo account in the bar at the top, or start from the landing page.
        </p>
        <div>
          <Link href="/" className={buttonVariants()}>
            Go to the landing page
          </Link>
        </div>
      </Card>
    </Page>
  );
}
