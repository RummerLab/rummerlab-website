import React from "react";
import { unstable_cache } from "next/cache";
import { getCoAuthors } from "@/lib/scholarly";
import { ClientAnimatedCollaborators } from "./ClientAnimatedCollaborators";
import { CoAuthor } from "@/types/scholarly";

// Reading this lowers the revalidate time of the page that renders it.
const retrySoon = unstable_cache(async () => true, ["coauthors-retry"], {
  revalidate: 300,
});

export async function AnimatedCollaborators() {
  const coauthors: CoAuthor[] = await getCoAuthors("ynWS968AAAAJ");

  // An empty list means the Scholar service failed, so don't keep that page for long.
  if (coauthors.length === 0) await retrySoon();

  const people = coauthors.map((author, index: number) => ({
    id: index + 1,
    name: author.name,
    designation: author.affiliation,
    image: `https://scholar.googleusercontent.com/citations?view_op=medium_photo&user=${author.scholar_id}&citpid=3`,
  }));
  
  return <ClientAnimatedCollaborators people={people} />;
}
